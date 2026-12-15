<?php

declare(strict_types=1);

namespace App\Http\Controllers\Display;

use App\Enums\Orders\OrderStatusesEnum;
use App\Http\Controllers\Controller;
use App\Http\Resources\Orders\OrderResource;
use App\Models\Orders\Order;
use Inertia\Inertia;
use Inertia\Response;

class DisplayScreenController extends Controller
{
    public function __invoke(): Response
    {
        $orders = Order::query()
            ->where('home_delivery', false)
            ->whereIn('status', [
                OrderStatusesEnum::Pending->value,
                OrderStatusesEnum::Preparing->value,
                OrderStatusesEnum::Ready->value,
            ])
            ->with(['user'])
            ->oldest()
            ->get();

        return Inertia::render('display/screen', [
            'orders' => OrderResource::collection($orders)->forPublicDisplay(),
        ]);
    }
}
