import StatusBadge from '@/components/app/status-badge';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { OrderStatus } from '@/enums/order-status';
import { formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import React from 'react';

export interface OrderCardData {
    id: number;
    code?: string | null;
    customer_name?: string | null;
    status: OrderStatus | (string & {});
    total: number; // en centavos
    home_delivery: boolean;
    created_at?: string;
    items_count?: number;
}

interface OrderCardProps extends Omit<
    React.HTMLAttributes<HTMLDivElement>,
    'onSelect'
> {
    order: OrderCardData;
    onSelect?: (order: OrderCardData) => void;
    actions?: React.ReactNode;
}

export default function OrderCard({
    order,
    onSelect,
    actions,
    className,
    ...props
}: OrderCardProps) {
    return (
        <Card
            className={cn(
                'transition-shadow hover:shadow-md',
                onSelect && 'cursor-pointer',
                className,
            )}
            onClick={() => onSelect?.(order)}
            {...props}
        >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-base font-semibold">
                    {order.code
                        ? `Pedido #${order.code}`
                        : `Orden #${order.id}`}
                </CardTitle>
                <StatusBadge status={order.status} />
            </CardHeader>
            <CardContent className="space-y-1.5 pt-2">
                {order.customer_name && (
                    <p className="text-sm font-medium text-foreground">
                        {order.customer_name}
                    </p>
                )}
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>
                        {order.home_delivery ? 'A domicilio' : 'En local'}
                    </span>
                    <span className="font-bold text-foreground">
                        {formatMoney(order.total)}
                    </span>
                </div>
            </CardContent>
            {actions && (
                <CardFooter className="flex justify-end gap-2 border-t pt-2">
                    {actions}
                </CardFooter>
            )}
        </Card>
    );
}

export { OrderCard };
