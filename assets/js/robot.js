// Visor 3D del robot cuadrúpedo: modelo real exportado de Onshape, con giro y vista explosionada.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/GLTFLoader.js';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { MeshoptDecoder } from 'three/addons/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';

const POSTER = new URLSearchParams(location.search).has('poster');
const box = document.getElementById('robot-viewer');

function start() {
  try { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) return; } catch { return; }
  let r;
  try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: POSTER }); }
  catch (e) { console.warn('3D no disponible', e); return; }
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NeutralToneMapping;
  box.prepend(r.domElement);

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(1, 2, 1.5); scene.add(key);
  scene.add(new THREE.HemisphereLight(0xdbe6ff, 0x1b2433, 0.6));

  const cam = new THREE.PerspectiveCamera(30, 1, 0.01, 50);
  const ctl = new OrbitControls(cam, r.domElement);
  ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.enablePan = false;
  ctl.autoRotate = !POSTER && !matchMedia('(prefers-reduced-motion: reduce)').matches; ctl.autoRotateSpeed = 1.2;
  ctl.maxPolarAngle = Math.PI * 0.62;
  if (matchMedia('(pointer: coarse)').matches) ctl.enableZoom = false;
  ctl.addEventListener('start', () => box.querySelector('.stage-hint')?.style.setProperty('opacity', '0'));

  const parts = []; let center = new THREE.Vector3(), radius = 0.3, home = null;
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  loader.load('assets/models/cuadrupedo.glb', g => {
    const m = g.scene; m.rotation.x = -Math.PI / 2; scene.add(m); m.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(m); b.getCenter(center); radius = b.getSize(new THREE.Vector3()).length() / 2;
    // datos para la vista explosionada: cada pieza se aleja del centro del robot
    m.traverse(o => {
      if (!o.isMesh) return;
      const ob = new THREE.Box3().setFromObject(o); const wc = ob.getCenter(new THREE.Vector3()); const size = ob.getSize(new THREE.Vector3()).length();
      const dir = wc.clone().sub(center); dir.y *= 0.5; dir.multiplyScalar(1.6);
      if (size > radius * 0.55) dir.y += radius * 0.55; // la cáscara sube para mostrar la electrónica
      const p = o.parent; const a = p.worldToLocal(wc.clone()), bb = p.worldToLocal(wc.clone().add(dir));
      parts.push({ o, orig: o.position.clone(), d: bb.sub(a) });
    });
    const d = radius * 3.1;
    home = { pos: new THREE.Vector3(center.x + d * 0.62, center.y + d * 0.34, center.z + d * 0.7), target: center.clone() };
    cam.position.copy(home.pos); ctl.target.copy(home.target); cam.near = radius / 50; cam.far = radius * 40; cam.updateProjectionMatrix();
    ctl.minDistance = radius * 1.3; ctl.maxDistance = radius * 6;
    box.classList.add('ready'); resize(); if (POSTER) { ctl.update(); r.render(scene, cam); window.__robotReady = true; }
  }, undefined, e => console.warn('No se pudo cargar el modelo', e));

  const slider = box.querySelector('input[type=range]');
  let explode = 0, explodeGoal = 0;
  slider?.addEventListener('input', () => { explodeGoal = parseFloat(slider.value); ctl.autoRotate = false; rotBtn?.classList.remove('on'); });
  const rotBtn = box.querySelector('.rot');
  rotBtn?.addEventListener('click', () => { ctl.autoRotate = !ctl.autoRotate; rotBtn.classList.toggle('on', ctl.autoRotate); });
  box.querySelector('.reset')?.addEventListener('click', () => {
    if (!home) return; cam.position.copy(home.pos); ctl.target.copy(home.target); explodeGoal = 0; if (slider) slider.value = 0;
  });

  let baseZoom = 1;
  function resize() { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; baseZoom = Math.min(1, cam.aspect / 1.15); cam.zoom = baseZoom; cam.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(box); resize();

  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(box);
  let last = performance.now();
  (function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (visible && home) {
      explode += (explodeGoal - explode) * Math.min(1, dt * 6);
      for (const p of parts) p.o.position.copy(p.orig).addScaledVector(p.d, explode);
      // al separar las piezas, la cámara sube y se aleja un poco para que todo quepa
      ctl.target.y += (home.target.y + explode * radius * 0.32 - ctl.target.y) * Math.min(1, dt * 6);
      const z = baseZoom / (1 + explode * 0.55); if (Math.abs(cam.zoom - z) > 1e-4) { cam.zoom = z; cam.updateProjectionMatrix(); }
      ctl.update(); r.render(scene, cam);
    }
    requestAnimationFrame(loop);
  })(last);
}
// el visor (y el modelo de 1,1 MB) solo se carga cuando la sección se acerca a la pantalla
if (box) {
  if (POSTER || !('IntersectionObserver' in window)) start();
  else {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '600px 0px' });
    io.observe(box);
  }
}
