<?php

namespace App\Http\Controllers\Products;

use App\Concerns\Media\HandleMedia;
use App\Http\Controllers\Controller;
use App\Http\Requests\Products\StoreProductRequest;
use App\Http\Requests\Products\UpdateProductRequest;
use App\Http\Resources\Products\ProductCategoryResource;
use App\Http\Resources\Products\ProductResource;
use App\Models\Products\Product;
use App\Models\Products\ProductCategory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use SortDirection;

class ProductController extends Controller
{
    use HandleMedia;

    private function formData(): array
    {
        $categories = ProductCategory::orderBy(
            'name',
            SortDirection::Ascending,
        )->get();

        return [
            'categories' => ProductCategoryResource::collection($categories),
        ];
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $this->authorize('viewAny', Product::class);

        $products = Product::query()
            ->with(['category', 'variants', 'media'])
            ->when(
                $request->string('search')->trim()->value(),
                fn (Builder $query, string $search) => $query->where(
                    'name',
                    'like',
                    "%{$search}%",
                ),
            )
            ->when(
                $request->integer('category'),
                fn ($query, int $category) => $query->where(
                    'product_category_id',
                    $category,
                ),
            )
            ->when(
                $request->filled('available'),
                fn ($query) => $query->where(
                    'available',
                    $request->boolean('available'),
                ),
            )
            ->latest()
            ->paginate(15)
            ->withQueryString();

        $categories = ProductCategory::orderBy('name')->get();

        return inertia('admin/products/products', [
            'products' => ProductResource::collection($products),
            'categories' => ProductCategoryResource::collection($categories),
            'filters' => $request->only(['search', 'category', 'available']),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $this->authorize('create', Product::class);

        return inertia('admin/products/create-product', [...$this->formData()]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreProductRequest $request)
    {
        $this->authorize('create', Product::class);

        $validated = $request->validated();

        DB::transaction(function () use ($validated, $request) {
            $product = Product::create([
                'name' => $validated['name'],
                'with_variants' => $validated['with_variants'],
                'product_category_id' => $validated['product_category_id'],
            ]);

            $this->storeMedia($product, $request, 'image', 'main_image');

            $variants = $product->with_variants
                ? $validated['variants']
                : [$validated['variants'][0]];

            $product->variants()->createMany($variants);
        });

        return to_route('products.index');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Product $product)
    {
        $this->authorize('update', $product);

        $product->load(['category', 'media', 'variants']);

        return inertia('admin/products/update-product', [
            ...$this->formData(),
            'product' => new ProductResource($product),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateProductRequest $request, Product $product)
    {
        $this->authorize('update', $product);

        $validated = $request->validated();

        DB::transaction(function () use ($request, $validated, $product) {
            $product->update([
                'name' => $validated['name'],
                'with_variants' => $validated['with_variants'],
                'product_category_id' => $validated['product_category_id'],
            ]);

            $this->updateMedia($product, $request, 'image', 'main_image');

            $submittedVariants = $validated['variants'];

            if (! $validated['with_variants']) {
                $single =
                    array_find(
                        $submittedVariants,
                        fn ($v) => $v['available'] ?? true,
                    ) ?? $submittedVariants[0];

                $single['available'] = true;
                $submittedVariants = [$single];
            }

            $keptIds = [];

            foreach ($submittedVariants as $variantData) {
                if (! empty($variantData['id'])) {
                    $product
                        ->variants()
                        ->where('id', $variantData['id'])
                        ->update([
                            'name' => $variantData['name'],
                            'price' => $variantData['price'],
                            'available' => $variantData['available'] ?? true,
                        ]);

                    $keptIds[] = $variantData['id'];
                } else {
                    $created = $product->variants()->create([
                        'name' => $variantData['name'],
                        'price' => $variantData['price'],
                        'available' => $variantData['available'] ?? true,
                    ]);

                    $keptIds[] = $created->id;
                }
            }

            $product->variants()->whereNotIn('id', $keptIds)->delete();
        });

        return to_route('products.index');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Product $product)
    {
        $this->authorize('delete', $product);

        $product->delete();

        return back();
    }
}
