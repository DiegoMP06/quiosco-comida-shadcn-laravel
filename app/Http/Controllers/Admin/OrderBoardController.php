<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\Orders\OrderStatusesEnum;
use App\Http\Controllers\Controller;
use App\Http\Resources\Orders\OrderResource;
use App\Models\Orders\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderBoardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $this->authorize('viewAny', Order::class);

        $orders = Order::query()
            ->where('home_delivery', false)
            ->whereIn('status', [
                OrderStatusesEnum::Pending->value,
                OrderStatusesEnum::Preparing->value,
                OrderStatusesEnum::Ready->value,
            ])
            ->with(['items', 'user', 'items.product'])
            ->oldest()
            ->get();

        return Inertia::render('admin/order-board', [
            'orders' => OrderResource::collection($orders),
        ]);
    }
}
