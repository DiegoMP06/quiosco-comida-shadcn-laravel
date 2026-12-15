<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsActive
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && ! $user->isActive()) {
            $errorMessage = $this->buildErrorMessage($user);

            Auth::guard('web')->logout();

            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')->withErrors([
                'email' => $errorMessage,
            ]);
        }

        return $next($request);
    }

    private function buildErrorMessage($user): string
    {
        if ($user->isBlocked()) {
            $reason = $user->suspension_reason ? " Motivo: {$user->suspension_reason}." : '';

            return "Tu cuenta ha sido bloqueada indefinidamente.{$reason} Contacta al administrador.";
        }

        if ($user->isSuspended()) {
            $until = $user->suspended_until?->translatedFormat('d/m/Y H:i') ?? 'próximo aviso';
            $reason = $user->suspension_reason ? " Motivo: {$user->suspension_reason}." : '';

            return "Tu cuenta está suspendida hasta el {$until}.{$reason}";
        }

        return 'Tu cuenta se encuentra inactiva.';
    }
}
