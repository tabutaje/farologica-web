/* Figuras SVG que usan algunas pruebas (intruso, matrices). */
const FIG = {
  poligono(lados, r = 34, cx = 50, cy = 50) {
    if (!lados) return `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
    const giro = lados === 4 ? Math.PI / 4 : -Math.PI / 2;
    const pts = [...Array(lados)].map((_, i) => {
      const a = giro + (i * 2 * Math.PI) / lados;
      return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1);
    });
    return `<polygon points="${pts.join(' ')}"/>`;
  },
  svg(dentro, caja = 100) {
    return `<svg class="fig" viewBox="0 0 ${caja} ${caja}" aria-hidden="true">${dentro}</svg>`;
  },
  /* Polígono con puntos dentro */
  conPuntos(lados, n) {
    const pts = [...Array(n)].map((_, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      return `<circle class="punto" cx="${50 + 12 * Math.cos(a)}" cy="${(lados === 3 ? 56 : 50) + 12 * Math.sin(a)}" r="4.6"/>`;
    });
    return FIG.svg(`<g class="hueco">${FIG.poligono(lados, 42)}</g>${pts.join('')}`);
  },
  /* n figuras iguales. relleno: 0 vacío, 1 rayado, 2 lleno */
  grupo(lados, n, relleno) {
    const sitios = { 1: [[50, 50, 27]], 2: [[29, 50, 18], [71, 50, 18]], 3: [[50, 28, 17], [28, 70, 17], [72, 70, 17]] }[n];
    const clase = ['hueco', 'rayado', 'lleno'][relleno];
    return `<g class="${clase}">${sitios.map(([x, y, r]) => FIG.poligono(lados, r, x, y)).join('')}</g>`;
  },
  /* Trazos: t arriba, b abajo, l izquierda, r derecha, d y e diagonales, v y h centrales */
  trazos(letras) {
    const T = {
      t: 'M20 20H80', b: 'M20 80H80', l: 'M20 20V80', r: 'M80 20V80',
      d: 'M20 20L80 80', e: 'M80 20L20 80', v: 'M50 20V80', h: 'M20 50H80'
    };
    return `<g class="trazos">${[...letras].map(k => `<path d="${T[k]}"/>`).join('')}</g>`;
  },
  xor(a, b) {
    return [...a].filter(x => !b.includes(x)).join('') + [...b].filter(x => !a.includes(x)).join('');
  },
  /* Matriz 3x3; la última casilla queda en interrogante */
  matriz(celdas) {
    const c = celdas.map((f, i) => {
      const x = (i % 3) * 104 + 4, y = Math.floor(i / 3) * 104 + 4;
      const marco = `<rect class="casilla${f ? '' : ' incognita'}" width="100" height="100" rx="12"/>`;
      return `<g transform="translate(${x} ${y})">${marco}${f || '<text x="50" y="68" text-anchor="middle" class="duda">?</text>'}</g>`;
    });
    return `<svg class="fig matriz" viewBox="0 0 316 316" role="img" aria-label="Cuadrícula de tres por tres con la última casilla por descubrir">${c.join('')}</svg>`;
  },
  /* Esfera con una sola aguja, a la hora h */
  esfera(h) {
    const p = (k, r) => { const a = k * Math.PI / 6; return `${(50 + r * Math.sin(a)).toFixed(1)} ${(50 - r * Math.cos(a)).toFixed(1)}`; };
    return `<circle class="hueco" cx="50" cy="50" r="42"/><path class="marcas" d="${[...Array(12)].map((_, k) => `M${p(k, 40)}L${p(k, k % 3 ? 35 : 30)}`).join('')}"/><path class="aguja" d="M50 50L${p(h, 27)}"/><circle class="punto" cx="50" cy="50" r="6"/>`;
  },
  /* Reloj sin números; h puede llevar decimales */
  reloj(h, m) {
    const p = (k, r) => { const a = k * Math.PI / 6; return `${(50 + r * Math.sin(a)).toFixed(1)} ${(50 - r * Math.cos(a)).toFixed(1)}`; };
    return `<svg class="fig reloj-g" viewBox="0 0 100 100" role="img" aria-label="Reloj reflejado: la aguja corta entre las 4 y las 5, la larga en las 7"><circle class="hueco" cx="50" cy="50" r="46" style="fill:#fff"/><path class="marcas" d="${[...Array(12)].map((_, k) => `M${p(k, 43)}L${p(k, k % 3 ? 38 : 34)}`).join('')}"/><path class="aguja" d="M50 50L${p(h + m / 60, 22)}"/><path class="aguja larga" d="M50 50L${p(m / 5, 34)}"/><circle class="punto" cx="50" cy="50" r="4"/></svg>`;
  },
  /* Dibujo de puntos y líneas */
  red(nodos, lineas) {
    return FIG.svg(`<g class="trazos fina">${lineas.map(([a, b]) => `<path d="M${nodos[a]}L${nodos[b]}"/>`).join('')}</g>${nodos.map(([x, y]) => `<circle class="punto" cx="${x}" cy="${y}" r="5.5"/>`).join('')}`);
  },
  /* Lámina del rompecabezas: 400 x 400, con algo distinto en cada cuadro */
  escena: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><defs><linearGradient id="n" x2="0" y2="1"><stop stop-color="#1b2a5e"/><stop offset=".6" stop-color="#d8637a"/><stop offset="1" stop-color="#ffc07a"/></linearGradient><linearGradient id="g" x2="0" y2="1"><stop stop-color="#1f9c9c"/><stop offset="1" stop-color="#06404c"/></linearGradient></defs>
    <rect width="400" height="400" fill="url(#n)"/>
    <circle cx="92" cy="88" r="46" fill="#ffe9a8"/><circle cx="110" cy="76" r="38" fill="#26305f"/>
    <g fill="#fff"><path d="M176 28l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"/><circle cx="26" cy="30" r="3"/><circle cx="150" cy="130" r="3"/><circle cx="222" cy="40" r="3"/><circle cx="246" cy="78" r="2.5"/><circle cx="378" cy="22" r="4"/><circle cx="362" cy="52" r="2.5"/></g>
    <path d="M300 98L0 150V232L300 118Z" fill="#fff0a0" opacity=".55"/><path d="M300 98L400 80V140L300 118Z" fill="#fff0a0" opacity=".55"/>
    <path d="M18 246Q34 220 62 232Q84 212 108 234Q136 232 138 250H14Z" fill="#fff" opacity=".85"/>
    <path d="M196 214q12-13 24 0q12-13 24 0M172 186q8-9 16 0q8-9 16 0" stroke="#1b2a5e" stroke-width="4" fill="none"/>
    <rect y="262" width="400" height="138" fill="url(#g)"/>
    <path d="M226 282Q250 236 300 240Q360 226 400 262V312H214Z" fill="#6b3a3e"/><path d="M340 236Q380 240 400 262V312H352Z" fill="#4d272c"/>
    <path d="M276 250L286 126H314L326 250Z" fill="#fffaf0"/><path d="M284 150H316L318.5 176H281.5ZM279.7 204H321.5L324 230H277.6Z" fill="#f0402c"/>
    <rect x="276" y="118" width="48" height="9" rx="3" fill="#12343f"/><rect x="287" y="92" width="26" height="26" fill="#ffd23f"/><path d="M280 92Q300 56 320 92Z" fill="#f0402c"/><circle cx="300" cy="70" r="6" fill="#12343f"/>
    <path d="M344 240V212H376V240Z" fill="#ffd9a0"/><path d="M338 214L360 190L382 214Z" fill="#2f9e8f"/><rect x="354" y="222" width="11" height="18" fill="#6b3a3e"/>
    <path d="M92 306H188L172 334H108Z" fill="#8a4a2c"/><path d="M138 300V214L98 300Z" fill="#fff"/><path d="M144 300V226L182 300Z" fill="#ffc93c"/><path d="M138 214L120 221L138 228Z" fill="#f0402c"/>
    <path d="M10 330Q20 296 52 300Q76 304 78 330Z" fill="#26305f"/><path d="M44 300Q40 282 28 280M44 300Q48 282 60 282" stroke="#d6fbf2" stroke-width="4" fill="none"/><circle cx="62" cy="318" r="3" fill="#fff"/>
    <path d="M0 334Q25 322 50 334T100 334T150 334T200 334T250 334T300 334T350 334T400 334V400H0Z" fill="#0b5663"/>
    <path d="M20 370q16-15 34 0q-18 15-34 0zM54 370l14-10v20z" fill="#ff8a3c"/><path d="M122 384Q118 362 128 350M136 388Q146 366 138 346M152 386Q150 370 162 356" stroke="#59b46b" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M250 346l6 13 14 1-10 10 3 14-13-7-13 7 3-14-10-10 14-1z" fill="#f7a8c4"/><path d="M340 384Q336 352 360 350Q386 352 382 384Q376 376 371 384Q366 376 361 384Q356 376 351 384Q346 376 340 384Z" fill="#c79be8"/><circle cx="354" cy="366" r="3"/><circle cx="368" cy="366" r="3"/>
  </svg>`
};
