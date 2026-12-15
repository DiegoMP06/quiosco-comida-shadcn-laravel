import ConfirmDialog from '@/components/app/confirm-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    getAllowedTransitions,
    getOrderStatusLabel,
    OrderStatus,
} from '@/enums/order-status';
import { formatDateTime } from '@/lib/date';
import { formatMoney } from '@/lib/money';
import orders from '@/routes/orders';
import { Order } from '@/types/orders/orders';
import { router } from '@inertiajs/react';
import {
    Ban,
    Check,
    ChevronRight,
    Clock,
    Download,
    ExternalLink,
    MapPin,
    Navigation,
    Phone,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { toast } from 'sonner';

type OrderItemProps = {
    order: Order;
    currentStatus: OrderStatus;
    homeDelivery?: boolean;
    isSavedOffline?: boolean;
    onSaveOffline?: (order: Order) => void;
    onRemoveOffline?: (orderId: number) => void;
};

export default function OrderItem({
    order,
    currentStatus,
    homeDelivery = false,
    isSavedOffline = false,
    onSaveOffline,
    onRemoveOffline,
}: OrderItemProps) {
    const [isCanceling, setIsCanceling] = useState(false);
    const [isPreparingDelivery, setIsPreparingDelivery] = useState(false);
    const [deliveryMinutes, setDeliveryMinutes] = useState(
        String(order.delivery_time ?? 35),
    );
    const [isLoading, setIsLoading] = useState(false);

    const availableTransitions = useMemo(
        () => getAllowedTransitions(homeDelivery)[currentStatus] ?? [],
        [currentStatus, homeDelivery],
    );

    const customerName =
        order.customer_name || order.user?.name || `Orden #${order.id}`;
    const customerPhone = order.user?.phone;

    const handleStatusTransition = (targetStatus: OrderStatus) => {
        if (isLoading) return;

        if (targetStatus === OrderStatus.Canceled) {
            setIsCanceling(true);
            return;
        }

        if (homeDelivery && targetStatus === OrderStatus.Preparing) {
            setDeliveryMinutes(String(order.delivery_time ?? 35));
            setIsPreparingDelivery(true);
            return;
        }

        setIsLoading(true);
        router.patch(
            orders.status.update({ id: order.id }),
            { status: targetStatus },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Estado actualizado correctamente');
                },
                onError: (errors) => {
                    const firstError = Object.values(errors)[0];
                    toast.error(
                        firstError ||
                            'Error al actualizar el estado de la orden',
                    );
                },
                onFinish: () => setIsLoading(false),
            },
        );
    };

    const handleConfirmDeliveryPrepare = (e: FormEvent) => {
        e.preventDefault();
        if (isLoading) return;

        const parsedMinutes = Number(deliveryMinutes);
        if (
            !Number.isInteger(parsedMinutes) ||
            parsedMinutes < 1 ||
            parsedMinutes > 240
        ) {
            toast.error(
                'Ingresa un tiempo estimado válido entre 1 y 240 minutos.',
            );
            return;
        }

        setIsLoading(true);
        router.patch(
            orders.status.update({ id: order.id }),
            {
                status: OrderStatus.Preparing,
                delivery_time: parsedMinutes,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsPreparingDelivery(false);
                    toast.success(
                        `Orden en preparación (entrega estimada: ${parsedMinutes} min)`,
                    );
                },
                onError: (errors) => {
                    const firstError = Object.values(errors)[0];
                    toast.error(
                        firstError ||
                            'Error al actualizar el estado de la orden',
                    );
                },
                onFinish: () => setIsLoading(false),
            },
        );
    };

    const handleConfirmCancel = () => {
        if (isLoading) return;

        setIsLoading(true);
        router.patch(
            orders.status.update({ id: order.id }),
            { status: OrderStatus.Canceled },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Orden cancelada correctamente');
                },
                onError: (errors) => {
                    const firstError = Object.values(errors)[0];
                    toast.error(firstError || 'Error al cancelar la orden');
                },
                onFinish: () => {
                    setIsCanceling(false);
                    setIsLoading(false);
                },
            },
        );
    };

    const itemsList = (
        <div className="divide-y divide-border/40">
            {order.items.map((item) => {
                const quantity = item.pivot?.quantity ?? 0;
                const unitPrice = item.pivot?.unit_price ?? item.price ?? 0;

                return (
                    <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 py-1.5"
                    >
                        <div className="flex min-w-0 items-center gap-1.5">
                            <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-bold">
                                {quantity}x
                            </span>
                            <span className="truncate font-medium">
                                {item.product?.name}
                            </span>
                            {item.name && (
                                <span className="shrink-0 text-[10px] text-muted-foreground">
                                    ({item.name})
                                </span>
                            )}
                        </div>
                        <span className="shrink-0 font-mono font-semibold">
                            {formatMoney(unitPrice * quantity)}
                        </span>
                    </div>
                );
            })}
        </div>
    );

    return (
        <>
            {homeDelivery ? (
                <Card className="flex flex-col justify-between overflow-hidden border shadow-sm">
                    <CardHeader className="space-y-2 p-4 pb-3">
                        <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                                <CardTitle className="truncate text-base font-bold text-foreground">
                                    {customerName}
                                </CardTitle>
                                <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <Clock className="size-3 shrink-0" />
                                    <span>
                                        Recibido:{' '}
                                        {formatDateTime(order.created_at)}
                                    </span>
                                </div>
                            </div>

                            <Badge variant="secondary" className="shrink-0">
                                {getOrderStatusLabel(currentStatus)}
                            </Badge>
                        </div>

                        {customerPhone ? (
                            <div className="flex items-center gap-2 rounded-md border border-primary/20 bg-primary/10 px-2.5 py-1.5 text-xs font-bold text-primary">
                                <Phone className="size-3.5 shrink-0" />
                                <a
                                    href={`tel:${customerPhone}`}
                                    className="tracking-wider hover:underline"
                                >
                                    {customerPhone}
                                </a>
                            </div>
                        ) : (
                            <div className="rounded bg-amber-500/10 px-2 py-1 text-[11px] text-amber-600 dark:text-amber-400">
                                Sin teléfono registrado
                            </div>
                        )}

                        {order.delivery_time != null && (
                            <div className="flex items-center gap-1.5 rounded-md bg-muted/60 px-2.5 py-1 text-xs font-medium text-muted-foreground">
                                <Clock className="size-3.5 shrink-0 text-primary" />
                                <span>
                                    Tiempo estimado:{' '}
                                    <strong className="text-foreground">
                                        {order.delivery_time} min
                                    </strong>
                                </span>
                            </div>
                        )}
                    </CardHeader>

                    <CardContent className="flex-1 space-y-3 p-4 text-xs">
                        {order.address && (
                            <div className="space-y-1.5 rounded-lg border bg-muted/40 p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex min-w-0 items-center gap-1 font-bold text-foreground">
                                        <MapPin className="size-3.5 shrink-0 text-primary" />
                                        <span className="truncate">
                                            {order.address.name}
                                        </span>
                                    </div>

                                    {order.address.lat != null &&
                                        order.address.lng != null && (
                                            <a
                                                href={`https://www.google.com/maps?q=${order.address.lat},${order.address.lng}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex shrink-0 items-center gap-0.5 text-[11px] text-primary hover:underline"
                                            >
                                                Abrir mapa
                                                <ExternalLink className="size-3" />
                                            </a>
                                        )}
                                </div>

                                <p className="leading-snug text-muted-foreground">
                                    {order.address.street}{' '}
                                    {order.address.number || 'S/N'},{' '}
                                    {order.address.colony}, {order.address.city}
                                </p>

                                {order.address.description && (
                                    <p className="border-t pt-1 text-[11px] text-muted-foreground/80 italic">
                                        Ref: {order.address.description}
                                    </p>
                                )}
                            </div>
                        )}

                        {itemsList}
                    </CardContent>

                    <CardFooter className="flex flex-col gap-3 border-t bg-muted/10 p-4 pt-3">
                        <div className="flex w-full items-center justify-between gap-2">
                            <div className="flex items-center gap-2 font-bold">
                                <span className="text-xs text-muted-foreground">
                                    Total a Cobrar:
                                </span>
                                <span className="font-mono text-base text-foreground">
                                    {formatMoney(order.total)}
                                </span>
                            </div>

                            {onSaveOffline && (
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={
                                        isSavedOffline ? 'secondary' : 'outline'
                                    }
                                    onClick={() =>
                                        isSavedOffline && onRemoveOffline
                                            ? onRemoveOffline(order.id)
                                            : onSaveOffline(order)
                                    }
                                    className="h-7 gap-1.5 px-2.5 text-xs font-semibold"
                                >
                                    {isSavedOffline ? (
                                        <>
                                            <Check className="size-3.5 text-emerald-600" />
                                            Guardada offline
                                        </>
                                    ) : (
                                        <>
                                            <Download className="size-3.5" />
                                            Guardar offline
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>

                        {availableTransitions.length > 0 && (
                            <div className="flex w-full flex-wrap items-center justify-end gap-2">
                                {availableTransitions.map((trans) => {
                                    const isCancel =
                                        trans === OrderStatus.Canceled;

                                    return (
                                        <Button
                                            key={trans}
                                            size="sm"
                                            variant={
                                                isCancel
                                                    ? 'destructive'
                                                    : 'default'
                                            }
                                            disabled={isLoading}
                                            className={`text-xs font-bold ${
                                                !isCancel
                                                    ? 'flex-1 gap-1.5'
                                                    : ''
                                            }`}
                                            onClick={() =>
                                                handleStatusTransition(trans)
                                            }
                                        >
                                            {isCancel ? (
                                                <Ban className="mr-1 size-3.5" />
                                            ) : (
                                                <Navigation className="size-3.5" />
                                            )}
                                            {getOrderStatusLabel(trans)}
                                        </Button>
                                    );
                                })}
                            </div>
                        )}
                    </CardFooter>
                </Card>
            ) : (
                <Card>
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2">
                                {order.code ? (
                                    <>
                                        <span className="shrink-0 font-mono text-sm font-black tracking-wider text-primary">
                                            {order.code}
                                        </span>
                                        {order.customer_name && (
                                            <span className="truncate text-xs font-semibold text-muted-foreground">
                                                • {order.customer_name}
                                            </span>
                                        )}
                                    </>
                                ) : (
                                    <span className="truncate text-sm font-bold">
                                        {customerName}
                                    </span>
                                )}
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                                <Clock className="size-3" />
                                <span>{formatDateTime(order.created_at)}</span>
                            </div>
                        </div>

                        {customerPhone && (
                            <div className="flex items-center gap-1 pt-0.5 text-[11px] text-muted-foreground">
                                <Phone className="size-3" />
                                <span>{customerPhone}</span>
                            </div>
                        )}
                    </CardHeader>

                    <CardContent className="space-y-2 p-3 text-xs">
                        {itemsList}

                        <div className="flex items-center justify-between border-t pt-2 text-xs font-bold">
                            <span className="text-muted-foreground">
                                Total:
                            </span>
                            <span className="font-mono text-sm text-foreground">
                                {formatMoney(order.total)}
                            </span>
                        </div>
                    </CardContent>

                    <CardFooter
                        className={`flex flex-wrap items-center gap-2 border-t px-3 py-2.5 ${
                            availableTransitions.length > 1
                                ? 'justify-between'
                                : 'justify-end'
                        }`}
                    >
                        {availableTransitions.map((trans) => {
                            const isCancel = trans === OrderStatus.Canceled;

                            return (
                                <Button
                                    key={trans}
                                    size="sm"
                                    variant={
                                        isCancel ? 'destructive' : 'default'
                                    }
                                    className={`h-7 px-2.5 text-xs font-bold ${
                                        !isCancel ? 'gap-1' : ''
                                    }`}
                                    disabled={isLoading}
                                    onClick={() =>
                                        handleStatusTransition(trans)
                                    }
                                >
                                    {isCancel ? (
                                        <Ban className="mr-1 size-3" />
                                    ) : (
                                        <ChevronRight className="size-3" />
                                    )}

                                    {getOrderStatusLabel(trans)}
                                </Button>
                            );
                        })}
                    </CardFooter>
                </Card>
            )}

            <ConfirmDialog
                open={isCanceling}
                onOpenChange={setIsCanceling}
                title="¿Cancelar este pedido?"
                description="La orden será marcada como cancelada y retirada de la línea de preparación. Esta acción no se puede revertir."
                confirmText="Sí, cancelar orden"
                variant="destructive"
                loading={isLoading}
                onConfirm={handleConfirmCancel}
            />

            <Dialog
                open={isPreparingDelivery}
                onOpenChange={setIsPreparingDelivery}
            >
                <DialogContent className="sm:max-w-md">
                    <form
                        onSubmit={handleConfirmDeliveryPrepare}
                        className="space-y-4"
                    >
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-base font-bold">
                                <Clock className="size-5 text-primary" />
                                Tiempo estimado de entrega
                            </DialogTitle>
                            <DialogDescription>
                                Indica cuántos minutos tardará aproximadamente
                                en llegar el pedido de{' '}
                                <span className="font-semibold text-foreground">
                                    {customerName}
                                </span>
                                .
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-2">
                            <Label
                                htmlFor={`delivery-time-${order.id}`}
                                className="text-xs font-semibold"
                            >
                                Tiempo estimado (minutos) *
                            </Label>
                            <Input
                                id={`delivery-time-${order.id}`}
                                type="number"
                                min={1}
                                max={240}
                                required
                                value={deliveryMinutes}
                                onChange={(e) =>
                                    setDeliveryMinutes(e.target.value)
                                }
                                placeholder="35"
                            />
                            <p className="text-[11px] text-muted-foreground">
                                Este tiempo será visible para el cliente en su
                                panel de pedidos.
                            </p>
                        </div>

                        <DialogFooter className="gap-2 sm:justify-end">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsPreparingDelivery(false)}
                                disabled={isLoading}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={isLoading}>
                                Pasar a Preparación
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
