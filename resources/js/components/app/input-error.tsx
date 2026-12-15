import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export default function InputError({
    message,
    className = '',
    ...props
}: HTMLAttributes<HTMLParagraphElement> & { message?: string }) {
    return message ? (
        <p
            {...props}
            className={cn(
                'rounded border-l-8 border-red-700 bg-red-200 py-2 pr-4 pl-8 text-xs font-black text-red-700 uppercase',
                className,
            )}
        >
            {message}
        </p>
    ) : null;
}
