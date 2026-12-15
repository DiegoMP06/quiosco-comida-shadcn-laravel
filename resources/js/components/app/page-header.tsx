import { cn } from '@/lib/utils';
import React from 'react';

interface PageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
    title: string;
    description?: string;
    actions?: React.ReactNode;
}

export default function PageHeader({
    title,
    description,
    actions,
    className,
    children,
    ...props
}: PageHeaderProps) {
    return (
        <div
            className={cn(
                'flex flex-col gap-4 pb-6 sm:flex-row sm:items-center sm:justify-between',
                className,
            )}
            {...props}
        >
            <div className="space-y-1">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {title}
                </h1>
                {description && (
                    <p className="text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>

            {(actions || children) && (
                <div className="flex flex-wrap items-center gap-2">
                    {actions}
                    {children}
                </div>
            )}
        </div>
    );
}

export { PageHeader };
