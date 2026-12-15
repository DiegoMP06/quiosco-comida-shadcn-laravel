import { Badge } from '@/components/ui/badge';
import { OrderStatus, getOrderStatusLabel } from '@/enums/order-status';
import { cn } from '@/lib/utils';
import React from 'react';

interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    status: OrderStatus | (string & {});
}

const STATUS_STYLES: Record<string, string> = {
    [OrderStatus.Pending]:
        'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
    [OrderStatus.Preparing]:
        'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300',
    [OrderStatus.Ready]:
        'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 font-semibold',
    [OrderStatus.Sent]:
        'border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-950/50 dark:text-purple-300',
    [OrderStatus.Complete]:
        'border-zinc-200 bg-zinc-100 text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
    [OrderStatus.Canceled]:
        'border-destructive/30 bg-destructive/10 text-destructive dark:bg-destructive/20',
};

export default function StatusBadge({
    status,
    className,
    ...props
}: StatusBadgeProps) {
    const label = getOrderStatusLabel(status);
    const style =
        STATUS_STYLES[status] ?? 'border-border bg-muted text-muted-foreground';

    return (
        <Badge
            variant="outline"
            className={cn(
                'rounded-full px-2.5 py-0.5 text-xs font-medium',
                style,
                className,
            )}
            {...props}
        >
            {label}
        </Badge>
    );
}

export { StatusBadge };
