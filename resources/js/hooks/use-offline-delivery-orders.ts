import {
    getOfflineDeliveryOrders,
    OfflineDeliveryOrder,
    removeOfflineDeliveryOrder,
    saveDeliveryOrderOffline,
} from '@/lib/offline-orders';
import { Order } from '@/types/orders/orders';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

export function useOfflineDeliveryOrders() {
    const [savedOrders, setSavedOrders] = useState<OfflineDeliveryOrder[]>([]);
    const [isOnline, setIsOnline] = useState<boolean>(() =>
        typeof navigator !== 'undefined' ? navigator.onLine : true,
    );

    const refresh = useCallback(async () => {
        try {
            const orders = await getOfflineDeliveryOrders();
            setSavedOrders(orders);
        } catch {
            // IndexedDB unavailable
        }
    }, []);

    useEffect(() => {
        void refresh();

        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [refresh]);

    const savedOrderIds = useMemo(
        () => new Set(savedOrders.map((order) => order.id)),
        [savedOrders],
    );

    const saveOrder = useCallback(
        async (order: Order) => {
            try {
                await saveDeliveryOrderOffline(order);
                await refresh();
                toast.success(
                    'Orden guardada para consulta offline (expira en 24 h).',
                );
            } catch {
                toast.error('No se pudo guardar la orden en el dispositivo.');
            }
        },
        [refresh],
    );

    const removeOrder = useCallback(
        async (orderId: number) => {
            try {
                await removeOfflineDeliveryOrder(orderId);
                await refresh();
                toast.success('Orden eliminada de entregas guardadas.');
            } catch {
                toast.error('No se pudo quitar la orden guardada.');
            }
        },
        [refresh],
    );

    return {
        savedOrders,
        savedOrderIds,
        isOnline,
        saveOrder,
        removeOrder,
        refresh,
    };
}
