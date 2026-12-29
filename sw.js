/* App Escolar · Service Worker v7
   - Navegaciones / HTML: red primero, caché como respaldo (offline).
   - Recursos estáticos del mismo origen: caché primero y revalidación en segundo plano.
   - Nunca intercepta POST ni peticiones a otros orígenes (Google Apps Script, Drive, etc.). */
const CACHE_NAME = 'app-escolar-pwa-v7';
const ARCHIVOS_BASE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ARCHIVOS_BASE))
      .catch((err) => console.warn('No se pudo precachear todo:', err))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : Promise.resolve()))
    ))
  );
  self.clients.claim();
});

function esNavegacion(req, url) {
  if (req.mode === 'navigate') return true;
  const accept = req.headers.get('accept') || '';
  if (accept.includes('text/html')) return true;
  const ruta = url.pathname.toLowerCase();
  return ruta.endsWith('/') || ruta.endsWith('.html');
}

async function redPrimero(req) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const resp = await fetch(req, { cache: 'no-store' });
    if (resp && resp.ok) {
      // Guardar siempre la última página bajo la misma clave canónica,
      // aunque la navegación venga con parámetros (por ejemplo ?accion=nueva-tarea).
      const claveCanonica = new Request(new URL('./index.html', self.registration.scope).href, { method: 'GET' });
      cache.put(claveCanonica, resp.clone()).catch(() => {});
    }
    return resp;
  } catch (err) {
    const cached = await cache.match(req, { ignoreSearch: true })
      || await cache.match('./index.html')
      || await cache.match('./');
    if (cached) return cached;
    return new Response(
      '<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sin conexión</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#000;color:#fff;font-family:system-ui,sans-serif;text-align:center;padding:2rem"><div><h1 style="font-size:1.4rem">Sin conexión</h1><p style="color:#cac4d0">Abre la app una vez con internet para guardarla en tu dispositivo y poder usarla sin conexión.</p></div></body></html>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

async function cachePrimero(req) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(req, { ignoreSearch: true });
  const actualizacion = fetch(req).then((resp) => {
    if (resp && resp.ok && (resp.type === 'basic' || resp.type === 'default')) {
      cache.put(req, resp.clone()).catch(() => {});
    }
    return resp;
  }).catch(() => null);
  if (cached) {
    return { cached, actualizacion };
  }
  return { cached: null, actualizacion };
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  if (req.headers.has('range')) return;

  if (esNavegacion(req, url)) {
    event.respondWith(redPrimero(req));
    return;
  }

  event.respondWith((async () => {
    const { cached, actualizacion } = await cachePrimero(req);
    if (cached) {
      event.waitUntil(actualizacion.then(() => undefined).catch(() => undefined));
      return cached;
    }
    const resp = await actualizacion;
    if (resp) return resp;
    return new Response('', { status: 504, statusText: 'Sin conexión' });
  })());
});
