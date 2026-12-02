// La Posadita · demo liviana (intro + la casita + unidades tipo plataforma + un día en La Posadita + galería)
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const celu = () => matchMedia('(max-width:767px)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const raton = matchMedia('(hover:hover) and (pointer:fine)').matches;

/* ---------- datos ---------- */
const UNIDADES = [
  { id: 'doble', nombre: 'Doble Clásica', cap: 2, capTxt: '2 huéspedes', c: '#B8461A', fotos: 6,
    linea: 'Baño y terraza privados · aire · wifi · TV cable', tit: 'Doble Clásica · 2 huéspedes' },
  { id: 'loft', nombre: 'Loft · 55 m²', cap: 4, capTxt: 'hasta 4', c: '#137C83', fotos: 5,
    linea: 'Dormitorio, living y cocina-comedor · aire · wifi', tit: 'Loft · 55 m² · hasta 4' },
  { id: 'duplex', nombre: 'Dúplex', cap: 4, capTxt: 'familia de 4', c: '#D9B98C', ct: '#262D36', fotos: 5,
    linea: 'Matrimonial arriba y 2 individuales abajo · aire · wifi', tit: 'Dúplex · matrimonio + 2 chicos' },
  { id: 'bungalow', nombre: 'Bungalow', cap: 4, capMin: 2, capTxt: '2 a 4', c: '#FBF7EF', ct: '#262D36', fotos: 4,
    linea: 'Monoambiente independiente, con cocina y baño propios', tit: 'Bungalow · independiente' },
];
const CATS = [
  { id: 'pileta', nombre: 'Pileta y jardín', n: 9 },
  { id: 'desayuno', nombre: 'Desayuno', n: 10 },
  { id: 'bar', nombre: 'Bar y noche', n: 9 },
  { id: 'alrededores', nombre: 'Alrededores', n: 7 },
];
const MOMENTOS = [
  { id: 'desayuno', hora: '8:30', corto: 'Desayuno', titulo: 'Desayuno en el deck', texto: 'Pan casero, medialunas, frutas y jugo de naranja, al sol y al lado de la pileta.', cielo: '#F6D9A8', sol: '#F2B544', t: 0.04 },
  { id: 'pileta', hora: '11:00', corto: 'Pileta', titulo: 'Toda la mañana en la pileta', texto: 'Reposeras con toallas, pérgola y el deck de madera alrededor del agua.', cielo: '#BFE6EE', sol: '#FFD45C', t: 0.22 },
  { id: 'bici', hora: '14:00', corto: 'Bici', titulo: 'En bici a la playa', texto: 'Las bicis de la casa son sin cargo y la playa de La Juanita queda a 300 m.', cielo: '#A6DCE9', sol: '#FFE07A', t: 0.42 },
  { id: 'playa', hora: '18:00', corto: 'Playa', titulo: 'La tarde en La Juanita', texto: 'La costa abierta, la arena y el agua mansa, a tres cuadras de la casa.', cielo: '#F3B48A', sol: '#F08A3C', t: 0.62 },
  { id: 'bar', hora: '19:00', corto: 'Bar', titulo: 'Abre el bar', texto: 'Desde las 19:00 hs, tragos frente a la pileta.', cielo: '#D49A82', sol: '#E86A3A', t: 0.8, },
  { id: 'noche', hora: '22:00', corto: 'Noche', titulo: 'La pileta de noche', texto: 'Faroles y luces sobre el deck, y el parrillero para la última noche.', cielo: '#2B3A55', sol: '#F4F1E6', t: 0.97, noche: true },
];

/* ---------- foto con carga (nunca gris ni la anterior) ---------- */
function foto(src, alt, { lazy = true, sizes, srcset } = {}) {
  const f = document.createElement('div'); f.className = 'foto';
  const i = new Image(); i.alt = alt || ''; i.decoding = 'async'; i.draggable = false; i.width = 1200; i.height = 900;
  if (lazy) i.loading = 'lazy';
  if (srcset) { i.srcset = srcset; i.sizes = sizes || '100vw'; }
  i.onload = () => f.classList.add('ok');
  i.src = src; f.append(i);
  if (i.complete && i.naturalWidth) f.classList.add('ok');
  return f;
}

/* ---------- arrastre con mouse en filas con scroll-snap (fluido, desde cualquier lado) ---------- */
function arrastrable(pista, alClick) {
  let x0 = 0, s0 = 0, movio = false, activo = false, id = null;
  pista.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    activo = true; movio = false; x0 = e.clientX; s0 = pista.scrollLeft; id = e.pointerId;
  });
  pista.addEventListener('pointermove', (e) => {
    if (!activo || e.pointerId !== id) return;
    const dx = e.clientX - x0;
    if (!movio && Math.abs(dx) > 5) { movio = true; pista.classList.add('arrastrando'); pista.setPointerCapture(id); }
    if (movio) pista.scrollLeft = s0 - dx;
  });
  const fin = (e) => {
    if (!activo) return; activo = false;
    if (movio) {
      const w = pista.clientWidth, dx = e.clientX - x0;
      let i = Math.round(s0 / w); if (Math.abs(dx) > w * 0.12) i += dx < 0 ? 1 : -1;
      i = Math.max(0, Math.min(i, pista.children.length - 1));
      pista.classList.remove('arrastrando');
      pista.scrollTo({ left: i * w, behavior: 'smooth' });
    } else if (alClick && e.type === 'pointerup') alClick(e);
  };
  pista.addEventListener('pointerup', fin); pista.addEventListener('pointercancel', fin);
  pista.addEventListener('click', (e) => { if (movio) { e.preventDefault(); e.stopPropagation(); } }, true);
  pista.addEventListener('dragstart', (e) => e.preventDefault());
}
const indice = (pista) => Math.round(pista.scrollLeft / Math.max(1, pista.clientWidth));

