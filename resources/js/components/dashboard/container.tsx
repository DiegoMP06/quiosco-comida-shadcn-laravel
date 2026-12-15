import { cn } from '@/lib/utils';
import React, { PropsWithChildren } from 'react';

type ContainerProps = PropsWithChildren<{
    className?: string;
}>;

export default function Container({
    className = '',
    children,
}: ContainerProps) {
    return (
        <div className={cn('mx-auto w-full max-w-5xl px-4 py-10', className)}>
            {children}
        </div>
    );
}
