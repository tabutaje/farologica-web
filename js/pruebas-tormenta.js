/* ============================================================
   MOTORES DE LAS ISLAS 16 EN ADELANTE
   Mismo formato que js/pruebas.js
   ============================================================ */

/* Dedo, ratón o teclado sobre un tablero de F x C casillas iguales.
   Avisa de la casilla al pulsar, al pasar de una a otra (sin saltarse ninguna) y al soltar.
   Con teclado: flechas para moverse e Intro para pulsar y soltar. */
function porCasillas(el, F, C, { baja, mueve, sube }) {
  let en = -1, cur = -1, tecla = false;
  const cual = e => { const r = el.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * C), y = Math.floor((e.clientY - r.top) / r.height * F); return x < 0 || y < 0 || x >= C || y >= F ? -1 : y * C + x; };
  const hasta = i => { while (en !== i) { const dy = Math.floor(i / C) - Math.floor(en / C), dx = i % C - en % C; en += Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : Math.sign(dy) * C; mueve?.(en); } };
  el.style.touchAction = 'none'; sinDesplazar(el);
  el.addEventListener('pointerdown', e => { const i = cual(e); if (i < 0) return; try { el.setPointerCapture(e.pointerId); } catch { /* prueba automática */ } marca(-1); tecla = false; en = i; baja?.(i); });
  el.addEventListener('pointermove', e => { if (en < 0 || tecla) return; const i = cual(e); if (i >= 0 && i !== en) hasta(i); });
  const suelta = () => { if (en < 0) return; const i = en; en = -1; sube?.(i); };
  el.addEventListener('pointerup', suelta); el.addEventListener('pointercancel', suelta);
  const foco = creaSVG('rect', { width: 44, height: 44, x: 3, y: 3, rx: 8, class: 'foco' });
  function marca(i) { cur = i; if (i < 0) return foco.remove(); foco.setAttribute('transform', `translate(${i % C * 50} ${Math.floor(i / C) * 50})`); el.append(foco); }
  el.setAttribute('tabindex', 0); el.setAttribute('role', 'application');
  el.addEventListener('keydown', e => {
    const m = DIR4[e.key];
    if (m) { e.preventDefault(); const c = Math.max(cur, 0), y = Math.floor(c / C) + (cur < 0 ? 0 : m[0]), x = c % C + (cur < 0 ? 0 : m[1]); if (y < 0 || x < 0 || y >= F || x >= C) return; const i = y * C + x; if (tecla) hasta(i); marca(i); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (cur < 0) return marca(0); if (tecla) { tecla = false; suelta(); } else { tecla = true; en = cur; baja?.(cur); } marca(cur); }
  });
}
const vecinas = (a, b, n) => Math.abs(Math.floor(a / n) - Math.floor(b / n)) + Math.abs(a % n - b % n) === 1;
const centro = (i, n) => `${i % n * 50 + 25} ${Math.floor(i / n) * 50 + 25}`;
const linea = () => crea('p', { className: 'estado', role: 'status' });
const nota = t => crea('p', { className: 'nota' }, t);
/* Botón Deshacer: guarda copias del estado */
function memoria(pon) {
  const h = [], b = boton('Deshacer', () => { if (h.length) { pon(JSON.parse(h.pop())); b.disabled = !h.length; } }); b.disabled = true;
  return { b, guarda(x) { h.push(JSON.stringify(x)); b.disabled = false; } };
}
const TINTES = ['#f0402c', '#ffc93c', '#2f6fde', '#3fa85b', '#9b59d0', '#ff9a4a', '#f59ac0', '#6b4a3a', '#2bb3b3', '#a9b8bc'];

/* ---------- Tubos de colores ----------
   tubos: cada uno de abajo arriba, una letra por color */
PRUEBAS.vasos = (caja, d, api) => {
  let v = [...d.tubos], sel = -1; const C = 4, estado = linea();
  const mem = memoria(x => { v = x; sel = -1; pinta(); });
  const bs = v.map((_, i) => crea('button', { type: 'button', className: 'tubo-c', onclick: () => {
    if (sel < 0) { if (v[i]) { sel = i; api.son('toque'); } return pinta(); }
    const a = sel; sel = -1; if (a === i) return pinta();
    const c = v[a].at(-1); let q = 1; while (v[a].at(-1 - q) === c) q++;
    if (v[i].length === C) api.aviso('Ese tubo está lleno.');
    else if (v[i] && v[i].at(-1) !== c) api.aviso('Solo se puede echar sobre el mismo color o en un tubo vacío.');
    else { mem.guarda(v); q = Math.min(q, C - v[i].length); v[a] = v[a].slice(0, -q); v[i] += c.repeat(q); api.son('agua'); }
    pinta(); if (v.every(listo)) api.ganar();
  } }));
  const listo = x => !x || (x.length === C && [...x].every(c => c === x[0]));
  const num = c => 'abcdefgh'.indexOf(c);
  function pinta() {
    bs.forEach((b, i) => {
      b.innerHTML = [...v[i]].map(c => `<i style="background:${TINTES[num(c)]}">${num(c) + 1}</i>`).join('');
      b.classList.toggle('sel', sel === i); b.classList.toggle('lleno-c', !!v[i] && listo(v[i]));
      b.setAttribute('aria-label', `Tubo ${i + 1}, de arriba abajo: ${v[i] ? [...v[i]].reverse().map(c => 'color ' + (num(c) + 1)).join(', ') : 'vacío'}`);
    });
    estado.textContent = `Tubos completos: ${v.filter(x => x && listo(x)).length} de ${new Set(d.tubos.join('')).size}`;
  }
  pinta(); caja.append(crea('div', { className: 'tubos' }, ...bs), estado, mem.b, nota('Toca un tubo y después el tubo donde quieres echarlo.'));
};

