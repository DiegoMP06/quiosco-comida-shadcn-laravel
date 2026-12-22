const STATIC_CACHE = 'quiosco-static-v2';
const RUNTIME_CACHE = 'quiosco-runtime-v1';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas
const OFFLINE_DELIVERY_URL = '/offline.html';
const OFFLINE_GENERAL_URL = '/offline-general.html';

const PRECACHE_URLS = [
    OFFLINE_DELIVERY_URL,
    OFFLINE_GENERAL_URL,
    '/manifest.webmanifest',
    '/favicon.svg',
    '/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(STATIC_CACHE)
            .then((cache) => cache.addAll(PRECACHE_URLS))
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        (async () => {
            const keys = await caches.keys();
            await Promise.all(
                keys
                    .filter(
                        (key) => key !== STATIC_CACHE && key !== RUNTIME_CACHE,
                    )
                    .map((key) => caches.delete(key)),
            );
            await purgeExpiredRuntimeEntries();
            await self.clients.claim();
        })(),
    );
});

async function purgeExpiredRuntimeEntries() {
    const cache = await caches.open(RUNTIME_CACHE);
    const requests = await cache.keys();
    const now = Date.now();

    await Promise.all(
        requests.map(async (request) => {
            const response = await cache.match(request);
            if (!response) return;

            const cachedAt = Number(
                response.headers.get('x-sw-cached-at') || 0,
            );
            if (cachedAt > 0 && now - cachedAt >= CACHE_TTL_MS) {
                await cache.delete(request);
            }
        }),
    );
}

async function putWithTimestamp(cacheName, request, response) {
    if (!response || !response.ok) return;
    const headers = new Headers(response.headers);
    headers.set('x-sw-cached-at', String(Date.now()));

    const body = await response.clone().arrayBuffer();
    const stampedResponse = new Response(body, {
        status: response.status,
        statusText: response.statusText,
        headers,
    });

    const cache = await caches.open(cacheName);
    await cache.put(request, stampedResponse);
}

self.addEventListener('fetch', (event) => {
    const { request } = event;

    if (request.method !== 'GET') {
        return;
    }

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) {
        return;
    }

    // Assets compilados de Vite (/build/*): Cache-First con expiración de 24 h
    if (url.pathname.startsWith('/build/')) {
        event.respondWith(
            (async () => {
                const cached = await caches.match(request);
                if (cached) {
                    const cachedAt = Number(
                        cached.headers.get('x-sw-cached-at') || 0,
                    );
                    if (!cachedAt || Date.now() - cachedAt < CACHE_TTL_MS) {
                        return cached;
                    }
                }

                const networkResponse = await fetch(request);
                await putWithTimestamp(RUNTIME_CACHE, request, networkResponse);
                return networkResponse;
            })(),
        );
        return;
    }

    // Navegaciones HTML (Network-First con respaldo offline separado por ruta)
    if (request.mode === 'navigate') {
        event.respondWith(
            (async () => {
                try {
                    const networkResponse = await fetch(request);
                    return networkResponse;
                } catch {
                    const cachedPage = await caches.match(request);
                    if (cachedPage) {
                        return cachedPage;
                    }

                    const fallbackUrl = url.pathname.startsWith(
                        '/admin/delivery',
                    )
                        ? OFFLINE_DELIVERY_URL
                        : OFFLINE_GENERAL_URL;

                    const offlineFallback = await caches.match(fallbackUrl);
                    return (
                        offlineFallback ||
                        new Response('Sin conexión', { status: 503 })
                    );
                }
            })(),
        );
    }
});
