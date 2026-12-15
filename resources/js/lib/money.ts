/**
 * Convierte un valor en pesos a centavos (para enviar al backend/BD).
 */
export function toCents(amount: number): number {
    if (!Number.isFinite(amount)) return 0;
    return Math.round(amount * 100);
}

/**
 * Convierte centavos a pesos (para mostrar o editar en inputs).
 */
export function fromCents(cents: number): number {
    if (!Number.isFinite(cents)) return 0;
    return cents / 100;
}

/**
 * Formatea un valor en centavos como moneda mexicana ($ MXN, es-MX).
 */
export function formatMoney(cents: number): string {
    const pesos = fromCents(cents);
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
    }).format(pesos);
}
