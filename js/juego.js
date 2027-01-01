/* Pantallas, partidas guardadas y progreso. */
{
  const $ = id => document.getElementById(id);
  const CLAVE = 'farologica', RANURAS = 3;
  const base = { v: 1, ultima: -1, ranuras: Array(RANURAS).fill(null), opciones: { efectos: true, mar: false, movimiento: true, reloj: true, grande: false } };

  /* ---------- Guardado ---------- */
  let guardaBien = true;
  const datos = (() => {
    try {
      const g = JSON.parse(localStorage.getItem(CLAVE)) || {};
      return { ...base, ...g, ranuras: base.ranuras.map((_, i) => g.ranuras?.[i] || null), opciones: { ...base.opciones, ...g.opciones } };
    } catch { return structuredClone(base); }
  })();
  const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); guardaBien = true; } catch { guardaBien = false; } };
  const partida = () => datos.ranuras[datos.ultima];
  const alcance = p => { const i = NIVELES.findIndex(n => !p.niveles[n.id]); return i < 0 ? NIVELES.length - 1 : i; };
  const total = p => NIVELES.reduce((s, n) => s + (p.niveles[n.id]?.estrellas || 0), 0);
  const superados = p => NIVELES.filter(n => p.niveles[n.id]).length;
  const tiempo = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const op = datos.opciones;

  const quieto = () => !op.movimiento || matchMedia('(prefers-reduced-motion: reduce)').matches;

  function aplicaOpciones() {
    document.documentElement.classList.toggle('quieto', !op.movimiento);
    document.documentElement.classList.toggle('grande', op.grande);
    $('reloj').hidden = !op.reloj;
    SONIDO.efectos(op.efectos);
  }

  /* ---------- Pantallas y diálogos ---------- */
  let actual = 'portada';
  function muestra(id) {
    ['portada', 'mapa', 'nivel'].forEach(x => { $(x).hidden = x !== id; });
    actual = id; scrollTo(0, 0);
  }
  const dlg = $('dialogo');
  let alCerrar = null;
  function abre(titulo, contenido, { cierre = true, cerrar } = {}) {
    alCerrar = cerrar || null; dlg.dataset.fijo = cierre ? '' : '1';
    dlg.replaceChildren(
      cierre ? crea('button', { type: 'button', className: 'redondo x', 'aria-label': 'Cerrar', onclick: () => dlg.close(), html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18"/></svg>' }) : '',
      crea('h2', { id: 'dialogo-titulo' }, titulo), ...contenido.filter(Boolean));
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
  }
  dlg.addEventListener('cancel', e => { if (dlg.dataset.fijo) e.preventDefault(); });
  dlg.addEventListener('close', () => { const f = alCerrar; alCerrar = null; f?.(); });
  dlg.addEventListener('click', e => { if (e.target === dlg && !dlg.dataset.fijo) dlg.close(); });
  const parrafo = t => crea('p', {}, t);
  const cierraY = f => () => { alCerrar = null; dlg.close(); f(); };

  /* ---------- Menú ---------- */
  function menu() {
    muestra('portada');
    const p = partida(), hay = datos.ranuras.some(Boolean);
    const cont = p ? boton('', () => entraMapa(), 'coral ancho') : null;
    if (cont) cont.append(crea('b', {}, 'Continuar'), crea('small', {}, `${p.nombre} · ${superados(p)} de ${NIVELES.length} faros encendidos`));
    $('menu').replaceChildren(...[
      cont,
      boton('Nueva partida', nueva, p ? 'ancho' : 'coral ancho'),
      hay ? boton('Partidas guardadas', guardadas, 'ancho') : null,
      crea('div', { className: 'fila' }, boton('Opciones', opciones), boton('Cómo se juega', ayuda))
    ].filter(Boolean));
    $('menu').hidden = false; $('carga').hidden = true;
  }

  const resumen = p => `${superados(p)} de ${NIVELES.length} faros · ${total(p)} estrellas`;

  function nueva() {
    let r = datos.ranuras.indexOf(null);
    const nombre = crea('input', { type: 'text', id: 'nombre', maxLength: 16, autocomplete: 'off', placeholder: 'Capitán' });
    const libre = r >= 0;
    if (!libre) r = datos.ultima >= 0 ? datos.ultima : 0;
    const elige = crea('div', { className: 'ranuras' });
    const pinta = () => elige.replaceChildren(...datos.ranuras.map((p, i) => {
      const b = crea('button', { type: 'button', className: 'ranura' + (i === r ? ' sel' : ''), onclick: () => { r = i; pinta(); } }, crea('b', {}, p ? p.nombre : 'Hueco ' + (i + 1)), crea('span', {}, p ? resumen(p) : 'Vacío'));
      b.setAttribute('aria-pressed', i === r); return b;
    }));
    pinta();
    const aviso = crea('p', { className: 'peligro', role: 'alert' });
    let confirmado = -1;
    const form = crea('form', { className: 'columna' }, crea('label', { htmlFor: 'nombre' }, '¿Cómo te llamas?'), nombre, crea('span', { className: 'etq' }, 'Guardar en'), elige, aviso, crea('button', { className: 'btn coral ancho' }, 'Zarpar'));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const p = datos.ranuras[r];
      if (p && confirmado !== r) { confirmado = r; aviso.textContent = `Se borrará la partida de ${p.nombre}. Pulsa «Zarpar» otra vez para confirmarlo.`; return; }
      datos.ranuras[r] = { nombre: nombre.value.trim() || 'Capitán', niveles: {}, curso: null };
      datos.ultima = r; guarda(); cierraY(entraMapa)();
    });
    abre('Nueva partida', [form]);
  }

  function guardadas() {
    let borrar = -1;
    const lista = crea('div', { className: 'ranuras' });
    const pinta = () => lista.replaceChildren(...datos.ranuras.map((p, i) => p ? crea('div', { className: 'guardada' },
      crea('button', { type: 'button', className: 'ranura', onclick: cierraY(() => { datos.ultima = i; guarda(); entraMapa(); }) }, crea('b', {}, p.nombre), crea('span', {}, resumen(p))),
      boton(borrar === i ? '¿Seguro?' : 'Borrar', () => {
        if (borrar !== i) { borrar = i; return pinta(); }
        datos.ranuras[i] = null; borrar = -1;
        if (datos.ultima === i) datos.ultima = datos.ranuras.findIndex(Boolean);
        guarda(); if (datos.ranuras.some(Boolean)) pinta(); else dlg.close();
      }, borrar === i ? 'coral' : '')) : '').filter(Boolean));
    pinta(); abre('Partidas guardadas', [lista], { cerrar: menu });
  }

  function opciones() {
    const inter = (k, nombre, nota) => {
      const c = crea('input', { type: 'checkbox', id: 'op-' + k, checked: op[k], onchange: () => { op[k] = c.checked; guarda(); aplicaOpciones(); if (k === 'mar') SONIDO.mar(op.mar); if (k === 'efectos') SONIDO.suena('bien'); } });
      return crea('label', { className: 'interruptor' }, crea('span', {}, crea('b', {}, nombre), crea('small', {}, nota)), c);
    };
    abre('Opciones', [
      inter('efectos', 'Efectos de sonido', 'Toques, aciertos y fallos'),
      inter('mar', 'Sonido del mar', 'Olas de fondo mientras juegas'),
      inter('movimiento', 'Animaciones', 'Barcos, luces y transiciones'),
      inter('reloj', 'Mostrar el reloj', 'El tiempo no quita estrellas'),
      inter('grande', 'Letra más grande', 'En los enunciados y las pistas'),
      guardaBien ? null : crea('p', { className: 'peligro' }, 'Este navegador no deja guardar: la partida se perderá al cerrar.')
    ]);
  }

  function ayuda() {
    abre('Cómo se juega', [
      parrafo('Cada isla es un nivel con varias pruebas. Al superarlas todas se enciende su faro y se abre la siguiente. Cada isla es más difícil que la anterior.'),
      crea('div', { className: 'regla', html: DIBUJOS.estrellas(3) + '<span>Sin pistas y con un fallo como mucho.</span>' }),
      crea('div', { className: 'regla', html: DIBUJOS.estrellas(2) + '<span>Hasta tres, contando pistas y fallos.</span>' }),
      crea('div', { className: 'regla', html: DIBUJOS.estrellas(1) + '<span>Con más ayudas, o saltando alguna prueba.</span>' }),
      parrafo('No hay vidas ni límite de tiempo. Puedes salir cuando quieras: se guarda por qué prueba ibas. Y puedes repetir una isla para mejorar sus estrellas.')
    ]);
  }

  /* ---------- Mapa ---------- */
  let plano = null;
  function pintaMapa(barcoEn) {
    const p = partida(), hasta = alcance(p);
    plano = DIBUJOS.mapa(Math.min($('mapa-mar').clientWidth || innerWidth, 900), NIVELES, p.niveles, hasta);
    $('mapa-mar').innerHTML = plano.html;
    $('mapa-nombre').textContent = p.nombre;
    $('mapa-dato').textContent = `${total(p)} de ${NIVELES.length * 3} estrellas`;
    const i = barcoEn ?? hasta; ponBarco(plano.p[i].px, plano.p[i].py);
    $('mapa-mar').querySelectorAll('.isla').forEach(g => {
      const abrir = () => fichaNivel(+g.dataset.i);
      g.addEventListener('click', abrir);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } });
    });
    return hasta;
  }
  const ponBarco = (x, y) => $('mi-barco').setAttribute('transform', `translate(${x} ${y})`);
  const centra = y => scrollTo({ top: y - innerHeight * .55, behavior: 'instant' });

  /* en: isla donde se coloca la vista. viaja: el barco sale de ella hacia la siguiente, y la vista lo acompaña */
  let sinSeguir = false;
  ['pointerdown', 'wheel', 'touchstart'].forEach(t => addEventListener(t, () => { sinSeguir = true; }, { passive: true }));
  function entraMapa(en, viaja) {
    muestra('mapa');
    if (op.mar) SONIDO.mar(true);
    const hasta = pintaMapa(viaja ? en : undefined), desde = en ?? hasta;
    centra(plano.p[desde].y);
    if (!viaja || desde === hasta) return;
    const ruta = $('ruta-' + desde), este = plano;
    const llega = () => { $('mapa-mar').querySelector(`.isla[data-i="${hasta}"]`).classList.add('llega'); };
    if (!ruta || quieto()) { ponBarco(plano.p[hasta].px, plano.p[hasta].py); centra((plano.p[desde].y + plano.p[hasta].y) / 2); return llega(); }
    /* Una pausa para ver el faro recién encendido, y a navegar */
    const L = ruta.getTotalLength(), t0 = performance.now() + 1100, y0 = plano.p[desde].y, y1 = plano.p[hasta].y; sinSeguir = false;
    const paso = t => {
      if (plano !== este || actual !== 'mapa') return;
      const k = Math.max(0, Math.min(1, (t - t0) / 2400)), e = k * k * (3 - 2 * k), q = ruta.getPointAtLength(L * e);
      ponBarco(q.x, q.y); if (!sinSeguir && k) centra(y0 + (y1 - y0) * e);
      if (k < 1) requestAnimationFrame(paso); else { SONIDO.suena('agua'); llega(); }
    };
    requestAnimationFrame(paso);
  }
  let anchoAntes = innerWidth;
  addEventListener('resize', () => { if (innerWidth === anchoAntes) return; anchoAntes = innerWidth; if (actual === 'mapa') pintaMapa(); });

  function fichaNivel(i) {
    const n = NIVELES[i], p = partida(), r = p.niveles[n.id], cerrado = i > alcance(p) && !r;
    const c = p.curso?.id === n.id ? p.curso : null;
    SONIDO.suena('toque');
    abre(n.nombre, [
      crea('div', { className: 'retrato', html: DIBUJOS.miniIsla(n, r ? 'hecho' : cerrado ? 'cerrado' : 'abierto') }),
      crea('p', { className: 'centro' }, cerrado ? `Enciende antes el faro de ${NIVELES[i - 1].nombre}.` : n.frase),
      cerrado ? null : crea('p', { className: 'centro tenue' }, `Nivel ${i + 1} · ${n.pruebas.length} pruebas` + (r ? ` · Mejor tiempo ${tiempo(r.tiempo)}` : '')),
      r ? crea('div', { className: 'premio', html: DIBUJOS.estrellas(r.estrellas) }) : null,
      cerrado ? null : boton(c ? `Seguir por la prueba ${c.prueba + 1}` : r ? 'Jugar otra vez' : 'Desembarcar', cierraY(() => empieza(i, !!c)), 'coral ancho'),
      c && c.prueba ? boton('Empezar desde el principio', cierraY(() => empieza(i, false)), 'ancho') : null
    ]);
  }

  /* ---------- Nivel ---------- */
  let nv = null, turno = 0, resuelta = false;
  function empieza(i, sigue) {
    const p = partida(), n = NIVELES[i];
    if (!sigue || p.curso?.id !== n.id) p.curso = { id: n.id, prueba: 0, fallos: 0, pistas: 0, saltos: 0, seg: 0 };
    p.curso.prueba = Math.min(p.curso.prueba, n.pruebas.length - 1);
    nv = i; guarda(); muestra('nivel');
    if (op.mar) SONIDO.mar(true);
    $('nivel-nombre').textContent = n.nombre;
    pintaPrueba();
  }
  let vistas = 0, tAviso;
  function aviso(t, malo) {
    const a = $('aviso'); clearTimeout(tAviso); a.textContent = t; a.className = t ? (malo ? 'malo' : 'info') : '';
    if (t) tAviso = setTimeout(() => { a.textContent = ''; a.className = ''; }, 6000);
  }
  function pasos() {
    const c = partida().curso, n = NIVELES[nv], s = $('nivel-pasos');
    s.innerHTML = n.pruebas.map((_, k) => `<i class="${k < c.prueba || (k === c.prueba && resuelta) ? 'on' : k === c.prueba ? 'ahora' : ''}"></i>`).join('');
    s.setAttribute('aria-label', `Prueba ${c.prueba + 1} de ${n.pruebas.length}`);
    $('reloj').textContent = tiempo(c.seg);
  }
  function pintaPrueba() {
    const d = NIVELES[nv].pruebas[partida().curso.prueba];
    resuelta = false; vistas = 0; aviso('');
    $('prueba-titulo').textContent = d.titulo; $('prueba-texto').textContent = d.texto;
    $('pistas').replaceChildren(); $('hecho').hidden = true; $('ayudas').hidden = false;
    $('b-reinicia').hidden = !!PRUEBAS[d.tipo].sinReinicio;
    botonPista(); monta(); pasos(); scrollTo(0, 0); $('prueba-titulo').focus({ preventScroll: true });
  }
  function monta() {
    const d = NIVELES[nv].pruebas[partida().curso.prueba], mio = ++turno, vieja = $('tablero');
    const caja = crea('div', { id: 'tablero', className: 't-' + d.tipo }); vieja.replaceWith(caja);
    const vivo = () => mio === turno && !resuelta;
    PRUEBAS[d.tipo](caja, d, {
      vivo, son: (n, x) => SONIDO.suena(n, x), aviso: t => vivo() && aviso(t),
      fallar(t) { if (!vivo()) return; partida().curso.fallos++; guarda(); SONIDO.suena('mal'); aviso(t, true); caja.classList.remove('tiembla'); void caja.offsetWidth; caja.classList.add('tiembla'); },
      ganar() { if (vivo()) acaba(false); }
    });
    /* Safari en iPhone a veces deja a medias los dibujos que cambian: con este roce invisible los repinta enteros */
    const tocados = new Set(); let par = 0;
    new MutationObserver(l => {
      for (const m of l) { if (m.attributeName === 'style' && m.target.localName === 'svg') continue; let e = m.target, g = null; for (; e && e !== caja; e = e.parentNode) if (e.localName === 'svg') g = e; if (g) tocados.add(g); }
      if (tocados.size) requestAnimationFrame(() => { par ^= 1; tocados.forEach(g => { g.style.opacity = par ? .999 : .998; }); tocados.clear(); });
    }).observe(caja, { subtree: true, childList: true, attributes: true, attributeFilter: ['d', 'transform', 'class', 'points', 'style'] });
  }
  function botonPista() {
    const d = NIVELES[nv].pruebas[partida().curso.prueba], q = d.pistas.length - vistas;
    $('b-pista').textContent = q ? `Pista (${q})` : 'Sin más pistas'; $('b-pista').disabled = !q;
  }
  $('b-pista').onclick = () => {
    const d = NIVELES[nv].pruebas[partida().curso.prueba];
    $('pistas').append(crea('li', {}, d.pistas[vistas++])); partida().curso.pistas++; guarda(); SONIDO.suena('toque'); botonPista();
    $('pistas').lastChild.scrollIntoView({ block: 'nearest' });
  };
  $('b-reinicia').onclick = () => { aviso(''); monta(); };
  $('b-salta').onclick = () => abre('¿Saltar esta prueba?', [
    parrafo('Verás la explicación y pasarás a la siguiente, pero el nivel se quedará en una estrella.'),
    boton('Seguir intentándolo', () => dlg.close(), 'coral ancho'),
    boton('Saltar', cierraY(() => { partida().curso.saltos++; acaba(true); }), 'ancho')
  ]);
  function acaba(saltada) {
    resuelta = true; aviso('');
    const c = partida().curso, n = NIVELES[nv], d = n.pruebas[c.prueba], fin = c.prueba === n.pruebas.length - 1;
    if (!saltada) SONIDO.suena('bien');
    $('tablero').inert = true; $('tablero').classList.toggle('ganada', !saltada);
    $('ayudas').hidden = true; $('pistas').replaceChildren();
    const sig = boton(fin ? 'Encender el faro' : 'Siguiente prueba', () => { if (fin) return acabaNivel(); c.prueba++; guarda(); pintaPrueba(); }, 'coral ancho');
    $('hecho').replaceChildren(crea('h3', {}, saltada ? 'Así se resolvía' : baraja(['¡Resuelta!', '¡Muy bien!', '¡Exacto!', '¡Eso es!'])[0]), parrafo(d.explica), sig);
    $('hecho').className = saltada ? 'saltada' : ''; $('hecho').hidden = false; pasos(); guarda();
    sig.focus({ preventScroll: true }); $('hecho').scrollIntoView({ block: 'nearest', behavior: op.movimiento ? 'smooth' : 'auto' });
  }
  function acabaNivel() {
    const p = partida(), c = p.curso, n = NIVELES[nv], pen = c.fallos + c.pistas, i = nv;
    const e = c.saltos || pen > 3 ? 1 : c.pistas || c.fallos > 1 ? 2 : 3, r = p.niveles[n.id];
    p.niveles[n.id] = { estrellas: Math.max(e, r?.estrellas || 0), tiempo: Math.min(c.seg, r?.tiempo ?? Infinity) };
    p.curso = null; guarda(); SONIDO.suena('nivel');
    const ultimo = i === NIVELES.length - 1, primera = !r;
    const alMapa = () => entraMapa(i, primera && !ultimo);
    abre(n.final || '¡Faro encendido!', [
      crea('div', { className: 'retrato', html: DIBUJOS.miniIsla(n, 'hecho') }),
      crea('div', { className: 'premio grande-p', html: DIBUJOS.estrellas(e) }),
      crea('p', { className: 'centro' }, `Tiempo ${tiempo(c.seg)} · Fallos ${c.fallos} · Pistas ${c.pistas}` + (c.saltos ? ` · Saltadas ${c.saltos}` : '')),
      n.alAcabar && primera ? crea('p', { className: 'centro' }, n.alAcabar) : null,
      ultimo ? crea('p', { className: 'centro' }, `Has completado la travesía con ${total(p)} de ${NIVELES.length * 3} estrellas.`) : null,
      boton('Volver al mapa', cierraY(alMapa), 'coral ancho')
    ], { cierre: false, cerrar: alMapa });
  }
  setInterval(() => {
    if (actual !== 'nivel' || resuelta || document.hidden || dlg.open) return;
    const c = partida()?.curso; if (!c) return;
    c.seg++; $('reloj').textContent = tiempo(c.seg); if (c.seg % 5 === 0) guarda();
  }, 1000);

  $('nivel-salir').onclick = () => {
    const c = partida().curso, n = NIVELES[nv];
    if (resuelta) { if (c.prueba === n.pruebas.length - 1) return acabaNivel(); c.prueba++; }
    turno++; guarda(); entraMapa(nv);
  };
  $('mapa-menu').onclick = menu; $('mapa-opciones').onclick = opciones;

  /* ---------- Arranque ---------- */
  $('escena').innerHTML = DIBUJOS.portada;
  aplicaOpciones();
  setTimeout(menu, quieto() ? 300 : 2300);
}