/* ---------- Unir parejas ----------
   tablero: dos veces cada letra y puntos en lo libre */
PRUEBAS.enlaces = (caja, d, api) => {
  const n = d.tablero.length, T = d.tablero.join(''), L = [...new Set(T.replace(/\./g, ''))].sort(), cam = {}; L.forEach(l => { cam[l] = []; });
  let act = null; const estado = linea(), svg = creaSVG('svg', { viewBox: `0 0 ${n * 50} ${n * 50}`, class: 'cuadricula', 'aria-label': 'Tablero de parejas' });
  svg.innerHTML = [...T].map((_, i) => `<rect x="${i % n * 50 + 1.5}" y="${Math.floor(i / n) * 50 + 1.5}" width="47" height="47" rx="6" class="cas"/>`).join('') + '<g class="lineas"></g>' +
    [...T].map((c, i) => c === '.' ? '' : `<g transform="translate(${centro(i, n)})"><circle r="17" fill="${TINTES[L.indexOf(c)]}" class="cabo"/><text y="7" class="cabo-n">${L.indexOf(c) + 1}</text></g>`).join('');
  const de = i => L.find(l => cam[l].includes(i)), entera = l => cam[l].length > 1 && T[cam[l].at(-1)] === l;
  const mueve = i => {
    if (!act) return; const c = cam[act];
    if (c.includes(i)) c.length = c.indexOf(i) + 1;
    else {
      if (entera(act) || !vecinas(c.at(-1), i, n) || (T[i] !== '.' && T[i] !== act)) return;
      const o = de(i); if (o) cam[o].length = cam[o].indexOf(i);
      c.push(i); if (T[i] === act) api.son('boya', L.indexOf(act) % 4);
    }
    pinta();
  };
  porCasillas(svg, n, n, {
    baja(i) { const o = T[i] !== '.' ? T[i] : de(i); if (o) { act = o; if (T[i] !== '.') cam[o] = [i]; else cam[o].length = cam[o].indexOf(i) + 1; api.son('toque'); pinta(); } else mueve(i); },
    mueve
  });
  function pinta() {
    svg.querySelector('.lineas').innerHTML = L.map((l, k) => cam[l].length > 1 ? `<path d="M${cam[l].map(i => centro(i, n)).join('L')}" stroke="${TINTES[k]}"/>` : '').join('');
    const libres = [...T].filter((c, i) => c === '.' && !de(i)).length, u = L.filter(entera).length;
    estado.textContent = `Parejas: ${u} de ${L.length} · Casillas libres: ${libres}`;
    if (u === L.length) { if (!libres) api.ganar(); else api.aviso('Ya has unido las parejas, pero quedan casillas libres.'); }
  }
  pinta(); caja.append(svg, estado, nota('Arrastra desde un número hasta su pareja. Toca un número para borrar su línea.'));
};

/* ---------- Empujar cajas ----------
   plano: # muro, @ tú, $ caja, x marca */
PRUEBAS.cajas = (caja, d, api) => {
  const P = d.plano, C = P[0].length, T = P.join(''), M = [...T].flatMap((c, i) => c === 'x' ? [i] : []);
  let e = { j: T.indexOf('@'), c: [...T].flatMap((c, i) => c === '$' ? [i] : []), m: 0 }; const estado = linea();
  const mem = memoria(x => { e = x; pinta(); });
  const svg = creaSVG('svg', { viewBox: `0 0 ${C * 40} ${P.length * 40}`, class: 'almacen', tabindex: 0, role: 'application', 'aria-label': 'Almacén. Muévete con las flechas' });
  const en = i => `translate(${i % C * 40}px,${Math.floor(i / C) * 40}px)`;
  svg.innerHTML = [...T].map((c, i) => `<rect x="${i % C * 40}" y="${Math.floor(i / C) * 40}" width="40.5" height="40.5" class="${c === '#' ? 'pared' : 'suelo'}"/>` + (c === 'x' ? `<path d="M${i % C * 40 + 12} ${Math.floor(i / C) * 40 + 12}l16 16m0 -16l-16 16" class="marca-x"/>` : '')).join('');
  const cs = e.c.map(() => { const g = creaSVG('g', { class: 'bulto' }, '<rect x="4" y="4" width="32" height="32" rx="4"/><path d="M4 14H36M4 26H36M12 4V36M28 4V36"/>'); svg.append(g); return g; });
  const yo = creaSVG('g', { class: 'mozo' }, '<circle cx="20" cy="21" r="14" fill="#fff"/><path d="M6 17Q8 5 20 5T34 17Z" fill="#f0402c"/><path d="M4 17H36V20H4Z" fill="#12343f"/><circle cx="15" cy="25" r="2"/><circle cx="25" cy="25" r="2"/>'); svg.append(yo);
  function sigue(a, b) {
    const w = a * C + b, u = e.j + w, k = e.c.indexOf(u); if (T[u] === '#') return;
    if (k >= 0 && (T[u + w] === '#' || e.c.includes(u + w))) return;
    mem.guarda(e); e = { j: u, c: e.c.map((x, i) => i === k ? x + w : x), m: e.m + 1 }; api.son(k >= 0 ? 'piedra' : 'toque'); pinta();
    if (M.every(m => e.c.includes(m))) api.ganar();
  }
  function pinta() {
    yo.style.transform = en(e.j); cs.forEach((g, i) => { g.style.transform = en(e.c[i]); g.classList.toggle('bien-c', M.includes(e.c[i])); });
    estado.textContent = `Cajas en su marca: ${M.filter(m => e.c.includes(m)).length} de ${M.length} · Pasos: ${e.m}`;
  }
  let ini = null; sinDesplazar(svg);
  svg.addEventListener('pointerdown', v => { svg.setPointerCapture(v.pointerId); ini = [v.clientX, v.clientY]; });
  svg.addEventListener('pointermove', v => { if (!ini) return; const x = v.clientX - ini[0], y = v.clientY - ini[1]; if (Math.max(Math.abs(x), Math.abs(y)) < 34) return; ini = [v.clientX, v.clientY]; sigue(...(Math.abs(x) > Math.abs(y) ? [0, Math.sign(x)] : [Math.sign(y), 0])); });
  ['pointerup', 'pointercancel'].forEach(t => svg.addEventListener(t, () => { ini = null; }));
  caja.addEventListener('keydown', v => { const m = DIR4[v.key]; if (m) { v.preventDefault(); sigue(...m); } });
  pinta(); caja.append(svg, estado, cruceta(sigue), mem.b, nota('Usa las flechas o desliza el dedo por el almacén.'));
};

