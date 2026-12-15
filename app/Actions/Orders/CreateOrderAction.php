<?php

declare(strict_types=1);

namespace App\Actions\Orders;

use App\Enums\Auth\RolesEnum;
use App\Enums\Orders\OrderStatusesEnum;
use App\Events\Orders\OrderChanged;
use App\Events\Orders\OrderDisplayUpdated;
use App\Models\Client\UserAddress;
use App\Models\Orders\Order;
use App\Models\Products\ProductVariant;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CreateOrderAction
{
    private const int DEFAULT_DELIVERY_MINUTES = 35;

    public function __construct(
        private readonly GenerateOrderCodeAction $generateCodeAction,
    ) {}

    /**
     * @param  array<int, array{product_variant_id: int, quantity: int}>  $items
     */
    public function handle(
        ?User $actor,
        array $items,
        bool $homeDelivery = false,
        ?string $customerName = null,
        ?int $customerId = null,
        ?int $userAddressId = null,
    ): Order {
        $this->ensureActorIsActive($actor);

        $context = $this->resolveOrderContext(
            actor: $actor,
            homeDelivery: $homeDelivery,
            customerName: $customerName,
            customerId: $customerId,
            userAddressId: $userAddressId,
        );

        $order = DB::transaction(function () use (
            $context,
            $items,
            $homeDelivery,
        ): Order {
            $preparedOrder = $this->prepareOrderItems($items);

            return $this->persistOrder($context, $preparedOrder, $homeDelivery);
        });

        $this->dispatchEvents($order);

        return $order;
    }

    private function ensureActorIsActive(?User $actor): void
    {
        if ($actor && !$actor->isActive()) {
            throw ValidationException::withMessages([
                "user" => "Tu cuenta se encuentra bloqueada o suspendida.",
            ]);
        }
    }

    /**
     * @return array{user_id: ?int, created_by: ?int, code: ?string, user_address_id: ?int, customer_name: ?string}
     */
    private function resolveOrderContext(
        ?User $actor,
        bool $homeDelivery,
        ?string $customerName,
        ?int $customerId,
        ?int $userAddressId,
    ): array {
        if ($homeDelivery) {
            return $this->resolveHomeDeliveryContext($actor, $userAddressId);
        }

        return $this->resolveInStoreContext($actor, $customerName, $customerId);
    }

    /**
     * @return array{user_id: int, created_by: null, code: null, user_address_id: int, customer_name: null}
     */
    private function resolveHomeDeliveryContext(
        ?User $actor,
        ?int $userAddressId,
    ): array {
        if (!$actor) {
            throw ValidationException::withMessages([
                "home_delivery" =>
                    "Las órdenes con entrega a domicilio requieren una cuenta registrada.",
            ]);
        }

        if ($actor->isAdmin() || $actor->isEmployee()) {
            throw ValidationException::withMessages([
                "home_delivery" =>
                    "Las órdenes de mostrador son exclusivamente para consumo en local.",
            ]);
        }

        if (empty($actor->phone)) {
            throw ValidationException::withMessages([
                "phone" =>
                    "Debes registrar un número de teléfono en tu perfil para solicitar pedidos a domicilio.",
            ]);
        }

        if (!$userAddressId) {
            throw ValidationException::withMessages([
                "user_address_id" =>
                    "Debes seleccionar una dirección de entrega válida.",
            ]);
        }

        $address = UserAddress::where("id", $userAddressId)
            ->where("user_id", $actor->id)
            ->first();

        if (!$address) {
            throw ValidationException::withMessages([
                "user_address_id" =>
                    "La dirección seleccionada no es válida o no te pertenece.",
            ]);
        }

        return [
            "user_id" => $actor->id,
            "created_by" => null,
            "code" => null,
            "user_address_id" => $address->id,
            "customer_name" => null,
        ];
    }

    /**
     * @return array{user_id: ?int, created_by: ?int, code: ?string, user_address_id: null, customer_name: ?string}
     */
    private function resolveInStoreContext(
        ?User $actor,
        ?string $customerName,
        ?int $customerId,
    ): array {
        // 1. Invitado en quiosco
        if (!$actor) {
            return [
                "user_id" => null,
                "created_by" => null,
                "code" => $this->generateCodeAction->handle(),
                "user_address_id" => null,
                "customer_name" => $this->requireCustomerName(
                    $customerName,
                    "El nombre del cliente es obligatorio para pedidos de invitado.",
                ),
            ];
        }

        // 2. Cliente autenticado en local
        if ($actor->isClient()) {
            return [
                "user_id" => $actor->id,
                "created_by" => null,
                "code" => null,
                "user_address_id" => null,
                "customer_name" => null,
            ];
        }

        // Validación explícita para personal de mostrador
        if (!($actor->isAdmin() || $actor->isEmployee())) {
            throw ValidationException::withMessages([
                "user" =>
                    "No tienes permisos para registrar órdenes de mostrador.",
            ]);
        }

        // 3. Mostrador (Admin o Empleado) con cuenta de cliente existente
        if ($customerId !== null) {
            $client = $this->findActiveClientById($customerId);

            return [
                "user_id" => $client->id,
                "created_by" => $actor->id,
                "code" => null,
                "user_address_id" => null,
                "customer_name" => null,
            ];
        }

        // 4. Mostrador (Admin o Empleado) sin cuenta de cliente
        return [
            "user_id" => null,
            "created_by" => $actor->id,
            "code" => $this->generateCodeAction->handle(),
            "user_address_id" => null,
            "customer_name" => $this->requireCustomerName(
                $customerName,
                "El nombre del cliente es obligatorio para órdenes de mostrador sin cuenta.",
            ),
        ];
    }

    private function requireCustomerName(
        ?string $customerName,
        string $message,
    ): string {
        $trimmed = trim((string) $customerName);

        if ($trimmed === "") {
            throw ValidationException::withMessages([
                "customer_name" => $message,
            ]);
        }

        return $trimmed;
    }

    private function findActiveClientById(int $id): User
    {
        if ($id < 1) {
            throw ValidationException::withMessages([
                "customer_id" => "El identificador del cliente no es válido.",
            ]);
        }

        $client = User::where("id", $id)
            ->where("role", RolesEnum::Client->value)
            ->first();

        if (!$client) {
            throw ValidationException::withMessages([
                "customer_id" =>
                    "No se encontró ningún cliente registrado con ese ID.",
            ]);
        }

        if (!$client->isActive()) {
            throw ValidationException::withMessages([
                "customer_id" =>
                    "La cuenta del cliente se encuentra inactiva o suspendida.",
            ]);
        }

        return $client;
    }

    /**
     * @param  array<int, array{product_variant_id: int, quantity: int}>  $items
     * @return array{total_cents: int, items: array<int, array{quantity: int, unit_price: int}>}
     */
    private function prepareOrderItems(array $items): array
    {
        if (empty($items)) {
            throw ValidationException::withMessages([
                "items" => "Debes incluir al menos un producto en la orden.",
            ]);
        }

        $quantitiesByVariant = [];

        foreach ($items as $item) {
            $variantId = (int) ($item["product_variant_id"] ?? 0);
            $qty = (int) ($item["quantity"] ?? 0);

            if ($variantId < 1) {
                throw ValidationException::withMessages([
                    "items" =>
                        "Uno de los productos seleccionados no es válido.",
                ]);
            }

            if ($qty < 1) {
                throw ValidationException::withMessages([
                    "items" =>
                        "La cantidad de cada producto debe ser mayor a cero.",
                ]);
            }

            $quantitiesByVariant[$variantId] =
                ($quantitiesByVariant[$variantId] ?? 0) + $qty;
        }

        $variants = ProductVariant::with("product")
            ->whereIn("id", array_keys($quantitiesByVariant))
            ->get()
            ->keyBy("id");

        $totalCents = 0;
        $preparedItems = [];

        foreach ($quantitiesByVariant as $variantId => $qty) {
            $variant = $variants->get($variantId);

            if (!$variant) {
                throw ValidationException::withMessages([
                    "items" => "Uno de los productos seleccionados no existe.",
                ]);
            }

            if (!$variant->available || !$variant->product?->available) {
                $productName = $variant->product?->name ?? "Producto";

                throw ValidationException::withMessages([
                    "items" => "El producto '{$productName} ({$variant->name})' no está disponible actualmente.",
                ]);
            }

            $unitPrice = $variant->price;
            $totalCents += $unitPrice * $qty;

            $preparedItems[$variant->id] = [
                "quantity" => $qty,
                "unit_price" => $unitPrice,
            ];
        }

        return [
            "total_cents" => $totalCents,
            "items" => $preparedItems,
        ];
    }

    /**
     * @param  array{user_id: ?int, created_by: ?int, code: ?string, user_address_id: ?int, customer_name: ?string}  $context
     * @param  array{total_cents: int, items: array<int, array{quantity: int, unit_price: int}>}  $preparedOrder
     */
    private function persistOrder(
        array $context,
        array $preparedOrder,
        bool $homeDelivery,
    ): Order {
        $order = Order::create([
            ...$context,
            "total" => $preparedOrder["total_cents"],
            "home_delivery" => $homeDelivery,
            "delivery_time" => $homeDelivery
                ? self::DEFAULT_DELIVERY_MINUTES
                : null,
            "status" => OrderStatusesEnum::Pending->value,
            "completed_at" => null,
        ]);

        $order->items()->attach($preparedOrder["items"]);

        return $order;
    }

    private function dispatchEvents(Order $order): void
    {
        if ($order->user_id) {
            $order->loadMissing("user:id,name,email,phone");
        }

        if ($order->user_address_id) {
            $order->loadMissing("address");
        }

        OrderChanged::dispatch($order);

        if (!$order->home_delivery) {
            OrderDisplayUpdated::dispatch($order);
        }
    }
}
