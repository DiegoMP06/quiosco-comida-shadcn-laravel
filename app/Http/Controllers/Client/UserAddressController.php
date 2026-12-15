<?php

declare(strict_types=1);

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Http\Requests\Client\StoreUserAddressRequest;
use App\Http\Requests\Client\UpdateUserAddressRequest;
use App\Models\Client\UserAddress;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserAddressController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', UserAddress::class);

        $addresses = $request->user()->addresses()->latest()->get();

        return Inertia::render('client/addresses/addresses', [
            'addresses' => $addresses,
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorize('create', UserAddress::class);

        return Inertia::render('client/addresses/create-address', [
            'in_checkout' => $request->boolean('in_checkout') || false,
        ]);
    }

    public function store(StoreUserAddressRequest $request): RedirectResponse
    {
        $this->authorize('create', UserAddress::class);

        $address = $request->user()->addresses()->create($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Dirección guardada exitosamente.',
        ]);

        if ($request->boolean('in_checkout')) {
            return redirect()
                ->route('checkout')
                ->with('new_address_id', $address->id);
        }

        return redirect()->route('user-addresses.index');
    }

    public function edit(UserAddress $userAddress): Response
    {
        $this->authorize('update', $userAddress);

        return Inertia::render('client/addresses/edit-address', [
            'address' => $userAddress,
        ]);
    }

    public function update(
        UpdateUserAddressRequest $request,
        UserAddress $userAddress,
    ): RedirectResponse {
        $this->authorize('update', $userAddress);

        $userAddress->update($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Dirección actualizada exitosamente.',
        ]);

        return redirect()->route('user-addresses.index');
    }

    public function destroy(UserAddress $userAddress): RedirectResponse
    {
        $this->authorize('delete', $userAddress);

        $userAddress->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Dirección eliminada correctamente.',
        ]);

        return back();
    }
}