/* ---------- Flota escondida ----------
   filas, columnas: casillas con barco. dados: ~ agua, B barco, . por decidir */
PRUEBAS.flota = (caja, d, api) => {
  const n = d.filas.length, v = [...d.dados].map(c => '.B~'.indexOf(c)), estado = linea(), lista = crea('div', { className: 'astillero' });
  const B = i => v[i] === 1, L = [...Array(n).keys()];
  const cf = L.map(y => crea('b', {}, d.filas[y])), cc = L.map(x => crea('b', {}, d.columnas[x]));
  const bs = v.map((_, i) => crea('button', { type: 'button', className: 'mar' + (d.dados[i] !== '.' ? ' dada-f' : ''), onclick: () => { if (d.dados[i] !== '.') return api.aviso('Esa casilla no se puede cambiar.'); v[i] = (v[i] + 1) % 3; api.son(v[i] === 1 ? 'piedra' : 'toque'); pinta(); } }));
  /* Barcos formados: cada grupo de casillas seguidas */
  function grupos() {
    const r = [], u = new Set(); let choca = false;
    v.forEach((_, i) => {
      if (!B(i)) return; const x = i % n, y = Math.floor(i / n);
      if (y < n - 1 && ((x < n - 1 && B(i + n + 1)) || (x && B(i + n - 1)))) choca = true;
      if (u.has(i)) return; const w = x < n - 1 && B(i + 1) ? 1 : n; let k = i, l = 0;
      while (k < n * n && B(k) && (w === n || Math.floor(k / n) === y)) { u.add(k); l++; k += w; } r.push(l);
    });
    return { r: r.sort((a, b) => b - a), choca };
  }
  function pinta() {
    bs.forEach((b, i) => {
      const x = i % n, y = Math.floor(i / n), a = y && B(i - n), c = y < n - 1 && B(i + n), l = x && B(i - 1), r = x < n - 1 && B(i + 1), q = (p, s) => (p || s ? 0 : 46) + '%';
      b.innerHTML = B(i) ? `<u style="border-radius:${q(a, l)} ${q(a, r)} ${q(c, r)} ${q(c, l)}"></u>` : v[i] === 2 ? '<i></i>' : ''; b.classList.toggle('limpia', v[i] === 2);
      b.setAttribute('aria-label', `Fila ${y + 1}, columna ${x + 1}: ${['sin decidir', 'barco', 'agua'][v[i]]}`);
    });
    const cuenta = l => l.filter(B).length;
    const nf = L.map(y => cuenta(L.map(x => y * n + x))), nc = L.map(x => cuenta(L.map(y => y * n + x)));
    [[cf, nf, d.filas], [cc, nc, d.columnas]].forEach(([e, c, m]) => e.forEach((b, i) => { b.className = c[i] === m[i] ? 'ok' : c[i] > m[i] ? 'pasa' : ''; }));
    const { r, choca } = grupos(), q = [...r];
    lista.replaceChildren(...d.barcos.map(l => { const k = q.indexOf(l); if (k >= 0) q.splice(k, 1); return crea('span', { className: k >= 0 ? 'hecho-f' : '', html: '<i></i>'.repeat(l) }); }));
    estado.textContent = `Casillas de barco: ${v.filter(x => x === 1).length} de ${d.barcos.reduce((a, b) => a + b)}`;
    if (nf.every((c, i) => c === d.filas[i]) && nc.every((c, i) => c === d.columnas[i])) { if (choca) api.aviso('Hay barcos que se tocan por la esquina.'); else if (r.join() === [...d.barcos].sort((a, b) => b - a).join()) api.ganar(); else api.aviso('Las cuentas cuadran, pero los barcos no son los de la lista.'); }
  }
  const G = [crea('span'), ...cc]; L.forEach(y => G.push(cf[y], ...bs.slice(y * n, y * n + n)));
  pinta(); caja.append(lista, crea('div', { className: 'flota', style: `--n:${n}` }, ...G), estado, nota('Un toque: barco. Dos: agua. Tres: lo borra.'));
};

