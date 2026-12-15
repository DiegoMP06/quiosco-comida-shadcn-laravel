import { router } from "@inertiajs/react";
import { useCallback, useMemo } from "react";

type FilterPrimitive = string | number | boolean | null | undefined;

export type UseDashboardSearchParams<T extends { search?: string }> = {
    url: string;
    filters: T;
};

export type UseDashboardSearchReturn<T extends { search?: string }> = {
    activeFilters: T;
    updateFilters: (patch: Partial<T>) => void;
    handleSearch: (search: string) => void;
    handleResetFilters: () => void;
    hasActiveFilters: boolean;
};

export function useDashboardSearch<T extends { search?: string }>({
    url,
    filters,
}: UseDashboardSearchParams<T>): UseDashboardSearchReturn<T> {
    const activeFilters = useMemo<T>(
        () => (Array.isArray(filters) ? ({} as T) : filters),
        [filters],
    );

    const updateFilters = useCallback(
        (patch: Partial<T>) => {
            const merged = { ...activeFilters, ...patch } as Record<
                string,
                FilterPrimitive
            >;

            const cleanQuery = Object.fromEntries(
                Object.entries(merged).filter(
                    (entry): entry is [string, string | number | boolean] =>
                        entry[1] !== undefined &&
                        entry[1] !== null &&
                        entry[1] !== "",
                ),
            );

            router.get(url, cleanQuery, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        },
        [activeFilters, url],
    );

    const handleSearch = useCallback(
        (search: string) => updateFilters({ search } as unknown as Partial<T>),
        [updateFilters],
    );

    const handleResetFilters = useCallback(() => {
        router.get(
            url,
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }, [url]);

    const hasActiveFilters = useMemo(
        () =>
            Object.values(activeFilters).some(
                (val) => val !== undefined && val !== null && val !== "",
            ),
        [activeFilters],
    );

    return {
        activeFilters,
        updateFilters,
        handleSearch,
        handleResetFilters,
        hasActiveFilters,
    };
}
