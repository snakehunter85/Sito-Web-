// Miniature 3D della pagina iniziale: portachiavi, targhetta e ciondolo con la scritta del visitatore.
// Un solo motore grafico disegna tutte le miniature, così pesa poco anche sul telefono.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { plastica, tingi, rettangolo } from "./anteprima.js";

function cuore(l) {
  const s = new THREE.Shape(), k = l / 30;
  s.moveTo(0, -15 * k);
  s.bezierCurveTo(-4 * k, -10 * k, -15 * k, -3 * k, -15 * k, 5 * k);
  s.bezierCurveTo(-15 * k, 14 * k, -3 * k, 15 * k, 0, 8 * k);
  s.bezierCurveTo(3 * k, 15 * k, 15 * k, 14 * k, 15 * k, 5 * k);
  s.bezierCurveTo(15 * k, -3 * k, 4 * k, -10 * k, 0, -15 * k);
  return s;
}
const foro = (x, y, r) => new THREE.Path().absarc(x, y, r, 0, Math.PI * 2, true);
const estrudi = (forma, depth, smusso = 0) => new THREE.ExtrudeGeometry(forma, { depth: depth - smusso * 2, curveSegments: 24, bevelEnabled: smusso > 0, bevelSize: smusso, bevelThickness: smusso, bevelOffset: -smusso, bevelSegments: 3 }).translate(0, 0, smusso);

// Ogni forma riceve larghezza e altezza della scritta alta 10 mm e restituisce i pezzi e la scala della scritta.
const FORME = {
  portachiavi(l) {
    const largo = l + 18, f = rettangolo(largo, 17, 8);
    f.holes.push(foro(-largo / 2 + 7, 0, 2.6));
    return { base: [estrudi(f, 3)], lettere: [], scala: 1, x: 4.5, y: 0, z: 3 };
  },
  targhetta(l) {
    const largo = 120, alto = 44, f = rettangolo(largo, alto, 6), cornice = rettangolo(largo - 5, alto - 5, 4);
    cornice.holes.push(rettangolo(largo - 9, alto - 9, 3));
    for (const x of [-1, 1]) f.holes.push(foro(x * (largo / 2 - 9), 0, 2));
    return { base: [estrudi(f, 3)], lettere: [estrudi(cornice, 1.6).translate(0, 0, 3)], scala: Math.min(2, 84 / l), x: 0, y: 0, z: 3 };
  },
  // Scritta scavata per 1 mm: le lettere sono fori nello strato in alto, sopra un fondo pieno.
  ciondolo(l, o, font) {
    const anello = new THREE.Shape().absarc(0, 0, 3.6, 0, Math.PI * 2);
    anello.holes.push(foro(0, 0, 1.9));
    const scala = Math.min(0.8, 24 / l), segni = o.testo ? font.generateShapes(o.testo, 10 * scala) : [];
    const limiti = new THREE.Box2().setFromPoints(segni.flatMap((s) => s.getPoints(4))), c = limiti.getCenter(new THREE.Vector2());
    const sposta = (p) => p.getPoints(8).map((q) => new THREE.Vector2(q.x - c.x, q.y - c.y + 2.4));
    const sopra = cuore(32), isole = [];
    for (const s of segni) {
      sopra.holes.push(new THREE.Path(sposta(s)));
      for (const b of s.holes) isole.push(estrudi(new THREE.Shape(sposta(b)), 1).translate(0, 0, 2.6));
    }
    const fondo = segni.map((s) => new THREE.ShapeGeometry(new THREE.Shape(sposta(s))).translate(0, 0, 2.62));
    return { base: [estrudi(cuore(32), 2.6), estrudi(sopra, 1).translate(0, 0, 2.6), ...isole, estrudi(anello, 3.6, 0.7).translate(0, 13, 0)], fondo, lettere: [], incisa: true };
  },
};

