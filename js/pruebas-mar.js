/* ============================================================
   MÁS MOTORES DE PRUEBAS (islas 11 en adelante)
   Mismo formato que js/pruebas.js
   ============================================================ */
const DIR4 = { ArrowUp: [-1, 0], ArrowRight: [0, 1], ArrowDown: [1, 0], ArrowLeft: [0, -1] };
const alPulsar = (g, f) => {
  g.addEventListener('click', f);
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
};

/* Cuatro flechas en pantalla; f recibe (fila, columna) */
const cruceta = f => crea('div', { className: 'cruceta' }, ...[['arriba', 'ArrowUp', 0], ['izquierda', 'ArrowLeft', 270], ['abajo', 'ArrowDown', 180], ['derecha', 'ArrowRight', 90]].map(([n, k, g]) =>
  crea('button', { type: 'button', className: 'btn flecha-l ' + n, 'aria-label': n, onclick: () => f(...DIR4[k]), html: `<svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${g}deg)"><path d="M12 19V6M6 12L12 5L18 12"/></svg>` })));

/* ---------- Puentes entre islotes ----------
   islas: [columna, fila, puentes que necesita] */
PRUEBAS.puentes = (caja, d, api) => {
  const I = d.islas, S = 56, M = 32, W = Math.max(...I.map(i => i[0])), H = Math.max(...I.map(i => i[1]));
  const X = i => M + I[i][0] * S, Y = i => M + I[i][1] * S;
  const E = PRUEBAS.puentes.uniones(I).map(([a, b]) => ({ a, b, h: I[a][1] === I[b][1], n: 0 }));
  const cruza = (p, q) => {
    if (p.h === q.h) return false; if (!p.h) [p, q] = [q, p];
    const y = I[p.a][1], x = I[q.a][0];
    return I[p.a][0] < x && x < I[p.b][0] && I[q.a][1] < y && y < I[q.b][1];
  };
  let sel = -1;
  const svg = creaSVG('svg', { viewBox: `0 0 ${W * S + 2 * M} ${H * S + 2 * M}`, class: 'puentes' });
  const estado = crea('p', { className: 'estado', role: 'status' });
  const grado = i => E.reduce((s, e) => s + (e.a === i || e.b === i ? e.n : 0), 0);
  const cambia = e => {
    if (!e.n && E.some(o => o.n && cruza(e, o))) return api.aviso('Los puentes no pueden cruzarse.');
    e.n = (e.n + 1) % 3; api.son('piedra'); pinta();
    if (!I.every((t, i) => grado(i) === t[2])) return;
    const ok = new Set([0]), cola = [0];
    while (cola.length) { const x = cola.pop(); E.forEach(o => { if (!o.n || (o.a !== x && o.b !== x)) return; const y = o.a === x ? o.b : o.a; if (!ok.has(y)) { ok.add(y); cola.push(y); } }); }
    if (ok.size === I.length) api.ganar(); else api.aviso('Los números cuadran, pero hay islotes que se han quedado sueltos.');
  };
  E.forEach((e, k) => {
    const p = `M${X(e.a)} ${Y(e.a)}L${X(e.b)} ${Y(e.b)}`;
    e.g = creaSVG('g', { class: 'union', tabindex: 0, role: 'button' }, `<path d="${p}" class="guia"/><g class="tablas"></g><path d="${p}" class="toca"/>`);
    e.g.dataset.k = k; alPulsar(e.g, () => { sel = -1; cambia(e); }); svg.append(e.g);
  });
  const nodos = I.map((t, i) => {
    const g = creaSVG('g', { class: 'islote', transform: `translate(${X(i)} ${Y(i)})` }, `<circle r="21"/><text y="8" text-anchor="middle">${t[2]}</text>`);
    g.addEventListener('click', () => {
      if (sel === i) sel = -1;
      else {
        const e = sel < 0 ? null : E.find(o => (o.a === sel && o.b === i) || (o.b === sel && o.a === i));
        if (e) { sel = -1; cambia(e); } else sel = i;
      }
      pinta();
    });
    svg.append(g); return g;
  });
  function pinta() {
    E.forEach(e => {
      const des = e.n === 2 ? [-6, 6] : e.n ? [0] : [];
      e.g.querySelector('.tablas').innerHTML = des.map(s => { const [u, v] = e.h ? [0, s] : [s, 0]; return `<rect x="${X(e.a) + u - (e.h ? 0 : 3.5)}" y="${Y(e.a) + v - (e.h ? 3.5 : 0)}" width="${e.h ? X(e.b) - X(e.a) : 7}" height="${e.h ? 7 : Y(e.b) - Y(e.a)}"/>`; }).join('');
      e.g.setAttribute('aria-label', `Entre el islote ${e.a + 1} y el ${e.b + 1}: ${e.n} puentes`);
    });
    nodos.forEach((g, i) => { const n = grado(i); g.classList.toggle('ok', n === I[i][2]); g.classList.toggle('pasa', n > I[i][2]); g.classList.toggle('sel', sel === i); });
    estado.textContent = `Islotes completos: ${I.filter((t, i) => grado(i) === t[2]).length} de ${I.length}`;
    if (!svg.isConnected) return;
    /* En iPhone los puentes nuevos podían quedarse a medio pintar: se vuelve a colocar el dibujo entero */
    const foco = svg.querySelector('.union:focus-visible');
    svg.parentNode.insertBefore(svg, svg.nextSibling); if (foco) foco.focus({ preventScroll: true });
  }
  pinta(); caja.append(svg, estado, crea('p', { className: 'nota' }, 'Un toque: un puente. Dos toques: dos puentes. Tres: los quitas.'));
};
/* Parejas de islotes que se ven en línea recta */
PRUEBAS.puentes.uniones = I => I.flatMap(([x, y], i) => {
  let r = -1, b = -1;
  I.forEach(([u, v], j) => { if (v === y && u > x && (r < 0 || u < I[r][0])) r = j; if (u === x && v > y && (b < 0 || v < I[b][1])) b = j; });
  return [r, b].filter(j => j >= 0).map(j => [i, j]);
});

