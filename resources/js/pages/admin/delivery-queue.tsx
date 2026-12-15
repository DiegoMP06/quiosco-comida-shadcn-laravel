import { ConnectionStatus } from "@/components/app/connection-status";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";
import StatusBadge from "@/components/app/status-badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { useReverbConnection } from "@/hooks/use-reverb-connection";
import AppLayout from "@/layouts/app-layout";
import echo from "@/lib/echo";
import { formatMoney } from "@/lib/money";
import { Head, router } from "@inertiajs/react";
import {
    Ban,
    Clock,
    ExternalLink,
    MapPin,
    Navigation,
    Phone,
    RefreshCw,
    Truck,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { admin } from "@/routes";
import { delivery } from "@/routes/admin";
import { Order } from "@/types/orders/orders";
import Container from "@/components/dashboard/container";
import Header from "@/components/dashboard/header";
import OrderItem from "@/components/admin/order-board/order-item";
import { OrderStatus } from "@/enums/order-status";

type DeliveryQueueProps = {
    orders: Order[];
};

export default function DeliveryQueuePage({ orders }: DeliveryQueueProps) {
    const [isRefreshing, setIsRefreshing] = useState(false);

    const handleReconnect = useCallback(() => {
        router.reload({
            only: ["orders"],
        });
    }, []);

    const { state: connectionState } = useReverbConnection(handleReconnect);

    useEffect(() => {
        const channel = echo.private("orders.admin");

        channel.listen(".order.admin.updated", () => {
            handleReconnect();
        });

        return () => {
            channel.stopListening(".order.admin.updated");
            echo.leaveChannel("orders.admin");
        };
    }, []);

    const handleRefresh = () => {
        setIsRefreshing(true);
        router.reload({
            only: ["orders"],
            onFinish: () => {
                setIsRefreshing(false);
                toast.success("Cola de delivery actualizada");
            },
        });
    };

    return (
        <Container className="w-full max-w-7xl">
            <Head title="Cola de Delivery" />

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
                                className={`size-4 ${isRefreshing ? "animate-spin" : ""}`}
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
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 my-10">
                    {orders.map((order) => (
                        <OrderItem
                            currentStatus={order.status}
                            key={order.id}
                            order={order}
                            homeDelivery
                        />
                    ))}
                </div>
            )}
        </Container>
    );
}

DeliveryQueuePage.layout = {
    breadcrumbs: [
        { title: "Administración", href: admin() },
        { title: "Cola de Delivery", href: delivery() },
    ],
};
