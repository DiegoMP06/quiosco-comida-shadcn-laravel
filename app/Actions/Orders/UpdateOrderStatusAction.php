<?php

declare(strict_types=1);

namespace App\Actions\Orders;

use App\Enums\Orders\OrderStatusesEnum;
use App\Events\Orders\OrderChanged;
use App\Events\Orders\OrderDisplayUpdated;
use App\Models\Orders\Order;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UpdateOrderStatusAction
{
    public function handle(
        Order $order,
        OrderStatusesEnum $newStatus,
        User $performedBy,
        ?int $deliveryTime = null,
    ): Order {
        if (! ($performedBy->isAdmin() || $performedBy->isEmployee())) {
            throw ValidationException::withMessages([
                'status' => 'Solo administradores o empleados pueden modificar el estado de una orden.',
            ]);
        }

        $updatedOrder = DB::transaction(function () use (
            $order,
            $newStatus,
            $deliveryTime,
        ): Order {
            $lockedOrder = Order::whereKey($order->id)
                ->lockForUpdate()
                ->firstOrFail();

            $allowedTransitions = $lockedOrder->status->allowedTransitions(
                $lockedOrder->home_delivery,
            );

            if (! in_array($newStatus, $allowedTransitions, true)) {
                $currentLabel = $lockedOrder->status->label();
                $newLabel = $newStatus->label();
                $typeLabel = $lockedOrder->home_delivery ? 'delivery' : 'local';

                throw ValidationException::withMessages([
                    'status' => "Transición no permitida de '{$currentLabel}' a '".
                        $newLabel.
                        "' para pedidos de tipo {$typeLabel}.",
                ]);
            }

            $lockedOrder->status = $newStatus;

            if ($lockedOrder->home_delivery && $newStatus === OrderStatusesEnum::Preparing) {
                $lockedOrder->delivery_time = $deliveryTime ?? $lockedOrder->delivery_time ?? 35;
            } elseif ($lockedOrder->home_delivery && $deliveryTime !== null) {
                $lockedOrder->delivery_time = $deliveryTime;
            }

            if ($newStatus === OrderStatusesEnum::Complete) {
                $lockedOrder->completed_at = now();
            }

            $lockedOrder->save();

            return $lockedOrder;
        });

        broadcast(new OrderChanged($updatedOrder))->toOthers();

        if (! $updatedOrder->home_delivery) {
            OrderDisplayUpdated::dispatch($updatedOrder);
        }

        return $updatedOrder;
    }
}