/* ---------- Escollos ----------
   tablero: filas con cifras y puntos (casillas por decidir) */
PRUEBAS.escollos = (caja, d, api) => {
  const n = d.tablero.length, T = d.tablero.join(''), v = Array(n * n).fill(0);
  const cerca = i => { const f = Math.floor(i / n), c = i % n, o = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && f + a >= 0 && f + a < n && c + b >= 0 && c + b < n) o.push((f + a) * n + c + b); return o; };
  const estado = crea('p', { className: 'estado', role: 'status' });
  const ROCA = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 31L12 13L19 20L26 7L36 31Z" fill="#5e3438"/><path d="M26 7L36 31H24Z" fill="#3d2024"/><path d="M2 31Q11 25 20 31T38 31V36H2Z" fill="#d6fbf2"/></svg>';
  const bs = [...T].map((c, i) => c !== '.' ? crea('div', { className: 'mar dato' }, c) : crea('button', {
    type: 'button', className: 'mar', onclick: () => {
      v[i] = (v[i] + 1) % 3; api.son(v[i] === 1 ? 'piedra' : 'toque'); pinta();
      if (v.filter(x => x === 1).length === d.escollos && [...T].every((x, j) => x === '.' || +x === rocas(j))) api.ganar();
    }
  }));
  const rocas = i => cerca(i).filter(j => v[j] === 1).length;
  const pinta = () => {
    bs.forEach((b, i) => {
      if (T[i] !== '.') { b.classList.toggle('ok', rocas(i) === +T[i]); b.classList.toggle('pasa', rocas(i) > +T[i]); return; }
      b.innerHTML = v[i] === 1 ? ROCA : v[i] === 2 ? '<i></i>' : ''; b.classList.toggle('limpia', v[i] === 2);
      b.setAttribute('aria-label', `Fila ${Math.floor(i / n) + 1}, columna ${i % n + 1}: ${['sin decidir', 'roca', 'agua libre'][v[i]]}`);
    });
    estado.textContent = `Rocas marcadas: ${v.filter(x => x === 1).length} de ${d.escollos}`;
  };
  pinta(); caja.append(crea('div', { className: 'rejilla escollos', style: `--n:${n}` }, ...bs), estado, crea('p', { className: 'nota' }, 'Un toque: roca. Dos: agua libre. Tres: lo borra.'));
};

/* ---------- Espejos ----------
   tablero: . libre, # roca, B barco. La luz entra por la izquierda en la fila «entrada» (desde 0) */
