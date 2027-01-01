/* Sonidos hechos al vuelo con Web Audio: no hay archivos que cargar. */
const SONIDO = (() => {
  let ctx, mar, efectos = true;
  const abre = () => { try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume()?.catch?.(() => {}); /* en iPhone también puede quedar «interrupted» tras una llamada */ } catch { /* sin audio */ } return ctx; };
  function nota(f, t = 0, dur = .16, tipo = 'triangle', vol = .16, hasta) {
    if (!efectos || !abre()) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), a = ctx.currentTime + t;
    o.type = tipo; o.frequency.setValueAtTime(f, a); if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, a + dur);
    g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(vol, a + .012); g.gain.exponentialRampToValueAtTime(.0001, a + dur);
    o.connect(g).connect(ctx.destination); o.start(a); o.stop(a + dur + .02);
  }
  const S = {
    toque: () => nota(520, 0, .07, 'triangle', .1),
    agua: () => nota(300, 0, .2, 'sine', .16, 640),
    piedra: () => nota(170, 0, .1, 'square', .05, 110),
    boya: i => nota([330, 440, 554, 659][i], 0, .36, 'triangle', .2),
    mal: () => { nota(220, 0, .16, 'sawtooth', .06); nota(165, .13, .24, 'sawtooth', .06); },
    mal2: () => nota(260, 0, .22, 'triangle', .12, 170),
    bien: () => [523, 659, 784].forEach((f, i) => nota(f, i * .09, .24)),
    nivel: () => [392, 523, 659, 784, 1047].forEach((f, i) => nota(f, i * .12, .42, 'triangle', .18)),
    estrella: i => nota(784 + i * 180, 0, .3, 'sine', .18)
  };
  return {
    suena(n, x) { S[n]?.(x); },
    efectos(si) { efectos = si; },
    mar(si) {
      if (!si) { if (mar) { mar.gain.gain.setTargetAtTime(0, ctx.currentTime, .4); const m = mar; mar = null; setTimeout(() => m.fuente.stop(), 1500); } return; }
      if (mar || !abre()) return;
      const b = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate), d = b.getChannelData(0);
      let u = 0; for (let i = 0; i < d.length; i++) { u = (u + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = u * 3; }
      const mezcla = ctx.sampleRate / 2; for (let i = 0; i < mezcla; i++) { const k = i / mezcla; d[d.length - mezcla + i] = d[d.length - mezcla + i] * (1 - k) + d[i] * k; }
      const fuente = ctx.createBufferSource(), filtro = ctx.createBiquadFilter(), ola = ctx.createGain(), gain = ctx.createGain(), lfo = ctx.createOscillator(), amp = ctx.createGain();
      fuente.buffer = b; fuente.loop = true; fuente.loopStart = .5; filtro.type = 'lowpass'; filtro.frequency.value = 620;
      ola.gain.value = .6; lfo.frequency.value = .11; amp.gain.value = .35; lfo.connect(amp).connect(ola.gain); lfo.start();
      gain.gain.value = 0; gain.gain.setTargetAtTime(.35, ctx.currentTime, 1);
      fuente.connect(filtro).connect(ola).connect(gain).connect(ctx.destination); fuente.start();
      mar = { fuente, gain };
    }
  };
})();
