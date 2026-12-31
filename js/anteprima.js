// Portachiavi 3D: anteprima che si "stampa" strato per strato, ed esportazione STL.
import { FILAMENTI, METALLIZZATI } from "./dati.js";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { STLExporter } from "three/addons/exporters/STLExporter.js";

const STRATO = 0.4; // mm, spessore degli strati disegnati

export function plastica(piani = []) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.55, side: THREE.DoubleSide, clippingPlanes: piani });
  // Righe degli strati sui fianchi, come in una stampa vera.
  // Il filamento bicolore cambia tinta secondo il lato da cui lo guardi.
  m.userData = { secondo: { value: new THREE.Color() }, doppio: { value: 0 } };
  m.onBeforeCompile = (s) => {
    s.uniforms.uSecondo = m.userData.secondo;
    s.uniforms.uDoppio = m.userData.doppio;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vQuota; varying float vPiano; varying float vLato;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvQuota = position.z; vPiano = abs(normal.z); vLato = normal.x * 0.75 - normal.y * 0.65;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vQuota; varying float vPiano; varying float vLato; uniform vec3 uSecondo; uniform float uDoppio;")
      .replace("#include <color_fragment>", `#include <color_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb, uSecondo, uDoppio * smoothstep(-0.6, 0.6, vLato));
        float r = abs(fract(vQuota / ${STRATO.toFixed(2)}) - 0.5) * 2.0;
        float nitido = 1.0 - smoothstep(0.25, 0.7, fwidth(vQuota / ${STRATO.toFixed(2)}));
        diffuseColor.rgb *= 1.0 - 0.26 * (1.0 - smoothstep(0.0, 0.6, r)) * nitido * (1.0 - step(0.5, vPiano));`);
  };
  return m;
}

export function tingi(m, colore) {
  const [primo, secondo] = [].concat(colore);
  m.color.set(primo);
  m.userData.secondo.value.set(secondo || primo);
  m.userData.doppio.value = secondo ? 1 : 0;
  // I fili metallizzati riflettono di più.
  m.userData.opaco ??= m.roughness;
  const lucido = METALLIZZATI.some((n) => FILAMENTI[n] === colore);
  m.roughness = lucido ? 0.3 : m.userData.opaco;
  m.metalness = lucido ? 0.12 : 0;
}

export function rettangolo(l, a, r) {
  const s = new THREE.Shape(), x = l / 2, y = a / 2;
  s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  s.absarc(x - r, -y + r, r, Math.PI * 1.5, Math.PI * 2);
  return s;
}

