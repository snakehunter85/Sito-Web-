// Visore 3D dei progetti. Il formato .bin è: "LZ3D", vertici, triangoli, scala, minimo x y z,
// poi posizioni a 16 bit, indici a 16 bit e normali a 8 bit.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { tingi } from "./anteprima.js";

async function leggi(indirizzo) {
  const r = await fetch(indirizzo);
  if (!r.ok) throw new Error(r.status);
  const b = await r.arrayBuffer(), v = new DataView(b);
  const n = v.getUint32(4, true), t = v.getUint32(8, true), scala = v.getFloat32(12, true), min = [16, 20, 24].map((i) => v.getFloat32(i, true));
  const q = new Uint16Array(b, 28, n * 3), p = new Float32Array(n * 3);
  for (let i = 0; i < p.length; i++) p[i] = q[i] * scala + min[i % 3];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(b, 28 + n * 6 + t * 6, n * 3), 3, true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, 28 + n * 6, t * 3), 1));
  g.computeBoundingBox();
  const c = g.boundingBox.getCenter(new THREE.Vector3());
  g.translate(-c.x, -c.y, -c.z);
  g.computeBoundingSphere();
  return g;
}

export function creaVisore(contenitore) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  contenitore.append(renderer.domElement);
  const scena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 1, 5000);
  camera.up.set(0, 0, 1);
  const comandi = new OrbitControls(camera, renderer.domElement);
  comandi.enablePan = false;

  // Le luci seguono lo sguardo: ogni lato si vede bene.
  scena.add(new THREE.HemisphereLight(0xffffff, 0x6f887d, 1.15), camera);
  const luce = new THREE.DirectionalLight(0xffffff, 1.75), controluce = new THREE.DirectionalLight(0xcfe8ff, 0.5);
  luce.castShadow = true;
  luce.shadow.mapSize.set(2048, 2048);
  camera.add(luce, controluce);
  scena.add(luce.target, controluce.target);

  const materiale = (piatto) => {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.7, flatShading: piatto });
    m.userData = { secondo: { value: new THREE.Color() }, doppio: { value: 0 } };
    m.onBeforeCompile = (s) => {
      s.uniforms.uSecondo = m.userData.secondo;
      s.uniforms.uDoppio = m.userData.doppio;
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vLato;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLato = normal.x * 0.75 - normal.y * 0.65;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vLato; uniform vec3 uSecondo; uniform float uDoppio;")
        .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uSecondo, uDoppio * smoothstep(-0.6, 0.6, vLato));");
    };
    return m;
  };
  const materiali = { liscio: materiale(false), piatto: materiale(true) }, letti = new Map();
  let pezzo = null, giro = 0, tinta = "#ffffff";
  const disegna = () => { if (pezzo) renderer.render(scena, camera); };
  const colora = (c) => { tinta = c; Object.values(materiali).forEach((m) => tingi(m, c)); disegna(); };

  function misura() {
    const w = contenitore.clientWidth, h = contenitore.clientHeight;
    if (!w || !h || !pezzo) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const r = pezzo.geometry.boundingSphere.radius, meta = Math.tan((camera.fov * Math.PI) / 360);
    const d = (r * 1.08) / (meta * Math.min(1, camera.aspect)) ;
    comandi.minDistance = r * 1.3;
    comandi.maxDistance = d * 1.6;
    if (pezzo.userData.nuovo) { camera.position.setLength(d); pezzo.userData.nuovo = false; }
    camera.near = r / 20;
    camera.far = d * 4;
    camera.updateProjectionMatrix();
    comandi.update();
    disegna();
  }
  function ferma() { cancelAnimationFrame(giro); comandi.autoRotate = false; }
  function saluta() { // un mezzo giro iniziale, per far capire che si può girare
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const inizio = performance.now();
    comandi.autoRotate = true;
    const passo = (ora) => {
      const p = (ora - inizio) / 2600;
      if (p >= 1) { ferma(); return; }
      comandi.autoRotateSpeed = 14 * (1 - p);
      comandi.update();
      giro = requestAnimationFrame(passo);
    };
    giro = requestAnimationFrame(passo);
  }
  comandi.addEventListener("start", ferma);
  comandi.addEventListener("change", disegna);
  new ResizeObserver(misura).observe(contenitore);

  return {
    colora, ferma,
    async apri(p, colore, ancora) {
      ferma();
      if (pezzo) { scena.remove(pezzo); pezzo = null; renderer.clear(); }
      if (!letti.has(p.modello)) letti.set(p.modello, await leggi(`assets/progetti/${p.modello}`));
      if (!ancora()) return;
      const g = letti.get(p.modello), r = g.boundingSphere.radius;
      pezzo = new THREE.Mesh(g, p.spigoli ? materiali.piatto : materiali.liscio);
      pezzo.castShadow = pezzo.receiveShadow = true;
      pezzo.userData.nuovo = true;
      scena.add(pezzo);
      luce.position.set(-r * 1.8, r * 2, r * 1.2);
      controluce.position.set(r * 3, r, -r);
      Object.assign(luce.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: r * 30 });
      luce.shadow.camera.updateProjectionMatrix();
      luce.shadow.bias = -0.0006;
      luce.shadow.normalBias = r * 0.006;
      camera.position.set(...(p.disteso ? [0.25, -0.6, 1.2] : [0.3, -1, 0.2]));
      colora(colore);
      misura();
      saluta();
    },
  };
}
