import { Button } from "@/components/ui/button";
import { CardFooter } from "@/components/ui/card";
import { useCartStore } from "@/stores/cart";
import { StoreOrder } from "@/types/kiosk/order";
import { Store } from "lucide-react";
import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import { router } from "@inertiajs/react";
import counter from "@/routes/orders/counter";

export default function SidebarFooter() {
    const { customerId, order, customerName, clearCart } = useCartStore();
    const [loading, setLoading] = useState(false);

    const isClient = customerId ? true : false;

    const canConfirm = useMemo(() => {
        if (loading || order.length === 0) return false;

        if (!isClient) {
            return customerName.trim().length > 0;
        }
        return true;
    }, [loading, order.length, isClient, customerName, customerId]);

    const handleSubmitOrder = async () => {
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
            home_delivery: false,
            user_address_id: null,
            customer_id: customerId || undefined,
        };

        router.post(counter.store(), data, {
            onSuccess() {
                clearCart();
                toast.success("¡Orden de mostrador registrada con éxito!");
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
        <CardFooter className="border-t bg-muted/20 p-4">
            <Button
                className="h-10 w-full gap-2 font-bold"
                disabled={!canConfirm}
                onClick={handleSubmitOrder}
            >
                <Store className="size-4" />
                {loading ? "Procesando..." : "Crear Orden de Mostrador"}
            </Button>
        </CardFooter>
    );
}
