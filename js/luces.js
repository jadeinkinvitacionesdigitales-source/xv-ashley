/* Noche brillante: destellos, estrellas que caen, fugaces y chispas al tocar */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const lienzo = document.createElement('canvas');
  lienzo.className = 'luces';
  lienzo.setAttribute('aria-hidden', 'true');
  document.body.append(lienzo);
  const ctx = lienzo.getContext('2d');
  const azar = (a, b) => a + Math.random() * (b - a);
  let ancho = 0, alto = 0, estrellas = [], caen = [], chispas = [], fugaz = null, proxima = 1;

  const cae = arriba => ({ x: azar(0, ancho), y: arriba ? azar(-alto * .4, -10) : azar(-alto, alto), r: azar(4, 9), v: azar(55, 130), giro: azar(0, 6.3), fase: azar(0, 6.3), oro: Math.random() < .25 });
  function pico(x, y, r, giro) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = giro + i * Math.PI / 5, d = i % 2 ? r * .45 : r;
      ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    ctx.fill();
  }
  window.estallido = (cx, cy, n = 14) => {
    const x = cx - lienzo.getBoundingClientRect().left;
    for (let i = 0; i < n; i++) {
      const a = azar(0, 6.3), f = azar(40, 220);
      chispas.push({ x, y: cy, vx: Math.cos(a) * f, vy: Math.sin(a) * f - 60, r: azar(3, 7), giro: a, vida: 1, oro: Math.random() < .35 });
    }
    chispas = chispas.slice(-150);
  };
  addEventListener('click', e => { if (e.detail && !e.target.closest('button,a,input,textarea,label,canvas')) window.estallido(e.clientX, e.clientY); });

  const nueva = () => ({ x: azar(0, ancho), y: azar(0, alto), r: Math.random() < .12 ? azar(5, 8) : azar(1, 3), v: azar(3, 12), fase: azar(0, 6.3), ritmo: azar(.8, 2.6) });

  function medir() {
    const dpr = Math.min(devicePixelRatio || 1, 2), a = lienzo.clientWidth, h = lienzo.clientHeight;
    lienzo.width = a * dpr; lienzo.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const reiniciar = a !== ancho;
    ancho = a; alto = h;
    if (reiniciar) { estrellas = Array.from({ length: 46 }, nueva); caen = Array.from({ length: 14 }, () => cae(false)); }
  }

  let antes = 0;
  function dibujar(ahora) {
    const s = ahora / 1000, dt = Math.min(s - antes || 0, .05);
    antes = s;
    ctx.clearRect(0, 0, ancho, alto);
    ctx.fillStyle = '#eaf4ff'; ctx.shadowColor = '#8cc6ff'; ctx.shadowBlur = 8;
    for (const e of estrellas) {
      e.y += e.v * dt;
      if (e.y > alto + 8) Object.assign(e, nueva(), { y: -8 });
      ctx.globalAlpha = .1 + .7 * Math.abs(Math.sin(s * e.ritmo + e.fase));
      const { x, y, r } = e, k = r * .18;
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.quadraticCurveTo(x + k, y - k, x + r, y);
      ctx.quadraticCurveTo(x + k, y + k, x, y + r);
      ctx.quadraticCurveTo(x - k, y + k, x - r, y);
      ctx.quadraticCurveTo(x - k, y - k, x, y - r);
      ctx.fill();
    }
    for (const c of caen) {
      c.y += c.v * dt; c.giro += dt * 1.5;
      if (c.y > alto + 20) Object.assign(c, cae(true));
      const x = c.x + Math.sin(s + c.fase) * 14;
      ctx.fillStyle = c.oro ? '#ffe7a3' : '#eaf4ff';
      ctx.globalAlpha = .25;
      ctx.fillRect(x - .6, c.y - c.r * 5, 1.2, c.r * 4);
      ctx.globalAlpha = .75;
      pico(x, c.y, c.r, c.giro);
    }
    chispas = chispas.filter(c => (c.vida -= dt * .8) > 0);
    for (const c of chispas) {
      c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 240 * dt; c.giro += dt * 4;
      ctx.globalAlpha = c.vida;
      ctx.fillStyle = c.oro ? '#ffe7a3' : '#eaf4ff';
      pico(c.x, c.y, c.r, c.giro);
    }
    if (!fugaz && s > proxima) fugaz = { x: azar(ancho * .4, ancho), y: azar(0, alto * .4), t: 0 };
    if (fugaz) {
      fugaz.t += dt;
      const x = fugaz.x - fugaz.t * 380, y = fugaz.y + fugaz.t * 190;
      const g = ctx.createLinearGradient(x, y, x + 90, y - 45);
      g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = Math.max(0, 1 - fugaz.t / .9);
      ctx.strokeStyle = g; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 90, y - 45); ctx.stroke();
      if (fugaz.t > .9) { fugaz = null; proxima = s + azar(2, 5); }
    }
    requestAnimationFrame(dibujar);
  }
  medir();
  addEventListener('resize', medir);
  requestAnimationFrame(dibujar);
})();