function toast(t) {
  let el = $('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 3400);
}
/* ---------- kit (estadías por WhatsApp + panel) ---------- */
let kit = null, kitListo = null;
function cargarKit() {
  return kitListo ||= import('../kit/kit.js?v=1').then((m) => m.initKit({ config: 'cliente.json', badge: false }))
    .then((k) => (kit = k)).catch((e) => { console.error('[la-posadita] kit', e); kitListo = null; });
}
addEventListener('load', () => setTimeout(cargarKit, 2800), { once: true });
async function reservar(hab) {
  await cargarKit();
  if (kit?.estadias) kit.estadias.abrir(hab ? { habitacion: hab } : {});
  else toast('No pudimos abrir el calendario. Escribinos al 099 642 203.');
}


/* =========================================================
   LAS UNIDADES
   ========================================================= */
function armarUnidades() {
  const grid = $('[data-unidades]'); if (!grid) return;
  UNIDADES.forEach((u, k) => {
    const card = document.createElement('article'); card.className = 'u-card rv'; card.style.setProperty('--d', k);
    card.dataset.cap = u.cap; card.dataset.capmin = u.capMin || u.cap;
    card.innerHTML = `<div class="carru" style="--c:${u.c};--ct:${u.ct || '#fff'}">
        <span class="carru__tag">${u.id === 'loft' ? 'Loft' : u.nombre.split(' ')[0]}</span>
        <span class="carru__cont">1 / ${u.fotos}</span>
        <div class="carru__pista" role="group" aria-roledescription="carrusel" aria-label="Fotos de ${u.nombre}"></div>
        <div class="carru__puntos" aria-hidden="true">${'<i></i>'.repeat(u.fotos)}</div>
        <button type="button" class="carru__fl carru__fl--ant" aria-label="Foto anterior" disabled>‹</button>
        <button type="button" class="carru__fl carru__fl--sig" aria-label="Foto siguiente">›</button>
      </div>
      <div class="u-card__cab"><b>${u.nombre}</b><span>${u.capTxt}</span></div>
      <p class="u-card__linea">${u.linea}</p>
      <div class="u-card__acc"><button type="button" class="u-card__fotos">Ver las ${u.fotos} fotos</button>
        <button type="button" class="llavero" data-reservar data-hab="${u.id}">Ver fechas</button></div>`;
    const pista = $('.carru__pista', card);
    for (let i = 1; i <= u.fotos; i++) pista.append(foto(`img/u/${u.id}-${i}-s.webp`, `${u.nombre}, foto ${i}`, { lazy: true, srcset: `img/u/${u.id}-${i}-s.webp 720w, img/u/${u.id}-${i}-l.webp 1400w`, sizes: '(max-width:620px) 92vw, (max-width:1100px) 46vw, 300px' }));
    const cont = $('.carru__cont', card), puntos = $$('.carru__puntos i', card), ant = $('.carru__fl--ant', card), sig = $('.carru__fl--sig', card);
    const pintar = () => { const i = indice(pista); cont.textContent = `${i + 1} / ${u.fotos}`; puntos.forEach((p, k) => p.classList.toggle('on', k === i)); ant.disabled = i === 0; sig.disabled = i === u.fotos - 1; };
    pintar();
    let raf; pista.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(pintar); }, { passive: true });
    const ir = (d) => pista.scrollTo({ left: (indice(pista) + d) * pista.clientWidth, behavior: 'smooth' });
    ant.addEventListener('click', () => ir(-1)); sig.addEventListener('click', () => ir(1));
    const abrir = () => !$('[data-visor]').hidden || abrirVisor(Array.from({ length: u.fotos }, (_, i) => ({ s: `img/u/${u.id}-${i + 1}-l.webp`, alt: `${u.nombre}, foto ${i + 1}` })), indice(pista), { titulo: u.tit, texto: u.linea, hab: u.id });
    arrastrable(pista, abrir);
    pista.addEventListener('click', (e) => { if (e.pointerType !== 'mouse' && !e.defaultPrevented) abrir(); });
    $('.u-card__fotos', card).addEventListener('click', abrir);
    grid.append(card);
  });
  // filtro ¿cuántos son?
  $$('[data-cuantos]').forEach((b) => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    $$('[data-cuantos]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    const n = +b.dataset.cuantos;
    $$('.u-card').forEach((c) => { const entra = n <= +c.dataset.cap; c.classList.toggle('apagada', on && !entra); c.classList.toggle('marcada', on && entra); });
  }));
}

