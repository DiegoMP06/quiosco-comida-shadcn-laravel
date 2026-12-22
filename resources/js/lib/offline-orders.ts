import { Order } from '@/types/orders/orders';

const DB_NAME = 'quiosco-delivery-offline';
const DB_VERSION = 1;
const STORE_NAME = 'orders';
const STAFF_OFFLINE_KEY = 'quiosco_staff_offline_allowed';
export const OFFLINE_ORDER_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas

export function markStaffOfflineAccess(allowed: boolean): void {
    if (typeof window === 'undefined') {
        return;
    }

    if (allowed) {
        localStorage.setItem(STAFF_OFFLINE_KEY, '1');
    } else {
        localStorage.removeItem(STAFF_OFFLINE_KEY);
    }
}

export type OfflineDeliveryAddress = {
    name: string;
    street: string;
    number: string | null;
    colony: string;
    city: string;
    zip: string | null;
    description: string | null;
    lat: number | null;
    lng: number | null;
};

export type OfflineDeliveryItem = {
    id: number;
    name: string;
    variant_name: string | null;
    quantity: number;
    unit_price: number;
};

export type OfflineDeliveryOrder = {
    id: number;
    code: string | null;
    customer_name: string;
    phone: string | null;
    address: OfflineDeliveryAddress | null;
    items: OfflineDeliveryItem[];
    total: number;
    delivery_time: number | null;
    status: string;
    created_at: string;
    saved_at: number;
    expires_at: number;
};

function openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
            reject(
                new Error('IndexedDB no está disponible en este navegador.'),
            );
            return;
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () =>
            reject(request.error ?? new Error('Error al abrir IndexedDB.'));
    });
}

function serializeOrder(order: Order): OfflineDeliveryOrder {
    const now = Date.now();
    const customerName =
        order.customer_name || order.user?.name || `Orden #${order.id}`;

    return {
        id: order.id,
        code: order.code,
        customer_name: customerName,
        phone: order.user?.phone ?? null,
        address: order.address
            ? {
                  name: order.address.name,
                  street: order.address.street,
                  number: order.address.number ?? null,
                  colony: order.address.colony,
                  city: order.address.city,
                  zip: order.address.zip ?? null,
                  description: order.address.description ?? null,
                  lat: order.address.lat ?? null,
                  lng: order.address.lng ?? null,
              }
            : null,
        items: order.items.map((item) => ({
            id: item.id,
            name: item.product?.name ?? item.name,
            variant_name: item.product?.name ? item.name : null,
            quantity: item.pivot?.quantity ?? 1,
            unit_price: item.pivot?.unit_price ?? item.price ?? 0,
        })),
        total: order.total,
        delivery_time: order.delivery_time ?? null,
        status: order.status,
        created_at: order.created_at,
        saved_at: now,
        expires_at: now + OFFLINE_ORDER_TTL_MS,
    };
}

export async function saveDeliveryOrderOffline(
    order: Order,
): Promise<OfflineDeliveryOrder> {
    markStaffOfflineAccess(true);
    const db = await openDatabase();
    const record = serializeOrder(order);

    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put(record);

        tx.oncomplete = () => resolve(record);
        tx.onerror = () =>
            reject(
                tx.error ?? new Error('No se pudo guardar la orden offline.'),
            );
    });
}

export async function removeOfflineDeliveryOrder(
    orderId: number,
): Promise<void> {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(orderId);

        tx.oncomplete = () => resolve();
        tx.onerror = () =>
            reject(
                tx.error ?? new Error('No se pudo eliminar la orden offline.'),
            );
    });
}

export async function getOfflineDeliveryOrders(): Promise<
    OfflineDeliveryOrder[]
> {
    const db = await openDatabase();
    const now = Date.now();

    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const request = store.getAll();

        request.onsuccess = () => {
            const all = (request.result ?? []) as OfflineDeliveryOrder[];
            const valid: OfflineDeliveryOrder[] = [];

            for (const item of all) {
                if (item.expires_at && now >= item.expires_at) {
                    store.delete(item.id);
                } else {
                    valid.push(item);
                }
            }

            valid.sort((a, b) => b.saved_at - a.saved_at);
            resolve(valid);
        };

        request.onerror = () =>
            reject(
                request.error ??
                    new Error('No se pudieron cargar las órdenes offline.'),
            );
    });
}

export async function clearOfflineDeliveryOrders(): Promise<void> {
    markStaffOfflineAccess(false);

    if (typeof indexedDB === 'undefined') {
        return;
    }

    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).clear();

        tx.oncomplete = () => resolve();
        tx.onerror = () =>
            reject(
                tx.error ??
                    new Error('No se pudieron limpiar las órdenes offline.'),
            );
    });
}
