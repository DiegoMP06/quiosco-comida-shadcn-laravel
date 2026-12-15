export const OrderStatus = {
    Pending: 'pending',
    Preparing: 'preparing',
    Ready: 'ready',
    Sent: 'sent',
    Complete: 'complete',
    Canceled: 'canceled',
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
    [OrderStatus.Pending]: 'Pendiente',
    [OrderStatus.Preparing]: 'En preparación',
    [OrderStatus.Ready]: 'Listo',
    [OrderStatus.Sent]: 'Enviado',
    [OrderStatus.Complete]: 'Completado',
    [OrderStatus.Canceled]: 'Cancelado',
};

export function getOrderStatusLabel(
    status: OrderStatus | (string & {}),
): string {
    return ORDER_STATUS_LABELS[status as OrderStatus] ?? status;
}

export const getAllowedTransitions = (homeDelivery: boolean) => ({
    [OrderStatus.Pending]: [OrderStatus.Preparing, OrderStatus.Canceled],
    [OrderStatus.Preparing]: homeDelivery
        ? [OrderStatus.Sent, OrderStatus.Canceled]
        : [OrderStatus.Ready, OrderStatus.Canceled],
    [OrderStatus.Ready]: homeDelivery ? [] : [OrderStatus.Complete],
    [OrderStatus.Sent]: homeDelivery ? [OrderStatus.Complete] : [],
    [OrderStatus.Complete]: [],
    [OrderStatus.Canceled]: [],
});
