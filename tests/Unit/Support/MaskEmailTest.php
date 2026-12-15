<?php

use App\Support\MaskEmail;

test('masks standard email addresses properly', function () {
    expect(MaskEmail::mask('daniel@gmail.com'))->toBe('d****@gmail.com')
        ->and(MaskEmail::mask('carlos.mendoza@hotmail.com'))->toBe('c****@hotmail.com')
        ->and(MaskEmail::mask('maria@empresa.org.mx'))->toBe('m****@empresa.org.mx');
});

test('masks single character local-part as five asterisks', function () {
    expect(MaskEmail::mask('a@gmail.com'))->toBe('*****@gmail.com')
        ->and(MaskEmail::mask('x@dominio.com'))->toBe('*****@dominio.com');
});

test('returns null for empty or invalid email addresses', function () {
    expect(MaskEmail::mask(null))->toBeNull()
        ->and(MaskEmail::mask(''))->toBeNull()
        ->and(MaskEmail::mask('correo-sin-arroba'))->toBeNull();
});
