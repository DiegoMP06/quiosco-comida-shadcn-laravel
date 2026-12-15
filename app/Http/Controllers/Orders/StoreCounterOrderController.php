<?php

declare(strict_types=1);

namespace App\Http\Controllers\Orders;

use App\Actions\Orders\CreateOrderAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Orders\StoreCounterOrderRequest;
use App\Models\Orders\Order;
use Illuminate\Http\RedirectResponse;

class StoreCounterOrderController extends Controller
{
    public function __invoke(
        StoreCounterOrderRequest $request,
        CreateOrderAction $action,
    ): RedirectResponse {
        $this->authorize("create", Order::class);

        $customerId = $request->integer("customer_id") ?: null;

        $action->handle(
            actor: $request->user(),
            items: $request->validated("items", []),
            homeDelivery: false,
            customerName: $customerId === null
                ? $request->validated("customer_name")
                : null,
            customerId: $customerId,
        );

        return back()->with("message", "Orden creada exitosamente.");
    }
}
