<?php

declare(strict_types=1);

use App\Enums\Auth\RolesEnum;

test('roles enum has expected cases', function () {
    expect(RolesEnum::Admin->value)->toBe('admin')
        ->and(RolesEnum::Employee->value)->toBe('employee')
        ->and(RolesEnum::Client->value)->toBe('client');
});

test('roles enum matches typescript definitions and labels in roles.ts', function () {
    $tsFile = dirname(__DIR__, 3).'/resources/js/enums/roles.ts';
    expect(file_exists($tsFile))->toBeTrue();

    $content = file_get_contents($tsFile);

    // Verify TypeScript constant values match PHP enum
    foreach (RolesEnum::cases() as $case) {
        $pattern = "/{$case->name}:\s*['\"]".preg_quote($case->value, '/')."['\"]/";
        expect(preg_match($pattern, $content))->toBe(1, "TS Role constant missing for {$case->value}");
    }

    // Verify TypeScript labels match
    expect($content)->toContain("[Role.Admin]: 'Administrador'")
        ->and($content)->toContain("[Role.Employee]: 'Empleado'")
        ->and($content)->toContain("[Role.Client]: 'Cliente'");
});
