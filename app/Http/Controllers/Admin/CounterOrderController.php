<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\Products\ProductCategoryResource;
use App\Http\Resources\Products\ProductResource;
use App\Models\Orders\Order;
use App\Models\Products\Product;
use App\Models\Products\ProductCategory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CounterOrderController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $this->authorize('create', Order::class);

        $categories = ProductCategory::orderBy('name')->get();

        $currentCategory =
            $request->integer('category') ?: $categories->first()?->id;

        $products = Product::query()
            ->where('available', true)
            ->when(
                $request->string('search')->trim()->value(),
                fn (Builder $query, string $search) => $query->where(
                    'name',
                    'like',
                    "%{$search}%",
                ),
            )
            ->when(
                $currentCategory,
                fn (Builder $query, int $category) => $query->where(
                    'product_category_id',
                    $category,
                ),
            )
            ->with([
                'category',
                'media',
                'variants' => fn ($query) => $query
                    ->where('available', true)
                    ->orderBy('price'),
            ])
            ->whereHas(
                'variants',
                fn ($query) => $query->where('available', true),
            )
            ->get();

        return Inertia::render('admin/counter-order', [
            'categories' => ProductCategoryResource::collection($categories),
            'filters' => [
                ...$request->only('search'),
                'category' => $currentCategory,
            ],
            'products' => ProductResource::collection($products),
        ]);
    }
}
