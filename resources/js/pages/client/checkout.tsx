import CheckoutContainer from '@/components/client/checkout/checkout-container';
import CheckoutHeader from '@/components/client/checkout/checkout-header';
import EmptyCheckout from '@/components/client/checkout/empty-checkout';
import { useCartHydrated } from '@/hooks/use-cart-hydrated';
import { useCartStore } from '@/stores/cart';
import { UserAddress } from '@/types/client/addresses';
import { Head } from '@inertiajs/react';

type CheckoutProps = {
    addresses: UserAddress[];
};

export default function Checkout({ addresses }: CheckoutProps) {
    const order = useCartStore((state) => state.order);
    const hydrated = useCartHydrated();

    const isEmptyCart = order.length === 0;

    return (
        <div className="min-h-screen pb-16">
            <Head title="Resumen del Pedido" />

            <CheckoutHeader />

            {!hydrated ? null : isEmptyCart ? (
                <EmptyCheckout />
            ) : (
                <CheckoutContainer addresses={addresses} />
            )}
        </div>
    );
}
