import ProductItem from "@/components/admin/products/product-item";
import EmptyState from "@/components/app/empty-state";
import Container from "@/components/dashboard/container";
import Header from "@/components/dashboard/header";
import Pagination from "@/components/dashboard/pagination";
import { AvailabilityFilter } from "@/components/filters/availability-filter";
import FiltersContainer from "@/components/filters/filters-container";
import ResetFilters from "@/components/filters/reset-filters";
import { SearchFilter } from "@/components/filters/search-filter";
import { SelectFilter } from "@/components/filters/select-filter";
import { useDashboardSearch } from "@/hooks/use-dashboard-search";
import routes from "@/routes/products";
import { SelectOption } from "@/types/forms";
import { type Pagination as PaginationType } from "@/types/pagination";
import { ProductCategory } from "@/types/products/categories";
import { Product } from "@/types/products/products";
import { Head } from "@inertiajs/react";
import { ChefHat } from "lucide-react";

type ProductFilters = {
    search?: string;
    category?: string | number;
    available?: string | boolean;
};

type ProductPageProps = {
    products: PaginationType<Product>;
    categories: ProductCategory[];
    filters: ProductFilters;
};

export default function ProductsPage({
    categories,
    filters,
    products,
}: ProductPageProps) {
    const {
        activeFilters,
        handleResetFilters,
        handleSearch,
        hasActiveFilters,
        updateFilters,
    } = useDashboardSearch({ filters, url: routes.index().url });

    const categoriesOptions = categories.map(({ name, id }): SelectOption => ({
        label: name,
        value: id,
    }));

    return (
        <Container>
            <Head title="Productos" />

            <Header
                title="Productos"
                description="Aquí podrás administrar los productos."
                withBtn
                btnText="Crear Producto"
                href={routes.create().url}
            />

            <FiltersContainer>
                <SearchFilter
                    value={activeFilters.search}
                    onSearch={handleSearch}
                    placeholder="Buscar producto..."
                />

                <SelectFilter
                    options={categoriesOptions}
                    value={activeFilters.category}
                    onChange={(category) => updateFilters({ category })}
                />

                <AvailabilityFilter
                    value={activeFilters.available}
                    onChange={(available) => updateFilters({ available })}
                />

                {hasActiveFilters && (
                    <ResetFilters handleResetFilters={handleResetFilters} />
                )}
            </FiltersContainer>

            {products.data.length === 0 ? (
                <EmptyState
                    icon={ChefHat}
                    title="No se encontraron productos"
                    description={
                        hasActiveFilters
                            ? "No se encontraron productos con los filtros seleccionados"
                            : "No hay Productos Creados"
                    }
                />
            ) : (
                <div className="grid grid-cols-1 gap-4 pt-8 sm:grid-cols-2 lg:grid-cols-3">
                    {products.data.map((product) => (
                        <ProductItem key={product.id} product={product} />
                    ))}
                </div>
            )}

            <Pagination pagination={products} />
        </Container>
    );
}
