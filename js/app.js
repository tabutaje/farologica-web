/* Lo que necesita el juego para funcionar como app: sin conexión y con el botón Atrás del móvil. */
if (window.top === window && location.protocol.startsWith('http')) {
  if (location.protocol === 'https:' && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  /* Pide al navegador que no borre las partidas si le falta espacio */
  if (matchMedia('(display-mode: standalone)').matches) navigator.storage?.persist?.().catch(() => {});

  /* Sin esto, el navegador devuelve el mapa arriba del todo al volver de un nivel */
  history.scrollRestoration = 'manual';

  /* Atrás: del nivel al mapa, del mapa al menú y del menú fuera */
  const $ = id => document.getElementById(id), dlg = $('dialogo');
  const hondura = () => !$('nivel').hidden ? 2 : !$('mapa').hidden ? 1 : 0;
  const puesto = () => history.state?.n || 0;
  const iguala = () => {
    const h = hondura(), n = puesto();
    if (h < n) history.go(h - n); else for (let i = n + 1; i <= h; i++) history.pushState({ n: i }, '');
  };
  addEventListener('popstate', () => {
    if (dlg.open) { dlg.close(); setTimeout(iguala, 50); return; }
    if (hondura() > puesto()) $(hondura() === 2 ? 'nivel-salir' : 'mapa-menu').click();
  });
  const ojo = new MutationObserver(iguala);
  ['portada', 'mapa', 'nivel'].forEach(id => ojo.observe($(id), { attributes: true, attributeFilter: ['hidden'] }));
}
