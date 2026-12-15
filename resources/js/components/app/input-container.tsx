import { cn } from '@/lib/utils';
import { PropsWithChildren } from 'react';

type InputContainerProps = PropsWithChildren<{
    className?: string;
}>;

export default function InputContainer({
    children,
    className = '',
}: InputContainerProps) {
    return (
        <div className={cn('grid grid-cols-1 gap-2', className)}>
            {children}
        </div>
    );
}
