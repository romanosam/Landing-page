/*
 * Service worker: guarda os arquivos do site para que ele abra mesmo sem internet.
 * Estratégia "stale-while-revalidate": responde do cache e atualiza em segundo plano.
 * Troque CACHE_VERSION sempre que publicar mudanças grandes.
 */
const CACHE_VERSION = 'devora-v2';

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

    event.respondWith(
        caches.open(CACHE_VERSION).then(async (cache) => {
            const cached = await cache.match(request);
            const network = fetch(request)
                .then((response) => {
                    // Guarda respostas válidas, inclusive fontes e ícones de CDN (respostas "opaque")
                    if (response.ok || response.type === 'opaque') cache.put(request, response.clone());
                    return response;
                })
                .catch(() => cached || (request.mode === 'navigate' ? cache.match('index.html') : undefined) || Response.error());
            return cached || network;
        })
    );
});
