import { EmptyState } from "@/components/app/empty-state";
import OrderItem from "@/components/client/orders/order-item";
import Container from "@/components/dashboard/container";
import Header from "@/components/dashboard/header";
import Pagination from "@/components/dashboard/pagination";
import { Button } from "@/components/ui/button";
import { kiosk } from "@/routes";
import { Order } from "@/types/orders/orders";
import { Pagination as PaginationType } from "@/types/pagination";
import { Head, Link } from "@inertiajs/react";
import {
    ShoppingBag,
    UtensilsCrossed
} from "lucide-react";

type OrdersPageProps = {
    orders: PaginationType<Order>;
};

export default function ClientOrders({ orders }: OrdersPageProps) {
    return (
        <Container>
            <Head title="Mis Pedidos" />

            <Header
                title="Mis Pedidos"
                description="Consulta el historial y seguimiento en tiempo real de tus pedidos."
                withBtn
                btnText="Nuevo Pedido"
                href={kiosk().url}
            />

            {orders.data.length === 0 ? (
                <EmptyState
                    icon={ShoppingBag}
                    title="No tienes pedidos registrados"
                    description="Aún no has realizado ninguna orden en nuestro quiosco. ¡Explora el menú y haz tu primer pedido!"
                    action={
                        <Link href={kiosk()}>
                            <Button className="gap-2 font-bold">
                                <UtensilsCrossed className="size-4" />
                                Ver Menú del Quiosco
                            </Button>
                        </Link>
                    }
                />
            ) : (
                <div className="grid grid-cols-1 gap-6 pt-10">
                    {orders.data.map((order) => (
                        <OrderItem order={order} key={order.id} />
                    ))}
                </div>
            )}

            <Pagination pagination={orders} />
        </Container>
    );
}
