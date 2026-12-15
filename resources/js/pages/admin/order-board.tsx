import OrderBoardColumn from '@/components/admin/order-board/order-board-column';
import { ConnectionStatus } from '@/components/app/connection-status';
import Container from '@/components/dashboard/container';
import Header from '@/components/dashboard/header';
import { Button } from '@/components/ui/button';
import { OrderStatus } from '@/enums/order-status';
import { useReverbConnection } from '@/hooks/use-reverb-connection';
import echo from '@/lib/echo';
import { admin } from '@/routes';
import { board } from '@/routes/admin';
import { Order } from '@/types/orders/orders';
import { Head, router } from '@inertiajs/react';
import { CheckCircle, Clock, Flame, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

type OrderBoardProps = {
    orders: Order[];
};

export default function OrderBoardPage({ orders }: OrderBoardProps) {
    const [isRefreshing, setIsRefreshing] = useState(false);

    const handleReconnect = useCallback(() => {
        router.reload({
            only: ['orders'],
        });
    }, []);

    const { state: connectionState } = useReverbConnection(handleReconnect);

    useEffect(() => {
        if (!echo) return;

        const channel = echo.private('orders.admin');

        channel.listen('.order.admin.updated', () => {
            handleReconnect();
        });

        return () => {
            channel.stopListening('.order.admin.updated');
            echo.leave('orders.admin');
        };
    }, []);

    const handleRefresh = () => {
        if (isRefreshing) return;

        setIsRefreshing(true);
        router.reload({
            only: ['orders'],
            onFinish: () => {
                setIsRefreshing(false);
                toast.success('Tablero actualizado');
            },
        });
    };

    const { pendingOrders, preparingOrders, readyOrders } = useMemo(() => {
        const pending: Order[] = [];
        const preparing: Order[] = [];
        const ready: Order[] = [];

        for (const order of orders) {
            if (order.status === OrderStatus.Pending) {
                pending.push(order);
            } else if (order.status === OrderStatus.Preparing) {
                preparing.push(order);
            } else if (order.status === OrderStatus.Ready) {
                ready.push(order);
            }
        }

        return {
            pendingOrders: pending,
            preparingOrders: preparing,
            readyOrders: ready,
        };
    }, [orders]);

    return (
        <Container className="w-full max-w-7xl">
            <Head title="Tablero de Pedidos" />

            <Header
                title="Tablero de Preparación en Local"
                description="Control en vivo de las órdenes de consumo en mostrador y local."
                customBtn={
                    <div className="flex shrink-0 items-center gap-3">
                        <ConnectionStatus state={connectionState} />

                        <Button
                            variant="outline"
                            size="sm"
                            disabled={isRefreshing}
                            onClick={handleRefresh}
                            className="gap-2 font-semibold"
                        >
                            <RefreshCw
                                className={`size-4 ${isRefreshing ? 'animate-spin' : ''}`}
                            />
                            Actualizar Tablero
                        </Button>
                    </div>
                }
            />

            <div className="my-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
                <OrderBoardColumn
                    currentStatus={OrderStatus.Pending}
                    icon={<Clock className="size-5 text-amber-500" />}
                    title="Pendientes"
                    orders={pendingOrders}
                />

                <OrderBoardColumn
                    currentStatus={OrderStatus.Preparing}
                    icon={<Flame className="size-5 text-orange-500" />}
                    title="En Preparación"
                    orders={preparingOrders}
                />

                <OrderBoardColumn
                    currentStatus={OrderStatus.Ready}
                    icon={<CheckCircle className="size-5 text-emerald-500" />}
                    title="Listos para Entrega"
                    orders={readyOrders}
                />
            </div>
        </Container>
    );
}

OrderBoardPage.layout = {
    breadcrumbs: [
        { title: 'Administración', href: admin() },
        { title: 'Tablero de Pedidos', href: board() },
    ],
};
