<?php

namespace App\Http\Controllers\Products;

use App\Http\Controllers\Controller;
use App\Models\Products\Product;

class ToggleProductStatusController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Product $product)
    {
        $this->authorize('update', $product);

        $product->available = ! $product->available;
        $product->save();

        return back();
    }
}
