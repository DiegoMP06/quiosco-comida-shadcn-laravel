import { Pagination as PaginationType } from '@/types/pagination';
import {
    Pagination as PaginationBase,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';

type PaginationProps = {
    pagination: PaginationType;
};

export default function Pagination({
    pagination: {
        meta: { current_page, last_page },
    },
}: PaginationProps) {
    const links = Array.from({ length: last_page }, (_, i) => i + 1);

    const isCurrentPage = (page: number) => current_page === page;

    return last_page > 1 ? (
        <PaginationBase className="mt-20">
            <PaginationContent>
                {current_page > 1 && (
                    <PaginationItem>
                        <PaginationPrevious
                            text="Anterior"
                            href={`?page=${current_page - 1}`}
                        />
                    </PaginationItem>
                )}

                {last_page > 1 &&
                    links.map((link) => (
                        <PaginationItem key={link}>
                            <PaginationLink
                                href={`?page=${link}`}
                                isActive={isCurrentPage(link)}
                            >
                                {link}
                            </PaginationLink>
                        </PaginationItem>
                    ))}

                {last_page > 10 && (
                    <PaginationItem>
                        <PaginationEllipsis />
                    </PaginationItem>
                )}

                {current_page < last_page && (
                    <PaginationItem>
                        <PaginationNext
                            text="Siguiente"
                            href={`?page=${current_page + 1}`}
                        />
                    </PaginationItem>
                )}
            </PaginationContent>
        </PaginationBase>
    ) : null;
}
