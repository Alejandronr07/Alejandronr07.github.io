// Escenas 3D didácticas: cada proyecto se explica como un recorrido por objetos conectados.
// Los textos de cada paso viven en el HTML (lista .steps); aquí solo están las piezas 3D.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';

const PARAMS = new URLSearchParams(location.search);
const POSTER = PARAMS.has('poster');
const COARSE = matchMedia('(pointer: coarse)').matches;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (POSTER) document.body.classList.add('poster-mode');

const COL = {
  ink: 0x0E1A2B, ink2: 0x2A3547, white: 0xFFFFFF, paper: 0xEEF2F7, slab: 0xDCE3EC,
  blue: 0x2457D6, blueL: 0x8FB0FF, blueXL: 0xDCE6FB, amber: 0xF2A33A, green: 0x2E9E6B,
  red: 0xD94F4F, grey: 0xB9C0CC, skin: 0xE7B48C, link: 0xC3CCDA,
};
const FONT = '"Archivo", system-ui, sans-serif';
const HEAD = FONT; // los títulos se distinguen por el ancho expandido (ver txt)

// ---------------- utilidades ----------------
const matCache = new Map();
function mat(hex, o = {}) {
  const k = hex + JSON.stringify(o);
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color: hex, roughness: 0.62, metalness: 0.03, ...o }));
  return matCache.get(k);
}
const glow = hex => mat(hex, { emissive: hex, emissiveIntensity: 0.55 });
function mesh(geo, m) { const x = new THREE.Mesh(geo, m); x.castShadow = true; x.receiveShadow = true; return x; }
function rbox(w, h, d, r, color, o) {
  const rr = Math.max(0.005, Math.min(r, w / 2 - 0.004, h / 2 - 0.004, d / 2 - 0.004));
  return mesh(new RoundedBoxGeometry(w, h, d, 3, rr), typeof color === 'number' ? mat(color, o) : color);
}
function cyl(rt, rb, h, color, seg = 40) { return mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof color === 'number' ? mat(color) : color); }
function sph(r, color) { return mesh(new THREE.SphereGeometry(r, 32, 18), typeof color === 'number' ? mat(color) : color); }
function put(o, x, y, z, parent) { o.position.set(x, y, z); parent?.add(o); return o; }

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const screenMat = (w, h, draw) => new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), toneMapped: false });
function rr(g, x, y, w, h, r, fill) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); }
function lines(g, x, y, w, n, gap, color = '#D5DAE3', h = 12) { for (let i = 0; i < n; i++) rr(g, x, y + i * gap, i === n - 1 ? w * 0.6 : w, h, h / 2, color); }
function txt(g, s, x, y, size, color, weight = 600, font = FONT, align = 'left') { g.fontStretch = weight >= 700 ? 'expanded' : 'normal'; g.font = `${weight} ${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function carShape(g, x, y, w, color) {
  const h = w * 0.36;
  g.fillStyle = color;
  g.beginPath(); g.roundRect(x, y + h * 0.42, w, h * 0.42, h * 0.14); g.fill();
  g.beginPath(); g.moveTo(x + w * 0.2, y + h * 0.44); g.lineTo(x + w * 0.32, y + h * 0.06); g.lineTo(x + w * 0.68, y + h * 0.06); g.lineTo(x + w * 0.82, y + h * 0.44); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.beginPath(); g.moveTo(x + w * 0.27, y + h * 0.42); g.lineTo(x + w * 0.35, y + h * 0.14); g.lineTo(x + w * 0.49, y + h * 0.14); g.lineTo(x + w * 0.49, y + h * 0.42); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(x + w * 0.53, y + h * 0.42); g.lineTo(x + w * 0.53, y + h * 0.14); g.lineTo(x + w * 0.65, y + h * 0.14); g.lineTo(x + w * 0.74, y + h * 0.42); g.closePath(); g.fill();
  g.fillStyle = '#1B2230';
  for (const cx of [0.25, 0.75]) { g.beginPath(); g.arc(x + w * cx, y + h * 0.86, h * 0.17, 0, Math.PI * 2); g.fill(); }
}

// ---------------- dibujos de pantallas ----------------
const SCREENS = {
  email(g, w, h) {
    rr(g, 0, 0, w, h, 0, '#F3F5F9'); rr(g, 0, 0, w, 120, 0, '#2457D6');
    txt(g, 'Correo', 36, 70, 40, '#fff', 700, HEAD);
    rr(g, 24, 150, w - 48, 210, 26, '#FFFFFF');
    g.fillStyle = '#2E9E6B'; g.beginPath(); g.arc(84, 220, 34, 0, 7); g.fill();
    txt(g, '✓', 84, 222, 36, '#fff', 700);
    txt(g, 'Sistema OK', 136, 205, 34, '#0E1A2B', 700); txt(g, 'Resumen 7:00 a. m.', 136, 250, 26, '#6B7585', 500);
    lines(g, 52, 300, w - 120, 2, 30, '#DCE3EE', 12);
    for (let i = 0; i < 4; i++) { rr(g, 24, 390 + i * 150, w - 48, 130, 22, '#FFFFFF'); g.fillStyle = '#DCE6FB'; g.beginPath(); g.arc(84, 455 + i * 150, 30, 0, 7); g.fill(); lines(g, 136, 432 + i * 150, w - 200, 2, 34, '#E1E6EE', 12); }
  },
  form(g, w, h) {
    rr(g, 0, 0, w, h, 0, '#F4F6FA'); rr(g, 0, 0, w, 120, 0, '#F2A33A');
    txt(g, 'Nuevo carro', 36, 70, 40, '#0E1A2B', 700, HEAD);
    const fields = ['Marca', 'Modelo', 'Precio'];
    fields.forEach((f, i) => { txt(g, f, 40, 170 + i * 120, 24, '#6B7585', 600); rr(g, 32, 192 + i * 120, w - 64, 56, 14, '#FFFFFF'); });
    txt(g, 'Fotos', 40, 560, 24, '#6B7585', 600);
    for (let i = 0; i < 3; i++) { const x = 32 + i * ((w - 64) / 3); rr(g, x + 4, 585, (w - 64) / 3 - 8, 130, 14, '#DCE6FB'); carShape(g, x + 22, 620, (w - 64) / 3 - 44, '#2457D6'); }
    rr(g, 32, 760, w - 64, 84, 20, '#2457D6'); txt(g, 'Enviar', w / 2, 803, 34, '#fff', 700, FONT, 'center');
  },
  chat(g, w, h, last = 'Sesión detectada') {
    rr(g, 0, 0, w, h, 0, '#ECE6DE'); rr(g, 0, 0, w, 120, 0, '#1F7A55');
    g.fillStyle = '#fff'; g.beginPath(); g.arc(70, 64, 30, 0, 7); g.fill();
    txt(g, 'Bot', 118, 66, 36, '#fff', 700);
    const bub = (y, right, text, hh = 92) => { const bw = w * 0.7; const x = right ? w - bw - 26 : 26; rr(g, x, y, bw, hh, 22, right ? '#D3F5DF' : '#FFFFFF'); if (text) txt(g, text, x + 26, y + hh / 2, 27, '#0E1A2B', 600); else lines(g, x + 24, y + 30, bw - 60, 2, 30, '#C9D1CC', 11); };
    bub(160, false); bub(280, true); bub(400, false, '✓ Revisión previa lista'); bub(520, false); bub(640, true, null); bub(760, false, last);
  },
  alert(g, w, h) { SCREENS.chat(g, w, h, '✓ Servidor apagado'); },
  catalog(g, w, h) {
    rr(g, 0, 0, w, h, 0, '#14120F'); rr(g, 0, 0, w, 64, 0, '#26231E');
    ['#E0565B', '#F2A33A', '#2E9E6B'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(34 + i * 28, 32, 9, 0, 7); g.fill(); });
    rr(g, 130, 16, w - 260, 32, 16, '#3A3630');
    txt(g, 'Catálogo de vehículos', 44, 118, 38, '#F5F3EE', 700, HEAD);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const cw = (w - 88 - 2 * 24) / 3, x = 44 + c * (cw + 24), y = 170 + r * 230;
      rr(g, x, y, cw, 210, 16, '#24211C'); rr(g, x + 12, y + 12, cw - 24, 120, 12, '#3B372F');
      carShape(g, x + 34, y + 38, cw - 68, ['#F2A33A', '#8FB0FF', '#E6E1D7'][(r + c) % 3]);
      lines(g, x + 16, y + 152, cw - 50, 2, 26, '#5A554B', 10);
    }
  },
  blog(g, w, h) {
    rr(g, 0, 0, w, h, 0, '#FFFFFF'); rr(g, 0, 0, w, 64, 0, '#EEF1F6');
    ['#E0565B', '#F2A33A', '#2E9E6B'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(34 + i * 28, 32, 9, 0, 7); g.fill(); });
    rr(g, 44, 92, 46, 46, 10, '#1B3D9A'); txt(g, 'Guías de impuestos', 108, 116, 32, '#0E1A2B', 700, HEAD);
    const grd = g.createLinearGradient(44, 170, w - 44, 380); grd.addColorStop(0, '#8FB0FF'); grd.addColorStop(1, '#2457D6');
    rr(g, 44, 166, w - 88, 210, 18, grd);
    rr(g, w - 230, 186, 166, 46, 23, '#F2A33A'); txt(g, 'Borrador', w - 147, 210, 26, '#0E1A2B', 700, FONT, 'center');
    rr(g, 44, 404, w * 0.62, 26, 13, '#0E1A2B'); lines(g, 44, 452, w - 88, 4, 34, '#D9DEE7', 14);
  },
  call(g, w, h) {
    rr(g, 0, 0, w, h, 0, '#1A202B');
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      const tw = (w - 60) / 2, th = (h - 150) / 2, x = 20 + c * (tw + 20), y = 20 + r * (th + 20);
      rr(g, x, y, tw, th, 16, '#2B3343');
      if (r === 0 && c === 0) { g.strokeStyle = '#2E9E6B'; g.lineWidth = 8; g.beginPath(); g.roundRect(x + 4, y + 4, tw - 8, th - 8, 14); g.stroke(); }
      g.fillStyle = ['#8FB0FF', '#F2A33A', '#B9C0CC', '#E7B48C'][r * 2 + c];
      g.beginPath(); g.arc(x + tw / 2, y + th / 2 - 14, th * 0.2, 0, 7); g.fill();
      g.beginPath(); g.ellipse(x + tw / 2, y + th - 24, th * 0.3, th * 0.16, 0, Math.PI, 0); g.fill();
    }
    rr(g, w / 2 - 70, h - 100, 140, 70, 35, '#E0565B');
  },
  ocr(g, w, h) {
    rr(g, 0, 0, w, h, 0, '#0F1724');
    g.strokeStyle = '#22314A'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * h / 6); g.lineTo(w, i * h / 6); g.stroke(); }
    const vals = [0.55, 0.5, 0.6, 0.45, 0.4, 0.48, 0.36, 0.3, 0.38, 0.28, 0.33, 0.25];
    vals.forEach((v, i) => { const x = 40 + i * 52, up = i % 3 !== 1; g.fillStyle = up ? '#2E9E6B' : '#D94F4F'; g.fillRect(x + 14, h * v - 40, 4, 140); g.fillRect(x, h * v, 32, 70); });
    const boxes = [['Entrada', '#8FB0FF'], ['Stop', '#D94F4F'], ['Objetivo', '#2E9E6B']];
    boxes.forEach(([t, c], i) => { const y = 70 + i * 120; rr(g, w - 330, y, 290, 92, 14, 'rgba(255,255,255,.08)'); g.fillStyle = c; g.fillRect(w - 330, y, 10, 92); txt(g, t, w - 300, y + 30, 26, '#AFC0DA', 600); lines(g, w - 300, y + 56, 180, 1, 0, '#FFFFFF', 14); });
  },
  photos(g, w, h) {
    rr(g, 0, 0, w, h, 0, '#1C1F26');
    const grd = g.createLinearGradient(0, 40, 0, h - 40); grd.addColorStop(0, '#D9E4F7'); grd.addColorStop(1, '#AFC3E6');
    rr(g, 30, 30, w * 0.64, h - 60, 16, grd);
    carShape(g, 80, h * 0.3, w * 0.54, '#2457D6');
    rr(g, 30 + w * 0.32 - 60, h * 0.3 + w * 0.54 * 0.36 * 0.62, 120, 30, 6, '#0E1A2B');
    const sx = w * 0.64 + 60;
    ['Luz', 'Color', 'Nitidez', 'Placa'].forEach((t, i) => { const y = 70 + i * 120; txt(g, t, sx, y, 26, '#C9D3E3', 600); rr(g, sx, y + 30, w - sx - 40, 10, 5, '#3A4252'); rr(g, sx, y + 30, (w - sx - 40) * (0.4 + i * 0.13), 10, 5, i === 3 ? '#2E9E6B' : '#8FB0FF'); });
  },
  docIRS(g, w, h) { rr(g, 0, 0, w, h, 0, '#FFFFFF'); rr(g, 0, 0, w, 120, 0, '#1B3D9A'); txt(g, 'IRS · SSA · SBA', 36, 62, 44, '#fff', 700, HEAD); txt(g, 'Cifras oficiales 2026', 36, 175, 30, '#0E1A2B', 700); lines(g, 36, 225, w - 72, 6, 46, '#D9DEE7', 16); rr(g, 36, 520, w - 72, 150, 14, '#DCE6FB'); lines(g, 60, 555, w - 140, 3, 38, '#8FB0FF', 14); },
  sheet(g, w, h) { rr(g, 0, 0, w, h, 0, '#FFFFFF'); lines(g, 34, 60, w - 68, 9, 52, '#E3E7EE', 16); },
  calendar(g, w, h) {
    rr(g, 0, 0, w, h, 0, '#FFFFFF'); rr(g, 0, 0, w, 110, 0, '#2457D6'); txt(g, 'Plan de 2 semanas', w / 2, 58, 40, '#fff', 700, HEAD, 'center');
    const cw = (w - 60) / 7; for (let r = 0; r < 2; r++) for (let c = 0; c < 7; c++) { const x = 30 + c * cw, y = 150 + r * 170; rr(g, x + 6, y, cw - 12, 150, 12, (r * 7 + c) % 3 === 0 ? '#DCE6FB' : (r * 7 + c) % 4 === 1 ? '#FCEBD2' : '#EEF2F7'); }
  },
  post(g, w, h, accent = '#2457D6') {
    rr(g, 0, 0, w, h, 0, '#FFFFFF'); g.fillStyle = '#0E1A2B'; g.beginPath(); g.arc(60, 60, 30, 0, 7); g.fill(); lines(g, 104, 44, 200, 2, 30, '#D5DAE3', 12);
    const grd = g.createLinearGradient(0, 110, 0, 420); grd.addColorStop(0, accent); grd.addColorStop(1, '#0E1A2B'); rr(g, 26, 110, w - 52, 300, 18, grd);
    txt(g, '¿Mito o realidad?', w / 2, 260, 34, '#fff', 700, HEAD, 'center'); lines(g, 30, 450, w - 60, 2, 34, '#D5DAE3', 13);
    g.fillStyle = '#E0565B'; g.beginPath(); g.arc(50, 560, 16, 0, 7); g.fill(); rr(g, 80, 552, 70, 16, 8, '#D5DAE3');
  },
  envelope(g, w, h) {
    rr(g, 0, 0, w, h, 0, '#FFFFFF'); g.strokeStyle = '#2457D6'; g.lineWidth = 14; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(30, 40); g.lineTo(w / 2, h * 0.58); g.lineTo(w - 30, 40); g.stroke();
    rr(g, w - 170, h - 150, 120, 100, 12, '#DCE6FB'); txt(g, '7:00', w - 110, h - 100, 34, '#1B3D9A', 700, HEAD, 'center');
  },
};

// ---------------- piezas 3D ----------------
function screen(parent, w, h, drawName, x, y, z, rot = 0, pw = 512, ph = Math.round(512 * h / w)) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat(pw, ph, (g, W, H) => SCREENS[drawName](g, W, H)));
  m.position.set(x, y, z); m.rotation.x = rot; parent.add(m); return m;
}
function phone(drawName, tilt = -0.22) {
  const g = new THREE.Group(); const p = new THREE.Group(); p.position.y = 0.72; p.rotation.x = tilt; g.add(p);
  put(rbox(0.66, 1.26, 0.1, 0.1, COL.ink), 0, 0, 0, p);
  screen(p, 0.56, 1.14, drawName, 0, 0, 0.052, 0, 420, 860);
  put(rbox(0.5, 0.12, 0.42, 0.05, COL.ink2), 0, 0.06, 0.08, g);
  g.userData.h = 1.45; return g;
}
function monitor(drawName, w = 1.7, h = 1.08) {
  const g = new THREE.Group();
  put(rbox(0.7, 0.07, 0.45, 0.03, COL.ink2), 0, 0.035, 0, g);
  put(cyl(0.05, 0.06, 0.5, COL.ink2), 0, 0.3, -0.05, g);
  const s = new THREE.Group(); s.position.set(0, 0.55 + h / 2, 0); s.rotation.x = -0.06; g.add(s);
  put(rbox(w, h, 0.08, 0.05, COL.ink), 0, 0, 0, s);
  screen(s, w - 0.1, h - 0.1, drawName, 0, 0, 0.042, 0, 1024, Math.round(1024 * (h - 0.1) / (w - 0.1)));
  g.userData.h = 0.6 + h; g.userData.screen = s; return g;
}
function laptop(drawName) {
  const g = new THREE.Group();
  put(rbox(1.5, 0.07, 0.98, 0.04, 0xC9CED8), 0, 0.035, 0.1, g);
  put(rbox(1.3, 0.01, 0.6, 0.004, 0xAEB5C2), 0, 0.072, 0.18, g);
  const s = new THREE.Group(); s.position.set(0, 0.07, -0.38); s.rotation.x = -0.28; g.add(s);
  put(rbox(1.5, 0.96, 0.05, 0.04, COL.ink), 0, 0.48, 0, s);
  screen(s, 1.38, 0.84, drawName, 0, 0.48, 0.027, 0, 1024, 624);
  g.userData.h = 1.05; return g;
}
function person(color = COL.amber) {
  const g = new THREE.Group();
  put(mesh(new THREE.CapsuleGeometry(0.27, 0.42, 8, 20), mat(color)), 0, 0.5, 0, g);
  put(sph(0.21, COL.skin), 0, 1.15, 0, g);
  g.userData.h = 1.4; return g;
}
const B = {
  clock() {
    const g = new THREE.Group(); const f = new THREE.Group(); f.position.y = 1.0; g.add(f);
    const face = mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.2, 48), mat(COL.white)); face.rotation.x = Math.PI / 2; f.add(face);
    put(mesh(new THREE.TorusGeometry(0.66, 0.07, 14, 48), mat(COL.blue)), 0, 0, 0, f);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const t = rbox(0.05, i % 3 ? 0.09 : 0.16, 0.03, 0.01, COL.ink); t.position.set(Math.sin(a) * 0.52, Math.cos(a) * 0.52, 0.11); t.rotation.z = -a; f.add(t); }
    const hh = new THREE.Group(); hh.position.z = 0.13; f.add(hh); put(rbox(0.08, 0.32, 0.03, 0.02, COL.ink), 0, 0.14, 0, hh);
    const mh = new THREE.Group(); mh.position.z = 0.15; f.add(mh); put(rbox(0.06, 0.48, 0.03, 0.02, COL.blue), 0, 0.22, 0, mh);
    put(sph(0.06, COL.ink), 0, 0, 0.16, f);
    put(rbox(0.5, 0.22, 0.4, 0.07, COL.ink), 0, 0.11, 0, g); put(cyl(0.07, 0.07, 0.2, COL.ink), 0, 0.3, 0, g);
    g.userData.h = 1.75; g.userData.tick = t => { mh.rotation.z = -t * 1.1; hh.rotation.z = -t * 0.09; };
    return g;
  },
  cloud() {
    const g = new THREE.Group();
    put(rbox(1.15, 0.36, 0.82, 0.08, COL.ink), 0, 0.18, 0, g);
    put(rbox(1.15, 0.36, 0.82, 0.08, COL.ink2), 0, 0.56, 0, g);
    [0, 1].forEach(r => [0, 1, 2].forEach(i => put(rbox(0.16, 0.05, 0.02, 0.01, i === 0 ? glow(COL.green) : glow(COL.blueL)), -0.38 + i * 0.22, 0.18 + r * 0.38, 0.415, g)));
    const c = new THREE.Group(); c.position.y = 1.2; g.add(c);
    [[0, 0.05, 0, 0.36], [0.36, -0.06, 0.02, 0.28], [-0.37, -0.07, 0, 0.27], [0.13, 0.24, -0.05, 0.27], [-0.14, 0.2, 0.08, 0.24]].forEach(([x, y, z, r]) => put(sph(r, COL.white), x, y, z, c));
    g.userData.h = 1.65; g.userData.tick = t => { c.position.y = 1.2 + Math.sin(t * 1.4) * 0.05; };
    return g;
  },
  building() {
    const g = new THREE.Group();
    put(rbox(1.7, 0.14, 1.3, 0.04, COL.white), 0, 0.07, 0, g);
    put(rbox(1.5, 0.1, 1.1, 0.03, 0xEEF1F5), 0, 0.19, 0, g);
    put(rbox(1.3, 0.8, 0.55, 0.04, 0xE2E8F0), 0, 0.64, -0.22, g);
    for (let i = 0; i < 4; i++) put(cyl(0.075, 0.085, 0.8, COL.white, 20), -0.52 + i * 0.347, 0.64, 0.28, g);
    put(rbox(1.62, 0.1, 1.16, 0.03, COL.white), 0, 1.09, 0, g);
    const sh = new THREE.Shape(); sh.moveTo(-0.84, 0); sh.lineTo(0.84, 0); sh.lineTo(0, 0.44); sh.closePath();
    const roof = mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.12, bevelEnabled: false }), mat(COL.blue)); roof.position.set(0, 1.14, -0.56); g.add(roof);
    g.userData.h = 1.65; return g;
  },
  compare() {
    const g = new THREE.Group();
    const sheetL = put(rbox(0.6, 0.8, 0.04, 0.02, COL.white), -0.32, 0.62, -0.25, g); sheetL.rotation.y = 0.15;
    screen(sheetL, 0.5, 0.7, 'sheet', 0, 0, 0.021, 0, 256, 360);
    const sheetR = put(rbox(0.6, 0.8, 0.04, 0.02, COL.white), 0.32, 0.62, -0.25, g); sheetR.rotation.y = -0.15;
    screen(sheetR, 0.5, 0.7, 'sheet', 0, 0, 0.021, 0, 256, 360);
    const lens = new THREE.Group(); lens.position.set(0.05, 0.78, 0.25); g.add(lens);
    put(mesh(new THREE.TorusGeometry(0.34, 0.07, 14, 40), mat(COL.blue)), 0, 0, 0, lens);
    const glass = mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.03, 40), new THREE.MeshStandardMaterial({ color: COL.blueL, transparent: true, opacity: 0.35, roughness: 0.1 })); glass.rotation.x = Math.PI / 2; lens.add(glass);
    const handle = put(rbox(0.12, 0.5, 0.12, 0.05, COL.ink), 0.34, -0.38, 0, lens); handle.rotation.z = 0.75;
    put(rbox(0.9, 0.1, 0.5, 0.04, COL.ink2), 0, 0.05, -0.2, g);
    g.userData.h = 1.4; g.userData.tick = t => { lens.position.x = 0.05 + Math.sin(t * 1.2) * 0.22; };
    return g;
  },
  envelope() {
    const g = new THREE.Group(); const e = new THREE.Group(); e.position.y = 0.82; e.rotation.z = 0.06; g.add(e);
    put(rbox(1.3, 0.86, 0.1, 0.04, COL.white), 0, 0, 0, e);
    screen(e, 1.24, 0.8, 'envelope', 0, 0, 0.052, 0, 620, 400);
    put(rbox(0.52, 0.12, 0.36, 0.05, COL.ink2), 0, 0.06, 0, g);
    const badge = put(sph(0.14, glow(COL.red)), 0.62, 1.28, 0.08, g);
    g.userData.h = 1.5; g.userData.tick = t => { e.position.y = 0.82 + Math.sin(t * 2) * 0.04; badge.scale.setScalar(1 + Math.sin(t * 4) * 0.12); };
    return g;
  },
  client() {
    const g = new THREE.Group();
    put(person(), -0.22, 0, 0, g);
    const p = phone('email', -0.35); p.scale.setScalar(0.62); p.position.set(0.42, 0, 0.18); p.rotation.y = -0.35; g.add(p);
    g.userData.h = 1.45; return g;
  },
  phoneForm() { const g = phone('form'); return g; },
  phoneChat() {
    const g = phone('chat');
    const b = new THREE.Group(); b.position.set(0.55, 1.45, 0.1); g.add(b);
    put(rbox(0.56, 0.36, 0.14, 0.12, COL.green), 0, 0, 0, b);
    const tail = mesh(new THREE.ConeGeometry(0.08, 0.18, 12), mat(COL.green)); tail.position.set(-0.2, -0.2, 0); tail.rotation.z = 0.7; b.add(tail);
    [-0.13, 0, 0.13].forEach(x => put(sph(0.045, COL.white), x, 0, 0.075, b));
    g.userData.h = 1.75; g.userData.tick = t => { b.position.y = 1.45 + Math.sin(t * 2.2) * 0.06; };
    return g;
  },
  phoneAlert() { const g = phone('alert'); const s = put(sph(0.12, glow(COL.green)), 0.32, 1.42, 0.05, g); g.userData.tick = t => s.scale.setScalar(1 + Math.sin(t * 4) * 0.15); return g; },
  database() {
    const g = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      put(cyl(0.58, 0.58, 0.32, i % 2 ? COL.blueL : COL.blue), 0, 0.2 + i * 0.4, 0, g);
      if (i < 2) put(cyl(0.6, 0.6, 0.06, COL.white), 0, 0.39 + i * 0.4, 0, g);
    }
    const sh = new THREE.Group(); sh.position.set(0.62, 0.7, 0.42); sh.rotation.y = -0.5; g.add(sh);
    put(rbox(0.5, 0.64, 0.03, 0.02, COL.white), 0, 0, 0, sh); screen(sh, 0.42, 0.56, 'sheet', 0, 0, 0.017, 0, 256, 340);
    g.userData.h = 1.4; return g;
  },
  laptopPhotos() { return laptop('photos'); },
  carPhotos() {
    const g = new THREE.Group();
    const car = new THREE.Group(); car.position.set(0, 0, 0.25); car.rotation.y = 0.35; g.add(car);
    put(rbox(1.3, 0.3, 0.62, 0.1, COL.blue), 0, 0.3, 0, car);
    put(rbox(0.72, 0.3, 0.56, 0.1, mat(COL.blueXL, { roughness: 0.2 })), -0.06, 0.58, 0, car);
    [[-0.42, 0.31], [0.42, 0.31], [-0.42, -0.31], [0.42, -0.31]].forEach(([x, z]) => { const w = cyl(0.15, 0.15, 0.1, COL.ink, 24); w.rotation.x = Math.PI / 2; w.position.set(x, 0.15, z); car.add(w); });
    put(rbox(0.04, 0.08, 0.34, 0.01, glow(COL.amber)), 0.66, 0.36, 0, car);
    [[-0.5, -0.5, 0.25], [0.35, -0.6, -0.2]].forEach(([x, z, ry], i) => {
      const f = put(rbox(0.68, 0.5, 0.04, 0.02, COL.white), x, 0.95 + i * 0.12, z, g); f.rotation.y = ry;
      screen(f, 0.6, 0.42, 'photos', 0, 0, 0.021, 0, 400, 280);
    });
    g.userData.h = 1.45; return g;
  },
  approve() {
    const g = new THREE.Group();
    put(person(), -0.1, 0, 0, g);
    const b = new THREE.Group(); b.position.set(0.48, 1.35, 0.15); g.add(b);
    const disc = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 40), mat(COL.green)); disc.rotation.x = Math.PI / 2; b.add(disc);
    const a = put(rbox(0.07, 0.18, 0.04, 0.02, COL.white), -0.07, -0.03, 0.05, b); a.rotation.z = 0.8;
    const c = put(rbox(0.07, 0.34, 0.04, 0.02, COL.white), 0.06, 0.03, 0.05, b); c.rotation.z = -0.6;
    g.userData.h = 1.75; g.userData.tick = t => { b.rotation.y = Math.sin(t * 1.5) * 0.4; };
    return g;
  },
  monitorCatalog() { return monitor('catalog'); },
  monitorBlog() { return monitor('blog'); },
  monitorCall() {
    const g = new THREE.Group();
    const m = monitor('call', 1.5, 0.95); m.position.z = 0.1; g.add(m);
    put(rbox(0.5, 1.1, 0.7, 0.06, COL.ink), -0.95, 0.55, -0.3, g);
    for (let i = 0; i < 4; i++) put(rbox(0.3, 0.04, 0.02, 0.01, i === 0 ? glow(COL.green) : glow(COL.blueL)), -0.95, 0.25 + i * 0.22, 0.06, g);
    g.userData.h = m.userData.h; return g;
  },
  monitorOCR() {
    const g = monitor('ocr', 1.6, 1.0);
    const bar = put(rbox(1.46, 0.035, 0.01, 0.01, glow(COL.green)), 0, 0, 0.06, g.userData.screen);
    g.userData.tick = t => { bar.position.y = Math.sin(t * 1.6) * 0.4; };
    return g;
  },
  ai() {
    const g = new THREE.Group();
    put(cyl(0.34, 0.44, 0.3, COL.ink2), 0, 0.15, 0, g);
    const core = put(mesh(new THREE.IcosahedronGeometry(0.46, 0), mat(COL.blue, { flatShading: true, roughness: 0.4 })), 0, 0.95, 0, g);
    const ring = put(mesh(new THREE.TorusGeometry(0.72, 0.035, 10, 64), mat(COL.blueL)), 0, 0.95, 0, g); ring.rotation.x = 1.2;
    const sparks = new THREE.Group(); sparks.position.y = 0.95; g.add(sparks);
    for (let i = 0; i < 3; i++) { const s = mesh(new THREE.OctahedronGeometry(0.08), glow(COL.blue)); const a = i / 3 * Math.PI * 2; s.position.set(Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72); sparks.add(s); }
    sparks.rotation.x = 1.2;
    g.userData.h = 1.7; g.userData.tick = t => { core.rotation.y = t * 0.6; core.rotation.x = Math.sin(t * 0.5) * 0.2; ring.rotation.z = t * 0.5; sparks.rotation.z = t * 0.5; };
    return g;
  },
  docs() {
    const g = new THREE.Group();
    [[-0.3, -0.2, 0.25], [0.28, -0.15, -0.2]].forEach(([x, z, ry]) => { const s = put(rbox(0.72, 0.98, 0.03, 0.02, COL.white), x, 0.62, z, g); s.rotation.y = ry; screen(s, 0.64, 0.9, 'sheet', 0, 0, 0.016, 0, 256, 360); });
    const f = put(rbox(0.8, 1.06, 0.04, 0.02, COL.white), 0, 0.66, 0.2, g); screen(f, 0.74, 1.0, 'docIRS', 0, 0, 0.021, 0, 512, 692);
    put(rbox(1.1, 0.1, 0.62, 0.04, COL.ink2), 0, 0.05, 0.05, g);
    g.userData.h = 1.4; return g;
  },
  calendar() {
    const g = new THREE.Group(); const c = new THREE.Group(); c.position.y = 0.72; c.rotation.x = -0.12; g.add(c);
    put(rbox(1.2, 0.95, 0.12, 0.05, COL.white), 0, 0, 0, c); screen(c, 1.12, 0.87, 'calendar', 0, 0, 0.062, 0, 700, 544);
    [-0.35, 0, 0.35].forEach(x => { const r = mesh(new THREE.TorusGeometry(0.06, 0.02, 8, 20), mat(COL.ink)); r.position.set(x, 0.48, 0); c.add(r); });
    put(rbox(0.7, 0.18, 0.4, 0.05, COL.ink2), 0, 0.09, 0, g);
    g.userData.h = 1.4; return g;
  },
  scheduler() {
    const g = new THREE.Group(); const cols = [COL.ink, COL.blue, COL.blueL]; const layers = [];
    cols.forEach((c, i) => { const l = put(rbox(1.1, 0.16, 1.1, 0.08, c), 0, 0.2 + i * 0.3, 0, g); l.rotation.y = Math.PI / 4; layers.push(l); });
    const ck = new THREE.Group(); ck.position.set(0, 1.25, 0); g.add(ck);
    const face = mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 32), mat(COL.white)); face.rotation.x = Math.PI / 2; ck.add(face);
    const hand = new THREE.Group(); hand.position.z = 0.05; ck.add(hand); put(rbox(0.04, 0.2, 0.02, 0.01, COL.blue), 0, 0.09, 0, hand);
    g.userData.h = 1.6; g.userData.tick = t => { layers.forEach((l, i) => l.position.y = 0.2 + i * 0.3 + Math.sin(t * 1.5 + i) * 0.03); hand.rotation.z = -t * 1.5; };
    return g;
  },
  social() {
    const g = new THREE.Group();
    [[-0.32, -0.1, 0.25, '#0E1A2B'], [0.32, 0.12, -0.25, '#2457D6']].forEach(([x, z, ry, acc], i) => {
      const c = new THREE.Group(); c.position.set(x, 0.72 + i * 0.06, z); c.rotation.y = ry; g.add(c);
      put(rbox(0.66, 1.0, 0.06, 0.05, COL.white), 0, 0, 0, c);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.94), screenMat(400, 626, (gg, W, H) => SCREENS.post(gg, W, H, acc))); m.position.z = 0.032; c.add(m);
    });
    put(rbox(1.2, 0.12, 0.55, 0.05, COL.ink2), 0, 0.06, 0, g);
    const heart = put(sph(0.1, glow(COL.red)), 0.15, 1.42, 0.2, g);
    g.userData.h = 1.55; g.userData.tick = t => { heart.position.y = 1.42 + (t * 0.5 % 1) * 0.3; heart.material.opacity = 1; };
    return g;
  },
  mic() {
    const g = new THREE.Group();
    put(cyl(0.3, 0.36, 0.08, COL.ink2), 0, 0.04, 0, g); put(cyl(0.04, 0.04, 0.6, COL.ink2), 0, 0.38, 0, g);
    put(mesh(new THREE.CapsuleGeometry(0.2, 0.32, 8, 20), mat(COL.ink)), 0, 0.98, 0, g);
    put(mesh(new THREE.TorusGeometry(0.21, 0.025, 8, 30), mat(COL.grey)), 0, 0.98, 0, g).rotation.x = Math.PI / 2;
    const waves = [];
    for (let i = 0; i < 3; i++) { const w = mesh(new THREE.TorusGeometry(0.4 + i * 0.18, 0.025, 8, 30, Math.PI * 0.6), glow(COL.blueL)); w.position.set(0, 0.98, 0); w.rotation.set(0, Math.PI / 4, -Math.PI * 0.3); g.add(w); waves.push(w); }
    g.userData.h = 1.5; g.userData.tick = t => waves.forEach((w, i) => w.scale.setScalar(1 + ((t * 0.8 + i / 3) % 1) * 0.25));
    return g;
  },
  shield() {
    const g = new THREE.Group();
    const s = new THREE.Shape(); s.moveTo(0, 0.62); s.quadraticCurveTo(0.32, 0.55, 0.5, 0.5); s.lineTo(0.48, 0.05); s.quadraticCurveTo(0.4, -0.42, 0, -0.62); s.quadraticCurveTo(-0.4, -0.42, -0.48, 0.05); s.lineTo(-0.5, 0.5); s.quadraticCurveTo(-0.32, 0.55, 0, 0.62);
    const sh = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3 }), mat(COL.ink)); sh.position.set(0, 0.95, -0.07); g.add(sh);
    const lock = new THREE.Group(); lock.position.set(0, 0.9, 0.14); g.add(lock);
    put(rbox(0.36, 0.28, 0.08, 0.04, COL.blueL), 0, 0, 0, lock);
    put(mesh(new THREE.TorusGeometry(0.11, 0.035, 8, 20, Math.PI), mat(COL.blueL)), 0, 0.14, 0, lock);
    put(rbox(0.6, 0.2, 0.5, 0.06, COL.ink2), 0, 0.1, 0, g);
    g.userData.h = 1.65; return g;
  },
  chart() {
    const g = new THREE.Group();
    put(rbox(1.5, 0.1, 1.0, 0.04, COL.white), 0, 0.05, 0, g);
    const hs = [0.35, 0.5, 0.42, 0.65, 0.58, 0.85]; const cs = [];
    hs.forEach((h, i) => { const up = i !== 2 && i !== 4; const c = put(rbox(0.14, h, 0.14, 0.02, up ? COL.green : COL.red), -0.58 + i * 0.23, 0.1 + h / 2 + i * 0.05, 0, g); put(rbox(0.025, h + 0.22, 0.025, 0.005, COL.ink2), -0.58 + i * 0.23, 0.1 + h / 2 + i * 0.05, 0, g); cs.push(c); });
    g.userData.h = 1.4; g.userData.tick = t => cs.forEach((c, i) => c.scale.y = 1 + Math.sin(t * 1.3 + i) * 0.06);
    return g;
  },
};

// ---------------- configuración de cada escena ----------------
const SCENES = {
  anm: { nodes: [
    ['reloj', 'clock', -3, -2.3, 'Disparador cada hora'], ['nube', 'cloud', 0, -2.3, 'Bot en la nube'], ['anm', 'building', 3, -2.3, 'Plataforma de la ANM'],
    ['lupa', 'compare', 3, 2.3, 'Compara'], ['correo', 'envelope', 0, 2.3, 'Correo'], ['cliente', 'client', -3, 2.3, 'Cliente', true],
  ] },
  compraventa: { nodes: [
    ['formulario', 'phoneForm', -3, -2.3, 'Formulario', true], ['base', 'database', 0, -2.3, 'Base de datos'], ['pc', 'laptopPhotos', 3, -2.3, 'Edición de fotos'],
    ['piezas', 'carPhotos', 3, 2.3, 'Fotos y piezas'], ['aprobacion', 'approve', 0, 2.3, 'Aprobación', true], ['catalogo', 'monitorCatalog', -3, 2.3, 'Catálogo web'],
  ] },
  cuentaclara: { nodes: [
    ['fuentes', 'docs', -4.5, -2.3, 'Fuentes oficiales'], ['ia', 'ai', -1.5, -2.3, 'IA: investiga y redacta'], ['web', 'monitorBlog', 1.5, -2.3, 'WordPress'], ['revision', 'approve', 4.5, -2.3, 'Aprobación', true],
    ['plan', 'calendar', 3, 2.3, 'Plan de 2 semanas'], ['buffer', 'scheduler', 0, 2.3, 'Buffer'], ['redes', 'social', -3, 2.3, 'Facebook y X'],
  ] },
  bot: { nodes: [
    ['whatsapp', 'phoneChat', -4.5, -2.3, 'WhatsApp del bot'], ['portero', 'cloud', -1.5, -2.3, 'Portero en Azure'], ['zoom', 'monitorCall', 1.5, -2.3, 'Servidor con Zoom'], ['voz', 'mic', 4.5, -2.3, 'Voz a texto'],
    ['pantalla', 'monitorOCR', 4.5, 2.3, 'Lectura de pantalla'], ['reglas', 'shield', 1.5, 2.3, 'Reglas de riesgo'], ['mt5', 'chart', -1.5, 2.3, 'MetaTrader 5'], ['aviso', 'phoneAlert', -4.5, 2.3, 'Aviso por WhatsApp'],
  ] },
};

// ---------------- motor de la escena ----------------
const H0 = 5;
const DIR = new THREE.Vector3(1, 0.92, 1.2).normalize();
const all = [];
const LBL = new THREE.Vector3(DIR.x, 0, DIR.z).normalize().multiplyScalar(1.02);

class FlowScene {
  constructor(root, cfg) {
    this.root = root; this.stage = root.querySelector('.stage'); this.labelsEl = root.querySelector('.labels');
    this.lis = [...root.querySelectorAll('.steps li')];
    this.countEl = root.querySelector('.count');
    this.steps = this.lis.map(li => ({
      focus: (li.dataset.focus || '').split(',').filter(Boolean),
      path: (li.dataset.path || '').split(',').filter(Boolean).map(p => p.split('>')),
    }));
    this.cur = -1; this.visible = false; this.playing = false; this.t = 0; this.hover = null;

    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: POSTER });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, POSTER ? 2 : 2));
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.stage.prepend(r.domElement);

    const s = this.scene = new THREE.Scene();
    s.add(new THREE.HemisphereLight(0xFFFFFF, 0xCBD5E3, 1.35));
    const sun = this.sun = new THREE.DirectionalLight(0xFFFFFF, 1.55);
    sun.position.set(6, 13, 8); sun.castShadow = true;
    sun.shadow.mapSize.set(COARSE ? 1024 : 2048, COARSE ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
    sun.shadow.bias = -0.0005; sun.shadow.radius = 4; s.add(sun);

    // nodos
    this.nodes = {};
    const xs = [], zs = [];
    for (const [id, type, x, z, label, human] of cfg.nodes) {
      const grp = new THREE.Group(); grp.position.set(x, 0, z); s.add(grp);
      const ped = put(cyl(1.02, 1.08, 0.16, COL.white, 56), 0, 0.08, 0, grp);
      const ring = mesh(new THREE.TorusGeometry(1.12, 0.05, 10, 64), glow(human ? COL.amber : COL.blue)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.1; ring.visible = false; grp.add(ring);
      const obj = B[type](); obj.position.y = 0.16; obj.rotation.y = Math.PI / 4.6; grp.add(obj);
      const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 2.2, 12), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 1.1; hit.userData.id = id; grp.add(hit);
      const el = document.createElement('div'); el.className = 'n-label' + (human ? ' human' : ''); el.innerHTML = `<span class="i"></span><span>${label}</span>`; this.labelsEl.appendChild(el);
      this.nodes[id] = { id, grp, obj, ring, hit, el, human, h: (obj.userData.h || 1.5) + 0.25, active: false };
      xs.push(x); zs.push(z);
    }
    // numeración según el primer paso en que aparece cada nodo
    this.steps.forEach((st, i) => st.focus.forEach(id => { const n = this.nodes[id]; if (n && !n.num) { n.num = i + 1; n.el.querySelector('.i').textContent = i + 1; } }));
    // plataforma
    const minX = Math.min(...xs) - 1.75, maxX = Math.max(...xs) + 1.75, minZ = Math.min(...zs) - 1.75, maxZ = Math.max(...zs) + 1.75;
    put(rbox(maxX - minX, 0.5, maxZ - minZ, 0.35, COL.slab), (minX + maxX) / 2, -0.25, (minZ + maxZ) / 2, s);
    this.center = new THREE.Vector3((minX + maxX) / 2, 0.6, (minZ + maxZ) / 2);

    // conexiones
    this.links = [];
    const seen = new Set();
    const pairs = [];
    this.steps.forEach(st => st.path.forEach(([a, b]) => { const k = a + '>' + b; if (!seen.has(k) && this.nodes[a] && this.nodes[b]) { seen.add(k); pairs.push([a, b]); } }));
    for (const [a, b] of pairs) {
      const A = this.nodes[a].grp.position.clone().setY(0.3), Bp = this.nodes[b].grp.position.clone().setY(0.3);
      const dir = Bp.clone().sub(A); const len = dir.length(); dir.normalize();
      const A2 = A.clone().addScaledVector(dir, 1.0), B2 = Bp.clone().addScaledVector(dir, -1.0);
      const mid = A2.clone().lerp(B2, 0.5).setY(0.3 + Math.min(1.1, len * 0.22));
      const curve = new THREE.QuadraticBezierCurve3(A2, mid, B2);
      const tubeMat = new THREE.MeshStandardMaterial({ color: COL.link, roughness: 0.5 });
      const tube = mesh(new THREE.TubeGeometry(curve, 48, 0.045, 10), tubeMat); tube.castShadow = false; s.add(tube);
      const head = mesh(new THREE.ConeGeometry(0.11, 0.24, 16), tubeMat); const tp = curve.getPointAt(0.97), tt = curve.getTangentAt(0.97);
      head.position.copy(tp); head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tt); s.add(head);
      const dots = [];
      for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 10), new THREE.MeshBasicMaterial({ color: COL.blue })); s.add(d); dots.push(d); }
      this.links.push({ a, b, curve, tube, tubeMat, dots, active: false, human: this.nodes[b].human });
    }

    // cámara
    const cam = this.camera = new THREE.OrthographicCamera(-H0, H0, H0, -H0, 0.1, 200);
    cam.position.copy(this.center).addScaledVector(DIR, 40); cam.lookAt(this.center);
    const ctl = this.controls = new OrbitControls(cam, r.domElement);
    ctl.target.copy(this.center); ctl.enableZoom = false; ctl.enablePan = false; ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.rotateSpeed = 0.55;
    const sph0 = new THREE.Spherical().setFromVector3(cam.position.clone().sub(this.center));
    ctl.minPolarAngle = sph0.phi - 0.3; ctl.maxPolarAngle = Math.min(sph0.phi + 0.25, 1.45);
    ctl.minAzimuthAngle = sph0.theta - 0.75; ctl.maxAzimuthAngle = sph0.theta + 0.75;
    ctl.enabled = !COARSE && !POSTER;
    if (!ctl.enabled) r.domElement.style.touchAction = 'pan-y';
    ctl.addEventListener('start', () => { this.stopPlay(); this.root.querySelector('.stage-hint')?.style.setProperty('opacity', '0'); });
    this.goal = { target: this.center.clone(), zoom: 1 };

    // interacción
    this.ray = new THREE.Raycaster(); this.ptr = new THREE.Vector2();
    const hits = Object.values(this.nodes).map(n => n.hit);
    const pick = e => {
      const b = r.domElement.getBoundingClientRect();
      this.ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
      this.ray.setFromCamera(this.ptr, cam); const h = this.ray.intersectObjects(hits)[0]; return h ? h.object.userData.id : null;
    };
    r.domElement.addEventListener('pointermove', e => { const id = pick(e); this.hover = id; r.domElement.style.cursor = id ? 'pointer' : ''; });
    r.domElement.addEventListener('pointerleave', () => { this.hover = null; });
    let down = null;
    r.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
    r.domElement.addEventListener('pointerup', e => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
      const id = pick(e); if (!id) return; const i = this.steps.findIndex(st => st.focus.includes(id)); if (i >= 0) { this.stopPlay(); this.setStep(i); }
    });
    this.lis.forEach((li, i) => li.querySelector('button').addEventListener('click', () => { this.stopPlay(); this.setStep(i); }));
    root.querySelector('.prev')?.addEventListener('click', () => { this.stopPlay(); this.setStep(this.cur <= 0 ? this.steps.length - 1 : this.cur - 1); });
    root.querySelector('.next')?.addEventListener('click', () => { this.stopPlay(); this.setStep((this.cur + 1) % this.steps.length); });
    root.querySelector('.all')?.addEventListener('click', () => { this.stopPlay(); this.overview(); });
    this.playBtn = root.querySelector('.play');
    this.playBtn?.addEventListener('click', () => this.playing ? this.stopPlay() : this.startPlay());

    new ResizeObserver(() => this.resize()).observe(this.stage);
    this.resize();
    this.overview(true);
    this.autoStarted = false;
    new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (e.intersectionRatio > 0.55 && !this.autoStarted && !POSTER && !REDUCED) { this.autoStarted = true; this.startPlay(); }
      if (!e.isIntersecting && this.playing) this.pausePlay = true; else this.pausePlay = false;
    }, { threshold: [0, 0.55] }).observe(this.stage);
  }

  resize() {
    const w = this.stage.clientWidth, h = this.stage.clientHeight; if (!w || !h) return;
    this.w = w; this.h = h; this.renderer.setSize(w, h, false);
    const a = w / h; Object.assign(this.camera, { left: -H0 * a, right: H0 * a, top: H0, bottom: -H0 }); this.camera.updateProjectionMatrix();
    this.frame(this.cur < 0 ? Object.keys(this.nodes) : this.steps[this.cur].focus, true);
  }

  frame(ids, instant = false) {
    const pts = ids.map(id => this.nodes[id]?.grp.position).filter(Boolean); if (!pts.length) return;
    const c = new THREE.Vector3(); pts.forEach(p => c.add(p)); c.divideScalar(pts.length); c.y = 0.55; c.addScaledVector(LBL, 0.45);
    this.camera.updateMatrixWorld();
    const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 1);
    let hw = 0, hh = 0; for (const p of pts) { const d = p.clone().sub(c); hw = Math.max(hw, Math.abs(d.dot(right))); hh = Math.max(hh, Math.abs(d.dot(up))); }
    const overview = ids.length === Object.keys(this.nodes).length;
    hw += overview ? 1.9 : 2.2; hh += overview ? 2.1 : 2.4;
    const a = (this.w || 4) / (this.h || 3);
    const z = Math.min((H0 * a) / hw, H0 / hh);
    this.goal.zoom = Math.max(0.4, Math.min(z, 1.55)); this.goal.target.copy(c);
    if (instant) { const d = c.clone().sub(this.controls.target); this.controls.target.add(d); this.camera.position.add(d); this.camera.zoom = this.goal.zoom; this.camera.updateProjectionMatrix(); }
  }

  setStep(i) {
    this.cur = i; const st = this.steps[i];
    this.lis.forEach((li, k) => li.classList.toggle('on', k === i));
    if (this.countEl) this.countEl.textContent = `${i + 1} / ${this.steps.length}`;
    const pathKeys = new Set(st.path.map(p => p.join('>')));
    for (const n of Object.values(this.nodes)) { n.active = st.focus.includes(n.id); n.ring.visible = n.active; n.el.classList.toggle('on', n.active); n.el.classList.toggle('dim', !n.active); }
    for (const l of this.links) { l.active = pathKeys.has(l.a + '>' + l.b); }
    this.frame(st.focus);
  }

  overview(instant = false) {
    this.cur = -1; this.lis.forEach(li => li.classList.remove('on'));
    if (this.countEl) this.countEl.textContent = `${this.steps.length} pasos`;
    for (const n of Object.values(this.nodes)) { n.active = false; n.ring.visible = false; n.el.classList.remove('on', 'dim'); }
    for (const l of this.links) l.active = false;
    this.frame(Object.keys(this.nodes), instant);
  }

  startPlay() {
    this.playing = true; this.playBtn?.classList.add('on'); if (this.playBtn) this.playBtn.innerHTML = '❚❚ <span class="t">Pausa</span>';
    this.setStep(this.cur < 0 ? 0 : this.cur); this.nextAt = this.t + 4.6;
  }
  stopPlay() {
    this.playing = false; this.playBtn?.classList.remove('on'); if (this.playBtn) this.playBtn.innerHTML = '▶ <span class="t">Recorrido</span>';
  }

  update(dt) {
    this.t += dt; const t = this.t;
    if (this.playing && !this.pausePlay && t >= this.nextAt) { this.setStep((this.cur + 1) % this.steps.length); this.nextAt = t + 4.6; }
    // cámara suave
    const k = POSTER ? 1 : 1 - Math.pow(0.0025, dt);
    const d = this.goal.target.clone().sub(this.controls.target).multiplyScalar(k);
    this.controls.target.add(d); this.camera.position.add(d);
    this.camera.zoom += (this.goal.zoom - this.camera.zoom) * k; this.camera.updateProjectionMatrix();
    this.controls.update();
    // animación de piezas
    const anim = !POSTER && !REDUCED;
    for (const n of Object.values(this.nodes)) {
      if (anim && n.obj.userData.tick) n.obj.userData.tick(t);
      const lift = n.active || this.hover === n.id ? 0.12 + (anim ? Math.sin(t * 3) * 0.05 : 0) : 0;
      n.obj.position.y += (0.16 + lift - n.obj.position.y) * Math.min(1, dt * 8);
    }
    // flujo por las conexiones
    const anyActive = this.links.some(l => l.active);
    for (const l of this.links) {
      const on = l.active || !anyActive;
      l.tubeMat.color.setHex(l.active ? (l.human ? COL.amber : COL.blue) : on ? 0xAFC0DD : COL.link);
      l.dots.forEach((dot, i) => {
        dot.visible = on && (anim || i === 1);
        if (!dot.visible) return;
        const u = anim ? ((t * (l.active ? 0.45 : 0.25) + i / 3) % 1) : 0.5;
        dot.position.copy(l.curve.getPointAt(u));
        dot.material.color.setHex(l.active && l.human ? COL.amber : COL.blue);
        dot.scale.setScalar(l.active ? 1.25 : 0.8);
      });
    }
    // etiquetas
    const v = new THREE.Vector3();
    for (const n of Object.values(this.nodes)) {
      v.set(n.grp.position.x + LBL.x, 0.16, n.grp.position.z + LBL.z).project(this.camera);
      const x = (v.x * 0.5 + 0.5) * this.w, y = (-v.y * 0.5 + 0.5) * this.h;
      n.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, 4px)`;
      if (this.hover === n.id) n.el.classList.remove('dim');
      else if (this.cur >= 0) n.el.classList.toggle('dim', !n.active);
    }
    this.renderer.render(this.scene, this.camera);
  }
}


