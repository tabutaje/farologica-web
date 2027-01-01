/* ============================================================
   MOTORES DE PRUEBAS
   Cada uno: PRUEBAS.tipo(caja, datos, api)
     caja  elemento donde se dibuja
     api   { ganar(), fallar(texto), aviso(texto), son(nombre, extra), vivo() }
   Con PRUEBAS.tipo.sinReinicio = true no sale el botón «Reiniciar».
   ============================================================ */
const PRUEBAS = {};

/* ---------- Utilidades ---------- */
function crea(etiqueta, props = {}, ...hijos) {
  const e = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== 'list' && k !== 'style') e[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...hijos.filter(x => x != null));
  return e;
}
function creaSVG(etiqueta, props = {}, dentro = '') {
  const e = document.createElementNS('http://www.w3.org/2000/svg', etiqueta);
  for (const [k, v] of Object.entries(props)) e.setAttribute(k, v);
  if (dentro) e.innerHTML = dentro;
  return e;
}
const azar = n => Math.floor(Math.random() * n);
function baraja(lista) {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i--) { const j = azar(i + 1); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}
const boton = (texto, onclick, clase = '') => crea('button', { type: 'button', className: 'btn ' + clase, onclick }, texto);
/* En iPhone touch-action no siempre llega a los dibujos: así el dedo mueve la pieza y no la página, y se cierra el teclado si estaba abierto */
const sinDesplazar = g => g.addEventListener('touchstart', e => { e.preventDefault(); if (document.activeElement?.localName === 'input') document.activeElement.blur(); }, { passive: false });
/* Punto del dibujo que hay debajo del dedo, y píxeles que mide cada unidad. Sin getScreenCTM, que en Safari falla con la página ampliada */
const enDibujo = (svg, e) => { const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal; return { x: v.x + (e.clientX - r.left) * v.width / r.width, y: v.y + (e.clientY - r.top) * v.height / r.height }; };
const escala = svg => svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
const listaClaves = claves => crea('ol', { className: 'claves' }, ...claves.map(c => crea('li', {}, c)));

/* ---------- Elegir una opción ---------- */
PRUEBAS.opcion = (caja, d, api) => {
  if (d.grafico) caja.append(crea('div', { className: 'grafico', html: d.grafico }));
  if (d.carteles) caja.append(crea('div', { className: 'carteles' }, ...d.carteles.map(([t, x]) =>
    crea('div', { className: 'cartel' }, crea('b', {}, t), crea('span', {}, '«' + x + '»')))));
  const orden = d.opciones.map((_, i) => i);
  const zona = crea('div', { className: 'opciones' + (d.figuras ? ' figuras' : '') + (d.opciones.length === 4 ? ' cuatro' : '') });
  (d.fijo ? orden : baraja(orden)).forEach(i => {
    const b = crea('button', { type: 'button', className: 'opcion' });
    if (d.figuras) { b.innerHTML = d.opciones[i]; b.setAttribute('aria-label', d.nombres[i]); } else b.textContent = d.opciones[i];
    b.dataset.i = i;
    b.onclick = () => {
      if (i === d.correcta) { b.classList.add('buena'); api.ganar(); }
      else { b.classList.add('mala'); b.disabled = true; api.fallar('No es esa. Piénsalo otra vez.'); }
    };
    zona.append(b);
  });
  caja.append(zona);
};
PRUEBAS.opcion.sinReinicio = true;

/* ---------- Escribir la respuesta ---------- */
PRUEBAS.respuesta = (caja, d, api) => {
  const limpia = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s.]/g, '').toUpperCase();
  if (d.grafico) caja.append(crea('div', { className: 'grafico', html: d.grafico }));
  if (d.serie) caja.append(crea('div', { className: 'serie' }, ...d.serie.map(x => crea('span', { className: x === '?' ? 'incog' : '' }, x))));
  if (d.intentos) caja.append(crea('ul', { className: 'intentos' }, ...d.intentos.map(([n, x]) =>
    crea('li', {}, crea('span', { className: 'cifras' }, ...[...n].map(c => crea('i', {}, c))), crea('span', {}, x)))));
  if (d.suma) {
    const ancho = Math.max(...d.suma.map(s => s.length));
    caja.append(crea('div', { className: 'suma', style: `--l:${ancho}`, role: 'img', 'aria-label': `${d.suma[0]} más ${d.suma[1]} igual a ${d.suma[2]}` },
      ...d.suma.map((p, i) => crea('div', {}, crea('b', {}, i === 1 ? '+' : ''), ...[...p.padStart(ancho)].map(c => crea('span', { className: c === ' ' ? 'vacia' : '' }, c))))));
  }
  const campo = crea('input', { type: 'text', id: 'respuesta', autocomplete: 'off', autocapitalize: 'none', spellcheck: false, enterKeyHint: 'done', inputMode: d.modo === 'num' ? 'numeric' : 'text', maxLength: 14, 'aria-label': 'Tu respuesta', placeholder: d.ejemplo || (d.modo === 'num' ? 'Número' : 'Palabra') });
  campo.setAttribute('autocorrect', 'off');
  const form = crea('form', { className: 'responder' }, campo, d.unidad ? crea('span', { className: 'unidad' }, d.unidad) : null, crea('button', { className: 'btn coral' }, 'Comprobar'));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = limpia(campo.value);
    if (!v) return api.aviso('Escribe una respuesta primero.');
    if (d.valor.some(x => limpia(x) === v)) { campo.blur(); api.ganar(); } else { api.fallar('No es ' + campo.value.trim() + '.'); campo.select(); }
  });
  caja.append(form);
};
PRUEBAS.respuesta.sinReinicio = true;

/* ---------- Faroles que cambian con sus vecinos ---------- */
PRUEBAS.luces = (caja, d, api) => {
  const n = d.n, on = Array(n * n).fill(true);
  const pulsa = i => {
    const f = Math.floor(i / n), c = i % n;
    [[f, c], [f - 1, c], [f + 1, c], [f, c - 1], [f, c + 1]].forEach(([y, x]) => { if (y >= 0 && x >= 0 && y < n && x < n) on[y * n + x] = !on[y * n + x]; });
  };
  d.pulsos.forEach(pulsa);
  const bs = on.map((_, i) => crea('button', {
    type: 'button', className: 'farol', html: '<svg viewBox="0 0 40 48" aria-hidden="true"><path class="asa" d="M12 12Q20 -2 28 12"/><rect class="tapa" x="9" y="10" width="22" height="6" rx="2"/><path class="vidrio" d="M11 16H29L32 38H8Z"/><path class="llama" d="M20 20Q28 29 20 35Q12 29 20 20Z"/><rect class="tapa" x="6" y="38" width="28" height="6" rx="2"/></svg>',
    onclick: () => { pulsa(i); api.son('toque'); pinta(); if (on.every(Boolean)) api.ganar(); }
  }));
  const pinta = () => bs.forEach((b, i) => { b.classList.toggle('on', on[i]); b.setAttribute('aria-label', `Fila ${Math.floor(i / n) + 1}, columna ${i % n + 1}: ${on[i] ? 'encendido' : 'apagado'}`); });
  pinta();
  caja.append(crea('div', { className: 'rejilla luces', style: `--n:${n}` }, ...bs));
};