PRUEBAS.espejos = (caja, d, api) => {
  const n = d.tablero.length, T = d.tablero.join(''), S = 50, v = {}, barcos = [...T].filter(c => c === 'B').length;
  const svg = creaSVG('svg', { viewBox: `-52 -4 ${n * S + 60} ${n * S + 8}`, class: 'espejos' }, `<rect width="${n * S}" height="${n * S}" rx="8" class="fondo"/>`);
  const estado = crea('p', { className: 'estado', role: 'status' });
  const y0 = d.entrada * S + 25;
  const cs = [...T].map((c, i) => {
    const x = i % n * S, y = Math.floor(i / n) * S, g = creaSVG('g', { transform: `translate(${x} ${y})`, class: 'cuadro' });
    g.innerHTML = '<rect x="1.5" y="1.5" width="47" height="47" rx="6"/>' + (c === '#' ? '<path d="M7 40L16 17L24 25L32 10L43 40Z" fill="#7a5a4c"/><path d="M32 10L43 40H29Z" fill="#553c33"/>' : c === 'B' ? '<path d="M9 31H41L35 41H15Z" class="casco-b"/><path d="M24 28V8L10 28ZM27 28V13L38 28Z" class="vela-b"/>' : '<path class="espejo"/>');
    if (c === '.') {
      g.setAttribute('tabindex', 0); g.setAttribute('role', 'button');
      alPulsar(g, () => {
        if (!v[i] && Object.values(v).filter(Boolean).length >= d.espejos) return api.aviso('No quedan espejos. Quita alguno antes.');
        v[i] = v[i] === '/' ? '\\' : v[i] ? '' : '/'; api.son('toque'); pinta();
      });
    }
    svg.append(g); return g;
  });
  const rayo = creaSVG('polyline', { class: 'rayo' });
  svg.append(rayo, creaSVG('g', { transform: `translate(-28 ${y0 + 20})` }, '<path d="M-9 4L-6 -24H6L9 4Z" fill="#fff"/><path d="M-7 -14H7L8 -5H-8Z" fill="#f0402c"/><rect x="-6" y="-33" width="12" height="9" fill="#ffd23f"/><path d="M-9 -33Q0 -44 9 -33Z" fill="#f0402c"/>'));
  function pinta() {
    let y = d.entrada, x = -1, dy = 0, dx = 1; const pts = [[-20, y0]], luz = new Set();
    for (let k = 0; k < 4 * n * n; k++) {
      y += dy; x += dx;
      if (y < 0 || x < 0 || y >= n || x >= n || T[y * n + x] === '#') { pts.push([(x + .5 - dx * .5) * S, (y + .5 - dy * .5) * S]); break; }
      const i = y * n + x; if (T[i] === 'B') luz.add(i);
      if (v[i]) { pts.push([(x + .5) * S, (y + .5) * S]);[dy, dx] = v[i] === '/' ? [-dx, -dy] : [dx, dy]; }
    }
    rayo.setAttribute('points', pts.map(p => p.join()).join(' '));
    cs.forEach((g, i) => {
      g.classList.toggle('luz', luz.has(i));
      if (T[i] !== '.') return;
      g.querySelector('.espejo').setAttribute('d', v[i] === '/' ? 'M9 41L41 9' : v[i] ? 'M9 9L41 41' : '');
      g.setAttribute('aria-label', `Fila ${Math.floor(i / n) + 1}, columna ${i % n + 1}: ${v[i] ? 'espejo ' + (v[i] === '/' ? 'hacia arriba' : 'hacia abajo') : 'vacía'}`);
    });
    estado.textContent = `Espejos: ${Object.values(v).filter(Boolean).length} de ${d.espejos} · Barcos con luz: ${luz.size} de ${barcos}`;
    if (luz.size === barcos) api.ganar();
  }
  pinta(); caja.append(svg, estado, crea('p', { className: 'nota' }, 'Toca una casilla para poner un espejo, girarlo o quitarlo.'));
};

/* ---------- Laberinto ----------
   Normal: plano de (2n+1) caracteres; las casillas están en las posiciones impares.
     # pared, S salida, M meta, a b llaves, A B puertas. niebla: true deja ver solo lo cercano.
   Con corriente: true cada carácter es una casilla y el barco no para hasta chocar. */
