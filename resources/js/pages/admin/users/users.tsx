import UserItem from "@/components/admin/users/user-item";
import { EmptyState } from "@/components/app/empty-state";
import Container from "@/components/dashboard/container";
import Header from "@/components/dashboard/header";
import Pagination from "@/components/dashboard/pagination";
import FiltersContainer from "@/components/filters/filters-container";
import ResetFilters from "@/components/filters/reset-filters";
import { SearchFilter } from "@/components/filters/search-filter";
import { SelectFilter } from "@/components/filters/select-filter";
import { useDashboardSearch } from "@/hooks/use-dashboard-search";
import { admin } from "@/routes";
import routes from "@/routes/admin/users";
import { UserDetails } from "@/types";
import { SelectOption } from "@/types/forms";
import { Pagination as PaginationType } from "@/types/pagination";
import { Head } from "@inertiajs/react";
import { Users } from "lucide-react";

type UserFilters = {
    search?: string;
    role?: string;
    status?: string;
};

type UsersIndexProps = {
    users: PaginationType<UserDetails>;
    filters: UserFilters;
    roles: SelectOption[];
    statuses: SelectOption[];
};

export default function UsersPage({
    users,
    filters,
    roles,
    statuses,
}: UsersIndexProps) {
    const {
        activeFilters,
        handleResetFilters,
        handleSearch,
        updateFilters,
        hasActiveFilters,
    } = useDashboardSearch({ filters, url: routes.index().url });

    return (
        <Container>
            <Head title="Gestión de Usuarios" />

            <Header
                title="Administración de Usuarios"
                description="Consulta y administra los permisos, bloqueos y suspensiones de las cuentas."
            />

            <FiltersContainer>
                <SearchFilter
                    value={activeFilters.search}
                    onSearch={handleSearch}
                    placeholder="Buscar usuario..."
                />

                <SelectFilter
                    options={roles}
                    value={activeFilters.role}
                    onChange={(role) => updateFilters({ role })}
                    allLabel="Todos los Roles"
                    placeholder="Rol del Usuario"
                />

                <SelectFilter
                    options={statuses}
                    value={activeFilters.status}
                    onChange={(status) => updateFilters({ status })}
                    allLabel="Todos los Estados"
                    placeholder="Estado del Usuario"
                />

                {hasActiveFilters && (
                    <ResetFilters handleResetFilters={handleResetFilters} />
                )}
            </FiltersContainer>

            {users.data.length === 0 ? (
                <EmptyState
                    icon={Users}
                    title="No se encontraron usuarios"
                    description="No hay cuentas que coincidan con los criterios de búsqueda o filtros seleccionados."
                />
            ) : (
                <div className="space-y-3 my-10">
                    {users.data.map((user) => (
                        <UserItem key={user.id} user={user} />
                    ))}

                    <Pagination pagination={users} />
                </div>
            )}
        </Container>
    );
}

UsersPage.layout = {
    breadcrumbs: [
        { title: "Administración", href: admin() },
        { title: "Usuarios", href: routes.index() },
    ],
};
