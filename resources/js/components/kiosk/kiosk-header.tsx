import { useCartHydrated } from "@/hooks/use-cart-hydrated";
import { checkout } from "@/routes";
import { orders } from "@/routes/client";
import { useCartStore } from "@/stores/cart";
import { Auth } from "@/types";
import { Link, usePage } from "@inertiajs/react";
import { ShoppingBag } from "lucide-react";
import { useMemo } from "react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

export default function KioskHeader() {
    const { auth } = usePage<{ auth: Auth }>().props;
    const order = useCartStore((state) => state.order);
    const getTotalCount = useCartStore((state) => state.getTotalCount);
    const hydrated = useCartHydrated();

    const cartCount = useMemo(() => getTotalCount(), [order]);

    return (
        <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
                <div className="flex items-center gap-3">
                    <div>
                        <h1 className="text-lg leading-tight font-bold">
                            Quiosco de Comida
                        </h1>
                        <p className="text-xs text-muted-foreground">
                            {auth.user
                                ? `Hola, ${auth.user.name}`
                                : "Pedido en local"}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {auth.user?.is_client && (
                        <Link
                            href={orders()}
                            className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:block"
                        >
                            Mis Pedidos
                        </Link>
                    )}

                    <Link href={checkout()}>
                        <Button variant="outline" className="relative gap-2">
                            <ShoppingBag className="size-4" />
                            <span className="hidden sm:inline">Carrito</span>

                            {hydrated && cartCount > 0 && (
                                <Badge className="ml-1 flex size-5 items-center justify-center rounded-full p-0 text-xs">
                                    {cartCount}
                                </Badge>
                            )}
                        </Button>
                    </Link>
                </div>
            </div>
        </header>
    );
}
