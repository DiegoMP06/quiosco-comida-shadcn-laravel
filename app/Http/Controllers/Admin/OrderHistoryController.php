<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\Orders\OrderStatusesEnum;
use App\Http\Controllers\Controller;
use App\Http\Resources\Orders\OrderResource;
use App\Models\Orders\Order;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderHistoryController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $this->authorize("viewAny", Order::class);

        $date = $request->query("date");
        $status = $request->query("status");
        $type = $request->query("type");

        $query = Order::query()
            ->with(["items", "items.product", "user", "address"])
            ->latest();

        if ($date) {
            try {
                $parsedDate = Carbon::parse($date)->toDateString();
                $query->whereDate("created_at", $parsedDate);
            } catch (\Exception) {
            }
        }

        if ($status && OrderStatusesEnum::tryFrom($status)) {
            $query->where("status", $status);
        }

        if ($type === "delivery") {
            $query->where("home_delivery", true);
        } elseif ($type === "local") {
            $query->where("home_delivery", false);
        }

        $orders = $query->paginate(15)->withQueryString();

        return Inertia::render("admin/order-history", [
            "orders" => OrderResource::collection($orders),
            "filters" => [
                "date" => $date ?: "",
                "status" => $status ?: "",
                "type" => $type ?: "",
            ],
        ]);
    }
}
