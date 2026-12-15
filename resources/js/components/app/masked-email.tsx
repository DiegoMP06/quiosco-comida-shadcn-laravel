import { cn } from '@/lib/utils';
import React from 'react';

interface MaskedEmailProps extends React.HTMLAttributes<HTMLSpanElement> {
    email: string | null | undefined;
}

export default function MaskedEmail({
    email,
    className,
    ...props
}: MaskedEmailProps) {
    if (!email) {
        return null;
    }

    return (
        <span
            className={cn(
                'font-mono text-sm tracking-tight text-muted-foreground',
                className,
            )}
            title={email}
            {...props}
        >
            {email}
        </span>
    );
}

export { MaskedEmail };
