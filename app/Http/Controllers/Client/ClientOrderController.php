<?php

declare(strict_types=1);

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Http\Resources\Orders\OrderResource;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ClientOrderController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $orders = $request
            ->user()
            ->orders()
            ->with(["items", "address", "items.product"])
            ->latest()
            ->paginate(10);

        return Inertia::render("client/orders", [
            "orders" => OrderResource::collection($orders),
        ]);
    }
}
