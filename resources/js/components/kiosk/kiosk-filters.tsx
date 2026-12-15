import { useDashboardSearch } from "@/hooks/use-dashboard-search";
import { KioskFilters as KioskFiltersType } from "@/pages/client/kiosk";
import { kiosk } from "@/routes";
import { ProductCategory } from "@/types/products/categories";
import { SearchFilter } from "../filters/search-filter";
import { cn } from "@/lib/utils";
import ResetFilters from "../filters/reset-filters";

type KioskFiltersProps = {
    categories: ProductCategory[];
    filters: KioskFiltersType;
};

export default function KioskFilters({
    categories,
    filters,
}: KioskFiltersProps) {
    const {
        activeFilters,
        handleResetFilters,
        hasActiveFilters,
        handleSearch,
        updateFilters,
    } = useDashboardSearch({
        filters,
        url: kiosk().url,
    });

    return (
        <div className="max-w-7xl mx-auto my-6 px-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex scrollbar-none items-center gap-2 overflow-x-auto pb-2">
                {categories.map((cat) => {
                    const isSelected =
                        Number(activeFilters.category) === cat.id;
                    return (
                        <button
                            key={cat.id}
                            type="button"
                            onClick={() => updateFilters({ category: cat.id })}
                            className={cn(
                                `flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-base font-semibold transition-all`,
                                isSelected
                                    ? "bg-primary text-primary-foreground shadow-sm"
                                    : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
                            )}
                        >
                            <span className="size-6">
                                <img
                                    src={`/storage/${cat.icon}`}
                                    alt={cat.name}
                                    width={24}
                                    height={24}
                                    className="size-6 aspect-square"
                                />
                            </span>
                            <span>{cat.name}</span>
                        </button>
                    );
                })}
            </div>

            <SearchFilter
                value={activeFilters.search}
                onSearch={handleSearch}
                placeholder="Buscar producto..."
            />

            {hasActiveFilters && (
                <ResetFilters handleResetFilters={handleResetFilters} />
            )}
        </div>
    );
}
