// Guardado sin conexión del libro «La trucha arcoíris en el PN Los Quetzales».
// Cambiar VERSION en cada publicación para que los teléfonos tomen la nueva copia.
const VERSION = 'trucha-pnlq-v8';
const ARCHIVOS = [
  "./index.html",
  "./manifest.webmanifest",
  "./icono-192.png",
  "./icono-512.png",
  "./icono-maskable-512.png",
  "./apple-touch-icon.png",
  "./reparar.html",
  "./img/figura-1.1.webp",
  "./img/figura-1.2.webp",
  "./img/figura-10.1A.webp",
  "./img/figura-10.1B.webp",
  "./img/figura-11.1A.webp",
  "./img/figura-11.1B.webp",
  "./img/figura-2.1.webp",
  "./img/figura-2.2.webp",
  "./img/figura-3.1A.webp",
  "./img/figura-3.1B.webp",
  "./img/figura-3.2.webp",
  "./img/figura-4.1.webp",
  "./img/figura-4.2.webp",
  "./img/figura-4.3.webp",
  "./img/figura-5.1.webp",
  "./img/figura-5.2.webp",
  "./img/figura-5.3.webp",
  "./img/figura-5.4.webp",
  "./img/figura-5.5.webp",
  "./img/figura-5.6.webp",
  "./img/figura-5.7.webp",
  "./img/figura-6.1.webp",
  "./img/figura-6.2.webp",
  "./img/figura-7.1.webp",
  "./img/figura-8.1.webp",
  "./img/figura-8.2A.webp",
  "./img/figura-8.2B.webp",
  "./img/figura-9.1.webp",
  "./img/figura-9.2.webp",
  "./img/figura-9.3.webp",
  "./img/figura-9.4.webp",
  "./img/portada.webp",
  "./fuentes/18f4048cf41b.woff2",
  "./fuentes/1a61c9e01281.woff2",
  "./fuentes/4395a8197801.woff2",
  "./fuentes/518b5c47af65.woff2",
  "./fuentes/59b758b752bb.woff2",
  "./fuentes/a487e107e949.woff2"
];

self.addEventListener('install', e => {
  // cache: 'reload' evita que una copia vieja guardada por el navegador entre en la versión nueva
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('trucha-pnlq-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Lo guardado se entrega al instante; si no hay copia, se entrega la respuesta de la red sin esperar a guardarla.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const base = new URL(self.registration.scope);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return; // enlaces externos: red normal
  if (url.pathname === base.pathname + 'reparar.html') return; // la página de reparación siempre va a la red
  const esPagina = req.mode === 'navigate' && (url.pathname === base.pathname || url.pathname === base.pathname + 'index.html');
  const clave = esPagina ? './index.html' : req;
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const guardado = await c.match(clave, { ignoreSearch: true });
    const red = fetch(req).then(r => {
      if (r && r.ok && r.type === 'basic' && !r.redirected) e.waitUntil(c.put(clave, r.clone()).catch(() => {}));
      return r;
    }).catch(() => null);
    if (guardado) { e.waitUntil(red); return guardado; }
    const r = await red;
    if (r) return r;
    const pagina = req.mode === 'navigate' ? await c.match('./index.html') : null;
    return pagina || Response.error();
  })());
});
