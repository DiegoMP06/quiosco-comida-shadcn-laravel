import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import { kiosk } from '@/routes';
import { orders } from '@/routes/client';
import userAddresses from '@/routes/user-addresses';
import type { Auth, BreadcrumbItem, NavItem } from '@/types';
import { usePage } from '@inertiajs/react';
import { MapPin, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import type React from 'react';

export default function AppLayout({
    breadcrumbs = [],
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
}) {
    const { auth } = usePage<{ auth: Auth | null }>().props;

    const mainNavItems: NavItem[] = auth?.user
        ? [
              {
                  title: 'Quiosco',
                  href: kiosk(),
                  icon: UtensilsCrossed,
              },
              {
                  title: 'Mis Pedidos',
                  href: orders(),
                  icon: ShoppingBag,
              },
              {
                  title: 'Mis Direcciones',
                  href: userAddresses.index(),
                  icon: MapPin,
              },
          ]
        : [];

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
