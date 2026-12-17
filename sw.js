/*
 * Service worker: guarda os arquivos do site para que ele abra mesmo sem internet.
 * Arquivos do site usam "rede primeiro" (sempre a versão mais nova quando há conexão);
 * fontes e ícones de CDN usam "cache primeiro".
 */
const CACHE_VERSION = 'devora-v4';

const PRECACHE = [
    './',
    'index.html',
    'favicon.svg',
    'manifest.webmanifest',
    'src/javascript/script.js',
    'src/styles/styles.css',
    'src/styles/header.css',
    'src/styles/home.css',
    'src/styles/menu.css',
    'src/styles/about.css',
    'src/styles/testimonials.css',
    'src/styles/reservation.css',
    'src/styles/cart.css',
    'src/styles/footer.css',
    'src/images/banner.webp',
    'src/images/chef.webp',
    'src/images/avatar.webp',
    'src/images/wave.svg',
    'src/images/logo.svg',
    'src/images/dish-bowl-frango.webp',
    'src/images/dish-sanduiche.webp',
    'src/images/dish-bowl-verde.webp',
    'src/images/dish-macarrao-camarao.webp'
];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE_VERSION).then((cache) => cache.addAll(PRECACHE)));
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET') return;

    const sameOrigin = new URL(request.url).origin === self.location.origin;

    event.respondWith(
        caches.open(CACHE_VERSION).then(async (cache) => {
            if (sameOrigin) {
                // Arquivos do próprio site: rede primeiro, para que uma nova versão publicada
                // apareça na hora; o cache só é usado quando não há internet.
                try {
                    const response = await fetch(request);
                    if (response.ok) cache.put(request, response.clone());
                    return response;
                } catch (e) {
                    const cached = await cache.match(request, { ignoreSearch: true });
                    if (cached) return cached;
                    if (request.mode === 'navigate') return (await cache.match('index.html')) || Response.error();
                    return Response.error();
                }
            }

            // Fontes e ícones de CDN mudam pouco: cache primeiro, rede como reserva.
            const cached = await cache.match(request);
            if (cached) return cached;
            try {
                const response = await fetch(request);
                if (response.ok || response.type === 'opaque') cache.put(request, response.clone());
                return response;
            } catch (e) {
                return Response.error();
            }
        })
    );
});
