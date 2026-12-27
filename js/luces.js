/* Noche brillante: destellos en forma de estrella y alguna estrella fugaz */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const lienzo = document.createElement('canvas');
  lienzo.className = 'luces';
  lienzo.setAttribute('aria-hidden', 'true');
  document.body.append(lienzo);
  const ctx = lienzo.getContext('2d');
  const azar = (a, b) => a + Math.random() * (b - a);
  let ancho = 0, alto = 0, estrellas = [], fugaz = null, proxima = 2;

  const nueva = () => ({ x: azar(0, ancho), y: azar(0, alto), r: Math.random() < .12 ? azar(5, 8) : azar(1, 3), v: azar(3, 12), fase: azar(0, 6.3), ritmo: azar(.8, 2.6) });

  function medir() {
    const dpr = Math.min(devicePixelRatio || 1, 2), a = lienzo.clientWidth, h = lienzo.clientHeight;
    lienzo.width = a * dpr; lienzo.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const reiniciar = a !== ancho;
    ancho = a; alto = h;
    if (reiniciar) estrellas = Array.from({ length: 46 }, nueva);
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
    if (!fugaz && s > proxima) fugaz = { x: azar(ancho * .4, ancho), y: azar(0, alto * .4), t: 0 };
    if (fugaz) {
      fugaz.t += dt;
      const x = fugaz.x - fugaz.t * 380, y = fugaz.y + fugaz.t * 190;
      const g = ctx.createLinearGradient(x, y, x + 90, y - 45);
      g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = Math.max(0, 1 - fugaz.t / .9);
      ctx.strokeStyle = g; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 90, y - 45); ctx.stroke();
      if (fugaz.t > .9) { fugaz = null; proxima = s + azar(4, 9); }
    }
    requestAnimationFrame(dibujar);
  }
  medir();
  addEventListener('resize', medir);
  requestAnimationFrame(dibujar);
})();
