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
  }
};