/* ---------- Repetir la secuencia ---------- */
PRUEBAS.memoria = (caja, d, api) => {
  const marcas = ['<circle cx="50" cy="50" r="20"/>', '<path d="M50 28L74 70H26Z"/>', '<rect x="31" y="31" width="38" height="38"/>', '<path d="M50 24L58 42L77 44L63 57L67 76L50 66L33 76L37 57L23 44L42 42Z"/>'];
  const nombres = ['círculo', 'triángulo', 'cuadrado', 'estrella'];
  let sec = [], pos = 0, escucha = false;
  const estado = crea('p', { className: 'estado', role: 'status' }, 'Pulsa «Empezar» cuando estés listo.');
  const bs = marcas.map((m, i) => crea('button', { type: 'button', className: 'boya b' + i, 'aria-label': 'Boya ' + nombres[i], html: `<svg viewBox="0 0 100 100" aria-hidden="true">${m}</svg>`, onclick: () => toca(i) }));
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const brilla = async (i, ms) => { bs[i].classList.add('brilla'); api.son('boya', i); await espera(ms); bs[i].classList.remove('brilla'); };
  async function muestra() {
    escucha = false; pos = 0; estado.textContent = `Atención: ${sec.length} señales…`;
    await espera(700);
    for (const i of sec) { if (!api.vivo()) return; await brilla(i, 430); await espera(190); }
    escucha = true; estado.textContent = 'Te toca. Repite la secuencia.';
  }
  function toca(i) {
    if (!escucha) return;
    brilla(i, 180);
    if (i !== sec[pos]) {
      escucha = false; api.fallar('Esa no era. Fíjate otra vez en el orden.');
      setTimeout(() => api.vivo() && muestra(), 1100); return;
    }
    if (++pos < sec.length) return;
    escucha = false;
    if (sec.length >= d.hasta) { estado.textContent = '¡Secuencia completa!'; return api.ganar(); }
    estado.textContent = '¡Bien! Una señal más.';
    sec.push(azar(4)); setTimeout(() => api.vivo() && muestra(), 900);
  }
  const ini = boton('Empezar', () => { ini.remove(); sec = [...Array(d.desde)].map(() => azar(4)); muestra(); }, 'coral');
  caja.append(estado, crea('div', { className: 'boyas' }, ...bs), ini);
};
PRUEBAS.memoria.sinReinicio = true;

/* ---------- Colocar en orden siguiendo pistas ---------- */
PRUEBAS.ordenar = (caja, d, api) => {
  const dib = {
    barco: c => `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M31 6V40H10Q26 28 31 6Z" fill="${c}"/><path d="M34 14Q48 26 50 40H34Z" fill="${c}" opacity=".65"/><path d="M6 43H54L46 55H14Z" fill="#7a4a32"/><path d="M6 43H54L52 46H8Z" fill="#a56a47"/></svg>`,
    farero: c => `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M10 58Q10 36 30 36Q50 36 50 58Z" fill="${c}"/><circle cx="30" cy="25" r="12" fill="#f3c9a5"/><path d="M16 19Q18 6 30 6Q42 6 44 19Z" fill="#12343f"/><rect x="13" y="18" width="34" height="4" rx="2" fill="#0a2229"/></svg>`
  }[d.dibujo];
  let orden = baraja(d.items);
  while (orden.map(x => x.id).join('') === d.solucion) orden = baraja(d.items);
  let sel = -1;
  const fila = crea('div', { className: 'orden', style: `--n:${orden.length}` });
  const pinta = () => fila.replaceChildren(...orden.map((x, i) => {
    const b = crea('button', { type: 'button', className: 'ficha' + (i === sel ? ' sel' : ''), html: `<small>${i + 1}</small>${dib(x.color)}<span>${x.nombre}</span>` });
    b.setAttribute('aria-pressed', i === sel); b.dataset.id = x.id;
    b.onclick = () => {
      if (sel < 0) sel = i; else { if (sel !== i) [orden[sel], orden[i]] = [orden[i], orden[sel]]; sel = -1; }
      api.son('toque'); pinta(); fila.children[i].focus();
    };
    return b;
  }));
  pinta();
  caja.append(listaClaves(d.claves), crea('div', { className: 'extremos' }, crea('span', {}, d.extremos[0]), crea('span', {}, d.extremos[1])), fila,
    crea('p', { className: 'nota' }, 'Toca dos para intercambiarlos.'),
    boton('Comprobar', () => orden.map(x => x.id).join('') === d.solucion ? api.ganar() : api.fallar('Alguna pista no se cumple. Repásalas una a una.'), 'coral'));
};

