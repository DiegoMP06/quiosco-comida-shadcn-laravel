<?php

declare(strict_types=1);

namespace App\Support;

class MaskEmail
{
    /**
     * Enmascara una dirección de correo electrónico para visualización pública.
     *
     * Ejemplo: 'daniel@gmail.com' -> 'd****@gmail.com'
     *
     * Si el nombre de usuario tiene 1 carácter: 'a@gmail.com' -> '*****@gmail.com'
     */
    public static function mask(?string $email): ?string
    {
        if (!$email || !str_contains($email, "@")) {
            return null;
        }

        [$username, $domain] = explode("@", $email, 2);

        $len = mb_strlen($username);

        if ($len <= 1) {
            return "*****@" . $domain;
        }

        $firstChar = mb_substr($username, 0, 1);

        return $firstChar . "****@" . $domain;
    }
}