// ---------------- portada: diorama de la marca ----------------
// Un núcleo de IA conectado con piezas de los proyectos. Cobalto = lo hace el sistema; ámbar = lo decide una persona.
const HERO_NODES = [
  // id, pieza, ángulo (grados), humano, enlace
  ['reloj', 'clock', 200, false, '#anm'],
  ['correo', 'envelope', 260, false, '#anm'],
  ['carro', 'carPhotos', 320, false, '#compraventa'],
  ['persona', 'approve', 20, true, '#compraventa'],
  ['redes', 'social', 80, false, '#cuentaclara'],
  ['voz', 'mic', 140, false, '#bot'],
];
const easeBack = k => { const c = 1.5; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

class HeroScene {
  constructor(stage) {
    this.stage = stage; this.t = 0; this.visible = true; this.hover = null; this.auto = !POSTER && !REDUCED;
    this.callEls = [...stage.querySelectorAll('.callout')];
    this.svg = stage.querySelector('.callouts svg');
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: POSTER });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    stage.prepend(r.domElement);
    r.domElement.setAttribute('aria-hidden', 'true');

    const s = this.scene = new THREE.Scene();
    s.add(new THREE.HemisphereLight(0xFFFFFF, 0xCBD5E3, 1.35));
    const sun = new THREE.DirectionalLight(0xFFFFFF, 1.55); sun.position.set(5, 12, 7); sun.castShadow = true;
    sun.shadow.mapSize.set(COARSE ? 1024 : 2048, COARSE ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
    sun.shadow.bias = -0.0005; sun.shadow.radius = 4; s.add(sun);

    // plataforma circular con trazos de plano técnico
    const R = 4.6;
    put(cyl(R, R + 0.12, 0.5, COL.slab, 96), 0, -0.25, 0, s);
    const dash = mat(COL.blueL);
    for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; const d = mesh(new THREE.BoxGeometry(0.2, 0.012, 0.035), dash); d.receiveShadow = true; d.castShadow = false; d.position.set(Math.cos(a) * (R - 0.32), 0.006, Math.sin(a) * (R - 0.32)); d.rotation.y = -a + Math.PI / 2; s.add(d); }
    const ringIn = mesh(new THREE.TorusGeometry(1.7, 0.012, 6, 96), dash); ringIn.rotation.x = Math.PI / 2; ringIn.position.y = 0.006; ringIn.castShadow = false; s.add(ringIn);

    // núcleo de IA
    const core = new THREE.Group(); s.add(core);
    put(cyl(1.22, 1.3, 0.2, COL.white, 64), 0, 0.1, 0, core);
    const ai = B.ai(); ai.scale.setScalar(1.4); ai.position.y = 0.2; core.add(ai);
    this.core = { grp: core, obj: ai };

    // piezas alrededor
    this.nodes = {}; this.order = [];
    const RAD = 3.1;
    HERO_NODES.forEach(([id, type, deg, human, href], i) => {
      const a = deg * Math.PI / 180;
      const grp = new THREE.Group(); grp.position.set(Math.cos(a) * RAD, 0, Math.sin(a) * RAD); s.add(grp);
      const inner = new THREE.Group(); grp.add(inner);
      put(cyl(0.98, 1.04, 0.16, COL.white, 56), 0, 0.08, 0, inner);
      const ring = mesh(new THREE.TorusGeometry(1.06, 0.04, 10, 64), glow(human ? COL.amber : COL.blue)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.1; ring.visible = human; inner.add(ring);
      const obj = B[type](); obj.position.y = 0.16; obj.rotation.y = Math.PI / 4.6; inner.add(obj);
      const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 2.2, 12), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 1.1; hit.userData.id = id; grp.add(hit);
      const n = { id, grp, inner, obj, ring, hit, human, href, h: (obj.userData.h || 1.5) * 1.0 + 0.3, delay: 0.25 + i * 0.13, k: 0 };
      this.nodes[id] = n; this.order.push(n);
    });

    // radios: del núcleo a cada pieza
    this.links = this.order.map(n => {
      const A = new THREE.Vector3(0, 0.25, 0), Bp = n.grp.position.clone().setY(0.25);
      const dir = Bp.clone().sub(A).normalize();
      const A2 = A.clone().addScaledVector(dir, 1.35), B2 = Bp.clone().addScaledVector(dir, -1.05);
      const mid = A2.clone().lerp(B2, 0.5).setY(0.75);
      const curve = new THREE.QuadraticBezierCurve3(A2, mid, B2);
      const col = n.human ? COL.amber : COL.blue;
      const tm = new THREE.MeshStandardMaterial({ color: n.human ? 0xF6C98A : 0xAFC0DD, roughness: 0.5 });
      const tube = mesh(new THREE.TubeGeometry(curve, 40, 0.045, 10), tm); tube.castShadow = false; s.add(tube);
      const dots = [0, 1, 2].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 10), new THREE.MeshBasicMaterial({ color: col })); s.add(d); return d; });
      return { n, curve, tube, dots };
    });

    // cámara isométrica
    const cam = this.camera = new THREE.OrthographicCamera(-H0, H0, H0, -H0, 0.1, 200);
    this.center = new THREE.Vector3(0, 0.5, 0);
    cam.position.copy(this.center).addScaledVector(DIR, 40); cam.lookAt(this.center);
    const ctl = this.controls = new OrbitControls(cam, r.domElement);
    ctl.target.copy(this.center); ctl.enableZoom = false; ctl.enablePan = false; ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.rotateSpeed = 0.5;
    this.sph0 = new THREE.Spherical().setFromVector3(cam.position.clone().sub(this.center));
    ctl.minPolarAngle = this.sph0.phi - 0.25; ctl.maxPolarAngle = Math.min(this.sph0.phi + 0.2, 1.4);
    ctl.enabled = !COARSE && !POSTER;
    if (!ctl.enabled) r.domElement.style.touchAction = 'pan-y';
    ctl.addEventListener('start', () => { this.auto = false; });

    // interacción: pasar el puntero levanta la pieza; pulsarla lleva a su proyecto
    const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
    const hits = this.order.map(n => n.hit);
    const pick = e => { const b = r.domElement.getBoundingClientRect(); ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(ptr, cam); const h = ray.intersectObjects(hits)[0]; return h ? h.object.userData.id : null; };
    r.domElement.addEventListener('pointermove', e => { this.hover = pick(e); r.domElement.style.cursor = this.hover ? 'pointer' : ''; });
    r.domElement.addEventListener('pointerleave', () => { this.hover = null; });
    let down = null;
    r.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
    r.domElement.addEventListener('pointerup', e => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
      const id = pick(e); const href = id && this.nodes[id].href;
      if (href) document.querySelector(href)?.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
    });

    new ResizeObserver(() => this.resize()).observe(stage);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }).observe(stage);
    this.resize();
    if (!this.auto) { this.t = 5; }
  }

  resize() {
    const w = this.stage.clientWidth, h = this.stage.clientHeight; if (!w || !h) return;
    this.w = w; this.h = h; this.renderer.setSize(w, h, false);
    const a = w / h; Object.assign(this.camera, { left: -H0 * a, right: H0 * a, top: H0, bottom: -H0 });
    this.camera.zoom = 1; this.camera.updateProjectionMatrix(); this.camera.updateMatrixWorld();
    // encuadre: proyecta el borde de la plataforma y la parte alta de las piezas
    const pts = [];
    for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(t) * 4.72, -0.5, Math.sin(t) * 4.72)); }
    this.order.forEach(n => pts.push(n.grp.position.clone().setY(n.h + 0.2)));
    pts.push(new THREE.Vector3(0, 2.9, 0));
    const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 1);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of pts) { const d = p.clone().sub(this.controls.target); const x = d.dot(right), y = d.dot(up); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const wide = w > 520;
    const mx = 1.05, my = wide ? 1.5 : 1.08;
    this.camera.zoom = Math.min((H0 * a * 2) / ((x1 - x0) * mx), (H0 * 2) / ((y1 - y0) * my));
    const shift = right.multiplyScalar((x0 + x1) / 2).add(up.multiplyScalar((y0 + y1) / 2));
    this.controls.target.add(shift); this.camera.position.add(shift);
    this.camera.updateProjectionMatrix();
  }

  project(p) {
    const v = p.clone().project(this.camera);
    return [(v.x * 0.5 + 0.5) * this.w, (-v.y * 0.5 + 0.5) * this.h];
  }

  update(dt) {
    this.t += dt; const t = this.t; const anim = !POSTER && !REDUCED;
    // giro lento de ida y vuelta
    if (this.auto) {
      const off = this.camera.position.clone().sub(this.controls.target);
      const sp = new THREE.Spherical().setFromVector3(off);
      sp.theta = this.sph0.theta + Math.sin(t * 0.11) * 0.32;
      off.setFromSpherical(sp); this.camera.position.copy(this.controls.target).add(off); this.camera.lookAt(this.controls.target);
    }
    this.controls.update();
    // entrada escalonada de las piezas
    let allIn = true;
    for (const n of this.order) {
      const k = POSTER || !anim ? 1 : Math.min(1, Math.max(0, (t - n.delay) / 0.6));
      if (k < 1) allIn = false;
      n.k = k; const e = k >= 1 ? 1 : easeBack(k);
      n.inner.scale.setScalar(Math.max(0.001, e)); n.inner.position.y = (1 - k) * -0.6;
      if (anim && n.obj.userData.tick) n.obj.userData.tick(t);
      const lift = this.hover === n.id ? 0.14 : 0;
      n.obj.position.y += (0.16 + lift - n.obj.position.y) * Math.min(1, dt * 8);
      n.ring.visible = n.human || this.hover === n.id;
    }
    if (anim && this.core.obj.userData.tick) this.core.obj.userData.tick(t);
    for (const l of this.links) {
      const on = l.n.k > 0.55; l.tube.visible = on;
      l.dots.forEach((d, i) => { d.visible = on && (anim || i === 1); if (!d.visible) return; const u = anim ? ((t * 0.32 + i / 3) % 1) : 0.55; d.position.copy(l.curve.getPointAt(u)); });
    }
    if (allIn && !this.stage.classList.contains('shown')) this.stage.classList.add('shown');
    this.placeCallouts();
    this.renderer.render(this.scene, this.camera);
  }

  // cifras en las esquinas del escenario, con línea guía hasta su pieza (como una cota de plano)
  placeCallouts() {
    if (!this.callEls.length || this.w <= 520) return;
    let svg = '';
    for (const el of this.callEls) {
      const n = this.nodes[el.dataset.node]; if (!n) continue;
      const [ax, ay] = this.project(n.grp.position.clone().setY(n.h * 0.78));
      const bw = el.offsetWidth, bh = el.offsetHeight, c = el.dataset.corner || 'tl', m = 6;
      const bx = c[1] === 'l' ? m : this.w - bw - m, by = c[0] === 't' ? m : this.h - bh - m;
      el.style.transform = `translate(${bx}px, ${by}px)`;
      // la línea sale del borde de la caja que mira hacia la pieza
      const px = c[1] === 'l' ? bx + bw : bx, py = Math.max(by + 12, Math.min(ay, by + bh - 12));
      const ex = Math.abs(ax - px) > 24 ? (px + ax) / 2 : px;
      const st = n.human ? ' style="stroke:#C77E14"' : '';
      svg += `<polyline points="${px.toFixed(1)},${py.toFixed(1)} ${ex.toFixed(1)},${py.toFixed(1)} ${ax.toFixed(1)},${ay.toFixed(1)}"${st}/><circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="4"${st}/>`;
    }
    this.svg.innerHTML = svg;
  }
}

