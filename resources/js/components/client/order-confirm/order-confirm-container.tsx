import StatusBadge from '@/components/app/status-badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMoney } from '@/lib/money';
import { Order } from '@/types/orders/orders';
import { Clock, MapPin, Store } from 'lucide-react';

type OrderConfirmContainerProps = {
    order: Order;
};

export default function OrderConfirmContainer({
    order,
}: OrderConfirmContainerProps) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b pb-3">
                <div>
                    <CardTitle className="text-base font-bold">
                        Detalles de la Orden
                    </CardTitle>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        {order.customer_name
                            ? `Cliente: ${order.customer_name}`
                            : ''}
                    </p>
                </div>
                <StatusBadge status={order.status} />
            </CardHeader>

            <CardContent className="space-y-4 pt-4">
                <div className="flex items-center gap-3 rounded-lg bg-muted/40 p-3 text-sm">
                    {order.home_delivery ? (
                        <>
                            <MapPin className="size-5 shrink-0 text-primary" />
                            <div>
                                <p className="font-bold">Entrega a Domicilio</p>
                                {order.address && (
                                    <p className="text-xs text-muted-foreground">
                                        {order.address.street}{' '}
                                        {order.address.number},{' '}
                                        {order.address.colony},{' '}
                                        {order.address.city}
                                    </p>
                                )}
                                {order.delivery_time != null && (
                                    <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-primary">
                                        <Clock className="size-3.5" />
                                        Tiempo estimado de entrega: ~
                                        {order.delivery_time} minutos
                                    </p>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            <Store className="size-5 shrink-0 text-primary" />
                            <div>
                                <p className="font-bold">Consumo en Local</p>
                                <p className="text-xs text-muted-foreground">
                                    Recoge tus alimentos en la barra de entrega
                                </p>
                            </div>
                        </>
                    )}
                </div>

                <div className="divide-y text-sm">
                    {order.items.map((item) => (
                        <div
                            key={item.id}
                            className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                        >
                            <div>
                                <p className="font-semibold">
                                    {item.pivot?.quantity}x {item.product?.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {item.name} • {formatMoney(item.price)}
                                </p>
                            </div>

                            <span className="font-bold">
                                {formatMoney(item.pivot?.subtotal || 0)}
                            </span>
                        </div>
                    ))}
                </div>

                <div className="flex items-center justify-between border-t pt-3 text-base font-black">
                    <span>Total Pagado:</span>
                    <span className="text-xl font-black text-primary">
                        {formatMoney(order.total)}
                    </span>
                </div>
            </CardContent>
        </Card>
    );
}
