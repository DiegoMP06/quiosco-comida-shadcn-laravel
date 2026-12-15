<?php

namespace App\Http\Controllers\Products;

use App\Http\Controllers\Controller;
use App\Http\Requests\Products\Categories\StoreProductCategoryRequest;
use App\Http\Requests\Products\Categories\UpdateProductCategoryRequest;
use App\Http\Resources\Products\ProductCategoryResource;
use App\Models\Products\ProductCategory;
use Illuminate\Support\Facades\Storage;
use SortDirection;

class ProductCategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $this->authorize('viewAny', ProductCategory::class);

        $categories = ProductCategory::orderBy(
            'created_at',
            SortDirection::Descending,
        )->get();

        return inertia('admin/categories/categories', [
            'categories' => ProductCategoryResource::collection($categories),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $this->authorize('create', ProductCategory::class);

        return inertia('admin/categories/create-category');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreProductCategoryRequest $request)
    {
        $this->authorize('create', ProductCategory::class);

        $validated = $request->validated();

        $path = $request->file('icon')->store('products/categories');

        ProductCategory::create([
            'name' => $validated['name'],
            'icon' => $path,
        ]);

        return to_route('product-categories.index');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(ProductCategory $productCategory)
    {
        $this->authorize('update', $productCategory);

        return inertia('admin/categories/update-category', [
            'category' => $productCategory,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(
        UpdateProductCategoryRequest $request,
        ProductCategory $productCategory,
    ) {
        $this->authorize('update', $productCategory);

        $validated = $request->validated();
        $oldIcon = $productCategory->icon;

        if ($request->hasFile('icon')) {
            $productCategory->icon = $request
                ->file('icon')
                ->store('products/categories');
        }

        $productCategory->name = $validated['name'];
        $productCategory->save();

        if ($request->hasFile('icon') && $oldIcon) {
            Storage::disk('public')->delete($oldIcon);
        }

        return to_route('product-categories.index');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(ProductCategory $productCategory)
    {
        $this->authorize('delete', $productCategory);

        $productCategory->delete();

        return back();
    }
}