PRUEBAS.laberinto = (caja, d, api) => {
  const P = d.plano, F = P.length, corr = !!d.corriente, paso = corr ? 1 : 2;
  const ancho = k => (corr || k % 2 ? 30 : 8), pos = [0]; for (let k = 0; k < F; k++) pos.push(pos[k] + ancho(k));
  const cen = k => (pos[k] + pos[k + 1]) / 2, L = pos[F], COL = { a: '#ffd23f', b: '#ff7a5c' }, NUM = { a: 1, b: 2 };
  let y = P.findIndex(f => f.includes('S')), x = P[y].indexOf('S'), mov = 0, fin = false;
  const tengo = new Set(), visto = new Set();
  const svg = creaSVG('svg', { viewBox: `0 0 ${L} ${L}`, class: 'laberinto', tabindex: 0, role: 'application', 'aria-label': 'Laberinto. Mueve el barco con las flechas' });
  let h = `<rect width="${L}" height="${L}" class="fondo"/>`, sobre = '';
  P.forEach((f, j) => [...f].forEach((c, i) => {
    const r = `x="${pos[i]}" y="${pos[j]}" width="${ancho(i) + .5}" height="${ancho(j) + .5}"`;
    if (c === '#') h += `<rect ${r} class="pared"/>`;
    else if ('AB'.includes(c)) { const k = c.toLowerCase(); sobre += `<g data-puerta="${k}"><rect ${r} fill="${COL[k]}" class="puerta"/><circle cx="${cen(i)}" cy="${cen(j)}" r="8" fill="${COL[k]}" class="puerta"/><text x="${cen(i)}" y="${cen(j) + 4.5}">${NUM[k]}</text></g>`; }
    else if ('ab'.includes(c)) sobre += `<g data-llave="${c}"><circle cx="${cen(i)}" cy="${cen(j) - 4}" r="8.5" fill="${COL[c]}" class="puerta"/><path d="M${cen(i)} ${cen(j) + 4}V${cen(j) + 13}M${cen(i)} ${cen(j) + 9}h5" class="diente"/><text x="${cen(i)}" y="${cen(j) + .5}">${NUM[c]}</text></g>`;
    else if (c === 'M') sobre += `<g transform="translate(${cen(i)} ${cen(j) + 12})"><path d="M-7 0L-5 -15H5L7 0Z" fill="#fff"/><path d="M-6 -10H6L6.5 -5H-6.5Z" fill="#f0402c"/><rect x="-4" y="-20" width="8" height="5" fill="#ffd23f"/><path d="M-6 -20Q0 -27 6 -20Z" fill="#f0402c"/></g>`;
  }));
  svg.innerHTML = h + sobre;
  const velo = d.niebla ? P.flatMap((f, j) => [...f].map((_, i) => { const r = creaSVG('rect', { x: pos[i] - .3, y: pos[j] - .3, width: ancho(i) + .9, height: ancho(j) + .9, class: 'velo' }); r.p = [j, i]; svg.append(r); return r; })) : [];
  const nave = creaSVG('g', { class: 'nave' }, '<circle r="12" fill="#fff" opacity=".25"/><path d="M-10 3H10L6 10H-6Z" fill="#fff"/><path d="M-1 1V-11L-8 1ZM1 1V-8L7 1Z" fill="#f0402c"/>'); svg.append(nave);
  const estado = crea('p', { className: 'estado', role: 'status' });
  const abierto = (j, i) => { const c = P[j]?.[i]; return !!c && c !== '#' && (!'AB'.includes(c) || tengo.has(c.toLowerCase())); };
  const puede = (a, b) => abierto(y + a, x + b);
  function un(a, b) {
    if (!puede(a, b)) return false;
    y += a * paso; x += b * paso; const c = P[y][x];
    if ('ab'.includes(c) && !tengo.has(c)) { tengo.add(c); api.son('boya', 2); api.aviso(`Tienes la llave ${NUM[c]}. Ya puedes pasar por su puerta.`); }
    return true;
  }
  /* Avanza hasta el siguiente cruce, llave o pared */
  function sigue(a, b) {
    if (fin) return;
    if (!puede(a, b)) { const c = P[y + a]?.[x + b]; if (c && 'AB'.includes(c)) api.aviso(`Esta puerta está cerrada. Necesitas la llave ${NUM[c.toLowerCase()]}.`); return; }
    if (corr) while (un(a, b)); else do { const antes = tengo.size; un(a, b); if (tengo.size > antes || P[y][x] === 'M' || (a ? puede(0, 1) || puede(0, -1) : puede(1, 0) || puede(-1, 0))) break; } while (puede(a, b));
    mov++; api.son('agua'); pinta();
  }
  function pinta() {
    nave.style.transform = `translate(${cen(x)}px,${cen(y)}px)`;
    svg.dataset.yx = y + ',' + x;
    if (d.niebla) { for (let a = -3; a < 4; a++) for (let b = -3; b < 4; b++) visto.add((y + a) + ',' + (x + b)); velo.forEach(r => r.classList.toggle('fuera', visto.has(r.p.join()))); }
    svg.querySelectorAll('[data-puerta]').forEach(g => g.classList.toggle('abierta', tengo.has(g.dataset.puerta)));
    svg.querySelectorAll('[data-llave]').forEach(g => g.classList.toggle('abierta', tengo.has(g.dataset.llave)));
    estado.textContent = corr ? `Movimientos: ${mov} · Se puede en ${d.minimo}` : 'Lleva el barco hasta el faro.';
    if (P[y][x] === 'M' && !fin) { fin = true; api.ganar(); }
  }
  /* Con el dedo: arrastrar el barco, o deslizar cuando hay corriente */
  let ini = null;
  const punto = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const lleva = e => {
    const p = punto(e); let toco = false;
    for (let k = 0; k < 2 * F && !fin; k++) {
      const dy = p.y - cen(y), dx = p.x - cen(x), v = Math.abs(dy) > 21 ? [Math.sign(dy), 0] : null, w = Math.abs(dx) > 21 ? [0, Math.sign(dx)] : null;
      const o = (Math.abs(dy) > Math.abs(dx) ? [v, w] : [w, v]).filter(Boolean);
      const m = o.find(([a, b]) => puede(a, b)); if (!m) break;
      /* No dar vueltas lejos del dedo: el paso siempre acerca */
      un(...m); toco = true; if (P[y][x] === 'M') break;
    }
    if (toco) pinta();
  };
  svg.addEventListener('pointerdown', e => { if (fin) return; svg.setPointerCapture(e.pointerId); ini = [e.clientX, e.clientY]; });
  svg.addEventListener('pointermove', e => { if (ini && !corr) lleva(e); });
  svg.addEventListener('pointerup', e => {
    if (!ini) return; const dx = e.clientX - ini[0], dy = e.clientY - ini[1]; ini = null;
    if (corr && Math.hypot(dx, dy) > 18) sigue(...(Math.abs(dx) > Math.abs(dy) ? [0, Math.sign(dx)] : [Math.sign(dy), 0]));
  });
  svg.addEventListener('pointercancel', () => { ini = null; });
  caja.addEventListener('keydown', e => { const m = DIR4[e.key]; if (m) { e.preventDefault(); sigue(...m); } });
  pinta();
  caja.append(svg, estado, cruceta(sigue),
    crea('p', { className: 'nota' }, corr ? 'Desliza el dedo o usa las flechas.' : 'Arrastra el barco con el dedo o usa las flechas.'));
};