/* =========================================================
   VISOR DE FOTOS
   ========================================================= */
let visorPrevio = null, visorFotos = [];
function abrirVisor(fotos, desde = 0, { titulo = '', texto = '', hab = null } = {}) {
  const v = $('[data-visor]'), pista = $('[data-visor-pista]', v); visorFotos = fotos;
  $('[data-visor-tit]', v).textContent = titulo;
  pista.innerHTML = ''; fotos.forEach((f, i) => pista.append(foto(f.s, f.alt, { lazy: Math.abs(i - desde) > 1 })));
  const pie = $('[data-visor-pie]', v);
  pie.innerHTML = texto ? `<p></p>${hab ? '<button type="button" class="llavero" data-reservar></button>' : ''}` : '';
  if (texto) { $('p', pie).textContent = texto; if (hab) { const b = $('.llavero', pie); b.textContent = 'Ver fechas'; b.dataset.hab = hab; } }
  visorPrevio = document.activeElement;
  v.hidden = false; document.documentElement.classList.add('visor-abierto');
  requestAnimationFrame(() => { pista.scrollLeft = desde * pista.clientWidth; contarVisor(); $('[data-visor-x]', v).focus({ preventScroll: true }); });
}
function contarVisor() { const v = $('[data-visor]'), p = $('[data-visor-pista]', v), i = indice(p); $('[data-visor-cont]', v).textContent = `${i + 1} / ${visorFotos.length}`; $('[data-visor-ant]', v).disabled = i === 0; $('[data-visor-sig]', v).disabled = i === visorFotos.length - 1; }
function cerrarVisor() { const v = $('[data-visor]'); if (v.hidden) return; v.hidden = true; document.documentElement.classList.remove('visor-abierto'); visorPrevio?.focus?.({ preventScroll: true }); }
(function prepararVisor() {
  const v = $('[data-visor]'); if (!v) return; const p = $('[data-visor-pista]', v);
  const ir = (d) => p.scrollTo({ left: (indice(p) + d) * p.clientWidth, behavior: 'smooth' });
  $('[data-visor-x]', v).addEventListener('click', cerrarVisor);
  $('[data-visor-ant]', v).addEventListener('click', () => ir(-1));
  $('[data-visor-sig]', v).addEventListener('click', () => ir(1));
  let raf; p.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { contarVisor(); const i = indice(p); $$('.foto img', p).slice(i, i + 2).forEach((im) => (im.loading = 'eager')); }); }, { passive: true });
  arrastrable(p);
  document.addEventListener('keydown', (e) => { if (v.hidden) return; if (e.key === 'Escape') cerrarVisor(); if (e.key === 'ArrowRight') ir(1); if (e.key === 'ArrowLeft') ir(-1); });
  v.addEventListener('click', (e) => { if (e.target.closest('[data-reservar]')) cerrarVisor(); });
})();