/* ---------- Dibujar sin repetir línea ---------- */
PRUEBAS.trazo = (caja, d, api) => {
  let camino = [];
  const usada = new Set();
  const svg = creaSVG('svg', { viewBox: '0 0 300 300', class: 'trazo' });
  const lineas = d.lineas.map(([a, b]) => creaSVG('line', { x1: d.nodos[a][0], y1: d.nodos[a][1], x2: d.nodos[b][0], y2: d.nodos[b][1] }));
  const nodos = d.nodos.map(([x, y], i) => {
    const g = creaSVG('g', { transform: `translate(${x} ${y})`, tabindex: 0, role: 'button', 'aria-label': 'Punto ' + (i + 1), class: 'nodo' }, '<circle class="toque" r="30"/><circle class="bola" r="13"/>');
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ve(i); } });
    return g;
  });
  svg.append(...lineas, ...nodos);
  const entre = (a, b) => d.lineas.findIndex(([x, y], i) => !usada.has(i) && ((x === a && y === b) || (x === b && y === a)));
  const estado = crea('p', { className: 'estado', role: 'status' });
  function ve(i) {
    const act = camino.at(-1);
    if (act === undefined) { camino.push(i); api.son('toque'); return pinta(); }
    if (act === i) return;
    const l = entre(act, i);
    if (l < 0) return;
    usada.add(l); camino.push(i); api.son('toque'); pinta();
    if (usada.size === d.lineas.length) api.ganar();
  }
  function pinta() {
    lineas.forEach((l, i) => l.classList.toggle('hecha', usada.has(i)));
    nodos.forEach((n, i) => n.classList.toggle('actual', camino.at(-1) === i));
    const act = camino.at(-1), quedan = d.lineas.length - usada.size;
    const salida = act === undefined || d.nodos.some((_, i) => entre(act, i) >= 0);
    estado.textContent = act === undefined ? 'Elige el punto de salida.' : !salida && quedan ? `Sin salida, y faltan ${quedan}. Deshaz o reinicia.` : `Líneas por recorrer: ${quedan}`;
  }
  const cerca = e => {
    const p = enDibujo(svg, e);
    return d.nodos.findIndex(([x, y]) => Math.hypot(x - p.x, y - p.y) < 28);
  };
  let baja = false; sinDesplazar(svg);
  svg.addEventListener('pointerdown', e => { baja = true; const i = cerca(e); if (i >= 0) ve(i); });
  svg.addEventListener('pointermove', e => { if (!baja) return; const i = cerca(e); if (i >= 0) ve(i); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => svg.addEventListener(t, () => { baja = false; }));
  caja.append(svg, estado, boton('Deshacer', () => {
    if (camino.length > 1) { const b = camino.pop(), a = camino.at(-1); usada.delete([...usada].filter(l => d.lineas[l].includes(a) && d.lineas[l].includes(b)).pop()); } else camino = [];
    pinta();
  }));
  pinta();
};

/* ---------- Cruzar el río ---------- */
PRUEBAS.rio = (caja, d, api) => {
  const DIB = {
    zorro: '<path d="M10 14L22 24H38L50 14L46 38L30 52L14 38Z" fill="#ef7b34"/><path d="M14 38L30 40L46 38L30 52Z" fill="#fff"/><circle cx="23" cy="33" r="2.6"/><circle cx="37" cy="33" r="2.6"/><circle cx="30" cy="49" r="3.4"/>',
    gallina: '<path d="M12 34Q8 20 16 22Q24 32 34 28Q34 12 42 12Q50 12 50 22Q52 48 32 48Q16 48 12 34Z" fill="#fff"/><path d="M36 13Q37 5 41 10Q45 4 47 13Z" fill="#e8412f"/><path d="M50 19L58 23L50 26Z" fill="#ffb52e"/><circle cx="44" cy="20" r="2.4"/><path d="M27 48V56M36 48V56" stroke="#ffb52e" stroke-width="3"/>',
    maiz: '<path d="M30 6Q42 18 40 42Q30 54 20 42Q18 18 30 6Z" fill="#ffd23f"/><path d="M24 18H36M22 26H38M21 34H39M30 10V46" stroke="#d99a16" stroke-width="2"/><path d="M12 28Q14 50 30 56Q18 42 12 28ZM48 28Q46 50 30 56Q42 42 48 28Z" fill="#4fae58"/>'
  };
  const donde = Object.fromEntries(d.cosas.map(c => [c.id, 0]));
  let lado = 0, carga = null, viajes = 0;
  const orillas = [0, 1].map(() => crea('div', { className: 'orilla' }));
  const barca = crea('div', { className: 'barca' }), agua = crea('div', { className: 'agua' }, barca);
  const estado = crea('p', { className: 'estado', role: 'status' });
  const cosa = c => crea('button', {
    type: 'button', className: 'cosa', 'aria-label': c.nombre, html: `<svg viewBox="0 0 60 60" aria-hidden="true">${DIB[c.id]}</svg><span>${c.nombre}</span>`,
    onclick: () => {
      if (carga === c.id) carga = null;
      else if (donde[c.id] !== lado) return api.aviso(c.nombre + ' está en la otra orilla.');
      else carga = c.id;
      api.son('toque'); pinta();
    }
  });
  function pinta() {
    orillas.forEach((o, l) => o.replaceChildren(crea('b', {}, l ? 'Destino' : 'Salida'), ...d.cosas.filter(c => donde[c.id] === l && carga !== c.id).map(cosa)));
    barca.classList.toggle('der', lado === 1);
    const hueco = crea('div', { className: 'pasaje' });
    if (carga) hueco.append(cosa(d.cosas.find(c => c.id === carga)));
    barca.replaceChildren(hueco, crea('div', { className: 'casco' }));
    estado.textContent = `Viajes: ${viajes}`;
  }
  const cruza = boton('Cruzar', () => {
    lado = 1 - lado; viajes++; if (carga) donde[carga] = lado; carga = null; api.son('agua'); pinta();
    const mal = d.peligros.find(([a, b]) => donde[a] === donde[b] && donde[a] !== lado);
    if (mal) {
      cruza.disabled = true; api.aviso(mal[2] + ' Volvemos a empezar.'); api.son('mal');
      setTimeout(() => { if (!api.vivo()) return; d.cosas.forEach(c => { donde[c.id] = 0; }); lado = 0; viajes = 0; cruza.disabled = false; pinta(); }, 1500);
    } else if (d.cosas.every(c => donde[c.id] === 1)) api.ganar();
  }, 'coral');
  pinta();
  caja.append(crea('div', { className: 'rio' }, orillas[0], agua, orillas[1]), estado, crea('p', { className: 'nota' }, 'Toca algo para subirlo o bajarlo de la barca.'), cruza);
};

