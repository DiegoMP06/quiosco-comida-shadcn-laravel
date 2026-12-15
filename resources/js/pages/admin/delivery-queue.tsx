import OfflineOrdersSheet from '@/components/admin/delivery-queue/offline-orders-sheet';
import OrderItem from '@/components/admin/order-board/order-item';
import { ConnectionStatus } from '@/components/app/connection-status';
import { EmptyState } from '@/components/app/empty-state';
import Container from '@/components/dashboard/container';
import Header from '@/components/dashboard/header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useOfflineDeliveryOrders } from '@/hooks/use-offline-delivery-orders';
import { useReverbConnection } from '@/hooks/use-reverb-connection';
import echo from '@/lib/echo';
import { admin } from '@/routes';
import { delivery } from '@/routes/admin';
import { Order } from '@/types/orders/orders';
import { Head, router } from '@inertiajs/react';
import { HardDriveDownload, RefreshCw, Truck, WifiOff } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

type DeliveryQueueProps = {
    orders: Order[];
};

export default function DeliveryQueuePage({ orders }: DeliveryQueueProps) {
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isOfflineSheetOpen, setIsOfflineSheetOpen] = useState(false);

    const { savedOrders, savedOrderIds, isOnline, saveOrder, removeOrder } =
        useOfflineDeliveryOrders();

    const handleReconnect = useCallback(() => {
        router.reload({
            only: ['orders'],
        });
    }, []);

    const { state: connectionState } = useReverbConnection(handleReconnect);

    useEffect(() => {
        const channel = echo.private('orders.admin');

        channel.listen('.order.admin.updated', () => {
            handleReconnect();
        });

        return () => {
            channel.stopListening('.order.admin.updated');
            echo.leaveChannel('orders.admin');
        };
    }, []);

    const handleRefresh = () => {
        setIsRefreshing(true);
        router.reload({
            only: ['orders'],
            onFinish: () => {
                setIsRefreshing(false);
                toast.success('Cola de delivery actualizada');
            },
        });
    };

    return (
        <Container className="w-full max-w-7xl">
            <Head title="Cola de Delivery" />

            <Header
                title="Cola de Delivery"
                description="Control en vivo de los pedidos con entrega a domicilio y respaldo offline."
                customBtn={
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {!isOnline && (
                            <Badge
                                variant="destructive"
                                className="gap-1 text-xs"
                            >
                                <WifiOff className="size-3.5" />
                                Sin conexión
                            </Badge>
                        )}

                        <ConnectionStatus state={connectionState} />

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setIsOfflineSheetOpen(true)}
                            className="gap-2 font-semibold"
                        >
                            <HardDriveDownload className="size-4" />
                            Entregas guardadas ({savedOrders.length})
                        </Button>

                        <Button
                            variant="outline"
                            size="sm"
                            disabled={isRefreshing || !isOnline}
                            onClick={handleRefresh}
                            className="gap-2 font-semibold"
                        >
                            <RefreshCw
                                className={`size-4 ${isRefreshing ? 'animate-spin' : ''}`}
                            />
                            Actualizar Cola
                        </Button>
                    </div>
                }
            />

            {orders.length === 0 ? (
                <EmptyState
                    icon={Truck}
                    title="No hay pedidos a domicilio activos"
                    description="Todos los pedidos de entrega a domicilio han sido completados o no hay solicitudes pendientes en este momento."
                />
            ) : (
                <div className="my-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {orders.map((order) => (
                        <OrderItem
                            currentStatus={order.status}
                            key={order.id}
                            order={order}
                            homeDelivery
                            isSavedOffline={savedOrderIds.has(order.id)}
                            onSaveOffline={saveOrder}
                            onRemoveOffline={removeOrder}
                        />
                    ))}
                </div>
            )}

            <OfflineOrdersSheet
                open={isOfflineSheetOpen}
                onOpenChange={setIsOfflineSheetOpen}
                orders={savedOrders}
                isOnline={isOnline}
                onRemove={removeOrder}
            />
        </Container>
    );
}

DeliveryQueuePage.layout = {
    breadcrumbs: [
        { title: 'Administración', href: admin() },
        { title: 'Cola de Delivery', href: delivery() },
    ],
};
