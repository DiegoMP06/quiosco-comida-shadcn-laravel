import { useCartHydrated } from '@/hooks/use-cart-hydrated';
import { formatMoney } from '@/lib/money';
import { checkout } from '@/routes';
import { useCartStore } from '@/stores/cart';
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useMemo } from 'react';
import { Button } from '../ui/button';

export default function KioskSidebar() {
    const order = useCartStore((state) => state.order);
    const getTotalCount = useCartStore((state) => state.getTotalCount);
    const getTotalCents = useCartStore((state) => state.getTotalCents);
    const hydrated = useCartHydrated();

    const cartCount = useMemo(() => getTotalCount(), [order]);

    const cartTotalCents = useMemo(() => getTotalCents(), [order]);

    if (!hydrated || cartCount === 0) {
        return null;
    }

    return (
        <aside
            aria-label="Resumen de orden"
            className="fixed right-0 bottom-0 left-0 z-40 border-t bg-background/95 p-4 shadow-lg backdrop-blur"
        >
            <div className="container mx-auto flex items-center justify-between">
                <div>
                    <p className="text-xs text-muted-foreground">
                        {cartCount} {cartCount === 1 ? 'producto' : 'productos'}{' '}
                        en el carrito
                    </p>
                    <p className="text-xl font-black text-primary">
                        {formatMoney(cartTotalCents)}
                    </p>
                </div>

                <Link href={checkout()}>
                    <Button size="lg" className="gap-2 px-6 font-bold">
                        Continuar al Checkout
                        <ArrowRight className="size-4" />
                    </Button>
                </Link>
            </div>
        </aside>
    );
}
