import { Badge } from "@/components/ui/badge";
import { OrderStatus } from "@/enums/order-status";
import { Order } from "@/types/orders/orders";
import { ReactNode } from "react";
import OrderItem from "./order-item";

type OrderBoardColumnProps = {
    title: string;
    orders: Order[];
    icon: ReactNode;
    currentStatus: OrderStatus;
};

export default function OrderBoardColumn({
    icon,
    orders,
    title,
    currentStatus,
}: OrderBoardColumnProps) {
    return (
        <div className="flex min-h-150 flex-col space-y-4 rounded-xl border bg-muted/40 p-4">
            <div className="flex items-center justify-between border-b pb-2">
                <div className="flex items-center gap-2">
                    {icon}
                    <h3 className="text-sm font-bold text-foreground sm:text-base">
                        {title}
                    </h3>
                </div>
                <Badge variant="secondary" className="font-mono font-bold">
                    {orders.length}
                </Badge>
            </div>

            {orders.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center text-muted-foreground/60">
                    <p className="text-xs">No hay pedidos en esta etapa.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-3 overflow-y-auto">
                    {orders.map((order) => (
                        <OrderItem
                            key={order.id}
                            order={order}
                            currentStatus={currentStatus}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
