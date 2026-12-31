// Guardado sin conexión del libro «La trucha arcoíris en el PN Los Quetzales».
// Cambiar VERSION en cada publicación para que los teléfonos tomen la nueva copia.
const VERSION = 'trucha-pnlq-v3';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icono-192.png', './icono-512.png',
  './icono-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('trucha-pnlq-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Primero lo guardado (abre al instante y sin señal); en segundo plano se baja la versión nueva si hay conexión.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const base = new URL(self.registration.scope);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return; // enlaces externos: red normal
  const esPagina = req.mode === 'navigate' && (url.pathname === base.pathname || url.pathname === base.pathname + 'index.html');
  e.respondWith(caches.open(VERSION).then(async c => {
    const clave = esPagina ? './index.html' : req;
    const guardado = await c.match(clave, { ignoreSearch: true });
    const red = fetch(req)
      .then(r => { if (r && r.ok && r.type === 'basic') return c.put(clave, r.clone()).then(() => r); return r; })
      .catch(() => null);
    if (guardado) { e.waitUntil(red); return guardado; }
    const r = await red;
    if (r) return r;
    const pagina = req.mode === 'navigate' ? await c.match('./index.html') : null;
    return pagina || Response.error();
  }));
});
