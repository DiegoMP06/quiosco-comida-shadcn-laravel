import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMoney } from '@/lib/money';
import orders from '@/routes/orders';
import { useCartStore } from '@/stores/cart';
import { Auth } from '@/types';
import { StoreOrder } from '@/types/kiosk/order';
import { router, usePage } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

export default function CheckoutDetails() {
    const {
        getTotalCents,
        order,
        address,
        homeDelivery,
        customerName,
        clearCart,
    } = useCartStore();
    const { auth } = usePage<{ auth: Auth | null }>().props;

    const [loading, setLoading] = useState(false);

    const isClient = Boolean(auth?.user?.is_client);
    const totalCents = useMemo(() => getTotalCents(), [order]);

    const canConfirm = useMemo(() => {
        if (loading || order.length === 0) return false;

        if (!isClient) {
            return customerName.trim().length > 0;
        }

        if (homeDelivery) {
            return Boolean(address);
        }

        return true;
    }, [loading, order.length, isClient, customerName, homeDelivery, address]);

    const handleSubmitOrder = () => {
        if (!canConfirm || loading) return;

        setLoading(true);
        const data: StoreOrder = {
            items: order.flatMap((product) =>
                product.variants.map(({ id, quantity }) => ({
                    product_variant_id: id,
                    quantity,
                })),
            ),
            customer_name: isClient ? null : customerName.trim(),
            home_delivery: isClient ? homeDelivery : false,
            user_address_id: isClient && homeDelivery ? address : null,
        };

        router.post(orders.store(), data, {
            onSuccess() {
                clearCart();
                toast.success('¡Orden creada con éxito!');
            },
            onError(errors) {
                Object.values(errors).forEach((e) => toast.error(e));
            },
            onFinish() {
                setLoading(false);
            },
        });
    };

    return (
        <Card className="sticky top-24">
            <CardHeader className="pb-3">
                <CardTitle className="text-base font-bold">
                    Detalle del Cobro
                </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                    <div className="flex justify-between border-t pt-3 text-lg font-black">
                        <span>Total a Pagar:</span>
                        <span className="text-xl text-primary">
                            {formatMoney(totalCents)}
                        </span>
                    </div>
                </div>

                <Button
                    size="lg"
                    disabled={!canConfirm}
                    className="h-12 w-full gap-2 text-base font-bold"
                    onClick={handleSubmitOrder}
                >
                    <CheckCircle2 className="size-5" />
                    {loading ? 'Procesando...' : 'Confirmar y Pedir'}
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                    Al confirmar tu pedido, pasará de inmediato a cocina para su
                    preparación.
                </p>
            </CardContent>
        </Card>
    );
}
