<?php

declare(strict_types=1);

namespace App\Actions\Orders;

use App\Models\Orders\Order;
use InvalidArgumentException;
use RuntimeException;

class GenerateOrderCodeAction
{
    public const string ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    private const int DEFAULT_LENGTH = 6;

    private const int DEFAULT_MAX_ATTEMPTS = 10;

    /**
     * Genera un código único alfanumérico sin caracteres ambiguos (0, O, 1, I).
     */
    public function handle(
        int $length = self::DEFAULT_LENGTH,
        int $maxAttempts = self::DEFAULT_MAX_ATTEMPTS,
    ): string {
        $this->ensureValidParameters($length, $maxAttempts);

        for ($attempt = 0; $attempt < $maxAttempts; $attempt++) {
            $code = $this->generateCandidate($length);

            if ($this->isUnique($code)) {
                return $code;
            }
        }

        throw new RuntimeException(
            "No se pudo generar un código único de orden tras {$maxAttempts} intentos.",
        );
    }

    private function ensureValidParameters(int $length, int $maxAttempts): void
    {
        if ($length < 1 || $maxAttempts < 1) {
            throw new InvalidArgumentException(
                'La longitud del código y el número máximo de intentos deben ser mayores a cero.',
            );
        }
    }

    private function generateCandidate(int $length): string
    {
        $maxIndex = strlen(self::ALPHABET) - 1;
        $code = '';

        for ($i = 0; $i < $length; $i++) {
            $code .= self::ALPHABET[random_int(0, $maxIndex)];
        }

        return $code;
    }

    private function isUnique(string $code): bool
    {
        return ! Order::where('code', $code)->exists();
    }
}
