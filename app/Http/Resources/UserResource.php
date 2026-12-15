<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    protected bool $detailed = false;

    public function withDetails(bool $detailed = true): self
    {
        $this->detailed = $detailed;

        return $this;
    }

    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $includeDetails = $this->detailed;

        return [
            "id" => $this->id,
            "name" => $this->name,
            "email" => $this->whenHas("email"),
            "phone" => $this->whenHas("phone"),
            "role" => $this->whenHas("role"),
            "is_admin" => $this->isAdmin(),
            "is_employee" => $this->isEmployee(),
            "is_client" => $this->isClient(),
            $this->mergeWhen(
                $includeDetails,
                fn() => [
                    "is_active" => $this->isActive(),
                    "is_blocked" => $this->isBlocked(),
                    "is_suspended" => $this->isSuspended(),
                    "suspended_until" => $this->suspended_until?->toIso8601String(),
                    "suspension_reason" => $this->suspension_reason,
                    "is_current_user" => $this->isCurrentUser($this->id),
                ],
            ),
            "email_verified_at" => $this->email_verified_at,
            "two_factor_enabled" => !is_null($this->two_factor_secret),
            "created_at" => $this->created_at?->toIso8601String(),
            "updated_at" => $this->updated_at?->toIso8601String(),
        ];
    }

    protected static function newCollection(
        $resource,
    ): AnonymousResourceCollection {
        return new class ($resource, static::class) extends
            AnonymousResourceCollection
        {
            public function withDetails(bool $include = true): static
            {
                $this->collection->each->withDetails($include);

                return $this;
            }
        };
    }
}