/* =========================================================
   UN DÍA EN LA POSADITA (WOW): el sol corre por el techo
   ========================================================= */
function armarDia() {
  const sec = $('[data-dia]'); if (!sec) return;
  const esc = $('.dia__escena', sec), casa = $('.dia__casa', sec), ven = $('[data-ventana]', sec), sol = $('[data-sol]', sec);
  const horas = $('[data-horas]', sec), tarjeta = $('.dia__tarjeta', sec);
  const fotos = MOMENTOS.map((m) => { const f = foto(`img/d/${m.id}-d.webp`, m.titulo, { lazy: true, srcset: `img/d/${m.id}-m.webp 820w, img/d/${m.id}-d.webp 1400w`, sizes: '(max-width:767px) 92vw, 1120px' }); ven.append(f); return f; });
  MOMENTOS.forEach((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = `${m.hora} · ${m.corto}`; b.addEventListener('click', () => { ir(i); llevarSol(m.t, true); }); horas.append(b); });
  const botones = $$('button', horas);
  let actual = -1;
  const ir = (i) => {
    if (i === actual) return; actual = i; const m = MOMENTOS[i];
    fotos.forEach((f, k) => f.classList.toggle('vista', k === i));
    const nx = fotos[(i + 1) % fotos.length].querySelector('img'); if (nx) nx.loading = 'eager';
    $('[data-hora]', sec).textContent = m.hora; $('[data-titulo]', sec).textContent = m.titulo; $('[data-texto]', sec).textContent = m.texto;
    tarjeta.classList.remove('cambia'); void tarjeta.offsetWidth; tarjeta.classList.add('cambia');
    sec.style.setProperty('--cielo', m.cielo); sol.style.setProperty('--sol', m.sol); sec.classList.toggle('noche', !!m.noche);
    botones.forEach((b, k) => b.setAttribute('aria-selected', k === i ? 'true' : 'false'));
    if (celu()) botones[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  };
  // el techo: puntos del polígono en % de la casa
  const techo = () => celu() ? [[0, 15], [30, 0], [100, 21]] : [[0, 30], [29, 0], [100, 42]];
  const punto = (t) => {
    const r = casa.getBoundingClientRect(), e = esc.getBoundingClientRect(); const P = techo().map(([x, y]) => [r.left - e.left + (x / 100) * r.width, r.top - e.top + (y / 100) * r.height]);
    const L1 = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), L2 = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]); let d = t * (L1 + L2);
    const [a, b, dd] = d <= L1 ? [P[0], P[1], d / L1] : [P[1], P[2], (d - L1) / L2];
    const lift = celu() ? 34 : 46;
    const m = 34, X = a[0] + (b[0] - a[0]) * dd;
    return [Math.max(m, Math.min(e.width - m, X)), a[1] + (b[1] - a[1]) * dd - lift];
  };
  let tSol = MOMENTOS[0].t;
  const llevarSol = (t, anim) => {
    tSol = Math.max(0, Math.min(1, t)); const [x, y] = punto(tSol);
    sol.style.transition = anim && !reduce ? 'transform .6s cubic-bezier(.3,1.2,.5,1)' : 'none';
    sol.style.transform = `translate(${x}px, ${y}px)`;
  };
  const cercano = (t) => MOMENTOS.reduce((best, m, i) => Math.abs(m.t - t) < Math.abs(MOMENTOS[best].t - t) ? i : best, 0);
  // arrastrar el sol (dedo o mouse)
  let arr = false;
  const tDesde = (e) => { const r = casa.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
  sol.addEventListener('pointerdown', (e) => { arr = true; sol.setPointerCapture(e.pointerId); sol.classList.remove('invita'); e.preventDefault(); });
  sol.addEventListener('pointermove', (e) => { if (!arr) return; const t = tDesde(e); llevarSol(t, false); ir(cercano(tSol)); });
  const soltar = () => { if (!arr) return; arr = false; llevarSol(MOMENTOS[actual].t, true); };
  sol.addEventListener('pointerup', soltar); sol.addEventListener('pointercancel', soltar);
  sol.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const i = Math.max(0, Math.min(MOMENTOS.length - 1, actual + (e.key === 'ArrowRight' ? 1 : -1))); ir(i); llevarSol(MOMENTOS[i].t, true); } });
  ir(0); requestAnimationFrame(() => llevarSol(MOMENTOS[0].t, false));
  new ResizeObserver(() => llevarSol(tSol, false)).observe(esc);
  // invitación: el sol se mueve solo hasta que alguien lo toca
  sol.classList.add('invita');
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); fotos.forEach((f) => { const i = f.querySelector('img'); i.loading = 'eager'; }); } }, { rootMargin: '400px' }).observe(sec);
}