/* ---------- Sopa de letras con mensaje ----------
   tablero: filas de letras. palabras: las que hay que tachar. valor: lo que forman las que sobran */
PRUEBAS.sopa = (caja, d, api) => {
  const n = d.tablero.length, T = d.tablero.join(''), hechas = {}; let a = -1, esq = -1; const estado = linea();
  const svg = creaSVG('svg', { viewBox: `0 0 ${n * 50} ${n * 50}`, class: 'cuadricula sopa', 'aria-label': 'Sopa de letras' });
  svg.innerHTML = '<g class="tachon"></g>' + [...T].map((c, i) => `<text x="${i % n * 50 + 25}" y="${Math.floor(i / n) * 50 + 35}">${c}</text>`).join('');
  /* Raya recta más parecida a la que marca el dedo: así no hace falta acertar la casilla justa en las diagonales */
  const recta = (p, q) => {
    const y = Math.floor(p / n), x = p % n, dy = Math.floor(q / n) - y, dx = q % n - x, g = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, a = Math.round(Math.sin(g)), b = Math.round(Math.cos(g)), r = [p];
    for (let k = 1; k <= Math.max(Math.abs(dy), Math.abs(dx)); k++) { const f = y + a * k, c = x + b * k; if (f < 0 || c < 0 || f >= n || c >= n) break; r.push(f * n + c); }
    return r;
  };
  const pals = Object.fromEntries(d.palabras.map(p => [p, crea('span', {}, p)]));
  const fin = crea('div', { className: 'responder' }), campo = crea('input', { type: 'text', id: 'respuesta', autocomplete: 'off', autocapitalize: 'none', spellcheck: false, enterKeyHint: 'done', placeholder: 'Palabra', 'aria-label': 'Palabra escondida' });
  const prueba = () => { const x = campo.value.normalize('NFD').replace(/[\u0300-\u036f\s]/g, '').toUpperCase(); if (!x) return; if (x === d.valor) api.ganar(); else api.fallar('No es esa. Lee las letras que sobran fila a fila.'); };
  campo.setAttribute('autocorrect', 'off');
  campo.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') prueba(); };
  fin.append(campo, boton('Comprobar', prueba, 'coral')); fin.hidden = true;
  const intenta = (p, q) => {
    const c = recta(p, q); if (c.length < 2) return false; const w = c.map(i => T[i]).join(''), x = [w, [...w].reverse().join('')].find(z => pals[z] && !hechas[z]);
    if (!x) { if (c.length > 2) api.aviso('Esa no está en la lista.'); return false; } api.aviso(''); hechas[x] = c; pals[x].className = 'hecha-s'; api.son('boya', Object.keys(hechas).length % 4); return true;
  };
  porCasillas(svg, n, n, {
    baja(i) { a = i; pinta(i); }, mueve(i) { pinta(i); },
    sube(i) { if (i !== a) { if (!intenta(a, i)) api.son('toque'); esq = -1; } else if (esq >= 0 && esq !== i) { intenta(esq, i); esq = -1; } else esq = esq === i ? -1 : i; a = -1; pinta(); }
  });
  function pinta(i) {
    const t = c => `<path d="M${centro(c[0], n)}L${centro(c.at(-1), n)}h.01"/>`, r = a >= 0 && recta(a, i), usa = new Set(Object.values(hechas).flat());
    svg.querySelector('.tachon').innerHTML = Object.values(hechas).map(t).join('') + (r ? `<g class="ahora-s">${t(r)}</g>` : '') + (esq >= 0 ? `<g class="ahora-s">${t([esq])}</g>` : '');
    const q = d.palabras.length - Object.keys(hechas).length; estado.textContent = q ? `Palabras por encontrar: ${q}` : 'Lee las letras que sobran, fila a fila. ¿Qué palabra forman?';
    if (!q) { fin.hidden = false; svg.querySelectorAll('text').forEach((x, k) => x.classList.toggle('sobra', !usa.has(k))); }
  }
  pinta(); caja.append(svg, crea('div', { className: 'palabras' }, ...Object.values(pals)), estado, fin, nota('Arrastra de la primera letra a la última, o toca las dos.'));
};

/* ---------- Vuelta del caballo ---------- */
PRUEBAS.caballo = (caja, d, api) => {
  const n = d.n; let c = [d.salida]; const estado = linea(), mem = memoria(x => { c = x; pinta(); });
  const salta = (a, b) => { const y = Math.abs(Math.floor(a / n) - Math.floor(b / n)), x = Math.abs(a % n - b % n); return x * y === 2; };
  const CAB = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M11 35H31Q32 24 28 16Q25 8 17 7L15 3L12 9Q6 15 6 21L10 25L18 20Q18 26 12 30Z" fill="#fffaf0" stroke="#12343f" stroke-width="2.4" stroke-linejoin="round"/><circle cx="14.5" cy="14" r="1.8" fill="#12343f"/></svg>';
  const bs = [...Array(n * n)].map((_, i) => crea('button', { type: 'button', className: 'escaque' + ((Math.floor(i / n) + i % n) % 2 ? ' osc' : ''), onclick: () => {
    if (c.includes(i)) return api.aviso('Por esa casilla ya has pasado.'); if (!salta(c.at(-1), i)) return api.aviso('El caballo no llega ahí: dos casillas en línea recta y una de lado.');
    mem.guarda(c); c = [...c, i]; api.son('piedra'); pinta(); if (c.length === n * n) api.ganar(); else if (!bs.some((_, j) => !c.includes(j) && salta(i, j))) api.aviso('El caballo no tiene a dónde ir. Deshaz algún salto.');
  } }));
  function pinta() {
    bs.forEach((b, i) => { const k = c.indexOf(i), yo = k === c.length - 1, va = k < 0 && salta(c.at(-1), i); b.innerHTML = yo ? CAB : k >= 0 ? `<b>${k + 1}</b>` : va ? '<i></i>' : ''; b.classList.toggle('pisada', k >= 0 && !yo); b.setAttribute('aria-label', `Fila ${Math.floor(i / n) + 1}, columna ${i % n + 1}: ${yo ? 'caballo' : k >= 0 ? 'visitada' : va ? 'puede saltar aquí' : 'libre'}`); });
    estado.textContent = `Casillas visitadas: ${c.length} de ${n * n}`;
  }
  pinta(); caja.append(crea('div', { className: 'rejilla reinas caballo', style: `--n:${n}` }, ...bs), estado, mem.b, nota('Los puntos señalan los saltos posibles.'));
};

