import { useCartHydrated } from '@/hooks/use-cart-hydrated';
import { kiosk } from '@/routes';
import { useCartStore } from '@/stores/cart';
import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useMemo } from 'react';

export default function CheckoutHeader() {
    const getTotalCount = useCartStore((state) => state.getTotalCount);
    const order = useCartStore((state) => state.order);
    const hydrated = useCartHydrated();

    const totalCount = useMemo(() => getTotalCount(), [order]);

    return (
        <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
            <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
                <Link
                    href={kiosk()}
                    className="flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
                >
                    <ArrowLeft className="size-4" />
                    Regresar al Menú
                </Link>
                <h1 className="text-lg font-bold">Resumen de tu Pedido</h1>
                {hydrated && (
                    <div className="w-24 text-right text-xs text-muted-foreground">
                        {totalCount} {totalCount === 1 ? 'ítem' : 'ítems'}
                    </div>
                )}
            </div>
        </header>
    );
}
