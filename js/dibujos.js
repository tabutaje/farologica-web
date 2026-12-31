/* Escenario de la portada, islas y mapa. Todo es SVG dibujado aquí. */
const DIBUJOS = (() => {
  let uid = 0;

  /* Faro con la base en (0,0) y 100 de alto */
  function faro(encendido, apagadoTotal) {
    const id = 'f' + (++uid);
    const rojo = apagadoTotal ? '#4d8f96' : '#f0402c', blanco = apagadoTotal ? '#8fbcc0' : '#fffaf0', borde = apagadoTotal ? '#2c6b73' : '#12343f';
    const torre = 'M-15 0L-10 -64H10L15 0Z';
    return `${encendido ? `<g class="haz"><path d="M0 -74L-150 -112V-40Z" fill="url(#haz-i)"/><path d="M0 -74L150 -112V-40Z" fill="url(#haz-d)"/></g>` : ''}
      <clipPath id="${id}"><path d="${torre}"/></clipPath>
      <path d="${torre}" fill="${blanco}"/>
      <g clip-path="url(#${id})"><path d="M-20 -52H20V-39H-20ZM-20 -26H20V-13H-20Z" fill="${rojo}"/><path d="M3 -70H20V2H5Z" fill="#04303a" opacity=".2"/></g>
      <path d="M-4 0V-8Q0 -13 4 -8V0Z" fill="${borde}"/>
      <rect x="-15" y="-68" width="30" height="5" rx="2" fill="${borde}"/>
      <rect x="-8" y="-82" width="16" height="14" fill="${encendido ? '#fff0a0' : '#2b5a66'}"/><path d="M0 -82V-68M-8 -82V-68M8 -82V-68" stroke="${borde}" stroke-width="2"/>
      <path d="M-12 -82Q-9 -96 0 -98Q9 -96 12 -82Z" fill="${rojo}"/><path d="M2 -98Q9 -96 12 -82H5Z" fill="#04303a" opacity=".2"/><circle cy="-100" r="3" fill="${borde}"/>
      ${encendido ? '<circle cy="-75" r="5" fill="#fff"/>' : ''}`;
  }

  /* Adornos de cada isla. k(color) devuelve el color, o su versión apagada si la isla está cerrada */
  const ADORNO = {
    palmera: k => `<g transform="translate(-44 -8)"><path d="M0 4Q4 -20 -4 -40" stroke="${k('#9a6238', '#3f7d85')}" stroke-width="6" fill="none"/><g fill="${k('#2f9e55', '#4d949b')}"><path d="M-4 -40Q-24 -50 -32 -30Q-18 -38 -4 -36Z"/><path d="M-4 -40Q14 -54 26 -34Q10 -40 -4 -36Z"/><path d="M-4 -40Q-12 -62 -28 -54Q-14 -50 -4 -36Z"/><path d="M-4 -40Q4 -62 18 -56Q6 -50 -4 -36Z"/></g></g>`,
    caracola: k => `<g transform="translate(-42 -2)"><path d="M-20 4Q-24 -20 0 -26Q22 -20 18 2Q0 12 -20 4Z" fill="${k('#fff1e4', '#7fb3b8')}"/><path d="M-1 4Q-14 -8 0 -26M-1 4Q0 -10 0 -26M-1 4Q14 -8 0 -26" stroke="${k('#e0755f', '#3f7d85')}" stroke-width="2.5" fill="none"/></g>`,
    balsa: k => `<g transform="translate(-46 2)"><path d="M-22 0H18V10H-22Z" fill="${k('#a56a47', '#3f7d85')}"/><path d="M-22 3H18M-22 7H18" stroke="${k('#7a4a32', '#2c6b73')}" stroke-width="1.6"/><path d="M-2 0V-36" stroke="${k('#7a4a32', '#2c6b73')}" stroke-width="3"/><path d="M0 -35L20 -8H0Z" fill="${k('#fffaf0', '#8fbcc0')}"/></g>`,
    muelle: k => `<g transform="translate(-40 6)"><path d="M-34 -6H18V0H-34Z" fill="${k('#8a5636', '#3f7d85')}"/><path d="M-28 0V14M-12 0V14M4 0V14" stroke="${k('#643b24', '#2c6b73')}" stroke-width="4"/><rect x="-8" y="-26" width="22" height="20" fill="${k('#e8b45c', '#5d9ca2')}"/><path d="M-12 -26L3 -40L18 -26Z" fill="${k('#b5482f', '#3f7d85')}"/></g>`,
    coral: k => `<g transform="translate(-44 4)" stroke="${k('#ff6f91', '#4d949b')}" stroke-width="7" stroke-linecap="round" fill="none"><path d="M0 0V-34M0 -12Q-14 -14 -14 -28M0 -18Q14 -20 14 -34"/></g><g transform="translate(38 6)" stroke="${k('#ffa552', '#3f7d85')}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M0 0V-18M0 -6Q9 -8 9 -18"/></g>`,
    pinos: k => [[-50, 0, .8], [-34, 4, 1.05], [38, 2, .85]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0H3V-10H-3Z" fill="${k('#7a4a32', '#2c6b73')}"/><path d="M0 -54L16 -28H9L20 -8H-20L-9 -28H-16Z" fill="${k('#1f7a4c', '#4d949b')}"/><path d="M0 -54L16 -28H9L20 -8H2Z" fill="#04303a" opacity=".2"/></g>`).join(''),
    volcan: k => `<g transform="translate(-34 2)"><path d="M-32 0L-9 -46H9L32 0Z" fill="${k('#5e3438', '#3f7d85')}"/><path d="M-9 -46H9L13 -38Q8 -26 4 -34Q0 -14 -4 -32Q-9 -28 -13 -38Z" fill="${k('#ff7a2e', '#5d9ca2')}"/><path d="M4 -46H9L32 0H12Z" fill="#04303a" opacity=".22"/></g>`,
    columnas: k => [[-54, 2, 30], [-36, 5, 44], [38, 4, 24]].map(([x, y, h]) => `<g transform="translate(${x} ${y})"><rect x="-6" y="${-h}" width="12" height="${h}" fill="${k('#f4f1e2', '#7fb3b8')}"/><path d="M1 ${-h}H6V0H1Z" fill="#04303a" opacity=".16"/><rect x="-9" y="${-h - 5}" width="18" height="6" fill="${k('#d8d3bc', '#5d9ca2')}"/><rect x="-9" y="-3" width="18" height="6" fill="${k('#d8d3bc', '#5d9ca2')}"/></g>`).join(''),
    hielo: k => `<g transform="translate(-42 4)"><path d="M-24 0L-14 -32L-4 -20L6 -50L22 0Z" fill="${k('#fff', '#8fbcc0')}"/><path d="M6 -50L22 0H4Z" fill="${k('#9fd0e8', '#5d9ca2')}"/><path d="M-14 -32L-4 -20L-8 0H-16Z" fill="${k('#cdeaf6', '#6fa8ae')}"/></g>`,
    puente: k => `<g transform="translate(-40 6)"><path d="M-40 -2Q-14 -34 14 -2" stroke="${k('#8a5636', '#3f7d85')}" stroke-width="7" fill="none"/><path d="M-40 -22Q-14 -54 14 -22M-40 0V-24M-26 -14V-34M-13 -18V-38M0 -14V-34M14 0V-24" stroke="${k('#643b24', '#2c6b73')}" stroke-width="3.5" fill="none"/></g>`,
    espejo: k => [[-46, 4, 1], [42, 6, .7]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 2H12M0 0V-10" stroke="${k('#8a5636', '#2c6b73')}" stroke-width="5"/><ellipse cy="-30" rx="16" ry="22" fill="${k('#ffc93c', '#3f7d85')}"/><ellipse cy="-30" rx="11.5" ry="17" fill="${k('#e4fbff', '#8fbcc0')}"/><path d="M-6 -24L4 -40M0 -20L7 -32" stroke="${k('#8fd6e8', '#5d9ca2')}" stroke-width="3"/></g>`).join(''),
    reloj: k => `<g transform="translate(-42 4)"><path d="M-13 0L-10 -44H10L13 0Z" fill="${k('#b5763f', '#3f7d85')}"/><path d="M-15 -44L0 -64L15 -44Z" fill="${k('#2f6f8f', '#2c6b73')}"/><circle cy="-32" r="9.5" fill="${k('#fffaf0', '#8fbcc0')}"/><path d="M0 -32V-39M0 -32L5 -29" stroke="${k('#12343f', '#2c6b73')}" stroke-width="2.2"/><path d="M-4 0V-13Q0 -18 4 -13V0Z" fill="${k('#643b24', '#2c6b73')}"/></g>`,
    tentaculo: k => [[-54, 6, 1], [48, 8, -.8]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})"><path d="M-10 2Q-14 -30 4 -42Q22 -50 22 -34Q20 -26 12 -31Q16 -38 8 -34Q0 -24 9 2Z" fill="${k('#9a5bc0', '#4d949b')}"/><g fill="${k('#f7c3e0', '#8fbcc0')}"><circle cx="-5" cy="-8" r="2.6"/><circle cx="-5" cy="-19" r="2.3"/><circle cx="0" cy="-29" r="2"/></g></g>`).join(''),
    luna: k => `<g transform="translate(-46 -34)"><path d="M6 -22A20 20 0 1 0 18 10A17 17 0 0 1 6 -22Z" fill="${k('#ffe9a8', '#5d9ca2')}"/></g>${[[50, -58, 7], [34, -84, 5], [-22, -88, 5], [62, -26, 4]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0 -12L3 -3L12 0L3 3L0 12L-3 3L-12 0L-3 -3Z" fill="${k('#fff6d0', '#5d9ca2')}"/>`).join('')}`,
    toldo: k => `<g transform="translate(-44 4)"><path d="M-24 0V-34M20 0V-34" stroke="${k('#7a4a32', '#2c6b73')}" stroke-width="3.5"/><path d="M-26 -14H22V0H-26Z" fill="${k('#a56a47', '#3f7d85')}"/><g stroke="${k('#7a4a32', '#2c6b73')}"><circle cx="-16" cy="-18" r="5" fill="${k('#f0402c', '#5d9ca2')}"/><circle cx="-4" cy="-18" r="5" fill="${k('#ffc93c', '#7fb3b8')}"/><circle cx="8" cy="-18" r="5" fill="${k('#59b46b', '#5d9ca2')}"/></g><path d="M-24 -48H20L26 -32H-30Z" fill="${k('#fffaf0', '#8fbcc0')}"/><path d="M-24 -48H-13L-16 -32H-30ZM-2 -48H9L12 -32H-2Z" fill="${k('#2f6fde', '#4d949b')}"/></g>`,
    grua: k => `<g transform="translate(-46 4)"><path d="M-6 0L-2 -58H4L8 0" fill="none" stroke="${k('#d98a00', '#3f7d85')}" stroke-width="4"/><path d="M-5 -14H7L-3 -30H5L-1 -46" fill="none" stroke="${k('#d98a00', '#3f7d85')}" stroke-width="2.5"/><path d="M-32 -58H22" stroke="${k('#ffc93c', '#5d9ca2')}" stroke-width="6"/><path d="M-26 -56V-30" stroke="${k('#12343f', '#2c6b73')}" stroke-width="2"/><rect x="-34" y="-30" width="16" height="13" fill="${k('#8a5636', '#3f7d85')}"/><rect x="12" y="-60" width="12" height="12" fill="${k('#5e3438', '#2c6b73')}"/></g>`,
    caballo: k => `<g transform="translate(-46 6)"><path d="M-15 0H17V-6H-15Z" fill="${k('#12343f', '#2c6b73')}"/><path d="M-11 -6H13Q14 -24 10 -34Q6 -46 -4 -47L-7 -53L-11 -44Q-18 -36 -19 -27L-14 -21L-4 -27Q-3 -19 -10 -14Z" fill="${k('#fffaf0', '#8fbcc0')}" stroke="${k('#12343f', '#2c6b73')}" stroke-width="2"/><circle cx="-7" cy="-37" r="2" fill="${k('#12343f', '#2c6b73')}"/></g><g transform="translate(46 4)"><path d="M-10 0H10L6 -8Q3 -14 4 -20H-4Q-3 -14 -6 -8Z" fill="${k('#12343f', '#3f7d85')}"/><circle cy="-24" r="7" fill="${k('#12343f', '#3f7d85')}"/></g>`,
    cupula: k => `<g transform="translate(-44 4)"><path d="M-22 0V-20H22V0Z" fill="${k('#f4e6c0', '#7fb3b8')}"/><path d="M-20 -20A20 20 0 0 1 20 -20Z" fill="${k('#2bb39a', '#4d949b')}"/><path d="M0 -40V-50" stroke="${k('#d98a00', '#3f7d85')}" stroke-width="3"/><path d="M-15 0V-10Q-11 -16 -7 -10V0ZM-4 0V-10Q0 -16 4 -10V0ZM7 0V-10Q11 -16 15 -10V0Z" fill="${k('#0f5f68', '#2c6b73')}"/></g><g fill="none" stroke="${k('#e4fbff', '#6fa8ae')}" stroke-width="2"><circle cx="44" cy="-14" r="5"/><circle cx="54" cy="-30" r="3.5"/><circle cx="42" cy="-42" r="2.5"/></g>`,
    rayo: k => [[-50, -62, 1], [54, -78, .8]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M2 8L-10 34H-1L-7 58L15 24H5L13 8Z" fill="${k('#ffd23f', '#5d9ca2')}"/><path d="M-28 12Q-36 -4 -20 -8Q-16 -24 2 -20Q16 -28 22 -10Q38 -6 30 12Z" fill="${k('#5b6190', '#3f7d85')}"/><path d="M-28 12Q-31 6 -30 0Q0 10 32 0Q33 6 30 12Z" fill="#04303a" opacity=".25"/></g>`).join(''),
    corona: k => [-54, 52].map(x => `<g transform="translate(${x} 0)"><path d="M0 0V-46" stroke="${k('#7a4a32', '#2c6b73')}" stroke-width="3"/><path d="M1 -46Q14 -52 26 -44V-26Q14 -34 1 -28Z" fill="${k('#f0402c', '#4d949b')}" ${x > 0 ? '' : 'transform="scale(-1 1)"'}/></g>`).join('')
  };

  const GRANDES = ['corona', 'luna', 'rayo'];
  function isla(nivel, estado) {
    const c = estado === 'cerrado', k = (a, b) => (c ? b : a);
    const grande = GRANDES.includes(nivel.isla) ? 1.3 : 1;
    return `<ellipse cx="0" cy="17" rx="92" ry="27" fill="#04303a" opacity=".16"/><ellipse cx="0" cy="12" rx="90" ry="25" fill="${k('#d6fbf2', '#4b9ba3')}" opacity="${c ? .5 : .75}"/>
      <path d="M-76 10Q-70 -10 -30 -13Q10 -20 44 -10Q78 -6 76 11Q60 28 0 29Q-62 28 -76 10Z" fill="${k(nivel.arena, '#5fa5ab')}"/>
      <path d="M-76 10Q-62 28 0 29Q60 28 76 11Q50 19 0 19Q-54 19 -76 10Z" fill="#04303a" opacity=".16"/>
      <path d="M-58 2Q-46 -20 -14 -21Q8 -38 32 -20Q58 -16 60 2Q30 12 0 11Q-36 12 -58 2Z" fill="${k(nivel.monte, '#4a929a')}"/>
      <path d="M22 -27Q30 -25 32 -20Q58 -16 60 2Q42 8 22 10Q34 -8 22 -27Z" fill="#04303a" opacity=".14"/>
      ${(ADORNO[nivel.isla] || ADORNO.palmera)(k)}
      <g transform="translate(8 -8) scale(${grande})">${faro(estado === 'hecho', c)}</g>`;
  }

  const barco = `<g class="mecer"><path d="M-22 10H22L15 24H-15Z" fill="#7a4a32"/><path d="M-22 10H22L20 14H-20Z" fill="#b47a52"/><path d="M0 8V-34" stroke="#4d2c1c" stroke-width="3"/><path d="M-3 -32V5H-21Q-8 -10 -3 -32Z" fill="#fffaf0"/><path d="M3 -28Q18 -14 20 5H3Z" fill="#f0402c"/></g>`;
  const estrella = (x, y, r, on) => `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0 -10L2.9 -3.6L9.8 -2.9L4.6 1.8L6.1 8.6L0 5.1L-6.1 8.6L-4.6 1.8L-9.8 -2.9L-2.9 -3.6Z" fill="${on ? '#ffd23f' : '#04303a'}" ${on ? 'stroke="#a86a00" stroke-width="1"' : 'opacity=".35"'}/>`;

  /* Mapa: se dibuja al ancho real y crece hacia arriba con cada nivel nuevo */
  function mapa(ancho, niveles, resultados, abiertoHasta) {
    const W = ancho, esc = W > 700 ? 1.2 : 1, paso = 215 * esc, n = niveles.length;
    const H = 250 * esc + n * paso, amp = Math.min(W / 2 - 100 * esc, 270);
    const zig = [-.75, .95, -.45, .9, -1, .55, -.9, 1, -.6, 0, .85, -.95, .6, -.85, 0, .9, -.8, 1, -.9, 0];
    const p = niveles.map((_, i) => {
      const x = W / 2 + amp * (zig[i] ?? Math.sin(i * 1.9)), y = H - 105 * esc - i * paso, d = x > W / 2 ? -1 : 1;
      return { x, y, px: x + d * 96 * esc, py: y + 34 * esc };
    });
    const tramo = (a, b) => `M${a.px} ${a.py}C${a.px} ${a.py - paso * .5} ${b.px} ${b.py + paso * .5} ${b.px} ${b.py}`;
    const rutas = p.slice(1).map((b, i) => `<path id="ruta-${i}" d="${tramo(p[i], b)}" class="ruta ${i < abiertoHasta ? 'hecha' : ''}"/>`).join('');
    let olas = '';
    for (let i = 0; i < H / 46; i++) {
      const x = (i * 197 + 60) % W, y = i * 46 + 20;
      if (p.some(q => Math.abs(q.x - x) < 120 * esc && y > q.y - 120 * esc && y < q.y + 90 * esc)) continue;
      olas += `<path d="M${x - 16} ${y}q8 -8 16 0q8 -8 16 0" class="ola"/>`;
    }
    const islas = niveles.map((v, i) => {
      const r = resultados[v.id], estado = r ? 'hecho' : i <= abiertoHasta ? 'abierto' : 'cerrado', { x, y } = p[i];
      const et = estado === 'cerrado' ? 'cerrado' : r ? `superado con ${r.estrellas} de 3 estrellas` : 'por jugar';
      return `<g class="isla ${estado}" data-i="${i}" tabindex="0" role="button" aria-label="Nivel ${i + 1}, ${v.nombre}, ${et}" transform="translate(${x} ${y}) scale(${esc})">
        <rect x="-94" y="-120" width="188" height="196" fill="transparent"/>
        ${isla(v, estado)}
        <g transform="translate(0 38)"><circle r="19" cy="2" fill="#04303a" opacity=".3"/><circle r="18" class="chapa"/>${estado === 'cerrado' ? '<path d="M-7 -2H7V8H-7ZM-4 -2V-6Q0 -11 4 -6V-2" class="candado"/>' : `<text y="6.5" text-anchor="middle" class="num">${i + 1}</text>`}</g>
        ${r ? [0, 1, 2].map(k => estrella(34 + k * 21, 40, 10, k < r.estrellas)).join('') : ''}
        <text y="76" text-anchor="middle" class="nom">${v.nombre}</text></g>`;
    }).join('');
    const niebla = `<g class="niebla" transform="translate(${W / 2} ${75 * esc})"><ellipse cx="-70" cy="6" rx="90" ry="26"/><ellipse cx="60" cy="-4" rx="110" ry="30"/><ellipse cx="0" cy="18" rx="130" ry="24"/><text y="12" text-anchor="middle">Más islas, pronto</text></g>`;
    return { p, html: `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="group" aria-label="Mapa de niveles">${olas}${rutas}${islas}${niebla}<g id="mi-barco" class="mi-barco">${barco}</g></svg>` };
  }

  /* Portada: atardecer, faro y mar */
  const portada = `<svg viewBox="0 0 1200 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id="cielo" x2="0" y2="1"><stop offset="0" stop-color="#f2735b"/><stop offset=".62" stop-color="#ffc98f"/></linearGradient>
      <linearGradient id="agua" x2="0" y2="1"><stop offset="0" stop-color="#1f9c9c"/><stop offset="1" stop-color="#0a5663"/></linearGradient>
    </defs>
    <rect width="1200" height="900" fill="url(#cielo)"/>
    <circle cx="455" cy="560" r="118" fill="#fff0c2"/>
    <g fill="#ffdcae" opacity=".8"><path d="M80 250Q120 210 180 232Q230 190 290 226Q350 222 360 256H70Z"/><path d="M850 170Q890 130 950 152Q1000 120 1050 150Q1110 150 1120 180H840Z"/><path d="M380 360Q420 336 470 350Q520 330 560 366H370Z"/></g>
    <path d="M0 565Q90 500 180 540Q260 480 350 545Q400 530 450 570H0Z" fill="#c96a68"/>
    <path d="M860 570Q960 505 1060 540Q1140 505 1200 530V575H860Z" fill="#c96a68"/>
    <rect y="562" width="1200" height="340" fill="url(#agua)"/>
    <g fill="#ffe3b0"><path d="M350 572H560L540 580H370ZM385 592H535L515 599H400ZM410 614H508L494 620H424ZM430 638H488L478 643H440Z" opacity=".8"/></g>
    <g class="vela-lejos" transform="translate(300 585)"><path d="M-26 0H26L18 15H-18Z" fill="#5e3438"/><path d="M-2 -4V-54Q-18 -22 -26 -4Z" fill="#fff6e2"/><path d="M3 -4V-46Q20 -24 24 -4Z" fill="#f0402c"/></g>
    <path d="M520 745Q560 668 640 664Q664 610 722 622Q790 590 830 640Q910 640 940 700Q984 712 1000 760V800H520Z" fill="#7d4a4a"/>
    <path d="M722 622Q790 590 830 640Q910 640 940 700Q984 712 1000 760H800Q830 690 722 622Z" fill="#5e3438"/>
    <path d="M640 664Q664 610 722 622Q770 600 806 616Q780 636 742 634Q690 636 640 664Z" fill="#74b861"/>
    <g transform="translate(738 628) scale(3.5)">${faro(true)}</g>
    <path d="M0 742Q100 716 200 742T400 742T600 742T800 742T1000 742T1200 742V900H0Z" fill="#137f86"/>
    <path d="M0 742Q100 716 200 742T400 742T600 742T800 742T1000 742T1200 742V750Q1100 776 1000 750T800 750T600 750T400 750T200 750T0 750Z" fill="#bff3e6" opacity=".7"/>
    <path d="M0 806Q150 776 300 806T600 806T900 806T1200 806V900H0Z" fill="#084c5a"/>
  </svg>`;

  const miniIsla = (v, estado) => `<svg viewBox="${GRANDES.includes(v.isla) ? '-120 -156 240 198' : '-100 -125 200 165'}" aria-hidden="true">${isla(v, estado)}</svg>`;
  const estrellas = n => `<svg viewBox="0 0 132 44" role="img" aria-label="${n} de 3 estrellas">${[0, 1, 2].map(k => estrella(24 + k * 42, 23, 19, k < n)).join('')}</svg>`;
  return { mapa, portada, miniIsla, estrellas };
})();
