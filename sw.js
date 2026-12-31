/* Guarda el juego en el móvil para abrirlo sin conexión.
   publicar.mjs rellena la versión y la lista de archivos en la copia publicada. */
const VERSION = '5dc832ff04', ARCHIVOS = ["./","estilos.css","manifest.webmanifest","js/app.js","js/dibujos.js","js/figuras.js","js/juego.js","js/niveles.js","js/pruebas-mar.js","js/pruebas-tormenta.js","js/pruebas.js","js/sonido.js","fuentes/lilita-one.woff2","fuentes/nunito.woff2","iconos/icono-180.png","iconos/icono-192.png","iconos/icono-512.png"];
/* La dirección se comparte con otras apps: solo se tocan las cachés propias. */
const PREFIJO = 'farologica-', CACHE = PREFIJO + VERSION;

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' }))))
));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIJO) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE)
    .then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }))
    .then(r => r || fetch(e.request)));
});
