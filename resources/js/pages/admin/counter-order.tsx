import CounterOrderSidebar from '@/components/admin/counter-order/counter-order-sidebar';
import Container from '@/components/dashboard/container';
import Header from '@/components/dashboard/header';
import FiltersContainer from '@/components/filters/filters-container';
import ResetFilters from '@/components/filters/reset-filters';
import { SearchFilter } from '@/components/filters/search-filter';
import { SelectFilter } from '@/components/filters/select-filter';
import KioskItem from '@/components/kiosk/kiosk-item';
import { useDashboardSearch } from '@/hooks/use-dashboard-search';
import { admin } from '@/routes';
import { counter } from '@/routes/admin';
import { SelectOption } from '@/types/forms';
import { ProductCategory } from '@/types/products/categories';
import { Product } from '@/types/products/products';
import { Head } from '@inertiajs/react';

type CounterOrderFilters = {
    category?: number | string;
    search?: string;
};

type CounterOrderProps = {
    categories: ProductCategory[];
    filters: CounterOrderFilters;
    products: Product[];
};

export default function CounterOrderPage({
    categories,
    filters,
    products,
}: CounterOrderProps) {
    const {
        activeFilters,
        handleResetFilters,
        handleSearch,
        hasActiveFilters,
        updateFilters,
    } = useDashboardSearch({ filters, url: counter().url });

    const categoriesOptions = categories.map(({ name, id }): SelectOption => ({
        label: name,
        value: id,
    }));

    return (
        <Container className="w-full max-w-7xl">
            <Head title="Mostrador" />

            <Header
                title="Toma de Pedidos en Mostrador"
                description="Registra órdenes de consumo en local para clientes registrados o clientes sin cuenta."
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

                {hasActiveFilters && (
                    <ResetFilters handleResetFilters={handleResetFilters} />
                )}
            </FiltersContainer>

            <div className="my-10 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                    <div className="grid grid-cols-2 gap-3">
                        {products.map((product) => (
                            <KioskItem key={product.id} product={product} />
                        ))}
                    </div>
                </div>

                <CounterOrderSidebar />
            </div>
        </Container>
    );
}

CounterOrderPage.layout = {
    breadcrumbs: [
        { title: 'Administración', href: admin() },
        { title: 'Mostrador', href: counter() },
    ],
};
