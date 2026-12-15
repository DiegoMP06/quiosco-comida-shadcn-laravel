<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\Orders\OrderStatusesEnum;
use App\Http\Controllers\Controller;
use App\Http\Resources\Orders\OrderResource;
use App\Models\Orders\Order;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderHistoryController extends Controller
{
    private const string BUSINESS_TIMEZONE = 'America/Mexico_City';

    public function __invoke(Request $request): Response
    {
        $this->authorize('viewAny', Order::class);

        $date = $this->parseDateFilter(
            $request->string('date')->trim()->value(),
        );
        $status = OrderStatusesEnum::tryFrom(
            $request->string('status')->trim()->value(),
        );
        $isDelivery = $request->filled('is_delivery')
            ? $request->boolean('is_delivery')
            : null;

        $orders = Order::query()
            ->when($date, function (Builder $query, string $date): void {
                $dbTimezone = config('app.timezone', 'UTC');

                $startOfDay = Carbon::createFromFormat(
                    'Y-m-d',
                    $date,
                    self::BUSINESS_TIMEZONE,
                )
                    ->startOfDay()
                    ->setTimezone($dbTimezone);

                $endOfDay = Carbon::createFromFormat(
                    'Y-m-d',
                    $date,
                    self::BUSINESS_TIMEZONE,
                )
                    ->endOfDay()
                    ->setTimezone($dbTimezone);

                $query->whereBetween('created_at', [$startOfDay, $endOfDay]);
            })
            ->when(
                $status,
                fn (Builder $query, OrderStatusesEnum $status) => $query->where(
                    'status',
                    $status->value,
                ),
            )
            ->when(
                $isDelivery !== null,
                fn (Builder $query) => $query->where(
                    'home_delivery',
                    $isDelivery,
                ),
            )
            ->with(['items', 'items.product', 'user', 'address'])
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/order-history', [
            'orders' => OrderResource::collection($orders),
            'filters' => [
                'date' => $date ?? '',
                'status' => $status?->value ?? '',
                'is_delivery' => $isDelivery === null
                        ? ''
                        : ($isDelivery
                            ? 'true'
                            : 'false'),
            ],
        ]);
    }

    private function parseDateFilter(string $rawDate): ?string
    {
        if (! preg_match('/^\d{4}-\d{2}-\d{2}$/', $rawDate)) {
            return null;
        }

        $parsed = Carbon::createFromFormat(
            'Y-m-d',
            $rawDate,
            self::BUSINESS_TIMEZONE,
        );

        return $parsed && $parsed->format('Y-m-d') === $rawDate
            ? $rawDate
            : null;
    }
}