/* =========================================================
   CONOCÉ LA CASA (galería por lugar)
   ========================================================= */
function armarGaleria() {
  const cats = $('[data-cats]'), mos = $('[data-mosaico]'); if (!cats || !mos) return;
  const lista = (c) => Array.from({ length: c.n }, (_, i) => ({ s: `img/c/${c.id}-${i + 1}-l.webp`, m: `img/c/${c.id}-${i + 1}-s.webp`, alt: `${c.nombre}, foto ${i + 1}` }));
  const pintar = (k) => {
    const c = CATS[k], fs = lista(c);
    $$('button', cats).forEach((b, j) => b.setAttribute('aria-selected', j === k ? 'true' : 'false'));
    mos.innerHTML = '';
    const cuantas = celu() ? fs.length : 5;
    fs.slice(0, cuantas).forEach((f, i) => {
      const el = foto(i === 0 && !celu() ? f.s : f.m, f.alt, { lazy: true });
      el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', `Ver ${f.alt} en grande`);
      const ab = () => abrirVisor(fs, i, { titulo: c.nombre });
      el.addEventListener('click', ab); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ab(); } });
      mos.append(el);
    });
    const ult = mos.lastElementChild; const mas = document.createElement('span'); mas.className = 'mosaico__mas'; mas.textContent = `Ver las ${c.n} fotos`; ult.append(mas);
    mos.classList.remove('cambia'); void mos.offsetWidth; mos.classList.add('cambia');
    mos.scrollLeft = 0;
  };
  CATS.forEach((c, k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.setAttribute('role', 'tab'); b.innerHTML = `${c.nombre}<small>${c.n}</small>`; b.addEventListener('click', () => pintar(k)); cats.append(b); });
  pintar(0);
  if (raton) arrastrable(mos);
  let ancho = celu(); addEventListener('resize', () => { if (celu() !== ancho) { ancho = celu(); const k = $$('button', cats).findIndex((b) => b.getAttribute('aria-selected') === 'true'); pintar(Math.max(0, k)); } });
}

/* ---------- vaivén de entrada (péndulo amortiguado) ---------- */
function vaiven(el, { desde = -9, dur = 1100, delay = 0, origen } = {}) {
  if (origen) el.style.transformOrigin = origen;
  const f = []; for (let i = 0; i <= 12; i++) { const t = i / 12; f.push({ transform: `rotate(${(desde * Math.exp(-4 * t) * Math.cos(t * 3 * Math.PI * 2 / 2)).toFixed(2)}deg)`, offset: t }); }
  return el.animate(f, { duration: dur, delay, easing: 'linear' });
}

/* ---------- Intro ---------- */
function esperar(ms) { return new Promise((r) => setTimeout(r, ms)); }
async function listo(srcs, max) {
  const imgs = srcs.map((s) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = s; }));
  await Promise.race([Promise.all([document.fonts.ready, ...imgs]), esperar(max)]);
}
function terminar() { document.documentElement.classList.remove('con-intro'); }

