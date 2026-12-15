import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';
import React from 'react';

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
    icon?: LucideIcon;
    title: string;
    description?: string;
    action?: React.ReactNode;
}

export default function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    className,
    children,
    ...props
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                'flex animate-in flex-col items-center justify-center rounded-lg border border-dashed border-border p-8 text-center fade-in-50 my-20',
                className,
            )}
            {...props}
        >
            {Icon && (
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
            )}
            <h3 className="text-lg font-semibold text-foreground">{title}</h3>
            {description && (
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    {description}
                </p>
            )}
            {(action || children) && (
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                    {action}
                    {children}
                </div>
            )}
        </div>
    );
}

export { EmptyState };
