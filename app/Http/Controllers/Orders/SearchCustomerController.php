<?php

declare(strict_types=1);

namespace App\Http\Controllers\Orders;

use App\Enums\Auth\RolesEnum;
use App\Http\Controllers\Controller;
use App\Http\Resources\Client\UserMaskResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class SearchCustomerController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            "search" => ["required", "string", "min:3", "max:100"],
        ]);

        $search = trim($validated["search"]);

        $client = User::query()
            ->where("role", RolesEnum::Client->value)
            ->when(
                str_contains($search, "@"),
                fn($query) => $query->where("email", Str::lower($search)),
                function ($query) use ($search): void {
                    $digits = preg_replace("/\D+/", "", $search) ?? "";

                    $query->where(function ($subQuery) use (
                        $search,
                        $digits,
                    ): void {
                        $subQuery->where("phone", $search);

                        if ($digits !== "" && $digits !== $search) {
                            $subQuery->orWhere("phone", $digits);
                        }
                    });
                },
            )
            ->first();

        if (!$client) {
            return response()->json(
                [
                    "found" => false,
                    "message" => "Cliente no encontrado.",
                ],
                Response::HTTP_NOT_FOUND,
            );
        }

        if (!$client->isActive()) {
            return response()->json(
                [
                    "found" => false,
                    "message" =>
                        "La cuenta del cliente se encuentra bloqueada o suspendida.",
                ],
                Response::HTTP_UNPROCESSABLE_ENTITY,
            );
        }

        return response()->json([
            "found" => true,
            "customer" => new UserMaskResource($client),
        ]);
    }
}
