<?php

declare(strict_types=1);

namespace App\Http\Controllers\Orders;

use App\Actions\Orders\UpdateOrderStatusAction;
use App\Enums\Orders\OrderStatusesEnum;
use App\Http\Controllers\Controller;
use App\Http\Requests\Orders\UpdateOrderStatusRequest;
use App\Models\Orders\Order;
use Symfony\Component\HttpFoundation\Response;

class UpdateOrderStatusController extends Controller
{
    public function __invoke(
        Order $order,
        UpdateOrderStatusRequest $request,
        UpdateOrderStatusAction $action,
    ): Response {
        $this->authorize('update', $order);

        $status = OrderStatusesEnum::from($request->validated('status'));
        $deliveryTime = $request->validated('delivery_time');

        $action->handle(
            order: $order,
            newStatus: $status,
            performedBy: $request->user(),
            deliveryTime: $deliveryTime !== null ? (int) $deliveryTime : null,
        );

        return back()->with(
            'success',
            'Estado de la orden actualizado con éxito.',
        );
    }
}