/* ---------- Rompecabezas de imagen ---------- */
PRUEBAS.imagen = (caja, d, api) => {
  const n = d.n, T = n * n, url = `url("data:image/svg+xml,${encodeURIComponent(FIG.escena)}")`;
  let v, giro, sel = -1, girada = false;
  do { v = baraja([...Array(T).keys()]); giro = v.map(() => azar(4)); } while (v.filter((x, i) => x === i && !giro[i]).length > 1);
  const estado = crea('p', { className: 'estado', role: 'status' });
  const bs = v.map((_, i) => crea('button', {
    type: 'button', className: 'trozo', onclick: () => {
      /* Tras girar una pieza, tocar otra la elige; si no se ha girado, se intercambian */
      if (sel < 0 || (girada && sel !== i)) { sel = i; girada = false; }
      else if (sel === i) { giro[i]++; girada = true; }
      else { [v[sel], v[i]] = [v[i], v[sel]];[giro[sel], giro[i]] = [giro[i], giro[sel]]; sel = -1; }
      api.son('toque'); pinta(); if (bien() === T) { sel = -1; pinta(); marco.classList.add('fin'); api.ganar(); }
    }
  }, crea('i', { style: `background-image:${url};background-size:${n * 100}% ${n * 100}%` })));
  const bien = () => v.filter((x, i) => x === i && giro[i] % 4 === 0).length;
  const marco = crea('div', { className: 'rejilla imagen', style: `--n:${n}` }, ...bs);
  const pinta = () => {
    bs.forEach((b, i) => {
      const s = b.firstChild.style; s.backgroundPosition = `${v[i] % n * 100 / (n - 1)}% ${Math.floor(v[i] / n) * 100 / (n - 1)}%`; s.transform = `rotate(${giro[i] * 90}deg)`;
      b.classList.toggle('sel', sel === i); b.dataset.v = v[i]; b.dataset.g = giro[i] % 4;
      b.setAttribute('aria-label', `Hueco ${i + 1}: pieza ${v[i] + 1}, girada ${giro[i] % 4 * 90} grados`);
    });
    estado.textContent = sel < 0 ? `Piezas en su sitio: ${bien()} de ${T}` : girada ? 'Tócala otra vez para seguir girándola, o elige otra.' : 'Toca otra pieza para intercambiarlas, o la misma para girarla.';
  };
  pinta(); caja.append(marco, estado);
};

