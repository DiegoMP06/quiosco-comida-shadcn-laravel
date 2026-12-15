import MaskedEmail from "@/components/app/masked-email";
import { Badge } from "@/components/ui/badge";
import { Order } from "@/types/orders/orders";

type ScreenOrderItemProps = {
    order: Order;
    variant: "preparing" | "ready";
};

export default function ScreenOrderItem({
    order,
    variant,
}: ScreenOrderItemProps) {
    return variant === "preparing" ? (
        <div className="flex items-center justify-between gap-4 rounded-xl border bg-card/90 p-4 shadow-sm transition-all duration-300 motion-safe:animate-in motion-safe:zoom-in-95 motion-safe:fade-in sm:p-5">
            <div className="min-w-0 space-y-1">
                {order.code ? (
                    <div className="font-mono text-3xl font-black tracking-widest text-primary sm:text-4xl">
                        {order.code}
                    </div>
                ) : (
                    <div>
                        <div className="truncate text-xl font-black text-foreground sm:text-2xl">
                            {order.customer_name || order.user.name}
                        </div>

                        <MaskedEmail
                            email={order.user.email}
                            className="text-xs sm:text-sm"
                        />
                    </div>
                )}
            </div>

            <Badge
                variant="outline"
                className="shrink-0 border-amber-500/40 text-xs font-bold text-amber-700 sm:text-sm dark:text-amber-300"
            >
                {order.status === "preparing" ? "Preparando" : "En cola"}
            </Badge>
        </div>
    ) : (
        <div
            key={order.id}
            className="flex items-center justify-between gap-4 rounded-xl border-2 border-emerald-500/40 bg-card p-4 shadow-md ring-2 ring-emerald-500/10 transition-all duration-300 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-4 sm:p-5"
        >
            <div className="min-w-0 space-y-1">
                {order.code ? (
                    <div className="font-mono text-3xl font-black tracking-widest text-emerald-600 sm:text-4xl dark:text-emerald-400">
                        {order.code}
                    </div>
                ) : (
                    <div>
                        <div className="truncate text-xl font-black text-foreground sm:text-2xl">
                            {order.customer_name || order.user.email}
                        </div>

                        <MaskedEmail
                            email={order.user.email}
                            className="text-xs font-semibold text-emerald-600 sm:text-sm dark:text-emerald-400"
                        />
                    </div>
                )}
            </div>

            <Badge className="shrink-0 animate-pulse bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700 sm:text-sm">
                ¡Listo!
            </Badge>
        </div>
    );
}