/* ---------- Ranas que se cruzan ---------- */
PRUEBAS.ranas = (caja, d, api) => {
  const k = d.cada, meta = 'b'.repeat(k) + '.' + 'a'.repeat(k); let s = 'a'.repeat(k) + '.' + 'b'.repeat(k); const estado = linea(), mem = memoria(x => { s = x; pinta(); });
  const va = i => { if (s[i] === '.') return -1; const w = s[i] === 'a' ? 1 : -1; return s[i + w] === '.' ? i + w : s[i + 2 * w] === '.' && s[i + w] !== s[i] ? i + 2 * w : -1; };
  const rana = c => `<svg viewBox="0 0 40 46" aria-hidden="true"${c === 'b' ? ' style="transform:scaleX(-1)"' : ''}><g fill="${c === 'a' ? '#3fa85b' : '#d9772b'}"><ellipse cx="18" cy="28" rx="15" ry="11"/><circle cx="27" cy="17" r="8"/><path d="M4 30L1 41H13ZM22 36L22 42H33L28 33Z"/></g><circle cx="30" cy="14" r="4" fill="#fff"/><circle cx="31.5" cy="14" r="2"/></svg>`;
  const bs = [...s].map((_, i) => crea('button', { type: 'button', className: 'nenufar', onclick: () => {
    const j = va(i); if (s[i] === '.') return; if (j < 0) return api.aviso('Esa rana no puede moverse ahora.');
    mem.guarda(s); const l = [...s]; l[j] = l[i]; l[i] = '.'; s = l.join(''); api.son('agua'); pinta();
    if (s === meta) api.ganar(); else if (!bs.some((_, x) => va(x) >= 0)) api.aviso('Nadie puede moverse. Deshaz algún salto o reinicia.');
  } }));
  function pinta() { bs.forEach((b, i) => { b.innerHTML = (s[i] === '.' ? '' : rana(s[i])) + '<i></i>'; b.setAttribute('aria-label', `Piedra ${i + 1}: ${s[i] === '.' ? 'libre' : s[i] === 'a' ? 'rana verde, mira a la derecha' : 'rana naranja, mira a la izquierda'}`); }); estado.textContent = `En su sitio: ${[...s].filter((c, i) => c !== '.' && c === meta[i]).length} de ${2 * k}`; }
  pinta(); caja.append(crea('div', { className: 'charca', style: `--n:${2 * k + 1}` }, ...bs), estado, mem.b, nota('Toca una rana para que avance o salte.'));
};

/* ---------- Boyas que saltan (solitario) ----------
   tablero: o boya, . hueco, espacio fuera del tablero. final: casilla de la última */
PRUEBAS.saltos = (caja, d, api) => {
  const C = d.tablero[0].length; let g = d.tablero.join(''), sel = -1; const estado = linea(), mem = memoria(x => { g = x; sel = -1; pinta(); });
  const va = (i, j) => { if (g[i] !== 'o' || g[j] !== '.') return false; const y = Math.floor(j / C) - Math.floor(i / C), x = j % C - i % C; return ((!y && Math.abs(x) === 2) || (!x && Math.abs(y) === 2)) && g[(i + j) / 2] === 'o'; };
  const todas = [...g].map((_, i) => i);
  const bs = todas.map(i => g[i] === ' ' ? crea('span') : crea('button', { type: 'button', className: 'agujero' + (i === d.final ? ' centro-s' : ''), onclick: () => {
    if (g[i] === 'o') { sel = sel === i ? -1 : i; api.son('toque'); return pinta(); }
    if (sel < 0) return; if (!va(sel, i)) return api.aviso('Tiene que saltar por encima de otra boya y caer justo detrás.');
    mem.guarda(g); const l = [...g]; l[sel] = l[(sel + i) / 2] = '.'; l[i] = 'o'; g = l.join(''); sel = -1; api.son('agua'); pinta();
    const q = todas.filter(j => g[j] === 'o'); if (q.length === 1 && q[0] === d.final) return api.ganar();
    if (q.length === 1) api.aviso('Solo queda una, pero no está en el centro.'); else if (!q.some(a => todas.some(b => va(a, b)))) api.aviso('Ya no se puede saltar. Deshaz algún salto o reinicia.');
  } }));
  function pinta() { bs.forEach((b, i) => { if (g[i] === ' ') return; b.innerHTML = g[i] === 'o' ? '<i></i>' : ''; b.classList.toggle('sel', sel === i); b.classList.toggle('llega-s', sel >= 0 && va(sel, i)); b.setAttribute('aria-label', `Fila ${Math.floor(i / C) + 1}, columna ${i % C + 1}: ${g[i] === 'o' ? 'boya' : 'hueco'}`); }); estado.textContent = `Boyas: ${[...g].filter(c => c === 'o').length}`; }
  pinta(); caja.append(crea('div', { className: 'rejilla solitario', style: `--n:${C}` }, ...bs), estado, mem.b, nota('Toca una boya y después el hueco donde cae.'));
};

