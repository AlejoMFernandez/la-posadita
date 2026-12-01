// La Posadita · demo liviana (intro + la casita + tablero de llaves + cómo llegar)
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const celu = () => matchMedia('(max-width:767px)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const UNIDADES = [
  { id: 'doble', nombre: 'Doble Clásica', corto: '2 personas', pers: 'Para 2 personas', c: '#B8461A',
    foto: 'img/u001.webp', desc: 'Habitación para dos con baño privado y su propia terraza.',
    chips: ['Baño privado', 'Terraza privada', 'Aire', 'Wifi', 'TV cable'] },
  { id: 'loft', nombre: 'Loft', corto: 'hasta 4', pers: 'Hasta 4 personas · 55 m²', c: '#137C83',
    foto: 'img/u011.webp', desc: 'Monoambiente de 55 m² con dormitorio, living y cocina-comedor.',
    chips: ['55 m²', 'Cocina-comedor', 'Living', 'Aire', 'Wifi'] },
  { id: 'duplex', nombre: 'Dúplex', corto: 'familia', pers: 'Matrimonio + 2 chicos', c: '#D9B98C', ct: '#262D36',
    foto: 'img/u066.webp', desc: 'Dos plantas: la cama matrimonial arriba y dos individuales abajo.',
    chips: ['Dos plantas', '4 camas', 'Aire', 'Wifi', 'TV cable'] },
  { id: 'bungalow', nombre: 'Bungalow', corto: 'con cocina', pers: 'Independiente', c: '#FBF7EF', ct: '#262D36',
    foto: 'img/u055.webp', desc: 'Monoambiente independiente, con su propia cocina y baño.',
    chips: ['Independiente', 'Cocina propia', 'Aire', 'Wifi', 'TV cable'] },
];

const LLAVE_SVG = `<svg class="llave__llave" viewBox="0 0 44 250" aria-hidden="true"><g fill="#C9A15A">
<rect x="19" y="22" width="7" height="214" rx="3"/><rect x="24" y="196" width="14" height="10" rx="2"/>
<rect x="24" y="214" width="10" height="9" rx="2"/><rect x="24" y="228" width="15" height="9" rx="2"/></g></svg>`;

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

