import OrderConfirmCode from '@/components/client/order-confirm/order-confirm-code';
import OrderConfirmContainer from '@/components/client/order-confirm/order-confirm-container';
import OrderConfirmFooter from '@/components/client/order-confirm/order-confirm-footer';
import OrderConfirmHeader from '@/components/client/order-confirm/order-confirm-header';
import { Order } from '@/types/orders/orders';
import { Head } from '@inertiajs/react';

type OrderConfirmationProps = {
    order: Order;
};

export default function OrderConfirmation({ order }: OrderConfirmationProps) {
    return (
        <div className="min-h-screen pb-16">
            <Head
                title={
                    order.code
                        ? `Pedido ${order.code} Confirmado`
                        : 'Pedido Confirmado'
                }
            />

            <div className="container mx-auto max-w-2xl space-y-8 px-4 py-12">
                <OrderConfirmHeader />

                {order.code && <OrderConfirmCode code={order.code} />}

                <OrderConfirmContainer order={order} />

                <OrderConfirmFooter />
            </div>
        </div>
    );
}