/* ---------- Soles y lunas ---------- */
PRUEBAS.solyluna = (caja, d, api) => {
  const n = Math.sqrt(d.inicio.length), m = n / 2, v = [...d.inicio], estado = linea();
  const DIB = { S: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2L24 9L32 6L32 14L39 18L33 23L35 31L27 31L23 38L18 32L10 35L10 27L2 23L8 18L6 10L14 10Z" fill="#f39a1c"/><circle cx="20" cy="20" r="8.5" fill="#ffd23f"/></svg>', L: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M25 4A17 17 0 1 0 36 27A14 14 0 0 1 25 4Z" fill="#3b55a5"/></svg>', '.': '' };
  const L = [...Array(n).keys()], lineas = [...L.map(y => L.map(x => y * n + x)), ...L.map(x => L.map(y => y * n + x))];
  const bs = v.map((_, i) => crea('button', { type: 'button', className: 'celda' + (d.inicio[i] !== '.' ? ' fija' : ''), onclick: () => { if (d.inicio[i] !== '.') return; v[i] = { '.': 'S', S: 'L', L: '.' }[v[i]]; api.son('toque'); pinta(); } }));
  function pinta() {
    const mal = new Set();
    lineas.forEach(l => { ['S', 'L'].forEach(c => { if (l.filter(i => v[i] === c).length > m) l.forEach(i => { if (v[i] === c) mal.add(i); }); }); l.forEach((i, k) => { if (k > 1 && v[i] !== '.' && v[i] === v[l[k - 1]] && v[i] === v[l[k - 2]]) [i, l[k - 1], l[k - 2]].forEach(x => mal.add(x)); }); });
    bs.forEach((b, i) => { b.innerHTML = DIB[v[i]]; b.classList.toggle('choca', mal.has(i)); b.setAttribute('aria-label', `Fila ${Math.floor(i / n) + 1}, columna ${i % n + 1}: ${{ S: 'sol', L: 'luna', '.': 'vacía' }[v[i]]}`); });
    const q = v.filter(c => c === '.').length; estado.textContent = `Casillas vacías: ${q}`; if (!q && !mal.size) api.ganar();
  }
  pinta(); caja.append(crea('div', { className: 'rejilla sudoku soles', style: `--n:${n}` }, ...bs), estado, nota('Un toque: sol. Dos: luna. Tres: lo borra. En rojo, lo que incumple una regla.'));
};

/* ---------- Parcelas ----------
   tablero: números y ceros */
PRUEBAS.parcelas = (caja, d, api) => {
  const n = d.tablero.length, T = d.tablero.flat(); let R = [], a = -1, esq = -1; const estado = linea();
  const svg = creaSVG('svg', { viewBox: `0 0 ${n * 50} ${n * 50}`, class: 'cuadricula', 'aria-label': 'Mapa de parcelas' });
  svg.innerHTML = T.map((_, i) => `<rect x="${i % n * 50 + 1}" y="${Math.floor(i / n) * 50 + 1}" width="48" height="48" class="cas"/>`).join('') + '<g class="lotes"></g>' + T.map((v, i) => v ? `<text x="${i % n * 50 + 25}" y="${Math.floor(i / n) * 50 + 34}">${v}</text>` : '').join('');
  const lote = (p, q) => { const y = [p, q].map(i => Math.floor(i / n)).sort((s, t) => s - t), x = [p, q].map(i => i % n).sort((s, t) => s - t); return { y: y[0], x: x[0], h: y[1] - y[0] + 1, w: x[1] - x[0] + 1 }; };
  const cas = r => T.map((_, i) => i).filter(i => { const y = Math.floor(i / n), x = i % n; return y >= r.y && y < r.y + r.h && x >= r.x && x < r.x + r.w; });
  const bien = r => { const q = cas(r).map(i => T[i]).filter(Boolean); return q.length === 1 && q[0] === r.w * r.h; };
  const pon = (p, q) => { const r = lote(p, q), c = cas(r); R = R.filter(o => !cas(o).some(i => c.includes(i))); R.push(r); api.son(bien(r) ? 'piedra' : 'toque'); };
  porCasillas(svg, n, n, {
    baja(i) { a = i; pinta(i); }, mueve(i) { pinta(i); },
    sube(i) {
      const p = a, en = R.find(r => cas(r).includes(i)); a = -1;
      if (p !== i) { pon(p, i); esq = -1; } else if (esq >= 0 && esq !== i) { pon(esq, i); esq = -1; } else if (en) { R = R.filter(r => r !== en); esq = -1; api.son('toque'); } else esq = esq === i ? -1 : i;
      pinta(); if (R.every(bien) && R.reduce((s, r) => s + r.w * r.h, 0) === n * n) api.ganar();
    }
  });
  function pinta(i) {
    const c = (r, k) => `<rect x="${r.x * 50 + 3}" y="${r.y * 50 + 3}" width="${r.w * 50 - 6}" height="${r.h * 50 - 6}" rx="9" class="lote ${k}"/>`, r = a >= 0 && lote(a, i);
    svg.querySelector('.lotes').innerHTML = R.map(o => c(o, bien(o) ? 'vale' : 'no')).join('') + (r ? c(r, 'ahora-p') : '') + (esq >= 0 ? c(lote(esq, esq), 'ahora-p') : '');
    estado.textContent = r && r.w * r.h > 1 ? `${r.w} × ${r.h} = ${r.w * r.h} casillas` : `Trozos correctos: ${R.filter(bien).length} de ${T.filter(Boolean).length}`;
  }
  pinta(); caja.append(svg, estado, nota('Arrastra de una esquina a la contraria, o toca las dos. Toca un trozo para borrarlo.'));
};

/* ---------- Camino de números ----------
   tablero: números dados y ceros */
PRUEBAS.numeros = (caja, d, api) => {
  const n = d.tablero.length, T = d.tablero.flat(), N = n * n, g = [...T]; let sel = -1, w = 1; const estado = linea();
  const svg = creaSVG('svg', { viewBox: `0 0 ${n * 50} ${n * 50}`, class: 'cuadricula', 'aria-label': 'Camino de números' });
  /* Borra lo puesto por el jugador desde un número en adelante, hasta el siguiente dado */
  const corta = v => { for (; v > 0 && v <= N; v += w) { const i = g.indexOf(v); if (i < 0 || T[i]) return; g[i] = 0; } };
  const mueve = i => {
    if (sel < 0 || !vecinas(sel, i, n)) return; const v = g[sel], s = v + w;
    if (g[i] === s) sel = i;
    else if (g[i] && g[i] === v - w) { corta(v); sel = i; }
    else if (!g[i] && s > 0 && s <= N) { const j = g.indexOf(s); if (j >= 0 && T[j]) { api.aviso(`El ${s} ya está en otra casilla.`); return; } if (j >= 0) corta(s); g[i] = s; sel = i; api.son('toque'); }
    else return;
    pinta();
  };
  let antes = -1, movido = false;
  porCasillas(svg, n, n, {
    baja(i) { antes = sel; movido = false; if (g[i]) { sel = i; pinta(); } else mueve(i); },
    mueve(i) { movido = true; mueve(i); },
    sube(i) { if (!movido && antes === i && g[i] && !T[i]) { corta(g[i]); sel = -1; } pinta(); }
  });
  const sentido = boton('', () => { w = -w; pinta(); });
  function pinta() {
    const pos = []; g.forEach((v, i) => { if (v) pos[v] = i; }); let h = '';
    for (let v = 1; v < N; v++) if (pos[v] !== undefined && pos[v + 1] !== undefined && vecinas(pos[v], pos[v + 1], n)) h += `<path d="M${centro(pos[v], n)}L${centro(pos[v + 1], n)}"/>`;
    svg.innerHTML = g.map((v, i) => `<rect x="${i % n * 50 + 1.5}" y="${Math.floor(i / n) * 50 + 1.5}" width="47" height="47" rx="6" class="cas${T[i] ? ' fija-n' : ''}${sel === i ? ' sel-n' : ''}"/>`).join('') + `<g class="lineas senda">${h}</g>` + g.map((v, i) => v ? `<text x="${i % n * 50 + 25}" y="${Math.floor(i / n) * 50 + 33}" class="${T[i] ? '' : 'mio'}">${v}</text>` : '').join('');
    sentido.textContent = w > 0 ? 'Contando hacia arriba' : 'Contando hacia abajo';
    const q = g.filter(v => !v).length; estado.textContent = q ? `Casillas vacías: ${q}` + (sel >= 0 ? ` · Desde el ${g[sel]}` : '') : '';
    if (!q) { if (pos.slice(2).every((p, k) => vecinas(p, pos[k + 1], n))) api.ganar(); else api.aviso('Está lleno, pero hay dos números seguidos que no se tocan.'); }
  }
  pinta(); caja.append(svg, estado, sentido, nota('Arrastra desde un número y se irán escribiendo los siguientes. Con el botón cuentas hacia atrás. Toca dos veces un número rojo para borrarlo, junto con los que lo siguen.'));
};

/* ---------- Cifras ---------- */
PRUEBAS.cifras = (caja, d, api) => {
  let e = { l: d.numeros, h: [] }, sel = -1, op = null; const estado = linea(), mem = memoria(x => { e = x; sel = -1; op = null; pinta(); });
  const fichas = crea('div', { className: 'numeros-c' }), hechas = crea('ul', { className: 'cuentas' });
  const ops = ['+', '−', '×', '÷'].map(o => { const b = boton(o, () => { if (sel < 0) return api.aviso('Elige antes un número.'); op = op === o ? null : o; api.son('toque'); pinta(); }); b.setAttribute('aria-label', { '+': 'más', '−': 'menos', '×': 'por', '÷': 'entre' }[o]); return b; });
  const toca = i => {
    api.son('toque'); if (sel < 0 || !op || sel === i) { sel = sel === i ? -1 : i; if (sel < 0) op = null; return pinta(); }
    const a = e.l[sel], b = e.l[i], r = { '+': a + b, '−': a - b, '×': a * b, '÷': a / b }[op];
    if (r <= 0) return api.aviso('El resultado tiene que ser mayor que cero.'); if (r % 1) return api.aviso(`${a} entre ${b} no da un número entero.`);
    mem.guarda(e); const s = sel; e = { l: [...e.l.filter((_, k) => k !== s && k !== i), r], h: [...e.h, `${a} ${op} ${b} = ${r}`] }; sel = -1; op = null; pinta();
    if (r === d.meta) api.ganar();
  };
  function pinta() {
    fichas.replaceChildren(...e.l.map((v, i) => crea('button', { type: 'button', className: 'losa' + (sel === i ? ' ok' : ''), 'data-v': v, onclick: () => toca(i) }, v)));
    ops.forEach(b => b.setAttribute('aria-pressed', b.textContent === op)); hechas.replaceChildren(...e.h.map(x => crea('li', {}, x)));
    estado.textContent = sel < 0 ? 'Elige un número.' : !op ? `${e.l[sel]}… Elige una operación.` : `${e.l[sel]} ${op} … Elige el otro número.`;
  }
  pinta(); caja.append(crea('div', { className: 'serie' }, crea('span', { className: 'incog' }, d.meta)), fichas, crea('div', { className: 'teclas' }, ...ops), estado, hechas, mem.b);
};

/* ---------- Cerillas ----------
   igualdad: de una cifra, como 6+4=4. mueve: cuántas hay que mover */
PRUEBAS.cerillas = (caja, d, api) => {
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  const POS = { a: [9, 5, 35, 5], b: [39, 9, 39, 35], c: [39, 43, 39, 69], d: [9, 73, 35, 73], e: [5, 43, 5, 69], f: [5, 9, 5, 35], g: [9, 39, 35, 39], h: [9, 39, 35, 39], v: [22, 26, 22, 52], i: [9, 32, 35, 32], j: [9, 46, 35, 46] };
  const E = [...d.igualdad], ini = [], hay = new Set(), hs = []; let mano = 0; const estado = linea();
  const svg = creaSVG('svg', { viewBox: `-4 -6 ${E.length * 54} 90`, class: 'cerillas' });
  E.forEach((c, k) => (/\d/.test(c) ? 'abcdefg' : c === '=' ? 'ij' : 'hv').split('').forEach(s => {
    const id = k + s, on = c === '=' || (/\d/.test(c) ? SEG[c].includes(s) : s === 'h' || c === '+'); if (on) { ini.push(id); hay.add(id); }
    const [x1, y1, x2, y2] = POS[s].map((v, q) => v + (q % 2 ? 0 : k * 54)), p = `M${x1} ${y1}L${x2} ${y2}`;
    const g = creaSVG('g', { class: 'cerilla' }, `<path d="${p}" class="palo"/><circle cx="${x2}" cy="${y2}" r="4" class="cabeza"/><path d="${p}" class="roce"/>`);
    g.dataset.id = id; svg.append(g); hs.push(g); if (c === '=') return;
    g.setAttribute('tabindex', 0); g.setAttribute('role', 'button');
    alPulsar(g, () => {
      if (hay.has(id)) { if (mano) return api.aviso('Coloca antes la cerilla que tienes en la mano.'); if (ini.includes(id) && ini.filter(x => !hay.has(x)).length >= d.mueve) return api.aviso(d.mueve === 1 ? 'Solo puedes mover una. Devuélvela a su sitio o pulsa Reiniciar.' : `Solo puedes mover ${d.mueve}. Devuelve alguna a su sitio o pulsa Reiniciar.`); hay.delete(id); mano = 1; api.son('toque'); }
      else { if (!mano) return api.aviso('Toca antes la cerilla que quieres mover.'); hay.add(id); mano = 0; api.son('piedra'); }
      pinta();
    });
  }));
  const lee = () => E.map((c, k) => { const s = [...hay].filter(x => parseInt(x) === k).map(x => x.at(-1)).sort().join(''); return c === '=' ? c : /\d/.test(c) ? Object.keys(SEG).find(z => SEG[z] === s) ?? '?' : s === 'hv' ? '+' : s === 'h' ? '-' : '?'; }).join('');
  function pinta() {
    hs.forEach(g => { g.classList.toggle('puesta', hay.has(g.dataset.id)); g.setAttribute('aria-label', hay.has(g.dataset.id) ? 'Cerilla' : 'Hueco'); }); svg.classList.toggle('en-mano', !!mano);
    const m = ini.filter(x => !hay.has(x)).length; estado.textContent = mano ? 'Tienes una cerilla en la mano: toca dónde ponerla.' : `Cerillas movidas: ${m} de ${d.mueve}`;
    if (mano || m !== d.mueve) return; const q = lee().match(/^(\d)([+-])(\d)=(\d)$/);
    if (q && (q[2] === '+' ? +q[1] + +q[3] : q[1] - q[3]) === +q[4]) api.ganar(); else api.aviso('Así no es una cuenta correcta. Vuelve a mover la cerilla o pulsa Reiniciar.');
  }
  pinta(); caja.append(svg, estado, crea('div', { className: 'muestra', html: '<b>Así son las cifras</b><svg viewBox="-4 -6 540 90" role="img" aria-label="Las diez cifras con cerillas">' + [...'0123456789'].map((c, k) => [...SEG[c]].map(s => { const [a, b, x, y] = POS[s]; return `<path d="M${a + k * 54} ${b}L${x + k * 54} ${y}"/>`; }).join('')).join('') + '</svg>' }));
};
