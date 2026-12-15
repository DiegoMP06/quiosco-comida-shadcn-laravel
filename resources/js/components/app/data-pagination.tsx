import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';
import { cn } from '@/lib/utils';
import React from 'react';

export interface PaginationLinkItem {
    url: string | null;
    label: string;
    active: boolean;
}

interface DataPaginationProps {
    links: PaginationLinkItem[];
    from?: number | null;
    to?: number | null;
    total?: number | null;
    className?: string;
}

export default function DataPagination({
    links,
    from,
    to,
    total,
    className,
}: DataPaginationProps) {
    if (!links || links.length <= 3) {
        return null;
    }

    return (
        <div
            className={cn(
                'flex flex-col items-center justify-between gap-4 py-4 sm:flex-row',
                className,
            )}
        >
            {total !== undefined && total !== null && (
                <p className="order-2 text-sm text-muted-foreground sm:order-1">
                    Mostrando{' '}
                    <span className="font-medium text-foreground">
                        {from ?? 0}
                    </span>{' '}
                    a{' '}
                    <span className="font-medium text-foreground">
                        {to ?? 0}
                    </span>{' '}
                    de{' '}
                    <span className="font-medium text-foreground">{total}</span>{' '}
                    resultados
                </p>
            )}

            <Pagination className="order-1 mx-0 w-auto sm:order-2">
                <PaginationContent>
                    {links.map((link, index) => {
                        const isPrevious = index === 0;
                        const isNext = index === links.length - 1;
                        const label = link.label
                            .replace('&laquo;', '')
                            .replace('&raquo;', '')
                            .trim();

                        if (label === '...') {
                            return (
                                <PaginationItem key={index}>
                                    <PaginationEllipsis />
                                </PaginationItem>
                            );
                        }

                        if (isPrevious) {
                            return (
                                <PaginationItem key={index}>
                                    <PaginationPrevious
                                        href={link.url ?? '#'}
                                        className={cn(
                                            !link.url &&
                                                'pointer-events-none opacity-50',
                                        )}
                                    >
                                        Anterior
                                    </PaginationPrevious>
                                </PaginationItem>
                            );
                        }

                        if (isNext) {
                            return (
                                <PaginationItem key={index}>
                                    <PaginationNext
                                        href={link.url ?? '#'}
                                        className={cn(
                                            !link.url &&
                                                'pointer-events-none opacity-50',
                                        )}
                                    >
                                        Siguiente
                                    </PaginationNext>
                                </PaginationItem>
                            );
                        }

                        return (
                            <PaginationItem key={index}>
                                <PaginationLink
                                    href={link.url ?? '#'}
                                    isActive={link.active}
                                    className={cn(
                                        !link.url &&
                                            'pointer-events-none opacity-50',
                                    )}
                                >
                                    {label}
                                </PaginationLink>
                            </PaginationItem>
                        );
                    })}
                </PaginationContent>
            </Pagination>
        </div>
    );
}

export { DataPagination };
