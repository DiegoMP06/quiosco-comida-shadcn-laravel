import { Button } from "@/components/ui/button";
import { kiosk } from "@/routes";
import { Link } from "@inertiajs/react";
import { ArrowLeft, ShoppingBag } from "lucide-react";

export default function EmptyCheckout() {
    return (
        <div className="max-w-5xl mx-auto flex flex-col items-center justify-center px-4 py-24 text-center">
            <ShoppingBag className="mb-4 size-20 text-muted-foreground/40" />
            <h2 className="text-2xl font-bold">Tu carrito está vacío</h2>
            <p className="mt-2 max-w-sm text-muted-foreground">
                Explora nuestro quiosco y añade deliciosos platillos a tu
                pedido.
            </p>

            <Link href={kiosk()} className="mt-6">
                <Button className="gap-2">
                    <ArrowLeft className="size-4" />
                    Ir al Menú
                </Button>
            </Link>
        </div>
    );
}
