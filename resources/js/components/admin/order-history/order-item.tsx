import StatusBadge from '@/components/app/status-badge';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { formatDateTime } from '@/lib/date';
import { formatMoney } from '@/lib/money';
import { Order } from '@/types/orders/orders';
import React from 'react';

type OrderItemProps = {
    order: Order;
};

export default function OrderItem({ order }: OrderItemProps) {
    return (
        <Card className="overflow-hidden border shadow-xs">
            <CardHeader className="bg-muted/30 p-4 pb-3">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <CardTitle className="text-base font-bold">
                                {order.code
                                    ? `Pedido ${order.code}`
                                    : `Orden #${order.id}`}
                            </CardTitle>
                            <Badge
                                variant={
                                    order.home_delivery
                                        ? 'outline'
                                        : 'secondary'
                                }
                                className="text-xs"
                            >
                                {order.home_delivery
                                    ? 'A domicilio'
                                    : 'En local'}
                            </Badge>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="font-semibold text-foreground">
                                {order.customer_name}
                            </span>
                            {order?.user?.phone && (
                                <span>• Tel: {order.user.phone}</span>
                            )}
                            <span>• {formatDateTime(order.created_at)}</span>
                        </div>
                    </div>

                    <StatusBadge status={order.status} />
                </div>
            </CardHeader>

            <CardContent className="space-y-3 p-4 text-xs">
                <div className="divide-y divide-border/40">
                    {order.items.map((item) => (
                        <div
                            key={item.id}
                            className="flex items-center justify-between gap-2 py-1.5"
                        >
                            <div className="flex min-w-0 items-center gap-1.5">
                                <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-bold">
                                    {item.pivot?.quantity}x
                                </span>
                                <span className="truncate font-medium">
                                    {item.product?.name}
                                </span>
                                {item.name && (
                                    <span className="text-[10px] text-muted-foreground">
                                        ({item.name})
                                    </span>
                                )}
                            </div>
                            <span className="shrink-0 font-mono font-semibold">
                                {formatMoney(item.price * item.pivot!.quantity)}
                            </span>
                        </div>
                    ))}
                </div>
            </CardContent>

            <Separator />

            <CardFooter className="flex items-center justify-between bg-muted/10 p-3 px-4 font-bold">
                <span className="text-xs font-medium text-muted-foreground">
                    {order.items.reduce(
                        (total, item) => total + item.pivot!.quantity,
                        0,
                    )}{' '}
                    productos
                </span>

                <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                        Total:
                    </span>
                    <span className="font-mono text-sm font-extrabold text-foreground">
                        {formatMoney(order.total)}
                    </span>
                </div>
            </CardFooter>
        </Card>
    );
}