/* ---------- Sudoku ---------- */
PRUEBAS.sudoku = (caja, d, api) => {
  const n = d.n, v = [...d.inicio].map(Number), fija = v.map(Boolean);
  let sel = v.indexOf(0);
  const mira = i => { const f = Math.floor(i / n), c = i % n; return [f, c, Math.floor(f / d.alto) * n + Math.floor(c / d.ancho)]; };
  const choca = i => v[i] && v.some((x, j) => { if (j === i || x !== v[i]) return false; const a = mira(i), b = mira(j); return a.some((y, k) => y === b[k]); });
  const bs = v.map((_, i) => {
    const [f, c] = mira(i);
    const cl = ['celda', fija[i] ? 'fija' : '', c % d.ancho === 0 && c ? 'bi' : '', f % d.alto === 0 && f ? 'ba' : ''].join(' ');
    return crea('button', { type: 'button', className: cl, onclick: () => { sel = i; pinta(); } });
  });
  const pinta = () => bs.forEach((b, i) => {
    b.textContent = v[i] || ''; b.classList.toggle('sel', i === sel); b.classList.toggle('choca', !!choca(i));
    b.classList.toggle('igual', !!v[i] && v[i] === v[sel] && i !== sel);
    b.setAttribute('aria-label', `Fila ${mira(i)[0] + 1}, columna ${mira(i)[1] + 1}: ${v[i] || 'vacía'}`);
  });
  const pon = x => {
    if (sel < 0 || fija[sel]) return api.aviso('Ese número no se puede cambiar. Elige una casilla vacía.');
    v[sel] = x; api.son('toque'); pinta();
    if (v.every(Boolean)) { if (v.join('') === d.solucion) api.ganar(); else api.aviso('Está lleno, pero hay números repetidos.'); }
  };
  caja.addEventListener('keydown', e => {
    if (+e.key >= 1 && +e.key <= n) pon(+e.key);
    else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') pon(0);
    else {
      const m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[e.key];
      if (!m) return; e.preventDefault();
      if (sel + m >= 0 && sel + m < n * n) { sel += m; bs[sel].focus(); pinta(); }
    }
  });
  pinta();
  caja.append(crea('div', { className: 'rejilla sudoku', style: `--n:${n}` }, ...bs),
    crea('div', { className: 'teclas' }, ...[...Array(n)].map((_, i) => boton(String(i + 1), () => pon(i + 1))), boton('Borrar', () => pon(0))));
};

/* ---------- Atasco de barcos ---------- */
PRUEBAS.atasco = (caja, d, api) => {
  const S = 50, B = {};
  [...d.tablero].forEach((c, i) => { if (c !== '.') (B[c] ??= []).push(i); });
  const barcos = Object.entries(B).map(([id, p]) => ({ id, h: p[1] - p[0] === 1, f: Math.floor(p[0] / 6), c: p[0] % 6, l: p.length }));
  const col = ['#ffc93c', '#f7a8c4', '#f39a4a', '#5a78d1', '#e6f3ee', '#9a6bc9', '#59b46b'];
  let mov = 0, fin = false;
  const svg = creaSVG('svg', { viewBox: '-14 -14 346 328', class: 'atasco' },
    `<rect x="-10" y="-10" width="320" height="320" rx="14" class="muelle"/><rect width="300" height="300" rx="6" class="dentro"/><rect x="298" y="${2 * S}" width="16" height="${S}" class="dentro"/><path d="M316 ${2.5 * S - 9}l10 9l-10 9" class="flecha"/>` +
    [1, 2, 3, 4, 5].map(i => `<path d="M${i * S} 6V294M6 ${i * S}H294" class="guia"/>`).join(''));
  const estado = crea('p', { className: 'estado', role: 'status' });
  const cuenta = () => { estado.textContent = `Movimientos: ${mov} · Se puede en ${d.minimo}`; };
  const ocupa = b => [...Array(b.l)].map((_, i) => b.h ? b.f * 6 + b.c + i : (b.f + i) * 6 + b.c);
  const margen = b => {
    const oc = new Set(barcos.filter(x => x !== b).flatMap(ocupa)), p = b.h ? b.c : b.f;
    const libre = k => !oc.has(b.h ? b.f * 6 + k : k * 6 + b.c);
    let a = p, z = p + b.l - 1;
    while (a > 0 && libre(a - 1)) a--;
    while (z < 5 && libre(z + 1)) z++;
    return [a - p, z - (p + b.l - 1)];
  };
  const sitio = (b, x = 0) => b.g.setAttribute('transform', `translate(${b.c * S + (b.h ? x : 0)} ${b.f * S + (b.h ? 0 : x)})`);
  const mueve = (b, k) => {
    if (!k) return sitio(b);
    if (b.h) b.c += k; else b.f += k;
    mov++; cuenta(); sitio(b); api.son('agua');
    if (b.id === 'A' && b.c + b.l === 6 && !fin) { fin = true; api.ganar(); }
  };
  barcos.forEach((b, i) => {
    const L = b.l * S - 8, propio = b.id === 'A', c = propio ? '#f0402c' : col[i % col.length];
    const forma = `<path d="M10 0H${L - 20}Q${L - 4} 2 ${L} 21Q${L - 4} 40 ${L - 20} 42H10Q0 42 0 32V10Q0 0 10 0Z"`;
    b.g = creaSVG('g', { class: 'barquito', tabindex: 0, role: 'button', 'aria-label': (propio ? 'Tu barco rojo' : 'Barco ' + b.id) + (b.h ? ', horizontal' : ', vertical') + '. Muévelo con las flechas' },
      `<g transform="${b.h ? 'translate(4 4)' : `translate(4 ${L + 4}) rotate(-90)`}">${forma} fill="#04303a" opacity=".35" transform="translate(${b.h ? '0 4' : '-4 0'})"/>${forma} fill="${c}"/><rect x="9" y="9" width="${L - 34}" height="24" rx="7" fill="#fff" opacity=".34"/><circle cx="${L - 14}" cy="21" r="4" fill="${propio ? '#ffe66b' : '#0a2e38'}"/></g>`);
    b.g.dataset.id = b.id;
    let ini = null; sinDesplazar(b.g);
    b.g.addEventListener('pointerdown', e => { if (fin) return; b.g.setPointerCapture(e.pointerId); ini = { p: b.h ? e.clientX : e.clientY, m: margen(b), x: 0, esc: escala(svg) }; });
    b.g.addEventListener('pointermove', e => { if (!ini) return; ini.x = Math.max(ini.m[0] * S, Math.min(ini.m[1] * S, ((b.h ? e.clientX : e.clientY) - ini.p) / ini.esc)); sitio(b, ini.x); });
    const suelta = () => { if (!ini) return; const k = Math.round(ini.x / S); ini = null; mueve(b, k); };
    b.g.addEventListener('pointerup', suelta); b.g.addEventListener('pointercancel', suelta);
    b.g.addEventListener('keydown', e => {
      const k = (b.h ? { ArrowLeft: -1, ArrowRight: 1 } : { ArrowUp: -1, ArrowDown: 1 })[e.key];
      if (!k || fin) return; e.preventDefault(); const m = margen(b); if (k >= m[0] && k <= m[1]) mueve(b, k);
    });
    svg.append(b.g); sitio(b);
  });
  cuenta(); caja.append(svg, estado);
};

