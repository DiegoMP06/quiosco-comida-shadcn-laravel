import { Button } from "@/components/ui/button";
import { CardHeader, CardTitle } from "@/components/ui/card";
import { useCartStore } from "@/stores/cart";
import { Store } from "lucide-react";
import React from "react";

export default function SidebarHeader() {
    const clearCart = useCartStore((state) => state.clearCart);
    const order = useCartStore((state) => state.order);

    return (
        <CardHeader className="flex flex-row items-center justify-between bg-muted/30 pb-3">
            <div className="flex items-center gap-2">
                <Store className="size-5 text-primary" />
                <CardTitle className="text-base font-bold">
                    Ticket de Mostrador
                </CardTitle>
            </div>

            {order.length > 0 && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearCart}
                    className="h-7 text-xs text-muted-foreground hover:text-destructive"
                >
                    Limpiar
                </Button>
            )}
        </CardHeader>
    );
}
