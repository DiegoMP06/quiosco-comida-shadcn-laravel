import StatusBadge from '@/components/app/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { confirmation } from '@/routes/orders';
import { Order } from '@/types/orders/orders';
import { Link } from '@inertiajs/react';
import { Clock, ExternalLink, MapPin } from 'lucide-react';

type OrderItemProps = {
    order: Order;
};

export default function OrderItem({ order }: OrderItemProps) {
    return (
        <Card className="overflow-hidden border shadow-sm">
            <CardHeader className="bg-muted/40 pb-3">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <CardTitle className="text-lg font-bold">
                                Pedido {order.code}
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
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Clock className="size-3.5" />
                            <span>{formatDateTime(order.created_at)}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <StatusBadge status={order.status} />
                        <Link
                            href={confirmation({
                                id: order.id,
                            })}
                        >
                            <Button
                                size="sm"
                                variant="ghost"
                                className="gap-1 text-xs"
                            >
                                Detalles
                                <ExternalLink className="size-3" />
                            </Button>
                        </Link>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-3 pt-4">
                {order.home_delivery && order.delivery_time != null && (
                    <div className="flex items-center gap-2 rounded-md border border-primary/20 bg-primary/10 px-3 py-2 text-xs font-semibold text-primary">
                        <Clock className="size-4 shrink-0" />
                        <span>
                            Tiempo estimado de entrega:{' '}
                            <strong>~{order.delivery_time} minutos</strong>
                        </span>
                    </div>
                )}

                {order.home_delivery && order.address && (
                    <div className="flex items-start gap-2 rounded-md border bg-muted/20 p-2.5 text-xs text-muted-foreground">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                        <div>
                            <span className="font-semibold text-foreground">
                                {order.address.name}:
                            </span>{' '}
                            {order.address.street}{' '}
                            {order.address.number || 'S/N'},{' '}
                            {order.address.colony}, {order.address.city}
                        </div>
                    </div>
                )}

                <div className="divide-y divide-border/50 text-sm">
                    {order.items.map((item) => (
                        <div
                            key={item.id}
                            className="flex items-center justify-between gap-4 py-2"
                        >
                            <div className="flex min-w-0 items-center gap-2">
                                <span className="rounded bg-muted px-2 py-0.5 text-xs font-bold text-muted-foreground">
                                    {item.pivot?.quantity}x
                                </span>
                                <span className="truncate font-medium">
                                    {item.product?.name}
                                </span>
                                {item.name && (
                                    <span className="text-xs text-muted-foreground">
                                        ({item.name})
                                    </span>
                                )}
                            </div>
                            <span className="shrink-0 font-mono text-xs font-semibold">
                                {formatMoney(item.pivot?.subtotal || 0)}
                            </span>
                        </div>
                    ))}
                </div>
            </CardContent>

            <Separator />

            <CardFooter className="flex items-center justify-between bg-muted/20 py-3">
                <span className="text-xs font-medium text-muted-foreground">
                    {order.items.reduce(
                        (acc, i) => acc + (i.pivot?.quantity || 0),
                        0,
                    )}{' '}
                    productos
                </span>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                        Total:
                    </span>
                    <span className="text-base font-extrabold text-foreground">
                        {formatMoney(order.total)}
                    </span>
                </div>
            </CardFooter>
        </Card>
    );
}
