import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";
import StatusBadge from "@/components/app/status-badge";
import Container from "@/components/dashboard/container";
import Header from "@/components/dashboard/header";
import Pagination from "@/components/dashboard/pagination";
import FiltersContainer from "@/components/filters/filters-container";
import ResetFilters from "@/components/filters/reset-filters";
import { SearchFilter } from "@/components/filters/search-filter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { OrderStatus } from "@/enums/order-status";
import { useDashboardSearch } from "@/hooks/use-dashboard-search";
import { formatMoney } from "@/lib/money";
import admin, { history } from "@/routes/admin";
import { Order } from "@/types/orders/orders";
import { Pagination as PaginationType } from "@/types/pagination";
import { Head, router } from "@inertiajs/react";
import { Calendar as CalendarIcon, FilterX, ShoppingBag } from "lucide-react";
import { useState } from "react";

type OrderHistoryFilters = {
    date: string;
    status: string;
    type: string;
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

    const [selectedDate, setSelectedDate] = useState<Date | undefined>(
        filters.date ? new Date(filters.date + "T12:00:00") : undefined,
    );
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);

    const applyFilters = (newFilters: {
        date?: string;
        status?: string;
        type?: string;
    }) => {
        const queryParams: Record<string, string> = {
            date:
                newFilters.date !== undefined ? newFilters.date : filters.date,
            status:
                newFilters.status !== undefined
                    ? newFilters.status
                    : filters.status,
            type:
                newFilters.type !== undefined ? newFilters.type : filters.type,
        };

        // Limpiar parámetros vacíos
        Object.keys(queryParams).forEach((key) => {
            if (!queryParams[key]) delete queryParams[key];
        });

        router.get("/admin/historial", queryParams, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleDateSelect = (date: Date | undefined) => {
        setSelectedDate(date);
        setIsCalendarOpen(false);

        if (date) {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const day = String(date.getDate()).padStart(2, "0");
            applyFilters({ date: `${year}-${month}-${day}` });
        } else {
            applyFilters({ date: "" });
        }
    };

    const handleClearFilters = () => {
        setSelectedDate(undefined);
        router.get(
            "/admin/historial",
            {},
            { preserveState: true, preserveScroll: true },
        );
    };

    const formatDate = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return new Intl.DateTimeFormat("es-MX", {
                dateStyle: "medium",
                timeStyle: "short",
            }).format(date);
        } catch {
            return dateString;
        }
    };

    return (
        <Container>
            <Head title="Historial de Pedidos" />

            <Header
                title="Historial de Pedidos"
                description="Auditoría y registro completo de todas las órdenes atendidas."
            />

            <FiltersContainer>
                {/*<SelectFilter
                    options={categoriesOptions}
                    value={activeFilters.category}
                    onChange={(category) => updateFilters({ category })}
                />*/}

                {hasActiveFilters && (
                    <ResetFilters handleResetFilters={handleResetFilters} />
                )}
            </FiltersContainer>

            <div className="container mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
                {/* Barra de Filtros */}
                <Card className="border bg-card/60 shadow-xs">
                    <CardContent className="flex flex-col justify-between gap-4 p-4 md:flex-row md:items-center">
                        <div className="flex flex-wrap items-center gap-3">
                            {/* Selector de Fecha con Calendar y Popover */}
                            <Popover
                                open={isCalendarOpen}
                                onOpenChange={setIsCalendarOpen}
                            >
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-9 min-w-[200px] justify-start gap-2 text-left font-normal"
                                    >
                                        <CalendarIcon className="size-4 text-primary" />
                                        {selectedDate ? (
                                            new Intl.DateTimeFormat("es-MX", {
                                                dateStyle: "medium",
                                            }).format(selectedDate)
                                        ) : (
                                            <span className="text-muted-foreground">
                                                Cualquier fecha
                                            </span>
                                        )}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent
                                    className="w-auto p-0"
                                    align="start"
                                >
                                    <Calendar
                                        mode="single"
                                        selected={selectedDate}
                                        onSelect={handleDateSelect}
                                    />
                                    {selectedDate && (
                                        <div className="border-t p-2 text-center">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="w-full text-xs"
                                                onClick={() =>
                                                    handleDateSelect(undefined)
                                                }
                                            >
                                                Limpiar fecha
                                            </Button>
                                        </div>
                                    )}
                                </PopoverContent>
                            </Popover>

                            {/* Filtro por Estado */}
                            <Select
                                value={filters.status || "all"}
                                onValueChange={(val) =>
                                    applyFilters({
                                        status: val === "all" ? "" : val,
                                    })
                                }
                            >
                                <SelectTrigger className="h-9 w-[180px] text-xs">
                                    <SelectValue placeholder="Estado: Todos" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Todos los estados
                                    </SelectItem>
                                    {Object.keys(OrderStatus).map((s) => (
                                        <SelectItem key={s} value={s}>
                                            {s}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {/* Filtro por Modalidad (Local / Delivery) */}
                            <Select
                                value={filters.type || "all"}
                                onValueChange={(val) =>
                                    applyFilters({
                                        type: val === "all" ? "" : val,
                                    })
                                }
                            >
                                <SelectTrigger className="h-9 w-[170px] text-xs">
                                    <SelectValue placeholder="Tipo: Todos" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Todos los tipos
                                    </SelectItem>
                                    <SelectItem value="local">
                                        Consumo en Local
                                    </SelectItem>
                                    <SelectItem value="delivery">
                                        A Domicilio
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {hasActiveFilters && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleClearFilters}
                                className="h-9 shrink-0 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                            >
                                <FilterX className="size-4" />
                                Limpiar Filtros
                            </Button>
                        )}
                    </CardContent>
                </Card>

                {/* Listado de Órdenes */}
                {orders.data.length === 0 ? (
                    <EmptyState
                        icon={ShoppingBag}
                        title="No se encontraron órdenes"
                        description={
                            hasActiveFilters
                                ? "No hay pedidos que coincidan con los filtros seleccionados."
                                : "Aún no se han registrado órdenes en el sistema."
                        }
                        action={
                            hasActiveFilters ? (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleClearFilters}
                                >
                                    Restablecer Filtros
                                </Button>
                            ) : undefined
                        }
                    />
                ) : (
                    <div className="space-y-4">
                        {orders.data.map((order) => (
                            <Card
                                key={order.id}
                                className="overflow-hidden border shadow-xs"
                            >
                                <CardHeader className="bg-muted/30 p-4 pb-3">
                                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <CardTitle className="text-base font-bold">
                                                    {order.code
                                                        ? `Pedido #${order.code}`
                                                        : `Orden #${order.id}`}
                                                </CardTitle>
                                                <Badge
                                                    variant={
                                                        order.home_delivery
                                                            ? "outline"
                                                            : "secondary"
                                                    }
                                                    className="text-xs"
                                                >
                                                    {order.home_delivery
                                                        ? "A domicilio"
                                                        : "En local"}
                                                </Badge>
                                            </div>

                                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <span className="font-semibold text-foreground">
                                                    {order.customer_name}
                                                </span>
                                                {order?.user?.phone && (
                                                    <span>
                                                        • Tel:{" "}
                                                        {order.user.phone}
                                                    </span>
                                                )}
                                                <span>
                                                    •{" "}
                                                    {formatDate(
                                                        order.created_at,
                                                    )}
                                                </span>
                                            </div>
                                        </div>

                                        <StatusBadge status={order.status} />
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-3 p-4 text-xs">
                                    <div className="divide-y divide-border/40">
                                        {order.items.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex items-center justify-between gap-2 py-1.5"
                                            >
                                                <div className="flex min-w-0 items-center gap-1.5">
                                                    <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-bold">
                                                        {item.pivot?.quantity}x
                                                    </span>
                                                    <span className="truncate font-medium">
                                                        {item.product?.name}
                                                    </span>
                                                    {item.name && (
                                                        <span className="text-[10px] text-muted-foreground">
                                                            ({item.name})
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="shrink-0 font-mono font-semibold">
                                                    {formatMoney(
                                                        item.price *
                                                            item.pivot!
                                                                .quantity,
                                                    )}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>

                                <Separator />

                                <CardFooter className="flex items-center justify-between bg-muted/10 p-3 px-4 font-bold">
                                    <span className="text-xs font-medium text-muted-foreground">
                                        {order.items.reduce(
                                            (total, item) =>
                                                total + item.pivot!.quantity,
                                            0,
                                        )}{" "}
                                        productos
                                    </span>

                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-muted-foreground">
                                            Total:
                                        </span>
                                        <span className="font-mono text-sm font-extrabold text-foreground">
                                            {formatMoney(order.total)}
                                        </span>
                                    </div>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            <Pagination pagination={orders} />
        </Container>
    );
}

OrderHistoryPage.layout = {
    breadcrumbs: [
        { title: "Administración", href: admin.board() },
        { title: "Historial de Pedidos", href: "/admin/historial" },
    ],
};
