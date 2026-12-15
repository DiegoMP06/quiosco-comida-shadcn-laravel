<?php

namespace App\Concerns\Client\Addresses;

trait CommonUserAddressRequest
{
    private function common(): array
    {
        return [
            "name" => ["required", "string", "max:255"],
            "street" => ["required", "string", "max:255"],
            "number" => ["nullable", "string", "max:20"],
            "colony" => ["required", "string", "max:255"],
            "city" => ["required", "string", "max:255"],
            "zip" => ["nullable", "string", "max:10"],
            "lat" => ["required", "numeric", "between:-90,90"],
            "lng" => ["required", "numeric", "between:-180,180"],
            "description" => ["nullable", "string", "max:500"],
        ];
    }

    public function store(): array
    {
        return $this->common();
    }

    public function update(): array
    {
        return $this->common();
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            "name.required" => "El nombre de la dirección es obligatorio",
            "street.required" => "La calle es obligatoria.",
            "colony.required" => "La colonia es obligatoria.",
            "city.required" => "La ciudad es obligatoria.",
            "lat.required" =>
                "Las coordenadas de ubicación en el mapa son obligatorias.",
            "lng.required" =>
                "Las coordenadas de ubicación en el mapa son obligatorias.",
        ];
    }
}
