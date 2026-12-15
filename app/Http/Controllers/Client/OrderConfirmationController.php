<?php

declare(strict_types=1);

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Http\Resources\Orders\OrderResource;
use App\Models\Orders\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OrderConfirmationController extends Controller
{
    public function __invoke(Request $request, Order $order)
    {
        $order->load(["address", "items", "items.product"]);

        return Inertia::render("client/order-confirmation", [
            "order" => new OrderResource($order),
        ]);
    }
}