// ---------------- arranque ----------------
// sin WebGL no se intenta crear nada: se quedan las imágenes fijas
export const HAS_WEBGL = (() => { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; } })();

async function boot() {
  if (!HAS_WEBGL) {
    document.getElementById('hero-stage')?.classList.add('fallback');
    document.querySelectorAll('.explorer .stage').forEach(st => st.classList.add('fallback'));
    if (POSTER) window.__scenesReady = true;
    return;
  }
  try { await Promise.all([document.fonts.load(`600 32px ${FONT}`), document.fonts.load(`700 expanded 32px ${FONT}`)]); } catch {}
  let looping = false, last = performance.now();
  const loop = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    for (const sc of all) if (sc.visible || POSTER) sc.update(dt);
    requestAnimationFrame(loop);
  };
  const ensureLoop = () => { if (!looping) { looping = true; last = performance.now(); requestAnimationFrame(loop); } };

  const makeHero = () => {
    const heroStage = document.getElementById('hero-stage'); if (!heroStage) return;
    try { all.push(new HeroScene(heroStage)); heroStage.classList.add('ready'); }
    catch (err) { console.warn('3D no disponible', err); heroStage.classList.add('fallback'); }
    ensureLoop();
  };
  const makeFlow = root => {
    const cfg = SCENES[root.dataset.scene]; if (!cfg || root.dataset.built) return; root.dataset.built = '1';
    try { const sc = new FlowScene(root, cfg); all.push(sc); root.querySelector('.stage').classList.add('ready'); }
    catch (err) { console.warn('3D no disponible', err); root.querySelector('.stage').classList.add('fallback'); }
    ensureLoop();
  };
  const roots = [...document.querySelectorAll('.explorer[data-scene]')];

  if (POSTER) {
    makeHero(); roots.forEach(makeFlow);
    for (const sc of all) { sc.visible = true; sc.update(0.016); }
    setTimeout(() => { for (const sc of all) sc.update(0.016); window.__scenesReady = true; }, 600);
    return;
  }
  // la portada se arma cuando el navegador queda libre, para no retrasar el primer pintado
  const idle = window.requestIdleCallback || (fn => setTimeout(fn, 200));
  const whenLoaded = fn => document.readyState === 'complete' ? fn() : addEventListener('load', fn, { once: true });
  whenLoaded(() => idle(makeHero, { timeout: 1500 }));
  // cada escena de proyecto se construye solo cuando se acerca a la pantalla
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => { for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); makeFlow(e.target); } }, { rootMargin: '700px 0px' });
    roots.forEach(r => io.observe(r));
  } else roots.forEach(makeFlow);
}
boot();
