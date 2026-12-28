(() => {
  const C = window.CONFIG || {};
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  /* Entrada y música */
  const intro = $('#intro'), audio = $('#audio'), bMusica = $('#boton-musica');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
  }), { threshold: .05 });
  const sonar = () => audio.play().then(() => bMusica.classList.add('sonando')).catch(() => {});
  if (C.musica) audio.src = C.musica; else bMusica.hidden = true;
  function entrar() {
    intro.classList.add('fuera');
    document.body.classList.remove('bloqueado');
    setTimeout(() => intro.remove(), 1200);
    $$('.revela').forEach(el => io.observe(el));
  }
  const video = $('#sobreVideo');
  let entrando = false;
  const unaVez = () => { if (!entrando) { entrando = true; entrar(); } };
  video.onended = unaVez;
  video.onerror = () => { if (intro.classList.contains('abriendo')) unaVez(); };
  $('#abrir').onclick = () => {
    if (intro.classList.contains('abriendo')) return unaVez(); // segundo toque: saltar
    intro.classList.add('abriendo');
    if (C.musica) { bMusica.classList.add('visible'); sonar(); }
    video.play().then(() => setTimeout(unaVez, 9000)).catch(unaVez);
  };
  bMusica.onclick = () => {
    if (audio.paused) sonar();
    else { audio.pause(); bMusica.classList.remove('sonando'); }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !audio.paused) { audio.pause(); audio.dataset.auto = '1'; }
    else if (!document.hidden && audio.dataset.auto) { delete audio.dataset.auto; sonar(); }
  });

  /* Fecha raspable */
  const raspa = $('#raspa'), lz = $('#lienzoRaspa'), g = lz.getContext('2d', { willReadFrequently: true });
  let abierta = false, antes = null, pasos = 0, anchoR = 0;
  function cubrir() {
    const a = lz.offsetWidth;
    if (abierta || !a || a === anchoR) return;
    anchoR = lz.width = lz.height = a;
    const f = g.createLinearGradient(0, 0, a, a);
    f.addColorStop(0, '#8e9fc4'); f.addColorStop(.45, '#f1f5ff'); f.addColorStop(1, '#8094bd');
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = f; g.fillRect(0, 0, a, a);
    for (let i = 0; i < 700; i++) {
      g.fillStyle = i % 3 ? '#ffffffcc' : '#5f74a8aa';
      g.fillRect(Math.random() * a, Math.random() * a, 2, 2);
    }
    g.fillStyle = '#0d1c4a'; g.textAlign = 'center';
    g.font = '700 ' + a * .085 + 'px Cinzel, Georgia, serif';
    g.fillText('RASPA AQUÍ', a / 2, a / 2);
    g.fillText('✦', a / 2, a * .68);
  }
  function descubrir() {
    if (abierta) return;
    abierta = true;
    raspa.classList.add('abierta');
    $('#revelar').hidden = true;
    $('#listo').textContent = '¡Te espero!';
    const r = raspa.getBoundingClientRect();
    if (window.estallido) window.estallido(r.left + r.width / 2, r.top + r.height / 2, 60);
  }
  function borrar(e) {
    const r = lz.getBoundingClientRect(), k = lz.width / r.width;
    const p = [(e.clientX - r.left) * k, (e.clientY - r.top) * k];
    g.globalCompositeOperation = 'destination-out';
    g.lineWidth = lz.width * .18; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(...(antes || p)); g.lineTo(p[0] + .1, p[1]); g.stroke();
    antes = p;
    if (++pasos % 8 === 0) medirRaspado();
  }
  function medirRaspado() {
    const d = g.getImageData(0, 0, lz.width, lz.height).data;
    let libres = 0, total = 0;
    for (let i = 3; i < d.length; i += 64) { total++; if (!d[i]) libres++; }
    if (libres / total > .45) descubrir();
  }
  lz.onpointerdown = e => { antes = null; lz.setPointerCapture(e.pointerId); borrar(e); };
  lz.onpointermove = e => { if (lz.hasPointerCapture(e.pointerId)) borrar(e); };
  lz.onpointerup = () => { antes = null; medirRaspado(); };
  $('#revelar').onclick = descubrir;
  cubrir();
  document.fonts.ready.then(() => { if (!pasos) { anchoR = 0; cubrir(); } });
  addEventListener('resize', () => { if (!pasos) cubrir(); });

  /* Cuenta regresiva */
  const meta = new Date(C.fechaEvento).getTime();
  function tic() {
    let r = Math.max(0, meta - Date.now()) / 1000;
    const d = Math.floor(r / 86400); r -= d * 86400;
    const h = Math.floor(r / 3600); r -= h * 3600;
    const m = Math.floor(r / 60);
    const v = { d, h, m, s: Math.floor(r - m * 60) };
    $$('[data-c]').forEach(el => el.textContent = v[el.dataset.c]);
  }
  tic(); setInterval(tic, 1000);

  const wa = txt => window.open('https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(txt), '_blank', 'noopener');
  $$('[data-wa]').forEach(b => b.onclick = () => wa(b.dataset.wa));

  $('#copiarYappy').onclick = async () => {
    try { await navigator.clipboard.writeText('63825291'); $('#yappyAviso').textContent = '¡Número copiado!'; }
    catch (e) { $('#yappyAviso').textContent = 'Copia el número: 6382-5291'; }
  };

  /* Pase personal (?n=Nombre&p=2), lo crea panel.html */
  const ps = new URLSearchParams(location.search);
  const invitado = (ps.get('n') || '').trim().slice(0, 100);
  const puestos = Math.min(20, Math.max(0, parseInt(ps.get('p'), 10) || 0));
  const max = puestos || 10;
  $('#rPax').max = max;
  if (puestos) $('#rPax').value = puestos;
  if (invitado) $('#rNombre').value = $('#mNombre').value = invitado;
  if (invitado || puestos) {
    $('#pase').textContent = (invitado ? invitado + ': ' : '') +
      (puestos ? puestos + (puestos === 1 ? ' puesto reservado' : ' puestos reservados') + ' en tu honor' : 'esta invitación es para ti');
    $('#pase').hidden = false;
  }

  /* A la hoja de Google si hay scriptUrl; si no, por WhatsApp */
  const SCRIPT = String((window.INVITACION || {}).scriptUrl || '').trim();
  async function guardar(boton, aviso, datos, gracias) {
    boton.disabled = true; aviso.textContent = 'Enviando…';
    try {
      const r = await fetch(SCRIPT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(datos) });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || 'error');
      aviso.textContent = gracias;
    } catch (e) { aviso.textContent = 'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.'; }
    boton.disabled = false;
  }

  $$('input[name=va]').forEach(r => r.onchange = () => { $('#cajaPax').hidden = r.value === 'no'; });
  $('#rsvp').onsubmit = e => {
    e.preventDefault();
    const n = $('#rNombre').value.trim(), va = ($('input[name=va]:checked') || {}).value;
    const si = va === 'si', p = Number($('#rPax').value), av = $('#rErr');
    av.textContent = !n ? 'Escribe tu nombre.'
      : !va ? 'Indica si podrás asistir.'
      : si && (!Number.isInteger(p) || p < 1 || p > max) ? 'Indica de 1 a ' + max + ' puestos.' : '';
    if (av.textContent) return;
    if (SCRIPT) return guardar($('#rsvp button'), av,
      { action: 'rsvp', nombre: n, asiste: va, personas: si ? p : 0, puestos: puestos || '', invitado },
      si ? '¡Gracias, ' + n + '! Tu asistencia quedó confirmada.' : 'Gracias por avisar, ' + n + '.');
    wa(si ? '✨ Confirmo mi asistencia a los XV de Ashley Nicole.\nNombre: ' + n + '\nPuestos: ' + p
      : 'No podré asistir a los XV de Ashley Nicole.\nNombre: ' + n);
  };
  $('#fMensaje').onsubmit = e => {
    e.preventDefault();
    const n = $('#mNombre').value.trim(), m = $('#mTexto').value.trim(), av = $('#mErr');
    av.textContent = !n ? 'Escribe tu nombre.' : !m ? 'Escribe tu mensaje.' : '';
    if (av.textContent) return;
    if (SCRIPT) return guardar($('#fMensaje button'), av, { action: 'mensaje', nombre: n, mensaje: m }, '¡Gracias! Ashley recibirá tu mensaje.');
    wa('💌 Mensaje para Ashley de ' + n + ':\n' + m);
  };
  $('#sendSong').onclick = () => {
    const s = $('#song').value.trim(), av = $('#songErr');
    av.textContent = s ? '' : 'Escribe una canción.';
    if (!s) return;
    if (SCRIPT) return guardar($('#sendSong'), av,
      { action: 'cancion', cancion: s, nombre: (invitado || $('#rNombre').value).trim() },
      '¡Gracias! Tu canción ya está en la playlist.');
    wa('🎶 Para la playlist de los XV de Ashley sugiero: ' + s);
  };

  if (C.drive) {
    $('#btnDrive').href = $('#qrDrive').href = C.drive;
    const q = $('#qrDrive img'); q.src = q.dataset.src;
    $('#galeria').hidden = false;
  }
})();