export async function creaAnteprima(contenitore, leggi, suMisure) {
  const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.localClippingEnabled = true;
  contenitore.appendChild(renderer.domElement);

  const font = await new FontLoader().loadAsync("assets/fonts/fira-sans-black.typeface.json");

  const scena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 3000);
  camera.up.set(0, 0, 1);
  const comandi = new OrbitControls(camera, renderer.domElement);
  comandi.enableZoom = comandi.enablePan = false;
  comandi.minPolarAngle = 0.15;
  comandi.maxPolarAngle = 1.35;
  renderer.domElement.style.touchAction = "pan-y"; // sul telefono si può sempre scorrere la pagina

  scena.add(new THREE.HemisphereLight(0xffffff, 0x8fa89d, 1.9));
  const luce = new THREE.DirectionalLight(0xffffff, 2.2);
  luce.position.set(-60, -50, 110);
  scena.add(luce);

  const taglio = new THREE.Plane(new THREE.Vector3(0, 0, -1), 1000);
  const matBase = plastica([taglio]), matTesto = plastica([taglio]);

  // Piatto di stampa
  const piatto = new THREE.Group();
  scena.add(piatto);
  function disegnaPiatto(l, a) {
    piatto.children.forEach((c) => c.geometry.dispose());
    piatto.clear();
    const lastra = new THREE.Mesh(
      new THREE.ExtrudeGeometry(rettangolo(l, a, 7), { depth: 2.4, bevelEnabled: false, curveSegments: 12 }),
      new THREE.MeshStandardMaterial({ color: 0x27332e, roughness: 0.9 }));
    lastra.position.z = -2.45;
    const punti = [];
    for (let x = -Math.floor(l / 20) * 10; x <= l / 2 - 2; x += 10) if (Math.abs(x) < l / 2 - 2) punti.push(x, -a / 2 + 3, 0, x, a / 2 - 3, 0);
    for (let y = -Math.floor(a / 20) * 10; y <= a / 2 - 2; y += 10) if (Math.abs(y) < a / 2 - 2) punti.push(-l / 2 + 3, y, 0, l / 2 - 3, y, 0);
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(punti, 3));
    piatto.add(lastra, new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x3f8f73 })));
  }

  // Ugello
  const ugello = new THREE.Group();
  const cono = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 0.7, 5, 24), new THREE.MeshStandardMaterial({ color: 0xc98a2b, metalness: 0.5, roughness: 0.35 }));
  const blocco = new THREE.Mesh(new THREE.BoxGeometry(12, 12, 9), new THREE.MeshStandardMaterial({ color: 0xe9e7f2, roughness: 0.6 }));
  cono.rotation.x = Math.PI / 2; cono.position.z = 2.5; blocco.position.z = 9.5;
  ugello.add(cono, blocco);
  ugello.visible = false;
  scena.add(ugello);

  let base = null, testo = null, mis = { l: 60, a: 20, h: 5 };

  function costruisci() {
    const o = leggi();
    [base, testo].forEach((m) => { if (m) { scena.remove(m); m.geometry.dispose(); } });

    const t = new TextGeometry(o.testo || " ", { font, size: o.altezza, height: o.rilievo, curveSegments: 8, bevelEnabled: false });
    t.computeBoundingBox();
    const b = t.boundingBox;
    const vuoto = !Number.isFinite(b.min.x);
    const lt = vuoto ? 12 : b.max.x - b.min.x, at = vuoto ? o.altezza : b.max.y - b.min.y;

    const margine = Math.max(3.5, o.altezza * 0.42);
    const occhiello = o.foro ? 8.5 : 0;
    const l = lt + margine * 2 + occhiello, a = Math.max(at, o.altezza) + margine * 1.7;
    const forma = rettangolo(l, a, Math.min(a / 2 - 0.01, 8));
    if (o.foro) forma.holes.push(new THREE.Path().absarc(-l / 2 + 7, 0, 2.6, 0, Math.PI * 2, true));
    const g = new THREE.ExtrudeGeometry(forma, { depth: o.base, bevelEnabled: false, curveSegments: 20 });
    if (!vuoto) t.translate(occhiello / 2 - (b.min.x + lt / 2), -(b.min.y + at / 2), o.base);

    base = new THREE.Mesh(g, matBase);
    testo = new THREE.Mesh(t, matTesto);
    tingi(matBase, o.coloreBase);
    tingi(matTesto, o.coloreTesto);
    testo.position.z = 0.03; // evita lo sfarfallio dove le lettere toccano la base
    scena.add(base, testo);

    const nuovo = l !== mis.l || a !== mis.a || !piatto.children.length;
    mis = { l, a, h: o.base + o.rilievo };
    if (nuovo) { disegnaPiatto(Math.max(84, l + 26), Math.max(62, a + 34)); inquadra(); }
    suMisure(`${l.toFixed(0)} × ${a.toFixed(0)} × ${mis.h.toFixed(1)} mm`);
  }

  const verso = new THREE.Vector3(0.28, -0.86, 0.92).normalize();
  function inquadra() {
    const w = contenitore.clientWidth, h = contenitore.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const meta = Math.tan((camera.fov * Math.PI) / 360);
    const largo = Math.max(84, mis.l + 26) + 8;
    const d = Math.max(largo / 2 / (meta * camera.aspect), 38 / meta) + 24;
    const dir = camera.position.lengthSq() > 1 && camera.userData.mossa ? camera.position.clone().normalize() : verso;
    camera.position.copy(dir).multiplyScalar(d);
    camera.updateProjectionMatrix();
    comandi.update();
    disegna();
  }
  const disegna = () => renderer.render(scena, camera);
  comandi.addEventListener("start", () => { camera.userData.mossa = true; });
  comandi.addEventListener("change", disegna);
  new ResizeObserver(inquadra).observe(contenitore);

  // Animazione di stampa: parte all'apertura e quando cambia la scritta.
  let giro = 0;
  function stampa() {
    cancelAnimationFrame(giro);
    if (fermo) { taglio.constant = 1000; disegna(); return; }
    const inizio = performance.now(), durata = 2400;
    const passo = (ora) => {
      const p = Math.min(1, Math.max(0, ora - inizio) / durata);
      const quota = Math.ceil((p * mis.h) / STRATO) * STRATO;
      if (p < 1) {
        const corsa = p * 9;
        taglio.constant = quota;
        testo.visible = quota > leggi().base + 0.01;
        ugello.visible = true;
        ugello.position.set((Math.abs((corsa % 2) - 1) - 0.5) * mis.l * 0.92, Math.sin(corsa * 5) * mis.a * 0.3, quota);
        disegna();
        giro = requestAnimationFrame(passo);
      } else {
        taglio.constant = 1000;
        testo.visible = true;
        ugello.visible = false;
        disegna();
      }
    };
    giro = requestAnimationFrame(passo);
  }

  function scarica(parti, nome) {
    const g = new THREE.Group();
    parti.forEach((m) => { const c = m.clone(); c.position.set(0, 0, 0); g.add(c); });
    g.updateMatrixWorld(true);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([new STLExporter().parse(g, { binary: true })], { type: "model/stl" }));
    a.download = nome;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  costruisci();
  stampa();

  return {
    aggiorna(ristampa) { costruisci(); if (ristampa) stampa(); else disegna(); },
    scaricaIntero: (n) => scarica([base, testo], `${n}.stl`),
    scaricaDiviso(n) { scarica([base], `${n}-base.stl`); setTimeout(() => scarica([testo], `${n}-scritta.stl`), 400); },
    // Immagine del portachiavi finito, da allegare al preventivo.
    foto() {
      cancelAnimationFrame(giro);
      taglio.constant = 1000;
      testo.visible = true;
      ugello.visible = false;
      disegna();
      const c = document.createElement("canvas");
      c.width = renderer.domElement.width; c.height = renderer.domElement.height;
      const x = c.getContext("2d");
      x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(renderer.domElement, 0, 0);
      return new Promise((ok) => c.toBlob((b) => ok(new File([b], "portachiavi.jpg", { type: "image/jpeg" })), "image/jpeg", 0.88));
    },
  };
}