/* ---------- Jarras ---------- */
PRUEBAS.jarras = (caja, d, api) => {
  const v = [...d.inicio], max = Math.max(...d.capacidades);
  let sel = -1, pasos = 0;
  const estado = crea('p', { className: 'estado', role: 'status' });
  const bs = d.capacidades.map((c, i) => crea('button', {
    type: 'button', className: 'jarra', onclick: () => {
      if (sel < 0) sel = i;
      else if (sel === i) sel = -1;
      else { const q = Math.min(v[sel], d.capacidades[i] - v[i]); if (q) { v[sel] -= q; v[i] += q; hecho(); } else api.aviso('Ahí no se puede pasar agua.'); sel = -1; }
      pinta();
    }
  }));
  function hecho() { pasos++; api.son('agua'); if (d.meta.every((m, i) => m === null || m === v[i])) { pinta(); api.ganar(); } }
  function pinta() {
    bs.forEach((b, i) => {
      const c = d.capacidades[i], H = 60 + 100 * c / max, y = 180 - H, n = H * v[i] / c;
      b.classList.toggle('sel', sel === i);
      b.setAttribute('aria-label', `Jarra de ${c} litros, con ${v[i]}`);
      b.innerHTML = `<svg viewBox="0 0 100 190" aria-hidden="true"><rect x="16" y="${180 - n}" width="62" height="${n}" class="liquido"/>${[...Array(c - 1)].map((_, k) => `<path d="M16 ${180 - H * (k + 1) / c}h12" class="marca"/>`).join('')}<path d="M12 ${y}L16 ${y + 6}V174Q16 182 24 182H70Q78 182 78 174V${y + 6}L82 ${y}M78 ${y + 22}Q98 ${y + 24} 96 ${y + 42}Q94 ${y + 58} 78 ${y + 56}" class="vaso"/></svg><b>${v[i]}</b><span>de ${c} litros</span>`;
    });
    estado.textContent = sel < 0 ? `Pasos: ${pasos}. Toca una jarra.` : d.fuente ? 'Toca otra jarra para verter, o usa los botones.' : 'Ahora toca la jarra donde quieras verter.';
  }
  const llena = x => () => {
    if (sel < 0) return api.aviso('Elige antes una jarra.');
    const nv = x ? d.capacidades[sel] : 0;
    if (v[sel] !== nv) { v[sel] = nv; hecho(); }
    sel = -1; pinta();
  };
  pinta();
  caja.append(crea('div', { className: 'jarras' }, ...bs), estado);
  if (d.fuente) caja.append(crea('div', { className: 'fila' }, boton('Llenar', llena(true)), boton('Vaciar', llena(false))));
};

/* ---------- Canales ---------- */
PRUEBAS.canales = (caja, d, api) => {
  const n = d.n, D = [[-1, 0], [0, 1], [1, 0], [0, -1]], bocas = Array(n * n).fill(0);
  const vecino = (i, k) => { const f = Math.floor(i / n) + D[k][0], c = i % n + D[k][1]; return f < 0 || c < 0 || f >= n || c >= n ? -1 : f * n + c; };
  const origen = Math.floor(n / 2) * n + Math.floor(n / 2);
  const dentro = [origen], visto = new Set(dentro);
  while (visto.size < n * n) {
    const i = dentro[Math.random() < .6 ? dentro.length - 1 : azar(dentro.length)];
    const o = [0, 1, 2, 3].filter(k => { const j = vecino(i, k); return j >= 0 && !visto.has(j); });
    if (!o.length || bocas[i].toString(2).replace(/0/g, '').length > 2) { if (!o.length) dentro.splice(dentro.indexOf(i), 1); if (o.length && Math.random() < .8) continue; if (!o.length) continue; }
    const k = o[azar(o.length)], j = vecino(i, k);
    bocas[i] |= 1 << k; bocas[j] |= 1 << ((k + 2) % 4); visto.add(j); dentro.push(j);
  }
  const gira = (m, g) => { for (let i = 0; i < g % 4; i++) m = ((m << 1) | (m >> 3)) & 15; return m; };
  const giro = bocas.map(() => azar(4));
  const moja = () => {
    const act = bocas.map((m, i) => gira(m, giro[i])), ok = new Set([origen]), cola = [origen];
    while (cola.length) { const i = cola.pop(); for (let k = 0; k < 4; k++) { const j = vecino(i, k); if (act[i] >> k & 1 && j >= 0 && !ok.has(j) && act[j] >> ((k + 2) % 4) & 1) { ok.add(j); cola.push(j); } } }
    return ok;
  };
  while (moja().size > n) giro.forEach((_, i) => { giro[i] = azar(4); });
  const P = ['M50 50V0', 'M50 50H100', 'M50 50V100', 'M50 50H0'];
  const bs = bocas.map((m, i) => {
    const t = [0, 1, 2, 3].filter(k => m >> k & 1).map(k => P[k]).join('');
    return crea('button', {
      type: 'button', className: 'cano', html: `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${t}" class="tubo"/><path d="${t}" class="agua-t"/>${i === origen ? '<circle cx="50" cy="50" r="26" class="fuente"/>' : '<circle cx="50" cy="50" r="13" class="codo"/>'}</svg>`,
      onclick: () => { giro[i]++; api.son('toque'); pinta(); if (moja().size === n * n) api.ganar(); }
    });
  });
  const pinta = () => { const w = moja(); bs.forEach((b, i) => { b.firstChild.style.transform = `rotate(${giro[i] * 90}deg)`; b.dataset.giro = giro[i] % 4; b.classList.toggle('mojado', w.has(i)); b.setAttribute('aria-label', `Pieza ${i + 1}, ${w.has(i) ? 'con agua' : 'seca'}. Girar`); }); };
  pinta();
  caja.append(crea('div', { className: 'rejilla canales', style: `--n:${n}` }, ...bs));
};