/* ---------- Tablero de llaves ---------- */
function armarTablero(host, { titulo = '¿Con qué llave te quedás?', mini = 'Cuatro formas de quedarse' } = {}) {
  host.innerHTML = `<div class="tablero">
    <div class="tablero__cuerpo"></div>
    <svg class="tablero__linea" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polygon class="d" points="0,19 29,0 100,27 100,100 0,100"/><polygon class="m" points="0,12 30,0 100,16 100,100 0,100"/></svg>
    <div class="tablero__cab"><p class="mini">${mini}</p><h2>${titulo}</h2></div>
    <div class="tablero__riel"></div>
    <div class="tablero__llaves" role="list"></div>
    <p class="tablero__pie">Reservás directo con <b>Gastón</b>, sin intermediarios</p>
    <div class="ficha" role="dialog" aria-modal="false" aria-label="Unidad elegida" aria-hidden="true">
      <div class="ficha__foto"><div class="cargando"></div><img alt="" width="900" height="600" decoding="async"><span class="ficha__tag"></span></div>
      <div class="ficha__txt">
        <h3></h3><p class="ficha__pers"></p><p class="ficha__desc"></p><div class="ficha__chips"></div>
        <div class="ficha__acc"><span class="ficha__mascota">Mascotas bienvenidas</span>
          <button class="llavero" type="button" data-reservar>Ver fechas</button></div>
        <button class="ficha__x" type="button" aria-label="Volver a las llaves">×</button>
      </div>
    </div></div>`;
  const tab = $('.tablero', host);
  const escalar = () => {
    const m = celu(), W = m ? 360 : 1040, H = m ? 620 : 660;
    const maxH = host.closest('.heroB') ? innerHeight - (m ? 96 : 120) : Infinity;
    const k = Math.min(1, host.clientWidth / W, maxH / H);
    host.style.setProperty('--k', k.toFixed(4));
  };
  escalar(); new ResizeObserver(escalar).observe(host); addEventListener('resize', escalar);
  const cont = $('.tablero__llaves', host);
  const llaves = UNIDADES.map((u, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'llave'; b.setAttribute('role', 'listitem');
    b.setAttribute('aria-label', `${u.nombre}: ${u.pers}`);
    b.style.setProperty('--c', u.c); if (u.ct) b.style.setProperty('--ct', u.ct);
    b.innerHTML = `<span class="llave__gancho"></span>${LLAVE_SVG}<span class="llave__aro"></span>
      <span class="llave__tag"><b>${u.nombre.replace(' ', '<br>')}</b><small>${u.corto}</small></span>`;
    cont.append(b);
    return { el: b, u, a: 0, v: 0, i };
  });

  // física de péndulo: cada llave se mece y se frena sola
  let corriendo = false, visible = false, ult = 0;
  const paso = (t) => {
    const dt = Math.min(32, t - (ult || t)) / 16.67; ult = t;
    let quieto = true;
    for (const k of llaves) {
      k.v += (-0.045 * k.a - 0.1 * k.v) * dt; k.a += k.v * dt;
      if (Math.abs(k.a) > 0.05 || Math.abs(k.v) > 0.05) quieto = false;
      k.el.style.transform = `rotate(${k.a.toFixed(2)}deg)`;
    }
    if (!quieto && visible) requestAnimationFrame(paso); else { corriendo = false; ult = 0; }
  };
  const empujar = (k, f) => { k.v += f; if (!corriendo) { corriendo = true; requestAnimationFrame(paso); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);

  // el mouse que pasa entre las llaves las hace sonar
  let px = null;
  cont.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const dx = px == null ? 0 : e.clientX - px; px = e.clientX;
    const k = llaves.find((k) => k.el.contains(e.target));
    if (k && dx) empujar(k, Math.max(-2.2, Math.min(2.2, dx * 0.11)));
  }, { passive: true });
  cont.addEventListener('pointerleave', () => { px = null; });

  // ficha
  const ficha = $('.ficha', host), img = $('.ficha__foto img', ficha), carg = $('.cargando', ficha);
  let abierta = null;
  const abrir = (k) => {
    const u = k.u;
    llaves.forEach((o) => o.el.classList.toggle('tomada', o === k));
    ficha.style.setProperty('--c', u.c); ficha.style.setProperty('--ct', u.ct || '#fff');
    $('h3', ficha).textContent = u.nombre; $('.ficha__pers', ficha).textContent = u.pers;
    $('.ficha__desc', ficha).textContent = u.desc; $('.ficha__tag', ficha).textContent = 'Tu llave';
    $('.ficha__chips', ficha).innerHTML = u.chips.map((c) => `<span>${c}</span>`).join('');
    img.classList.add('limpia'); img.classList.remove('ok'); img.removeAttribute('src'); void img.offsetWidth; img.classList.remove('limpia');
    carg.hidden = false; img.alt = `${u.nombre} de La Posadita`;
    img.onload = () => { img.classList.add('ok'); carg.hidden = true; };
    img.src = u.foto; if (img.complete && img.naturalWidth) img.onload();
    $('[data-reservar]', ficha).dataset.hab = u.id;
    ficha.classList.add('abierta'); tab.classList.add('con-ficha'); ficha.setAttribute('aria-hidden', 'false'); abierta = k;
    setTimeout(() => $('.ficha__x', ficha).focus({ preventScroll: true }), 60);
  };
  const cerrar = () => {
    if (!abierta) return; const k = abierta; abierta = null;
    ficha.classList.remove('abierta'); tab.classList.remove('con-ficha'); ficha.setAttribute('aria-hidden', 'true');
    k.el.classList.remove('tomada'); k.a = -18; empujar(k, 0); k.el.focus({ preventScroll: true });
  };
  llaves.forEach((k) => k.el.addEventListener('click', () => { empujar(k, 3); setTimeout(() => abrir(k), reduce ? 0 : 160); }));
  $('.ficha__x', ficha).addEventListener('click', cerrar);
  host.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
  document.addEventListener('pointerdown', (e) => { if (abierta && !ficha.contains(e.target) && !llaves.some((k) => k.el.contains(e.target))) cerrar(); });

  // entrada: cada llave cae a su gancho y se mece
  host.soltarLlaves = (base = 0) => {
    llaves.forEach((k, i) => {
      if (reduce) return;
      k.el.animate([{ transform: 'translateY(-90px) rotate(0deg)', opacity: 0 }, { transform: 'translateY(0) rotate(0deg)', opacity: 1 }],
        { duration: 380, delay: base + i * 110, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'backwards' })
        .onfinish = () => { k.a = celu() ? 5 : 8; empujar(k, 0); };
    });
  };
  return host;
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
$$('[data-tablero]').forEach((h) => armarTablero(h, h.dataset));
document.addEventListener('click', (e) => { const b = e.target.closest('[data-reservar]'); if (b) reservar(b.dataset.hab); });

// entradas al hacer scroll
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); if (e.target.matches('[data-tablero]') && e.target.soltarLlaves) e.target.soltarLlaves(200); } }), { threshold: 0.18 });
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
    const tapa = vis.get('inicio') || vis.get('llegar') || vis.get('llaves');
    flota.classList.toggle('on', !tapa);
    flota.setAttribute('aria-hidden', tapa ? 'true' : 'false'); flota.tabIndex = tapa ? -1 : 0;
  };
  const ob = new IntersectionObserver((es) => { es.forEach((e) => vis.set(e.target.id, e.isIntersecting)); upd(); }, { threshold: 0.12 });
  ['inicio', 'llaves', 'llegar'].forEach((id) => { const el = document.getElementById(id); if (el) { vis.set(id, id === 'inicio'); ob.observe(el); } });
}