export async function creaMiniature(tele, leggi) {
  const font = await new FontLoader().loadAsync("assets/fonts/fira-sans-black.typeface.json");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const matBase = plastica(), matLettere = plastica(), matCuore = plastica(), matFondo = plastica();

  const mini = tele.map(([nome, tela]) => {
    const scena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 1, 2000), gruppo = new THREE.Group();
    camera.up.set(0, 0, 1);
    camera.position.set(0.25, -0.75, 1);
    const luce = new THREE.DirectionalLight(0xffffff, 2.2);
    luce.position.set(-60, -50, 110);
    scena.add(new THREE.HemisphereLight(0xffffff, 0x8fa89d, 1.9), luce, gruppo);
    const comandi = new OrbitControls(camera, tela);
    comandi.enableZoom = comandi.enablePan = false;
    tela.style.touchAction = "pan-y"; // sul telefono si può sempre scorrere la pagina
    const m = { nome, tela, scena, camera, gruppo, comandi, foglio: tela.getContext("2d"), visto: fermo, giro: 0 };
    comandi.addEventListener("change", () => disegna(m));
    comandi.addEventListener("start", () => cancelAnimationFrame(m.giro));
    new ResizeObserver(() => inquadra(m)).observe(tela);
    new IntersectionObserver((v, io) => { if (v[0].isIntersecting && !m.visto) { m.visto = true; io.disconnect(); dondola(m); } }, { threshold: 0.6 }).observe(tela);
    return m;
  });

  function disegna(m) {
    const w = m.tela.width, h = m.tela.height;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.render(m.scena, m.camera);
    m.foglio.clearRect(0, 0, w, h);
    m.foglio.drawImage(renderer.domElement, 0, 0, w, h);
  }
  function inquadra(m) {
    const k = Math.min(devicePixelRatio, 2), w = Math.round(m.tela.clientWidth * k), h = Math.round(m.tela.clientHeight * k);
    if (!w || !h) return;
    if (m.tela.width !== w || m.tela.height !== h) { m.tela.width = w; m.tela.height = h; }
    m.camera.aspect = w / h;
    const b = new THREE.Box3().setFromObject(m.gruppo), d = b.getSize(new THREE.Vector3()), meta = Math.tan((m.camera.fov * Math.PI) / 360);
    m.camera.position.setLength(Math.max(d.x / 2 / (meta * m.camera.aspect), d.y / 2 / meta) * 1.12 + 8);
    m.camera.updateProjectionMatrix();
    m.comandi.update();
    disegna(m);
  }
  function dondola(m) { // un'oscillazione sola, per far capire che si può girare
    const inizio = performance.now();
    const passo = (ora) => {
      const p = Math.min(1, Math.max(0, ora - inizio) / 1800);
      m.gruppo.rotation.z = Math.sin(p * Math.PI * 2) * 0.35 * (1 - p);
      disegna(m);
      if (p < 1) m.giro = requestAnimationFrame(passo);
    };
    m.giro = requestAnimationFrame(passo);
  }
  function aggiorna() {
    const o = leggi();
    tingi(matBase, o.coloreBase);
    tingi(matLettere, o.coloreTesto);
    tingi(matCuore, o.coloreCuore);
    tingi(matFondo, o.coloreCuore);
    matFondo.color.multiplyScalar(0.45); // il fondo dello scavo è in ombra
    for (const m of mini) {
      const t = new TextGeometry(o.testo || " ", { font, size: 10, height: 2, curveSegments: 8, bevelEnabled: false });
      t.computeBoundingBox();
      const b = t.boundingBox, vuoto = !Number.isFinite(b.min.x), l = vuoto ? 12 : b.max.x - b.min.x;
      const f = FORME[m.nome](l, o, font);
      if (!vuoto && !f.incisa) t.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, 0).scale(f.scala, f.scala, Math.min(1, f.scala)).translate(f.x, f.y, f.z + 0.03);
      m.gruppo.children.forEach((c) => c.geometry.dispose());
      m.gruppo.clear();
      m.gruppo.add(...f.base.map((g) => new THREE.Mesh(g, f.incisa ? matCuore : matBase)), ...(f.incisa ? f.fondo : [t, ...f.lettere]).map((g) => new THREE.Mesh(g, f.incisa ? matFondo : matLettere)));
      inquadra(m);
    }
  }
  aggiorna();
  return aggiorna;
}
