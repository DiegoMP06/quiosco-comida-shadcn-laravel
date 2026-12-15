import CheckoutItem from "@/components/client/checkout/checkout-item";
import { Separator } from "@/components/ui/separator";
import { formatMoney } from "@/lib/money";
import { useCartStore } from "@/stores/cart";
import { ShoppingBag } from "lucide-react";
import { useMemo } from "react";

export default function OrderSummary() {
    const order = useCartStore((state) => state.order);
    const getTotalCents = useCartStore((state) => state.getTotalCents);

    const totalCents = useMemo(() => getTotalCents(), [order]);

    return (
        <>
            {order.length === 0 ? (
                <div className="space-y-1 py-8 text-center text-muted-foreground">
                    <ShoppingBag className="mx-auto size-8 opacity-30" />
                    <p className="text-xs">No hay productos en el ticket.</p>
                    <p className="text-[11px] text-muted-foreground/80">
                        Selecciona productos del catálogo a la izquierda.
                    </p>
                </div>
            ) : (
                <div className=" divide-y overflow-y-auto pr-1">
                    {order.map((item) => (
                        <CheckoutItem key={item.id} item={item} />
                    ))}
                </div>
            )}

            <Separator />

            <div className="flex items-center justify-between font-bold">
                <span className="text-sm">Total a Cobrar:</span>
                <span className="font-mono text-xl font-extrabold text-primary">
                    {formatMoney(totalCents)}
                </span>
            </div>
        </>
    );
}