/* ---------- Encajar piezas ----------
   dibujo: una letra por pieza y # donde no va nada. gira: true deja girarlas */
PRUEBAS.encaja = (caja, d, api) => {
  const n = d.dibujo.length, S = 50, B = d.dibujo.join(''), ids = [...new Set(B.replace(/#/g, ''))].sort();
  const COL = ['#f0402c', '#ffc93c', '#5a78d1', '#59b46b', '#9a6bc9', '#f39a4a', '#f7a8c4', '#2bb3b3'];
  const norma = c => { const y = Math.min(...c.map(p => p[0])), x = Math.min(...c.map(p => p[1])); return c.map(p => [p[0] - y, p[1] - x]); };
  const rota = c => norma(c.map(([y, x]) => [x, -y]));
  const [Z, PC, AF] = d.gira ? [.47, 3, 100] : [.52, 4, 112], alto = Math.ceil(ids.length / PC) * AF;
  const svg = creaSVG('svg', { viewBox: `-6 -6 ${n * S + 12} ${n * S + alto + 24}`, class: 'encaja' },
    `<rect x="-5" y="-5" width="${n * S + 10}" height="${n * S + 10}" rx="10" class="borde"/>` + [...B].map((c, i) => `<rect x="${i % n * S + 1}" y="${Math.floor(i / n) * S + 1}" width="48" height="48" rx="5" class="${c === '#' ? 'tapado' : 'libre'}"/>`).join(''));
  const estado = crea('p', { className: 'estado', role: 'status' });
  const ps = ids.map((id, k) => {
    let c = norma([...B].flatMap((x, i) => x === id ? [[Math.floor(i / n), i % n]] : []));
    const p = { id, k, c, en: null, g: creaSVG('g', { class: 'pieza', tabindex: 0, role: 'button' }) };
    p.g.dataset.id = id; return p;
  });
  if (d.gira) ps.forEach(p => { for (let k = azar(4); k > 0; k--) p.c = rota(p.c); });
  const orden = baraja(ps.map((_, i) => i));
  const casa = p => { const j = orden[p.k], h = Math.max(...p.c.map(c => c[0])) + 1, w = Math.max(...p.c.map(c => c[1])) + 1; return [(j % PC + .5) * n * S / PC - w * S * Z / 2, n * S + 16 + (Math.floor(j / PC) + .5) * AF - h * S * Z / 2]; };
  const ocupa = p => p.en ? p.c.map(([y, x]) => (y + p.en[0]) * n + x + p.en[1]) : [];
  const cabe = (p, y, x) => p.c.every(([a, b]) => y + a >= 0 && x + b >= 0 && y + a < n && x + b < n && B[(y + a) * n + x + b] !== '#');
  const lugar = (p, x, y, z) => { p.g.style.transform = `translate(${x}px,${y}px) scale(${z})`; };
  function forma(p) {
    const T = new Set(p.c.map(c => c.join()));
    p.g.innerHTML = p.c.map(([y, x]) => `<rect x="${x * S + 2}" y="${y * S + 2}" width="${T.has(y + ',' + (x + 1)) ? S + 1 : 46}" height="46" rx="7"/>${T.has((y + 1) + ',' + x) ? `<rect x="${x * S + 2}" y="${y * S + 2}" width="46" height="${S + 10}" rx="7"/>` : ''}${T.has(y + ',' + (x + 1)) && T.has((y + 1) + ',' + x) && T.has((y + 1) + ',' + (x + 1)) ? `<rect x="${x * S + 20}" y="${y * S + 20}" width="60" height="60"/>` : ''}`).join('');
    p.g.setAttribute('fill', COL[p.k % COL.length]);
  }
  function pinta() {
    const veces = {}; ps.forEach(p => ocupa(p).forEach(i => { veces[i] = (veces[i] || 0) + 1; }));
    ps.forEach(p => {
      if (p.en) lugar(p, p.en[1] * S, p.en[0] * S, 1); else lugar(p, ...casa(p), Z);
      p.g.dataset.en = p.en || ''; p.g.dataset.c = p.c.map(c => c.join()).sort().join(' ');
      p.g.classList.toggle('choca', ocupa(p).some(i => veces[i] > 1));
      p.g.setAttribute('aria-label', `Pieza ${p.k + 1}, ${p.en ? `fila ${p.en[0] + 1}, columna ${p.en[1] + 1}` : 'fuera'}. Flechas para moverla${d.gira ? ', Intro para girarla' : ''}`);
    });
    const libres = [...B].filter((c, i) => c !== '#' && !veces[i]).length;
    estado.textContent = `Casillas por cubrir: ${libres}`;
    if (!libres && ps.every(p => p.en)) api.ganar();
  }
  const gira = p => {
    if (!d.gira) return; p.c = rota(p.c); forma(p); api.son('toque');
    if (p.en && !cabe(p, ...p.en)) p.en = null;
    pinta();
  };
  const punto = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  ps.forEach(p => {
    let a = null; forma(p); svg.append(p.g); sinDesplazar(p.g);
    p.g.addEventListener('pointerdown', e => {
      p.g.setPointerCapture(e.pointerId); const q = punto(e), [x, y] = p.en ? [p.en[1] * S, p.en[0] * S] : casa(p), z = p.en ? 1 : Z;
      a = { dx: (q.x - x) / z, dy: (q.y - y) / z, q, movida: false, tacto: e.pointerType === 'touch' ? 34 : 0 };
    });
    p.g.addEventListener('pointermove', e => {
      if (!a) return; const q = punto(e);
      if (!a.movida && Math.hypot(q.x - a.q.x, q.y - a.q.y) < 8) return;
      if (!a.movida) { a.movida = true; p.en = null; p.g.classList.add('cogida'); while (p.g.nextSibling) svg.insertBefore(p.g.nextSibling, p.g); } /* encima de las demás, sin sacarla del dibujo: si no, el móvil suelta el arrastre */
      a.x = q.x - a.dx; a.y = q.y - a.dy - a.tacto; lugar(p, a.x, a.y, 1);
    });
    p.g.addEventListener('pointerup', () => {
      if (!a) return; const m = a; a = null; p.g.classList.remove('cogida');
      if (!m.movida) return gira(p);
      const x = Math.round(m.x / S), y = Math.round(m.y / S);
      if (cabe(p, y, x)) { p.en = [y, x]; api.son('piedra'); }
      pinta();
    });
    p.g.addEventListener('pointercancel', () => { a = null; p.g.classList.remove('cogida'); pinta(); });
    p.g.addEventListener('keydown', e => {
      const m = DIR4[e.key];
      if (m) {
        e.preventDefault(); const [y, x] = p.en || [0, 0], s = [];
        /* Primera casilla válida en esa dirección (o la primera del tablero si estaba fuera) */
        if (!p.en) { for (let i = 0; i < n * n; i++) s.push([Math.floor(i / n), i % n]); } else for (let k = 1; k < n; k++) s.push([y + m[0] * k, x + m[1] * k]);
        const h = s.find(q => cabe(p, ...q)); if (h) p.en = h; pinta();
      } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); gira(p); }
    });
  });
  pinta(); caja.append(svg, estado, crea('p', { className: 'nota' }, 'Arrastra las piezas al tablero.' + (d.gira ? ' Toca una para girarla.' : ' No hace falta girarlas.')));
};
