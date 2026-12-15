import OrderItem from '@/components/admin/order-history/order-item';
import { EmptyState } from '@/components/app/empty-state';
import Container from '@/components/dashboard/container';
import Header from '@/components/dashboard/header';
import Pagination from '@/components/dashboard/pagination';
import { DateFilter } from '@/components/filters/date-filter';
import FiltersContainer from '@/components/filters/filters-container';
import ResetFilters from '@/components/filters/reset-filters';
import { SelectFilter } from '@/components/filters/select-filter';
import { Button } from '@/components/ui/button';
import { getOrderStatusLabel, OrderStatus } from '@/enums/order-status';
import { useDashboardSearch } from '@/hooks/use-dashboard-search';
import admin, { history } from '@/routes/admin';
import { SelectOption } from '@/types/forms';
import { Order } from '@/types/orders/orders';
import { Pagination as PaginationType } from '@/types/pagination';
import { Head } from '@inertiajs/react';
import { ShoppingBag } from 'lucide-react';

type OrderHistoryFilters = {
    date: string;
    status: string;
    is_delivery: string;
    search?: string;
};

type OrderHistoryProps = {
    orders: PaginationType<Order>;
    filters: OrderHistoryFilters;
};

export default function OrderHistoryPage({
    orders,
    filters,
}: OrderHistoryProps) {
    const {
        activeFilters,
        handleResetFilters,
        hasActiveFilters,
        updateFilters,
    } = useDashboardSearch({ filters, url: history().url });

    const orderStatusOptions = Object.values(OrderStatus).map(
        (status): SelectOption => ({
            label: getOrderStatusLabel(status),
            value: status,
        }),
    );

    const isDeliveryOptions: SelectOption[] = [
        { label: 'Consumo en Local', value: 'false' },
        { label: ' A Domicilio', value: 'true' },
    ];

    return (
        <Container>
            <Head title="Historial de Pedidos" />

            <Header
                title="Historial de Pedidos"
                description="Auditoría y registro completo de todas las órdenes atendidas."
            />

            <FiltersContainer>
                <DateFilter
                    value={activeFilters.date}
                    onChange={(date) => updateFilters({ date })}
                />

                <SelectFilter
                    options={orderStatusOptions}
                    value={activeFilters.status}
                    onChange={(status) => updateFilters({ status })}
                    placeholder="Estado de la Orden"
                    allLabel="Todos los Estados"
                />

                <SelectFilter
                    options={isDeliveryOptions}
                    value={activeFilters.is_delivery}
                    onChange={(is_delivery) => updateFilters({ is_delivery })}
                    placeholder="Tipo"
                    allLabel="Todos los tipos"
                />

                {hasActiveFilters && (
                    <ResetFilters handleResetFilters={handleResetFilters} />
                )}
            </FiltersContainer>

            {orders.data.length === 0 ? (
                <EmptyState
                    icon={ShoppingBag}
                    title="No se encontraron órdenes"
                    description={
                        hasActiveFilters
                            ? 'No hay pedidos que coincidan con los filtros seleccionados.'
                            : 'Aún no se han registrado órdenes en el sistema.'
                    }
                    action={
                        hasActiveFilters ? (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleResetFilters}
                            >
                                Restablecer Filtros
                            </Button>
                        ) : undefined
                    }
                />
            ) : (
                <div className="my-10 grid grid-cols-1 gap-6">
                    {orders.data.map((order) => (
                        <OrderItem key={order.id} order={order} />
                    ))}
                </div>
            )}

            <Pagination pagination={orders} />
        </Container>
    );
}

OrderHistoryPage.layout = {
    breadcrumbs: [
        { title: 'Administración', href: admin.board() },
        { title: 'Historial de Pedidos', href: '/admin/historial' },
    ],
};
