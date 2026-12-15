<?php

declare(strict_types=1);

namespace App\Http\Controllers\Orders;

use App\Actions\Orders\CreateOrderAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Orders\StoreOrderRequest;
use App\Models\Orders\Order;
use Illuminate\Http\RedirectResponse;

class StoreOrderController extends Controller
{
    public function __invoke(
        StoreOrderRequest $request,
        CreateOrderAction $action,
    ): RedirectResponse {
        $actor = $request->user();

        abort_if(
            $actor !== null && ! $actor->isClient(),
            403,
            'El personal debe registrar pedidos desde el panel de mostrador.',
        );

        $homeDelivery = $request->boolean('home_delivery');

        $order = $action->handle(
            actor: $actor,
            items: $request->validated('items', []),
            homeDelivery: $homeDelivery,
            customerName: $actor?->isClient()
                ? null
                : $request->validated('customer_name'),
            userAddressId: $homeDelivery
                ? ($request->integer('user_address_id') ?:
                null)
                : null,
        );

        if ($this->isGuestOrder($order)) {
            $request->session()->put('last_guest_order_id', $order->id);
        }

        return to_route('orders.confirmation', $order);
    }

    private function isGuestOrder(Order $order): bool
    {
        return $order->user_id === null && $order->created_by === null;
    }
}