async function introA() {
  const casa = $('.casa'), fotos = $$('.casa__fotos img'), clavo = $('.casa__clavo');
  const pie = $$('.heroA__pie > *');
  const k = celu() ? 0.75 : 1;
  await listo([fotos[0].currentSrc || fotos[0].src], 1500);
  if (reduce) { fotos[0].classList.add('on'); terminar(); return; }
  // 1) el cartel cuelga del clavo, chico y centrado, y se mece
  const r = casa.getBoundingClientRect();
  const s = celu() ? 0.42 : 0.3;
  const ty = (innerHeight * 0.42) - (r.top + r.height * s * 0.5) ;
  casa.style.opacity = 1; casa.style.animation = 'none';
  casa.style.transform = `translate(0, ${ty}px) scale(${s})`;
  clavo.style.opacity = 1; fotos[0].classList.add('on');
  const sw = casa.animate(Array.from({ length: 13 }, (_, i) => { const t = i / 12; return { transform: `translate(0, ${ty}px) scale(${s}) rotate(${(-10 * Math.exp(-3.6 * t) * Math.cos(t * 6 * Math.PI / 2 * 1.5)).toFixed(2)}deg)`, offset: t }; }),
    { duration: 1000 * k, easing: 'linear' });
  await sw.finished;
  // 2) crece hasta ser la ventana y entra la foto
  clavo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' });
  const g = casa.animate([{ transform: `translate(0, ${ty}px) scale(${s})` }, { transform: 'none' }], { duration: 650 * k, easing: 'cubic-bezier(.7,0,.2,1)' });
  casa.style.transform = '';
  await g.finished;
  terminar();
  pie.forEach((el, i) => { el.style.opacity = ''; vaiven(el, { desde: -6, dur: 900, delay: i * 90, origen: '50% 0' }); el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: i * 90, fill: 'backwards' }); });
}

function rotarFotos() {
  const fotos = $$('.casa__fotos img'); if (fotos.length < 2) return;
  let i = 0;
  setInterval(() => {
    if (document.hidden) return;
    fotos[i].classList.remove('on'); i = (i + 1) % fotos.length; fotos[i].classList.add('on');
  }, 4800);
}

/* ---------- arranque ---------- */
armarUnidades(); armarDia(); armarGaleria();
document.addEventListener('click', (e) => { const b = e.target.closest('[data-reservar]'); if (b) reservar(b.dataset.hab); });

// entradas al hacer scroll
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: 0.18 });
$$('.rv').forEach((el) => io.observe(el));

if ($('.heroA')) { introA().catch(terminar).finally(rotarFotos); }

/* ---------- mapa: se carga cuando se acerca ---------- */
const mapa = $('[data-mapa]');
let mapaPuesto = false;
const ponerMapa = () => {
  if (mapaPuesto) return; mapaPuesto = true;
  const f = document.createElement('iframe');
  f.src = mapa.dataset.mapa; f.title = 'Mapa: La Posadita en La Juanita, José Ignacio'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
  f.onload = () => $('.mapa__cargando', mapa)?.remove();
  mapa.append(f);
};
if (mapa) {
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); ponerMapa(); } }, { rootMargin: '600px' }).observe(mapa);
  addEventListener('load', () => setTimeout(ponerMapa, 6000), { once: true });
}

/* ---------- llavero flotante: aparece después del hero, no tapa el tablero en el celu ni el pie ---------- */
const flota = $('.flota');
if (flota) {
  const vis = new Map();
  const upd = () => {
    const tapa = vis.get('inicio') || vis.get('llegar') || vis.get('dia') || (celu() && vis.get('unidades'));
    flota.classList.toggle('on', !tapa);
    flota.setAttribute('aria-hidden', tapa ? 'true' : 'false'); flota.tabIndex = tapa ? -1 : 0;
  };
  const ob = new IntersectionObserver((es) => { es.forEach((e) => vis.set(e.target.id, e.isIntersecting)); upd(); }, { threshold: 0.12 });
  ['inicio', 'unidades', 'dia', 'llegar'].forEach((id) => { const el = document.getElementById(id); if (el) { vis.set(id, id === 'inicio'); ob.observe(el); } });
}
