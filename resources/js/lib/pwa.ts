import { Role } from '@/enums/roles';
import {
    clearOfflineDeliveryOrders,
    markStaffOfflineAccess,
} from '@/lib/offline-orders';
import { router } from '@inertiajs/react';

type AuthPageProps = {
    auth?: {
        user?: {
            role?: string;
        } | null;
    } | null;
};

export function syncOfflineAccessForRole(role?: string | null): void {
    if (role === Role.Admin || role === Role.Employee) {
        markStaffOfflineAccess(true);
        return;
    }

    void clearOfflineDeliveryOrders().catch(() => {
        // Ignore IndexedDB cleanup errors in unsupported contexts
    });
}

export function registerServiceWorker(): void {
    if (typeof window === 'undefined') {
        return;
    }

    router.on('success', (event) => {
        const props = event.detail.page.props as AuthPageProps;
        syncOfflineAccessForRole(props.auth?.user?.role ?? null);
    });

    if (!('serviceWorker' in navigator)) {
        return;
    }

    window.addEventListener('load', () => {
        void navigator.serviceWorker.register('/sw.js').catch(() => {
            // Silently ignore registration errors in unsupported contexts
        });
    });
}
