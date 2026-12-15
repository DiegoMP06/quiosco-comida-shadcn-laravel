import { Badge } from '@/components/ui/badge';
import { OrderStatus } from '@/enums/order-status';
import { Order } from '@/types/orders/orders';
import { CheckCircle2, Flame, Utensils } from 'lucide-react';
import ScreenOrderItem from './screen-order-item';

type ScreenContainerProps = {
    orders: Order[];
};

export default function ScreenContainer({ orders }: ScreenContainerProps) {
    const preparingOrders = orders.filter(
        (order) =>
            order.status === OrderStatus.Pending ||
            order.status === OrderStatus.Preparing,
    );

    const readyOrders = orders.filter(
        (order) => order.status === OrderStatus.Ready,
    );

    return (
        <main className="grid flex-1 grid-cols-1 items-stretch gap-6 overflow-hidden p-4 sm:p-6 md:grid-cols-2 lg:gap-8 lg:p-8">
            <section className="flex flex-col space-y-4 overflow-hidden rounded-2xl border-2 border-amber-500/20 bg-amber-500/5 p-4 shadow-xs sm:p-6 dark:bg-amber-950/20">
                <div className="flex items-center justify-between border-b border-amber-500/20 pb-3">
                    <div className="flex items-center gap-2.5">
                        <div className="rounded-lg bg-amber-500/10 p-2 text-amber-600 dark:text-amber-400">
                            <Flame className="size-6" />
                        </div>

                        <div>
                            <h2 className="text-xl font-black text-amber-900 sm:text-2xl dark:text-amber-200">
                                En Preparación
                            </h2>
                            <p className="text-xs font-medium text-muted-foreground">
                                Cocinando tu pedido con esmero
                            </p>
                        </div>
                    </div>

                    <Badge className="bg-amber-500 px-3 py-1 font-mono text-base font-black text-white hover:bg-amber-600">
                        {preparingOrders.length}
                    </Badge>
                </div>

                {preparingOrders.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed border-amber-500/20 p-8 text-center text-muted-foreground/50">
                        <Utensils className="mb-2 size-12 opacity-30" />

                        <p className="text-sm font-semibold">
                            No hay órdenes en cocina
                        </p>
                    </div>
                ) : (
                    <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                        {preparingOrders.map((order) => (
                            <ScreenOrderItem
                                order={order}
                                key={order.id}
                                variant="preparing"
                            />
                        ))}
                    </div>
                )}
            </section>

            <section className="flex flex-col space-y-4 overflow-hidden rounded-2xl border-2 border-emerald-500/20 bg-emerald-500/5 p-4 shadow-xs sm:p-6 dark:bg-emerald-950/20">
                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3">
                    <div className="flex items-center gap-2.5">
                        <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="size-6" />
                        </div>

                        <div>
                            <h2 className="text-xl font-black text-emerald-900 sm:text-2xl dark:text-emerald-200">
                                Listas para Retirar
                            </h2>
                            <p className="text-xs font-medium text-muted-foreground">
                                Pasa al mostrador a recoger tu pedido
                            </p>
                        </div>
                    </div>

                    <Badge className="bg-emerald-600 px-3 py-1 font-mono text-base font-black text-white hover:bg-emerald-700">
                        {readyOrders.length}
                    </Badge>
                </div>

                {readyOrders.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed border-emerald-500/20 p-8 text-center text-muted-foreground/50">
                        <CheckCircle2 className="mb-2 size-12 opacity-30" />
                        <p className="text-sm font-semibold">
                            Esperando pedidos listos...
                        </p>
                    </div>
                ) : (
                    <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                        {readyOrders.map((order) => (
                            <ScreenOrderItem
                                order={order}
                                key={order.id}
                                variant="ready"
                            />
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}
