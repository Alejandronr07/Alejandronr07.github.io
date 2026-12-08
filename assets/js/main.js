// Interacciones generales del portafolio: menú, enlace activo, copiar enlaces y visor de imágenes.

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---- menú, enlace activo y barra de progreso ----
const nav = $('#top-nav');
const progress = $('#progress');
const links = $$('.nav-links a');
// cada sección marca el enlace del menú al que pertenece (los proyectos marcan «Proyectos»)
const sections = $$('main > section[id]').map(s => ({ el: s, href: s.dataset.nav || '#' + s.id }));
function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle('scrolled', y > 8);
  const h = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
  let current = null;
  for (const s of sections) if (s.el.getBoundingClientRect().top < innerHeight * 0.35) current = s.href;
  links.forEach(a => {
    const on = a.getAttribute('href') === current;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const toggle = $('#menu-toggle');
toggle?.addEventListener('click', () => {
  const open = $('#nav-links').classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
});
links.forEach(a => a.addEventListener('click', () => { $('#nav-links').classList.remove('open'); toggle?.setAttribute('aria-expanded', 'false'); }));

// ---- copiar el enlace de cada proyecto ----
$$('.copy-link').forEach(btn => btn.addEventListener('click', async () => {
  const url = location.origin + location.pathname + btn.dataset.href;
  try { await navigator.clipboard.writeText(url); } catch { prompt('Copia este enlace:', url); return; }
  const old = btn.innerHTML;
  btn.classList.add('done'); btn.textContent = 'Enlace copiado';
  setTimeout(() => { btn.classList.remove('done'); btn.innerHTML = old; }, 1800);
}));

// ---- visor de imágenes ----
const lb = $('#lightbox');
const lbImg = $('img', lb), lbTxt = $('p', lb);
let opener = null;
function openLb(img) {
  opener = img;
  lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
  lbTxt.textContent = img.closest('figure')?.querySelector('figcaption')?.textContent || img.alt;
  lb.classList.add('open'); $('#lb-close').focus();
}
function closeLb() { lb.classList.remove('open'); lbImg.removeAttribute('src'); opener?.focus(); }
$$('.gallery .shot, .robot-media img.shot').forEach(img => {
  img.tabIndex = 0;
  img.setAttribute('role', 'button');
  img.setAttribute('aria-label', 'Ampliar: ' + img.alt);
  img.addEventListener('click', () => openLb(img));
  img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(img); } });
});
lb.addEventListener('click', e => { if (e.target === lb || e.target.id === 'lb-close') closeLb(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && lb.classList.contains('open')) closeLb(); });
