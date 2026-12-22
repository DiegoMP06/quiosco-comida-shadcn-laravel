import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import { admin } from '@/routes';
import { delivery, history, counter } from '@/routes/admin';
import users from '@/routes/admin/users';
import categories from '@/routes/product-categories';
import products from '@/routes/products';
import type { Auth, BreadcrumbItem, NavItem } from '@/types';
import { syncOfflineAccessForRole } from '@/lib/pwa';
import { usePage } from '@inertiajs/react';
import {
    ChefHat,
    History,
    LayoutDashboard,
    Store,
    Truck,
    Users,
    Utensils,
} from 'lucide-react';
import React, { useEffect } from 'react';

const defaultNavItems = [
    {
        title: 'Tablero',
        href: admin(),
        icon: LayoutDashboard,
    },
    {
        title: 'Mostrador',
        href: counter(),
        icon: Store,
    },
    {
        title: 'Delivery',
        href: delivery(),
        icon: Truck,
    },
    {
        title: 'Historial',
        href: history(),
        icon: History,
    },
];

const adminNavItems = [
    {
        title: 'Categorías',
        href: categories.index(),
        icon: Utensils,
    },
    {
        title: 'Productos',
        href: products.index(),
        icon: ChefHat,
    },
    {
        title: 'Usuarios',
        href: users.index(),
        icon: Users,
    },
];

export default function AdminLayout({
    breadcrumbs = [],
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
}) {
    const {
        auth: { user },
    } = usePage<{ auth: Auth }>().props;

    useEffect(() => {
        syncOfflineAccessForRole(user.role);
    }, [user.role]);

    const mainNavItems: NavItem[] = user.is_admin
        ? [...defaultNavItems, ...adminNavItems]
        : [...defaultNavItems];

    return (
        <AppLayoutTemplate
            breadcrumbs={breadcrumbs}
            mainNavItems={mainNavItems}
            footerNavItems={[]}
        >
            {children}
        </AppLayoutTemplate>
    );
}
