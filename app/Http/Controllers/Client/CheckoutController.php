<?php

declare(strict_types=1);

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        $addresses = $user?->isClient()
            ? $user->addresses()->latest()->get()
            : [];

        return Inertia::render("client/checkout", [
            "addresses" => $addresses,
            "new_address_id" => $request->session()->has("new_address_id")
                ? $request->session()->get("new_address_id")
                : null,
        ]);
    }
}