/* ---------- Nonograma ---------- */
PRUEBAS.nonograma = (caja, d, api) => {
  const meta = d.dibujo.map(f => [...f].map(c => c === '#')), F = meta.length, C = meta[0].length;
  const v = meta.map(f => f.map(() => 0));
  const cuenta = l => { const o = []; let k = 0; for (const x of l) if (x) k++; else { if (k) o.push(k); k = 0; } if (k) o.push(k); return o.length ? o : [0]; };
  const colu = (m, c) => m.map(f => f[c]);
  const pf = meta.map(cuenta), pc = [...Array(C)].map((_, c) => cuenta(colu(meta, c)));
  let modo = 1, pincel = null;
  const tabla = crea('div', { className: 'nono', style: `--c:${C};--f:${F}` });
  const cab = pc.map(p => crea('div', { className: 'pc' }, ...p.map(x => crea('span', {}, String(x)))));
  const lat = pf.map(p => crea('div', { className: 'pf' }, ...p.map(x => crea('span', {}, String(x)))));
  const cel = v.map((f, y) => f.map((_, x) => {
    const b = crea('button', { type: 'button', className: 'cn' + (x % 5 === 0 && x ? ' bi' : '') + (y % 5 === 0 && y ? ' ba' : '') });
    b.dataset.y = y; b.dataset.x = x;
    b.addEventListener('click', e => { if (e.detail === 0) pon(y, x, v[y][x] === modo ? 0 : modo); });
    return b;
  }));
  tabla.append(crea('div'), ...cab, ...cel.flatMap((f, y) => [lat[y], ...f]));
  function pon(y, x, k) {
    if (v[y][x] === k) return;
    v[y][x] = k; api.son('toque'); pinta();
    const lleno = v.map(f => f.map(c => c === 1));
    if (pf.every((p, i) => '' + p === '' + cuenta(lleno[i])) && pc.every((p, i) => '' + p === '' + cuenta(colu(lleno, i)))) { pincel = null; tabla.classList.add('fin'); api.ganar(); }
  }
  function pinta() {
    const lleno = v.map(f => f.map(c => c === 1));
    cel.forEach((f, y) => f.forEach((b, x) => { b.classList.toggle('llena', v[y][x] === 1); b.classList.toggle('cruz', v[y][x] === 2); b.setAttribute('aria-label', `Fila ${y + 1}, columna ${x + 1}: ${['vacía', 'pintada', 'descartada'][v[y][x]]}`); }));
    lat.forEach((e, i) => e.classList.toggle('ok', '' + pf[i] === '' + cuenta(lleno[i])));
    cab.forEach((e, i) => e.classList.toggle('ok', '' + pc[i] === '' + cuenta(colu(lleno, i))));
  }
  const bajo = (x, y) => document.elementFromPoint(x, y)?.closest('.cn');
  let ult = [0, 0]; sinDesplazar(tabla);
  tabla.addEventListener('pointerdown', e => { const b = bajo(e.clientX, e.clientY); if (!b) return; ult = [e.clientX, e.clientY]; const { y, x } = b.dataset; pincel = v[y][x] === modo ? 0 : modo; pon(+y, +x, pincel); });
  tabla.addEventListener('pointermove', e => { 
    if (pincel === null) return;
    /* Se recorre el tramo entero para no saltar casillas al arrastrar deprisa */
    const [a, c] = ult, dx = e.clientX - a, dy = e.clientY - c, n = Math.ceil(Math.hypot(dx, dy) / 8); ult = [e.clientX, e.clientY];
    for (let i = 1; i <= n && pincel !== null; i++) { const b = bajo(a + dx * i / n, c + dy * i / n); if (b && tabla.contains(b)) pon(+b.dataset.y, +b.dataset.x, pincel); }
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => tabla.addEventListener(t, () => { pincel = null; }));
  const b1 = boton('Pintar', () => cambia(1)), b2 = boton('Descartar', () => cambia(2));
  const cambia = m => { modo = m; b1.setAttribute('aria-pressed', m === 1); b2.setAttribute('aria-pressed', m === 2); };
  cambia(1); pinta();
  caja.append(tabla, crea('div', { className: 'fila' }, b1, b2));
};

/* ---------- Balanza ----------
   La moneda falsa no está decidida de antemano: la prueba responde siempre
   con el caso más difícil, así que no se gana por suerte. */
PRUEBAS.balanza = (caja, d, api) => {
  const N = d.n;
  let casos, donde, usadas;
  const hist = crea('ol', { className: 'historial' }), estado = crea('p', { className: 'estado', role: 'status' });
  const dib = crea('div', { className: 'balanza' }), mon = crea('div', { className: 'monedas' });
  const inicio = () => {
    casos = [];
    for (let i = 0; i < N; i++) { casos.push([i, 1]); if (d.desconocido) casos.push([i, -1]); }
    donde = Array(N).fill(0); usadas = 0; hist.replaceChildren(); pinta(0);
  };
  const lado = l => donde.flatMap((x, i) => x === l ? [i] : []);
  function pinta(inc) {
    const ang = inc * 9, der = lado(1), izq = lado(-1), dy = Math.sin(ang * Math.PI / 180) * 105;
    const plato = (x, y, l) => `<g style="transform:translate(${x}px,${y}px)" class="plato"><path d="M0 0L-46 62M0 0L46 62" class="cuerda"/><path d="M-54 62H54Q44 82 0 82Q-44 82 -54 62Z" class="cuenco"/>${l.map((m, i) => { const f = Math.floor(i / 4), en = Math.min(4, l.length - f * 4); return `<g transform="translate(${((i % 4) - (en - 1) / 2) * 24} ${51 - f * 23})"><circle r="11.5" class="mon"/><text y="4.5" text-anchor="middle">${m + 1}</text></g>`; }).join('')}</g>`;
    dib.innerHTML = `<svg viewBox="0 0 320 210" role="img" aria-label="Balanza"><path d="M160 34V186M110 196Q160 176 210 196Z" class="pie"/><g style="transform:rotate(${ang}deg);transform-origin:160px 44px"><path d="M55 44H265" class="brazo"/></g>${plato(55, 44 - dy, izq)}${plato(265, 44 + dy, der)}<circle cx="160" cy="44" r="9" class="eje"/></svg>`;
    mon.replaceChildren(...donde.map((x, i) => crea('button', {
      type: 'button', className: 'moneda ' + (x < 0 ? 'izq' : x > 0 ? 'der' : ''), 'aria-label': `Moneda ${i + 1}, ${x < 0 ? 'plato izquierdo' : x > 0 ? 'plato derecho' : 'fuera'}`,
      onclick: () => { donde[i] = x === 0 ? -1 : x === -1 ? 1 : 0; api.son('toque'); pinta(0); }
    }, crea('b', {}, String(i + 1)), crea('small', {}, x < 0 ? 'izq.' : x > 0 ? 'der.' : 'fuera'))));
    estado.textContent = `Pesadas que te quedan: ${d.pesadas - usadas}`;
  }
  const pesar = () => {
    const a = lado(-1), b = lado(1);
    if (usadas >= d.pesadas) return api.aviso('Ya no puedes pesar más. Di cuál es la moneda falsa.');
    if (!a.length || a.length !== b.length) return api.aviso('Pon el mismo número de monedas en cada plato.');
    const r = { '-1': [], 0: [], 1: [] };
    casos.forEach(([m, s]) => r[a.includes(m) ? -s : b.includes(m) ? s : 0].push([m, s]));
    const max = Math.max(...Object.values(r).map(x => x.length));
    const sale = baraja([-1, 0, 1].filter(k => r[k].length === max))[0];
    casos = r[sale]; usadas++; pinta(sale); api.son(sale ? 'mal2' : 'toque');
    const txt = l => l.map(x => x + 1).join(' ');
    hist.append(crea('li', {}, `${txt(a)}  contra  ${txt(b)}: `, crea('b', {}, sale ? 'pesa más la ' + (sale < 0 ? 'izquierda' : 'derecha') : 'equilibrio')));
  };
  const sm = crea('select', { id: 'falsa', 'aria-label': 'Moneda falsa' }, ...[...Array(N)].map((_, i) => crea('option', { value: i }, 'La ' + (i + 1))));
  const ss = d.desconocido ? crea('select', { id: 'peso', 'aria-label': 'Qué le pasa' }, crea('option', { value: 1 }, 'pesa más'), crea('option', { value: -1 }, 'pesa menos')) : null;
  const acusar = () => {
    const m = +sm.value, s = ss ? +ss.value : 1;
    if (casos.length === 1 && casos[0][0] === m && casos[0][1] === s) return api.ganar();
    const otro = casos.find(([x, y]) => x !== m || y !== s);
    api.fallar(casos.length > 1 ? `No bastaba para saberlo: también podía ser la ${otro[0] + 1}. Empezamos de nuevo.` : `Era la ${otro[0] + 1}. Empezamos de nuevo.`);
    inicio();
  };
  caja.append(dib, estado, mon, crea('p', { className: 'nota' }, 'Toca una moneda para pasarla a la izquierda, a la derecha o fuera.'),
    crea('div', { className: 'fila' }, boton('Pesar', pesar, 'coral'), boton('Vaciar platos', () => { donde.fill(0); pinta(0); })), hist,
    crea('div', { className: 'acusa' }, crea('span', {}, 'La falsa es:'), sm, ss, boton('Señalar', acusar)));
  inicio();
};

/* ---------- Torre de Hanói ---------- */
PRUEBAS.hanoi = (caja, d, api) => {
  const p = [[...Array(d.discos)].map((_, i) => d.discos - i), [], []];
  let sel = -1, mov = 0;
  const col = ['#ffc93c', '#f0402c', '#2f9e8f', '#5a78d1', '#9a6bc9', '#f39a4a'];
  const estado = crea('p', { className: 'estado', role: 'status' });
  const bs = p.map((_, i) => crea('button', {
    type: 'button', className: 'poste', onclick: () => {
      if (sel < 0) { if (!p[i].length) return api.aviso('Ese poste está vacío.'); sel = i; api.son('toque'); }
      else {
        if (sel !== i) {
          if (p[i].length && p[i].at(-1) < p[sel].at(-1)) { sel = -1; pinta(); return api.aviso('No puedes poner una piedra grande sobre una pequeña.'); }
          p[i].push(p[sel].pop()); mov++; api.son('piedra');
        }
        sel = -1;
      }
      pinta(); if (p[2].length === d.discos) api.ganar();
    }
  }));
  const pinta = () => {
    bs.forEach((b, i) => {
      b.classList.toggle('sel', sel === i);
      b.setAttribute('aria-label', `Poste ${i + 1}: ${p[i].length ? 'piedras ' + p[i].join(', ') : 'vacío'}`);
      b.replaceChildren(...p[i].map((x, k) => crea('i', { style: `width:${28 + 68 * x / d.discos}%;background:${col[x - 1]}`, className: sel === i && k === p[i].length - 1 ? 'alza' : '' })));
    });
    estado.textContent = `Movimientos: ${mov} · Mínimo: ${2 ** d.discos - 1}`;
  };
  pinta(); caja.append(crea('div', { className: 'hanoi' }, ...bs), estado, crea('p', { className: 'nota' }, 'Toca el poste del que quieres coger la pieza y luego el poste donde la quieres dejar.'));
};

/* ---------- Losas deslizantes ---------- */
PRUEBAS.deslizante = (caja, d, api) => {
  const n = d.n, T = n * n, v = [...Array(T)].map((_, i) => (i + 1) % T);
  let mov = 0;
  const vecinos = h => [h % n ? h - 1 : -1, h % n < n - 1 ? h + 1 : -1, h - n, h + n].filter(x => x >= 0 && x < T);
  let h = T - 1, ant = -1;
  const lista = () => v.every((x, i) => x === (i + 1) % T);
  for (let k = 0; k < 80 || lista(); k++) { const o = vecinos(h).filter(x => x !== ant), j = o[azar(o.length)]; [v[h], v[j]] = [v[j], v[h]]; ant = h; h = j; }
  const estado = crea('p', { className: 'estado', role: 'status' }), zona = crea('div', { className: 'rejilla losas', style: `--n:${n}` });
  const mueve = i => {
    const z = v.indexOf(0); if (!vecinos(z).includes(i)) return;
    [v[z], v[i]] = [v[i], v[z]]; mov++; api.son('piedra'); pinta(); if (lista()) api.ganar();
  };
  const pinta = () => {
    zona.replaceChildren(...v.map((x, i) => x ? crea('button', { type: 'button', className: 'losa' + (x === i + 1 ? ' ok' : ''), onclick: () => mueve(i) }, String(x)) : crea('div', { className: 'hueco-l' })));
    estado.textContent = `Movimientos: ${mov}`;
  };
  zona.tabIndex = 0;
  caja.addEventListener('keydown', e => {
    const z = v.indexOf(0), j = { ArrowLeft: z % n < n - 1 ? z + 1 : -1, ArrowRight: z % n ? z - 1 : -1, ArrowUp: z + n, ArrowDown: z - n }[e.key];
    if (j === undefined) return; e.preventDefault(); if (j >= 0 && j < T) { mueve(j); zona.focus(); }
  });
  pinta(); caja.append(zona, estado);
};

/* ---------- Faros que no se ven (reinas) ---------- */
PRUEBAS.reinas = (caja, d, api) => {
  const n = d.n, puesta = new Set(d.fijas.map((c, f) => f * n + c)), fijas = new Set(puesta);
  const ve = (a, b) => { const f = Math.floor(a / n) - Math.floor(b / n), c = a % n - b % n; return !f || !c || Math.abs(f) === Math.abs(c); };
  const estado = crea('p', { className: 'estado', role: 'status' });
  const F = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M14 37L16 16H24L26 37Z" fill="#fff"/><path d="M15.4 22H24.6L25 28H15Z" fill="#f0402c"/><rect x="15" y="9" width="10" height="7" fill="#ffe66b"/><path d="M13 9Q20 1 27 9Z" fill="#f0402c"/></svg>';
  const bs = [...Array(n * n)].map((_, i) => crea('button', {
    type: 'button', className: 'escaque' + ((Math.floor(i / n) + i) % 2 ? ' osc' : '') + (fijas.has(i) ? ' dada' : ''), onclick: () => {
      if (fijas.has(i)) return api.aviso('Ese faro no se puede quitar.');
      if (!puesta.delete(i)) puesta.add(i);
      api.son('toque'); pinta(); if (puesta.size === n && !bs.some(b => b.classList.contains('choca'))) api.ganar();
    }
  }));
  const pinta = () => {
    const l = [...puesta];
    bs.forEach((b, i) => { b.innerHTML = puesta.has(i) ? F : ''; b.classList.toggle('choca', puesta.has(i) && l.some(x => x !== i && ve(i, x))); b.setAttribute('aria-label', `Fila ${Math.floor(i / n) + 1}, columna ${i % n + 1}: ${puesta.has(i) ? 'faro' : 'vacía'}`); });
    estado.textContent = `Faros: ${l.length} de ${n}` + (bs.some(b => b.classList.contains('choca')) ? '. Los marcados en rojo se ven entre sí.' : '');
  };
  pinta(); caja.append(crea('div', { className: 'rejilla reinas', style: `--n:${n}` }, ...bs), estado);
};

/* ---------- Código de banderas ---------- */
PRUEBAS.senales = (caja, d, api) => {
  const B = [
    ['Roja', '<rect width="40" height="30" fill="#f0402c"/>'],
    ['Sol', '<rect width="40" height="30" fill="#2f6fde"/><circle cx="20" cy="15" r="8" fill="#ffd23f"/>'],
    ['Cruz', '<rect width="40" height="30" fill="#fff"/><path d="M20 0V30M0 15H40" stroke="#2f6fde" stroke-width="8"/>'],
    ['Rayas', '<rect width="40" height="30" fill="#ffd23f"/><path d="M10 0V30M30 0V30" stroke="#12343f" stroke-width="7"/>'],
    ['Mitades', '<rect width="40" height="30" fill="#fff"/><rect x="20" width="20" height="30" fill="#2f9e5b"/>'],
    ['Aspa', '<rect width="40" height="30" fill="#7a3fa8"/><path d="M0 0L40 30M40 0L0 30" stroke="#fff" stroke-width="7"/>']
  ];
  const svg = i => `<svg viewBox="0 0 40 30" aria-hidden="true">${B[i][1]}</svg>`;
  let clave = baraja([0, 1, 2, 3, 4, 5]).slice(0, d.largo), act = [], usados = 0;
  const hist = crea('ol', { className: 'senales' }), linea = crea('div', { className: 'mastil' }), estado = crea('p', { className: 'estado', role: 'status' });
  const teclas = B.map(([nom], i) => crea('button', { type: 'button', className: 'bandera', 'aria-label': 'Bandera ' + nom, html: svg(i), onclick: () => { if (act.length < d.largo && !act.includes(i)) { act.push(i); api.son('toque'); pinta(); } } }));
  const pinta = () => {
    linea.replaceChildren(...[...Array(d.largo)].map((_, i) => act[i] === undefined ? crea('span', { className: 'hueco-b' }) : crea('button', { type: 'button', className: 'bandera', 'aria-label': 'Quitar ' + B[act[i]][0], html: svg(act[i]), onclick: () => { act.splice(i, 1); pinta(); } })));
    teclas.forEach((t, i) => { t.disabled = act.includes(i); });
    estado.textContent = `Intentos disponibles: ${d.intentos - usados}`;
  };
  const probar = () => {
    if (act.length < d.largo) return api.aviso('Coloca las cuatro banderas.');
    const bien = act.filter((x, i) => clave[i] === x).length, cerca = act.filter(x => clave.includes(x)).length - bien;
    const li = crea('li', {}, crea('span', { className: 'banderitas', html: act.map(svg).join('') }), crea('span', {}, `${bien} en su sitio, ${cerca} en otro`));
    li.dataset.r = act.join('') + ',' + bien + ',' + cerca;
    hist.append(li); usados++; act = []; pinta();
    if (bien === d.largo) return api.ganar();
    api.son('piedra');
    if (usados >= d.intentos) {
      api.fallar('Se acabaron los intentos. Era: ' + clave.map(i => B[i][0]).join(', ') + '. Hay un código nuevo.');
      clave = baraja([0, 1, 2, 3, 4, 5]).slice(0, d.largo); usados = 0; hist.replaceChildren(); pinta();
    }
  };
  pinta(); caja.append(hist, linea, crea('div', { className: 'banderas' }, ...teclas), estado, boton('Izar banderas', probar, 'coral'));
};

/* ---------- Tabla de deducción ---------- */
PRUEBAS.tabla = (caja, d, api) => {
  const sel = d.filas.map((f, y) => [...Array(d.columnas)].map((_, x) => crea('select', { id: `t${y}${x}`, 'aria-label': `${f.nombre}, faro ${x + 1}`, onchange: () => marca(y) }, crea('option', { value: '' }, '—'), ...f.valores.map(v => crea('option', { value: v }, v)))));
  const marca = y => sel[y].forEach(s => s.classList.toggle('choca', !!s.value && sel[y].filter(o => o.value === s.value).length > 1));
  caja.append(listaClaves(d.claves), crea('div', { className: 'deduce', style: `--n:${d.columnas}` }, ...[...Array(d.columnas)].map((_, x) => crea('b', {}, 'Faro ' + (x + 1))), ...d.filas.flatMap((f, y) => [crea('span', {}, f.nombre), ...sel[y]])),
    boton('Comprobar', () => {
      if (sel.flat().some(s => !s.value)) return api.aviso('Rellena todas las casillas.');
      if (d.filas.every((f, y) => f.solucion.every((v, x) => sel[y][x].value === v))) api.ganar(); else api.fallar('Hay algo que no cuadra con las pistas.');
    }, 'coral'));
};
