/* 3D-Fehlersuchbild „Sicher experimentieren“ (Probe).
   Three.js liegt lokal in assets/vendor/three (MIT-Lizenz), keine externen Dienste.
   Alle Figuren und Geräte werden hier aus Grundkörpern gebaut, damit jeder Fehler genau steuerbar ist.
   Bedienung: Szene mit einem Finger drehen, mit zwei Fingern zoomen, Fehler antippen. */
import * as THREE from 'three';
import { OrbitControls } from '../../assets/vendor/three/OrbitControls.js';
import { GLTFLoader } from '../../assets/vendor/three/loaders/GLTFLoader.js';
import * as SkeletonUtils from '../../assets/vendor/three/utils/SkeletonUtils.js';

const FEHLER = {
  haare:  {titel:'Offene lange Haare', regel:'Lange Haare werden zusammengebunden, sonst können sie Feuer fangen.'},
  brille: {titel:'Keine Schutzbrille', regel:'Beim Experimentieren tragen alle immer eine Schutzbrille.'},
  reagenzglas:{titel:'Reagenzglas zeigt auf den Nachbarn', regel:'Die Öffnung des Reagenzglases zeigt beim Erhitzen nie auf Personen.'},
  essen:  {titel:'Essen im Chemieraum', regel:'Im Chemieraum wird nicht gegessen und nicht getrunken.'},
  flasche:{titel:'Chemikalie in einer Getränkeflasche', regel:'Chemikalien kommen nie in Lebensmittelgefäße, sondern in beschriftete Laborflaschen.'},
  allein: {titel:'Brenner brennt unbeaufsichtigt', regel:'Ein brennender Brenner wird nie allein gelassen. Wer ihn nicht braucht, dreht das Gas zu.'},
  tasche: {titel:'Schultasche im Gang', regel:'Taschen gehören nicht in den Gang, damit niemand stolpert und der Fluchtweg frei bleibt.'},
  riechen:{titel:'Direkt an einem Stoff riechen', regel:'Man riecht nie direkt an einem Stoff, sondern fächelt sich die Luft mit der Hand zu.'}
};

const buehne = document.getElementById('labor3d');
const renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
buehne.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#dfe6ec');
const camera = new THREE.PerspectiveCamera(38, 16/9, 0.1, 60);
camera.position.set(0.4, 2.3, 6.2);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.05, 0);
controls.enableDamping = true;
controls.minDistance = 2.2; controls.maxDistance = 9;
controls.minPolarAngle = 0.5; controls.maxPolarAngle = 1.5;
controls.minAzimuthAngle = -1.0; controls.maxAzimuthAngle = 1.0;
controls.enablePan = false;

/* ---------- Licht ---------- */
scene.add(new THREE.HemisphereLight('#ffffff', '#8a8f96', 1.4));
const sonne = new THREE.DirectionalLight('#fff6e8', 2.2);
sonne.position.set(3, 6, 4); sonne.castShadow = true;
sonne.shadow.mapSize.set(2048, 2048);
Object.assign(sonne.shadow.camera, {left:-6, right:6, top:6, bottom:-3, near:1, far:20});
sonne.shadow.bias = -0.0005;
scene.add(sonne);

/* ---------- Hilfen ---------- */
const mat = (farbe, o = {}) => new THREE.MeshStandardMaterial({color:farbe, roughness:.6, ...o});
function teil(geo, material, x=0, y=0, z=0, eltern){
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  (eltern || scene).add(m); return m;
}
function textTextur(zeichnen, w=256, h=128){
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  zeichnen(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const fehlerTeile = [];
function alsFehler(obj, id){ obj.traverse(o => { o.userData.fehler = id; }); fehlerTeile.push(obj); return obj; }

/* ---------- Raum ---------- */
const boden = teil(new THREE.PlaneGeometry(14, 10), mat('#e8e4cc', {roughness:.85}), 0, 0, 0);
boden.rotation.x = -Math.PI/2;
// Bodenfliesen
const fliesen = new THREE.GridHelper(14, 28, '#d6d1b5', '#d6d1b5'); fliesen.position.y = .002; scene.add(fliesen);
teil(new THREE.BoxGeometry(14, 3.4, .1), mat('#d5e6d8'), 0, 1.7, -3);           // Rückwand
teil(new THREE.BoxGeometry(14, .12, .12), mat('#9aa3a8'), 0, .06, -2.94);       // Sockelleiste
// Tafel
teil(new THREE.BoxGeometry(3.2, 1.2, .05), mat('#1f3b35', {roughness:.9}), -.4, 1.9, -2.93);
teil(new THREE.BoxGeometry(3.3, .06, .1), mat('#8d9499'), -.4, 1.27, -2.9);
const tafelText = textTextur((g,w,h)=>{ g.fillStyle='#1f3b35'; g.fillRect(0,0,w,h); g.strokeStyle='#e8efe8'; g.fillStyle='#e8efe8';
  g.font='bold 34px Kalam, cursive'; g.fillText('Versuch: Erhitzen von Salzwasser', 24, 52);
  g.font='28px Kalam, cursive'; g.fillText('1. Schutzbrille aufsetzen!', 24, 100); g.fillText('2. Gas nur unter Aufsicht', 24, 140); g.fillText('3. Haare', 24, 180);}, 640, 240);
teil(new THREE.PlaneGeometry(3.1, 1.15), new THREE.MeshStandardMaterial({map:tafelText, roughness:.9}), -.4, 1.9, -2.9);
// Fenster rechts an der Rückwand
for (const x of [2.6, 4.2]){
  teil(new THREE.BoxGeometry(1.3, 1.5, .04), mat('#bfe0f5', {roughness:.1, metalness:.1, emissive:'#9fcbe8', emissiveIntensity:.35}), x, 1.95, -2.93);
  teil(new THREE.BoxGeometry(1.4, .08, .12), mat('#f4f4f0'), x, 1.17, -2.9);
  teil(new THREE.BoxGeometry(.05, 1.5, .06), mat('#f4f4f0'), x, 1.95, -2.9);
}
// Sicherheitseinrichtungen an der Wand
function schild(text, farbe, x, y, z, b=.5, h=.22){
  const t = textTextur((g,w,hh)=>{ g.fillStyle=farbe; g.fillRect(0,0,w,hh); g.fillStyle='#fff'; g.font='bold 40px "Source Sans 3", sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(text, w/2, hh/2+2); }, 320, 140);
  teil(new THREE.PlaneGeometry(b, h), new THREE.MeshStandardMaterial({map:t}), x, y, z);
}
schild('Augendusche', '#1e8a4c', -4.4, 2.05, -2.94);
teil(new THREE.CylinderGeometry(.03, .03, .5, 12), mat('#2fa35e'), -4.4, 1.6, -2.88);
teil(new THREE.CylinderGeometry(.06, .04, .12, 16), mat('#2fa35e'), -4.4, 1.32, -2.82);
schild('Notausgang', '#1e8a4c', 5.6, 2.75, -2.94, .7);
// Feuerlöscher
const loescher = new THREE.Group(); loescher.position.set(-5.4, 0, -2.75); scene.add(loescher);
teil(new THREE.CylinderGeometry(.12, .12, .62, 24), mat('#c62a1f', {roughness:.35}), 0, .55, 0, loescher);
teil(new THREE.SphereGeometry(.12, 24, 12, 0, Math.PI*2, 0, Math.PI/2), mat('#c62a1f', {roughness:.35}), 0, .86, 0, loescher);
teil(new THREE.CylinderGeometry(.03, .03, .1, 12), mat('#222'), 0, .97, 0, loescher);
schild('Feuerlöscher', '#c62a1f', -5.4, 1.45, -2.94);
// Erste-Hilfe-Kasten
teil(new THREE.BoxGeometry(.42, .32, .12), mat('#1e8a4c', {roughness:.5}), -3.4, 1.65, -2.89);
teil(new THREE.BoxGeometry(.18, .05, .01), mat('#ffffff'), -3.4, 1.65, -2.825);
teil(new THREE.BoxGeometry(.05, .18, .01), mat('#ffffff'), -3.4, 1.65, -2.825);
schild('Erste Hilfe', '#1e8a4c', -3.4, 2.0, -2.94, .5, .16);
// Waschbecken
teil(new THREE.BoxGeometry(.6, .12, .45), mat('#f4f4f0', {roughness:.3}), 3.4, .85, -2.72);
teil(new THREE.BoxGeometry(.5, .02, .35), mat('#c9d0d4', {roughness:.2, metalness:.4}), 3.4, .9, -2.72);
teil(new THREE.CylinderGeometry(.015, .015, .25, 12), mat('#c8cdd1', {metalness:.7, roughness:.25}), 3.4, 1.03, -2.9);
teil(new THREE.CylinderGeometry(.012, .012, .14, 12), mat('#c8cdd1', {metalness:.7, roughness:.25}), 3.4, 1.15, -2.83).rotation.x = Math.PI/2;
teil(new THREE.BoxGeometry(.3, .4, .1), mat('#f4f4f0'), 3.95, 1.45, -2.9);   // Papierhandtuchspender
// Not-Aus
teil(new THREE.BoxGeometry(.22, .22, .05), mat('#f4c20d'), -2.6, 1.45, -2.93);
teil(new THREE.CylinderGeometry(.06, .06, .05, 20), mat('#d0211b'), -2.6, 1.45, -2.89).rotation.x = Math.PI/2;

/* ---------- Labortisch ---------- */
const tisch = new THREE.Group(); scene.add(tisch);
teil(new THREE.BoxGeometry(4.6, .06, 1.1), mat('#e6e8e6', {roughness:.35}), 0, .9, 0, tisch);       // Platte
teil(new THREE.BoxGeometry(4.5, .84, 1.0), mat('#5c6b78'), 0, .44, .02, tisch);                      // Unterschrank
for (let i = -3; i <= 3; i += 1){                                                                    // Schranktüren
  teil(new THREE.BoxGeometry(.6, .7, .02), mat('#6f7f8d'), i*.64, .45, .53, tisch);
  teil(new THREE.BoxGeometry(.12, .025, .03), mat('#c8cdd1', {metalness:.6, roughness:.3}), i*.64, .73, .55, tisch);
}
// Medienleiste hinten mit Gashähnen
teil(new THREE.BoxGeometry(4.6, .1, .12), mat('#d9dcd8'), 0, .98, -.49, tisch);
function gashahn(x){
  const metall = mat('#b7bcc0', {metalness:.7, roughness:.3});
  teil(new THREE.CylinderGeometry(.022, .022, .05, 12), metall, x, .99, -.41, tisch).rotation.x = Math.PI/2;
  teil(new THREE.CylinderGeometry(.009, .012, .06, 12), metall, x, .99, -.36, tisch).rotation.x = Math.PI/2;     // Schlauchtülle
  teil(new THREE.CylinderGeometry(.008, .008, .04, 8), metall, x, 1.02, -.41, tisch);
  teil(new THREE.BoxGeometry(.09, .018, .028), mat('#f2b51d'), x, 1.045, -.41, tisch);                       // gelber Hahngriff (Gas)
  teil(new THREE.BoxGeometry(.1, .07, .02), mat('#f6f6f3'), x+.22, .98, -.425, tisch); // Steckdose
}
[-1.72, 1.2].forEach(gashahn);                                       // weitere Hähne ohne Brenner (zu)

/* ---------- Geräte ---------- */
const MESSING = mat('#c9a14a', {metalness:.8, roughness:.3});
function brenner(x, z, brennt){
  const g = new THREE.Group(); g.position.set(x, .93, z); scene.add(g);
  teil(new THREE.CylinderGeometry(.09, .1, .03, 32), mat('#2b3038'), 0, .015, 0, g);
  teil(new THREE.CylinderGeometry(.045, .07, .05, 24), mat('#2b3038'), 0, .055, 0, g);
  teil(new THREE.CylinderGeometry(.018, .018, .2, 20), MESSING, 0, .18, 0, g);
  teil(new THREE.CylinderGeometry(.03, .03, .025, 20), mat('#b89a52', {metalness:.6}), 0, .1, 0, g);  // Rändelscheibe
  teil(new THREE.SphereGeometry(.014, 12, 8), mat('#d9302c'), -.06, .05, .03, g);                   // Gasknopf
  // Gasschlauch vom Brennerfuß über den Tisch bis zur Tülle des eigenen Gashahns
  const hx = x + .24; gashahn(hx);
  const ende = V(hx - x, .99 - .93, -.335 - z), mitte = V((hx - x) * .6, .015, (ende.z) * .55);
  const schlauch = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(.07, .035, 0), V(.13, .012, -.02), mitte, V(ende.x, .02, ende.z + .06), V(ende.x, ende.y - .005, ende.z + .015), ende]), 40, .011, 8);
  teil(schlauch, mat('#f08a3a', {roughness:.5}), 0, 0, 0, g);
  teil(new THREE.CylinderGeometry(.013, .013, .03, 12), mat('#f08a3a', {roughness:.5}), .07, .035, 0, g).rotation.z = Math.PI/2;   // Schlauchtülle am Brenner
  if (brennt){
    const flamme = new THREE.Group(); flamme.position.y = .28; g.add(flamme);
    const aussen = new THREE.Mesh(new THREE.ConeGeometry(.03, .2, 20, 1, true), new THREE.MeshBasicMaterial({color:'#5a78e8', transparent:true, opacity:.45, depthWrite:false, side:THREE.DoubleSide}));
    aussen.position.y = .1; flamme.add(aussen);
    const innen = new THREE.Mesh(new THREE.ConeGeometry(.016, .07, 16), new THREE.MeshBasicMaterial({color:'#2f8fe8', transparent:true, opacity:.75, depthWrite:false}));
    innen.position.y = .035; flamme.add(innen);
    const licht = new THREE.PointLight('#8aa8ff', .6, 1.2); licht.position.y = .1; flamme.add(licht);
    flammen.push(flamme);
  }
  return g;
}
const flammen = [];
function reagenzglas(farbe='#7fb6ff'){
  const g = new THREE.Group();
  const glas = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .16, 16, 1, true), new THREE.MeshPhysicalMaterial({color:'#eaf6ff', transparent:true, opacity:.35, roughness:.05, side:THREE.DoubleSide}));
  g.add(glas);
  const boden = new THREE.Mesh(new THREE.SphereGeometry(.014, 16, 8, 0, Math.PI*2, Math.PI/2, Math.PI/2), glas.material); boden.position.y = -.08; g.add(boden);
  const inhalt = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .05, 16), mat(farbe, {transparent:true, opacity:.8})); inhalt.position.y = -.055; g.add(inhalt);
  return g;
}
function becherglas(x, z, farbe){
  const g = new THREE.Group(); g.position.set(x, .93, z); scene.add(g);
  const glas = new THREE.Mesh(new THREE.CylinderGeometry(.06, .055, .13, 24, 1, true), new THREE.MeshPhysicalMaterial({color:'#eaf6ff', transparent:true, opacity:.3, roughness:.05, side:THREE.DoubleSide}));
  glas.position.y = .065; g.add(glas);
  teil(new THREE.CylinderGeometry(.053, .053, .06, 24), mat(farbe, {transparent:true, opacity:.75}), 0, .035, 0, g);
  return g;
}
function getraenkeflasche(x, z){
  const g = new THREE.Group(); g.position.set(x, .93, z); scene.add(g);
  const pet = new THREE.MeshPhysicalMaterial({color:'#d9f2e4', transparent:true, opacity:.45, roughness:.05});
  const k = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .2, 24), pet); k.position.y = .1; g.add(k);
  const hals = new THREE.Mesh(new THREE.CylinderGeometry(.015, .045, .07, 24), pet); hals.position.y = .235; g.add(hals);
  teil(new THREE.CylinderGeometry(.017, .017, .025, 16), mat('#2e7dd1'), 0, .28, 0, g);
  teil(new THREE.CylinderGeometry(.043, .043, .12, 24), mat('#cfe86a', {transparent:true, opacity:.7}), 0, .065, 0, g);
  const etikett = textTextur((c,w,h)=>{ c.fillStyle='#e43d30'; c.fillRect(0,0,w,h); c.fillStyle='#fff'; c.font='bold 46px sans-serif'; c.textAlign='center'; c.fillText('Limo', w/2, 60);
    c.fillStyle='#fff'; c.fillRect(w/2-60, 78, 120, 42); c.fillStyle='#111'; c.font='bold 26px sans-serif'; c.fillText('Säure!', w/2, 108); }, 256, 128);
  teil(new THREE.CylinderGeometry(.0465, .0465, .07, 24, 1, true), new THREE.MeshStandardMaterial({map:etikett}), 0, .15, 0, g);
  return g;
}

/* ---------- Menschen ----------
   Realistische Grundfiguren „Universal Base Characters“ von Quaternius (CC0), lokal in assets/modelle/menschen.
   Kleidung (Kittel, Hose, Schuhe) wird per Shader auf den Körper gelegt, Arme und Rumpf werden über die Knochen gestellt. */
const MOD = '../../assets/modelle/menschen/';
const lader = new GLTFLoader();
const texLader = new THREE.TextureLoader();
const texturen = {};
function textur(name){
  if (!texturen[name]){ const t = texLader.load(MOD + name); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; texturen[name] = t; }
  return texturen[name];
}
/* Modelle liegen als .json (glTF mit eingebettetem Puffer), weil die Vorschau keine .gltf/.bin ausliefert.
   Den eingebetteten Puffer dekodieren wir selbst und bauen daraus eine GLB im Speicher:
   so lädt der Browser keine data:-Adresse nach (die manche Umgebungen blockieren). */
async function modellLaden(name){
  const antwort = await fetch(MOD + name);
  if (!antwort.ok) throw new Error(name + ': ' + antwort.status);
  const gltf = await antwort.json();
  const uri = gltf.buffers[0].uri, b64 = uri.slice(uri.indexOf(',') + 1);
  const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  delete gltf.buffers[0].uri;
  const json = new TextEncoder().encode(JSON.stringify(gltf));
  const jl = (json.length + 3) & ~3, bl = (bin.length + 3) & ~3;
  const glb = new ArrayBuffer(12 + 8 + jl + 8 + bl), dv = new DataView(glb), u8 = new Uint8Array(glb);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, glb.byteLength, true);
  dv.setUint32(12, jl, true); dv.setUint32(16, 0x4E4F534A, true); u8.fill(0x20, 20, 20 + jl); u8.set(json, 20);
  dv.setUint32(20 + jl, bl, true); dv.setUint32(24 + jl, 0x004E4942, true); u8.set(bin, 28 + jl);
  return lader.parseAsync(glb, MOD);
}
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
/* Knochen so drehen, dass er (zu seinem Kindknochen hin) in die Weltrichtung „richtung“ zeigt */
function richte(knochen, kind, richtung){
  knochen.updateWorldMatrix(true, true);
  const aktuell = kind.getWorldPosition(v2).sub(knochen.getWorldPosition(v1)).normalize();
  const dreh = q1.setFromUnitVectors(aktuell, richtung.clone().normalize());
  const welt = dreh.multiply(knochen.getWorldQuaternion(q2));
  const eltern = knochen.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
  knochen.quaternion.copy(eltern.multiply(welt));
  knochen.updateWorldMatrix(false, true);
}
function drehe(knochen, achse, winkel){
  knochen.updateWorldMatrix(true, true);
  const welt = new THREE.Quaternion().setFromAxisAngle(achse, winkel).multiply(knochen.getWorldQuaternion(q2));
  const eltern = knochen.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
  knochen.quaternion.copy(eltern.multiply(welt));
  knochen.updateWorldMatrix(false, true);
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* Unterkleidung auf dem Körper (T-Shirt, Hose, Schuhe) per Shader, Bereiche nach der Ruhehaltung (T-Pose).
   Der Kittel ist ein eigenes, weites Kleidungsstück (siehe kittelBauen). */
function kleiden(material, g){
  material.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, {
      uHemd:{value:new THREE.Color(g.shirt)}, uHose:{value:new THREE.Color(g.hose)}, uSchuh:{value:new THREE.Color(g.schuh)},
      uHals:{value:g.hals}, uHuefte:{value:g.huefte}, uKnoechel:{value:g.knoechel}, uHand:{value:g.hand}
    });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRuhe;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRuhe = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vRuhe;
        uniform vec3 uHemd; uniform vec3 uHose; uniform vec3 uSchuh;
        uniform float uHals; uniform float uHuefte; uniform float uKnoechel; uniform float uHand;
        float stoffArt(){
          if (abs(vRuhe.x) >= uHand || vRuhe.y >= uHals + smoothstep(0.05, 0.13, abs(vRuhe.x)) * 0.1) return 0.0; // Haut
          if (vRuhe.y < uKnoechel) return 3.0;   // Schuhe
          if (vRuhe.y < uHuefte) return 2.0;     // Hose
          return 1.0;                            // T-Shirt
        }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        float art = stoffArt();
        // unter dem Kittel: nur vorn am Ausschnitt sieht man das T-Shirt, sonst kittelweiß (falls der Körper durchdrückt)
        vec3 hemd = (vRuhe.z > 0.0 && abs(vRuhe.x) < 0.13 && vRuhe.y > uHuefte) ? uHemd : vec3(0.92, 0.93, 0.9);
        if (art > 0.5) diffuseColor.rgb = art < 1.5 ? hemd : art < 2.5 ? uHose : uSchuh;`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (stoffArt() > 0.5) normal = nonPerturbedNormal;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (stoffArt() > 0.5) roughnessFactor = 0.9;');
  };
  material.customProgramCacheKey = () => 'kleidung';
}

/* Laborkittel: ein eigenes, weit geschnittenes Kleidungsstück aus Ringen.
   Die Weite jeder Höhe wird am Körper gemessen; unterhalb der Brust fällt der Kittel gerade,
   unter der Hüfte wird er zum Schoß bis übers Knie. Ärmel sind weite Rohre entlang der Armknochen.
   Der Kittel hängt (über Gewichte) am selben Skelett wie der Körper und bewegt sich mit. */
const KITTEL = new THREE.MeshStandardMaterial({color:'#f6f7f4', roughness:.92, side:THREE.DoubleSide});
function kittelBauen(body, g, lokal){
  const geo = body.geometry, pos = geo.attributes.position, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
  const knochen = body.skeleton.bones, nr = name => knochen.findIndex(b => b.name === name);
  const namen = knochen.map(b => b.name);
  // Körper vermessen: Rumpf je Höhenscheibe, Arm je Scheibe entlang x
  const SCH = .02, y0 = g.knie - .1, rumpf = [], arm = {};
  for (let i = 0; i < pos.count; i++){
    let best = 0, bi = 0;
    for (let j = 0; j < 4; j++){ const w = sw.getComponent(i, j); if (w > best){ best = w; bi = si.getComponent(i, j); } }
    const name = namen[bi] || '', x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (/spine|clavicle|pelvis|neck/.test(name) && y > g.huefte - .05 && y < g.hals + .06){
      const k = Math.floor((y - y0) / SCH), r = rumpf[k] || (rumpf[k] = {a:0, zmin:9, zmax:-9});
      r.a = Math.max(r.a, Math.abs(x)); r.zmin = Math.min(r.zmin, z); r.zmax = Math.max(r.zmax, z);
    }
    if (/upperarm|lowerarm/.test(name) && x > 0){            // linker Arm genügt (symmetrisch)
      const k = Math.round(x / SCH), r = arm[k] || (arm[k] = {pts:[]}); r.pts.push(y, z);
    }
  }
  const kH = Math.floor((g.huefte - y0) / SCH), kO = Math.floor((g.hals + .04 - y0) / SCH), kB = Math.floor((g.brust - y0) / SCH);
  const mittel = (feld, k) => { let su = 0, c = 0; for (let d = -2; d <= 2; d++){ const r = rumpf[k + d]; if (r){ su += feld(r); c++; } } return c ? su / c : 0; };
  const A = [], B = [], Z = [];
  for (let k = kH; k <= kO; k++){ A[k] = mittel(r => r.a, k); B[k] = mittel(r => (r.zmax - r.zmin) / 2, k); Z[k] = mittel(r => (r.zmin + r.zmax) / 2, k); }
  let aMax = 0, bMax = 0;
  for (let k = kH; k <= kB; k++){ aMax = Math.max(aMax, A[k]); bMax = Math.max(bMax, B[k]); }
  for (let k = kH; k <= kB; k++){ A[k] = aMax; B[k] = bMax; }   // gerade fallend
  const zUnten = Z[kH + 1];
  // Ringform für Höhe y: Halbachsen a, b und Mitte zm
  function ring(y){
    if (y <= g.huefte){
      const t = (g.huefte - y) / (g.huefte - g.knie);           // 0 an der Hüfte, 1 am Knie
      return {a:(aMax + .035) * (1 + .1 * t), b:(bMax + .04) * (1 + .12 * t), zm:zUnten};
    }
    const k = Math.min(kO, Math.max(kH, Math.floor((y - y0) / SCH)));
    const zu = Math.max(0, Math.min(1, (g.hals - y) / .07));                 // am Kragen enger
    return {a:A[k] + .03 + .008 * zu, b:B[k] + .032 + .01 * zu, zm:Z[k]};
  }
  // Öffnung vorne: V-Ausschnitt oben, geschlossen in der Mitte, Schlitz unten
  const offen = y => y > g.hals - .14 ? .05 + (y - (g.hals - .14)) / .14 * .6 : y < g.huefte - .02 ? .14 : 0;
  // Rumpfknochen nach Höhe für die Gewichte
  const ketten = ['pelvis', 'spine_01', 'spine_02', 'spine_03'].map(n => ({i:nr(n), y:lokal(n).y}));
  function rumpfGewicht(y){
    if (y <= ketten[0].y) return [[ketten[0].i, 1]];
    for (let j = 0; j < ketten.length - 1; j++){
      const u = ketten[j], o = ketten[j+1];
      if (y <= o.y){ const t = (y - u.y) / (o.y - u.y); return [[u.i, 1 - t], [o.i, t]]; }
    }
    return [[ketten[ketten.length - 1].i, 1]];
  }
  const P = [], SI = [], SW = [], IDX = [];
  const ecke = (x, y, z, gew) => { P.push(x, y, z); const ii = [0,0,0,0], ww = [0,0,0,0]; gew.forEach(([i, w], j) => { ii[j] = i; ww[j] = w; }); SI.push(...ii); SW.push(...ww); return P.length / 3 - 1; };
  const SEG = 48;
  // Rumpf und Schoß
  const ringe = [];
  for (let y = g.knie + .04; y <= g.hals + .041; y += .02) ringe.push(y);
  ringe.forEach((y, r) => {
    const {a, b, zm} = ring(y), o = offen(y);
    for (let s = 0; s <= SEG; s++){
      const phi = o + (Math.PI * 2 - 2 * o) * s / SEG;
      const x = Math.sin(phi) * a;
      let gew = rumpfGewicht(y);
      // Schulterpartie folgt teilweise dem Oberarm, damit beim Armheben nichts durchschaut
      const schulter = y > g.brust ? Math.min(1, (y - g.brust) / .08) * Math.max(0, (Math.abs(x) / a - .55) / .45) * .45 : 0;
      if (schulter > 0) gew = [...gew.map(([i, w]) => [i, w * (1 - schulter)]), [nr(x > 0 ? 'upperarm_l' : 'upperarm_r'), schulter]];
      ecke(x, y, zm + Math.cos(phi) * b, gew);
    }
    if (r) for (let s = 0; s < SEG; s++){
      const u = (r - 1) * (SEG + 1) + s, v = r * (SEG + 1) + s;
      IDX.push(u, u + 1, v, u + 1, v + 1, v);
    }
  });
  // Ärmel (beide Seiten), Ringe entlang x in der T-Pose
  const ellbogenX = Math.abs(lokal('lowerarm_l').x), schulterX = g.schulter - .03, endeX = g.manschette;
  const armRing = x => {
    const r = arm[Math.round(x / SCH)] || arm[Math.round(x / SCH) - 1] || {pts:[]};
    let my = 0, mz = 0, n = r.pts.length / 2; for (let i = 0; i < r.pts.length; i += 2){ my += r.pts[i]; mz += r.pts[i+1]; }
    my /= n || 1; mz /= n || 1; let rad = 0; for (let i = 0; i < r.pts.length; i += 2) rad = Math.max(rad, Math.hypot(r.pts[i] - my, r.pts[i+1] - mz));
    return {y:my, z:mz, r:rad};
  };
  // Mittellinie und Radius glätten
  const AS = 24, aring = [];
  for (let j = 0; j <= AS; j++){ const x = schulterX + (endeX - schulterX) * j / AS; aring.push({x, ...armRing(x)}); }
  const gl = aring.map((_, j) => { let y = 0, z = 0, r = 0, c = 0; for (let d = -2; d <= 2; d++){ const q = aring[j + d]; if (q && q.r){ y += q.y; z += q.z; r += q.r; c++; } } return {y:y / c, z:z / c, r:r / c}; });
  const R0 = gl[2].r;
  for (const seite of [1, -1]){
    const ob = nr(seite > 0 ? 'upperarm_l' : 'upperarm_r'), un = nr(seite > 0 ? 'lowerarm_l' : 'lowerarm_r'), sp = nr('spine_03');
    const start = P.length / 3;
    aring.forEach((q, j) => {
      const t = j / AS, grenze = .088 - .022 * t, rad = j >= AS - 1 ? gl[j].r + .012 : Math.min(Math.max(gl[j].r, R0 * .75) + .02, Math.max(grenze, gl[j].r + .012));
      const e = (q.x - (ellbogenX - .07)) / .14, w = Math.min(1, Math.max(0, e));
      const gew = j === 0 ? [[ob, .6], [sp, .4]] : [[ob, 1 - w], [un, w]];
      for (let s = 0; s <= 24; s++){
        const phi = Math.PI * 2 * s / 24;
        ecke(seite * q.x, gl[j].y + Math.cos(phi) * rad, gl[j].z + Math.sin(phi) * rad, gew);
      }
      if (j) for (let s = 0; s < 24; s++){
        const u = start + (j - 1) * 25 + s, v = start + j * 25 + s;
        IDX.push(u, u + 1, v, u + 1, v + 1, v);
      }
    });
  }
  const kg = new THREE.BufferGeometry();
  kg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  kg.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4));
  kg.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4));
  kg.setIndex(IDX); kg.computeVertexNormals();
  const kittel = new THREE.SkinnedMesh(kg, KITTEL);
  kittel.position.copy(body.position); kittel.quaternion.copy(body.quaternion); kittel.scale.copy(body.scale);
  body.parent.add(kittel); kittel.bind(body.skeleton, body.bindMatrix); (window.KIT = window.KIT || []).push(kittel);
  kittel.castShadow = kittel.receiveShadow = true; kittel.frustumCulled = false;
  // Punkt auf der Kitteloberfläche (für Knöpfe, Taschen, Revers)
  return (y, phi, plus = .003) => { const {a, b, zm} = ring(y); return V(Math.sin(phi) * (a + plus), y, zm + Math.cos(phi) * (b + plus)); };
}

/* Vollsichtschutzbrille: gebogene Scheibe, weicher Rahmen ringsum, Lüftungsventile, breites Gummiband */
const BRILLE = {
  rahmen: new THREE.MeshStandardMaterial({color:'#3d6fb0', roughness:.55}),
  dunkel: new THREE.MeshStandardMaterial({color:'#24364f', roughness:.6}),
  band:   new THREE.MeshStandardMaterial({color:'#1f2b3a', roughness:.85, side:THREE.DoubleSide}),
  glas:   new THREE.MeshPhysicalMaterial({color:'#e9f6ff', transparent:true, opacity:.28, roughness:.04, metalness:0, clearcoat:1, side:THREE.DoubleSide, depthWrite:false})
};
function schutzbrille(kopf, mitte, drehung, S){
  const g = new THREE.Group(); g.position.copy(mitte); g.quaternion.copy(drehung); g.scale.setScalar(S);
  const R = .088, H = .052, BOGEN = 2.3, mz = -R + .028;                          // Scheibe liegt ca. 2,8 cm vor den Augen
  const zyl = (r, h, bogen, m) => { const z = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40, 1, true, -bogen/2, bogen), m); z.position.z = mz; g.add(z); return z; };
  zyl(R, H, BOGEN, BRILLE.glas).renderOrder = 2;
  // Rahmen: oben und unten ein Wulst, an den Seiten breite Rahmenteile mit Ventilen
  for (const yy of [H/2, -H/2]){
    const w = new THREE.Mesh(new THREE.TorusGeometry(R + .002, .0055, 8, 40, BOGEN + .5), BRILLE.rahmen);
    w.rotation.x = Math.PI/2; w.rotation.z = Math.PI/2 - (BOGEN + .5)/2; w.position.set(0, yy, mz); g.add(w);
  }
  for (const s of [-1, 1]){
    const seite = new THREE.Mesh(new THREE.CylinderGeometry(R + .002, R + .002, H + .008, 10, 1, true, s > 0 ? BOGEN/2 : -BOGEN/2 - .25, .25), BRILLE.rahmen);
    seite.position.z = mz; g.add(seite);
    for (let v = 0; v < 3; v++){                                                     // Lüftungsventile
      const wnk = s * (BOGEN/2 + .12), ventil = new THREE.Mesh(new THREE.CylinderGeometry(.0045, .0045, .006, 10), BRILLE.dunkel);
      ventil.position.set(Math.sin(wnk) * (R + .005), -.014 + v * .014, mz + Math.cos(wnk) * (R + .005));
      ventil.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.sin(wnk), 0, Math.cos(wnk))); g.add(ventil);
    }
  }
  // Nasenausschnitt angedeutet: weicher Steg über der Nase
  const steg = new THREE.Mesh(new THREE.TorusGeometry(.013, .004, 8, 16, Math.PI), BRILLE.rahmen);
  steg.position.set(0, -H/2 + .003, mz + R + .002); g.add(steg);
  // Gummiband um den Hinterkopf
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.093, .096, .022, 40, 1, true, BOGEN/2 + .2, Math.PI * 2 - BOGEN - .4), BRILLE.band);
  band.position.set(0, .006, -.055); band.scale.set(1.02, 1, 1.12); g.add(band);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  kopf.attach(g);
  return g;
}

/* Zweigelenk-IK für einen Arm: Handgelenk an den Zielpunkt (Welt), Ellbogen in Richtung „hinweis“ */
function greife(k, s, ziel, hinweis){
  const ober = k('upperarm_' + s), unter = k('lowerarm_' + s), hand = k('hand_' + s);
  ober.updateWorldMatrix(true, true);
  const S0 = ober.getWorldPosition(new THREE.Vector3()), E0 = unter.getWorldPosition(new THREE.Vector3()), H0 = hand.getWorldPosition(new THREE.Vector3());
  const l1 = S0.distanceTo(E0), l2 = E0.distanceTo(H0);
  const d = ziel.clone().sub(S0), dist = Math.min(d.length(), (l1 + l2) * .995), dir = d.normalize();
  const cosA = (l1*l1 + dist*dist - l2*l2) / (2 * l1 * dist), sinA = Math.sqrt(Math.max(0, 1 - cosA*cosA));
  const senk = hinweis.clone().sub(dir.clone().multiplyScalar(hinweis.dot(dir))).normalize();
  const E = S0.clone().add(dir.clone().multiplyScalar(cosA * l1)).add(senk.multiplyScalar(sinA * l1));
  richte(ober, unter, E.clone().sub(S0));
  const Z = S0.clone().add(dir.multiplyScalar(dist));
  richte(unter, hand, Z.sub(unter.getWorldPosition(new THREE.Vector3())));
}

async function menschenLaden(){
  const [mann, frau, haare] = await Promise.all([
    modellLaden('mann.json'), modellLaden('frau.json'),
    Promise.all(['hair_long', 'hair_buns', 'hair_simpleparted', 'hair_buzzed'].map(h => modellLaden(h + '.json')))
  ]);
  const HAARE = {offen:haare[0], dutt:haare[1], scheitel:haare[2], kurz:haare[3]};
  const STOFF2 = new THREE.MeshStandardMaterial({color:'#e9ebe6', roughness:.92, side:THREE.DoubleSide});
  const KNOPF = mat('#d9dcd6', {roughness:.4});

  function person(o){
    const vorlage = o.frau ? frau : mann;
    const p = SkeletonUtils.clone(vorlage.scene);
    const S = o.gross || .86;             // Jugendliche ca. 1,55 m; Lehrkraft gross: 1
    p.scale.setScalar(S); p.position.set(o.x, 0, o.z ?? -.8); p.rotation.y = o.dreh || 0;
    scene.add(p); p.updateMatrixWorld(true);
    const k = n => p.getObjectByName(n);
    const lokal = n => p.worldToLocal(k(n).getWorldPosition(new THREE.Vector3()));   // Modellmaße in der Ruhehaltung
    const g = {hals:lokal('neck_01').y - .015, huefte:lokal('pelvis').y + .04, brust:lokal('spine_03').y + .03, knoechel:lokal('foot_l').y + .02,
               knie:lokal('calf_l').y, hand:Math.abs(lokal('hand_l').x) - .03, schulter:Math.abs(lokal('upperarm_l').x),
               shirt:o.shirt, hose:o.hose || '#2e3a52', schuh:o.schuh || '#e8e8e6'};
    g.manschette = g.hand - .02;
    let body;
    p.traverse(m => {
      if (!m.isMesh) return;
      m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
      m.material = m.material.clone();
      if (/Superhero/i.test(m.material.name)){ m.material.map = textur(o.haut); kleiden(m.material, g); body = m; }
      if (/Hair/i.test(m.material.name)) m.material.color.set(o.haarfarbe);   // Augenbrauen
    });
    // Laborkittel und seine Teile (in Modellmaßen, dann an die Knochen gehängt)
    const auf = kittelBauen(body, g, lokal);
    const anKnochen = (mesh, kn) => { p.add(mesh); mesh.updateMatrixWorld(true); k(kn).attach(mesh); mesh.castShadow = true; return mesh; };
    const flach = (mesh, y, phi) => { mesh.position.copy(auf(y, phi)); mesh.rotation.y = phi; return mesh; };
    for (let i = 0; i < 5; i++){                                  // Knöpfe
      const y = g.hals - .23 - i * .1, kn = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .006, 14), KNOPF);
      flach(kn, y, 0).position.x = .012; kn.rotateX(Math.PI/2);
      anKnochen(kn, y > g.brust ? 'spine_03' : y > g.huefte ? 'spine_01' : 'pelvis');
    }
    for (const s of [-1, 1]){                                     // Seitentaschen
      const t = flach(new THREE.Mesh(new THREE.BoxGeometry(.13, .14, .005), STOFF2), g.huefte - .12, s * .8); anKnochen(t, 'pelvis');
      const rand = flach(new THREE.Mesh(new THREE.BoxGeometry(.135, .014, .008), KITTEL), g.huefte - .055, s * .8); rand.position.add(V(0, 0, 0)); anKnochen(rand, 'pelvis');
    }
    {                                                             // Brusttasche mit Stift
      const y = g.brust - .01, bt = flach(new THREE.Mesh(new THREE.BoxGeometry(.085, .095, .005), STOFF2), y, .5); anKnochen(bt, 'spine_03');
      const st = new THREE.Mesh(new THREE.CylinderGeometry(.0045, .0045, .11, 8), mat('#2a5db0')); st.position.copy(auf(y + .04, .44, .008)); anKnochen(st, 'spine_03');
    }
    for (const s of [-1, 1]){                                     // Revers entlang der V-Kanten
      const ya = g.hals - .135, yb = g.hals - .005;
      const a = auf(ya, s * .1, .004), b = auf(yb, s * .64, .004), l = a.distanceTo(b);
      const rv = new THREE.Mesh(new THREE.BoxGeometry(.045, l, .006), STOFF2);
      rv.position.copy(a).add(b).multiplyScalar(.5); rv.position.x += s * .016;
      rv.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); rv.rotateY(s * .5);
      anKnochen(rv, 'spine_03');
    }
    // Haare am Kopf befestigen (in der Ruhehaltung modelliert)
    const kopf = k('Head');
    if (o.haar){
      const h = HAARE[o.haar].scene.clone(true);
      h.traverse(m => { if (m.isMesh){ m.material = m.material.clone(); m.material.color.set(o.haarfarbe); m.castShadow = true; } });
      p.add(h); h.updateMatrixWorld(true); kopf.attach(h);
    }
    // Schutzbrille vor die Augen
    if (o.brille){
      const box = new THREE.Box3().setFromObject(k('Eyes'));
      schutzbrille(kopf, box.getCenter(new THREE.Vector3()), p.getWorldQuaternion(new THREE.Quaternion()), S);
    }
    // Jugendliche Proportionen: Kopf im Verhältnis größer, Schultern schmaler
    if (!o.erwachsen){
      kopf.scale.setScalar(1.1);
      for (const s of ['l', 'r']) k('clavicle_' + s).scale.setScalar(.92);
      k('spine_03').scale.set(.94, 1, .9);
      k('spine_02').scale.set(.95, 1, .92);
    }
    // Körperhaltung: Achsen im Bezug zur Person
    const quer = V(1, 0, 0).applyQuaternion(p.quaternion), hoch = V(0, 1, 0);
    const person = {p, k, S,
      beuge: (n, w) => { drehe(k(n), quer, w); },        // nach vorn neigen
      wende: (n, w) => { drehe(k(n), hoch, w); },        // zur Seite drehen
      neige: (n, w) => { drehe(k(n), V(0, 0, 1).applyQuaternion(p.quaternion), w); },
      greife: (s, ziel, hinweis) => greife(k, s, ziel, hinweis),
      welt: (x, y, z) => p.localToWorld(V(x, y, z).divideScalar(1)),   // Punkt im Personenraum (Modellmaße × S)
      pos: n => k(n).getWorldPosition(new THREE.Vector3())
    };
    // entspannte Grundhaltung: Arme hängen leicht angewinkelt
    for (const s of ['l', 'r']){
      const sx = s === 'l' ? 1 : -1;
      richte(k('upperarm_' + s), k('lowerarm_' + s), V(.12 * sx, -1, .05).applyQuaternion(p.quaternion));
      richte(k('lowerarm_' + s), k('hand_' + s), V(.05 * sx, -1, .35).applyQuaternion(p.quaternion));
    }
    if (o.haltung) o.haltung(person);
    p.updateMatrixWorld(true);
    return person;
  }
  const RAUS_L = V(1, -1.2, -.6), RAUS_R = V(-1, -1.2, -.6);       // Ellbogen zeigen nach außen-unten-hinten

  /* Lehrkraft schreibt an der Tafel die Regeln an */
  const kreide = teil(new THREE.CylinderGeometry(.006, .006, .06, 8), mat('#f4f4ee'));
  person({x:-1.72, z:-2.4, dreh:2.6, gross:1, erwachsen:true, haut:'haut_m_hell.jpg', haar:'kurz', haarfarbe:'#6d6a66', brille:false, shirt:'#5a6b7d', hose:'#2b2f36', schuh:'#3a2a1f',
    haltung:q => {
      q.wende('spine_03', .15); q.beuge('Head', -.12);
      q.greife('r', V(-1.28, 1.6, -2.83), V(-.2, -1, .3));
      q.greife('l', q.pos('spine_01').add(V(.12, -.15, .12)), V(1, -1, 0));
      kreide.position.copy(q.pos('hand_r')).add(V(.03, .05, -.03)); kreide.rotation.set(.6, 0, -.4);
    }});

  /* Lea schreibt das Protokoll (Fehler: offene lange Haare) */
  const heft = new THREE.Group(); heft.position.set(-1.92, .93, -.36); heft.rotation.y = .15; scene.add(heft);
  const heftSeite = textTextur((c, w, h) => { c.fillStyle = '#fbfbf6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a9c4de'; for (let x = 0; x < w; x += 12){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 12){ c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = '#23324a'; c.font = 'bold 15px sans-serif'; c.fillText('Versuchsprotokoll', 10, 22); c.font = '12px sans-serif'; c.fillText('Versuchsfrage: ...', 10, 46); c.fillText('Vermutung: ...', 10, 70); c.fillText('Durchführung:', 10, 94); }, 256, 180);
  teil(new THREE.BoxGeometry(.3, .006, .21), mat('#3667a8'), 0, .003, 0, heft);
  teil(new THREE.PlaneGeometry(.29, .2), new THREE.MeshStandardMaterial({map:heftSeite, roughness:.9}), 0, .0065, 0, heft).rotation.x = -Math.PI/2;
  const stift = teil(new THREE.CylinderGeometry(.004, .004, .14, 8), mat('#d24a3a'));
  const lea = person({x:-1.9, frau:true, haut:'haut_w_hell.jpg', haar:'offen', haarfarbe:'#6b3f1f', brille:true, shirt:'#c2456b',
    haltung:q => {
      q.beuge('spine_01', .18); q.beuge('spine_03', .12); q.beuge('Head', .4); q.neige('Head', -.1);
      q.greife('r', V(-1.95, .99, -.44), RAUS_R);
      q.greife('l', V(-1.72, .97, -.44), RAUS_L);
      stift.position.copy(q.pos('hand_r')).add(V(.0, -.01, .06)); stift.rotation.set(1.1, 0, .3);
    }});
  alsFehler(lea.p, 'haare');

  /* Tom zündet den Brenner mit einem Streichholz an und dreht den Gashahn auf (Fehler: keine Schutzbrille) */
  const tomBrenner = brenner(-.95, -.3, false);
  const holz = new THREE.Group(); scene.add(holz);
  teil(new THREE.CylinderGeometry(.0025, .0025, .07, 6), mat('#e4c89a'), 0, 0, 0, holz);
  teil(new THREE.SphereGeometry(.005, 8, 6), mat('#7a2a1a'), 0, .036, 0, holz);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(.01, .035, 12), new THREE.MeshBasicMaterial({color:'#ffb347', transparent:true, opacity:.85, blending:THREE.AdditiveBlending, depthWrite:false}));
  fl.position.y = .055; holz.add(fl); flammen.push(fl);
  const tom = person({x:-.95, haut:'haut_m_hell.jpg', haar:'scheitel', haarfarbe:'#2a1d14', brille:false, shirt:'#3a8f5c', hose:'#3b3b40',
    haltung:q => {
      q.beuge('spine_01', .12); q.beuge('Head', .35); q.wende('Head', .1);
      q.greife('r', V(-1.0, 1.17, -.42), RAUS_R);
      q.greife('l', V(-.71, 1.09, -.48), RAUS_L);
      holz.position.copy(q.pos('hand_r')).add(V(.035, .03, .07)); holz.rotation.set(.9, 0, -.5);
    }});
  alsFehler(tom.p, 'brille');

  /* Mia erhitzt ein Reagenzglas mit der Holzklammer, die Öffnung zeigt auf Tom (Fehler) */
  const rg = reagenzglas('#9fd0ff'); rg.scale.setScalar(1.3);
  rg.position.set(-.02, 1.33, -.3); rg.rotation.z = 1.05; scene.add(rg);
  brenner(-.02, -.3, true);
  const mia = person({x:.05, frau:true, haut:'haut_w_hell.jpg', haar:'dutt', haarfarbe:'#d4b06a', brille:true, shirt:'#7b4bb7',
    haltung:q => {
      q.beuge('spine_01', .1); q.beuge('Head', .3); q.wende('Head', -.2);
      q.greife('l', V(.16, 1.2, -.46), RAUS_L);
      q.greife('r', V(-.12, .97, -.48), RAUS_R);
      // Holzklammer von der Hand zum Reagenzglas
      const a = q.pos('hand_l').add(V(-.02, .03, .05)), b = rg.position.clone();
      const kl = new THREE.Group(); kl.position.copy(a).add(b).multiplyScalar(.5); kl.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); scene.add(kl);
      const l = a.distanceTo(b);
      teil(new THREE.BoxGeometry(.016, l, .008), mat('#c58f52'), 0, 0, .006, kl);
      teil(new THREE.BoxGeometry(.016, l, .008), mat('#b57f45'), 0, 0, -.006, kl);
      teil(new THREE.TorusGeometry(.009, .0025, 6, 14), mat('#9aa0a6', {metalness:.8, roughness:.3}), 0, -l * .15, 0, kl).rotation.y = Math.PI/2;
      alsFehler(kl, 'reagenzglas');
    }});
  alsFehler(rg, 'reagenzglas');

  /* Ben beißt in ein Pausenbrot (Fehler: Essen im Chemieraum) */
  const brot = new THREE.Group(); scene.add(brot);
  teil(new THREE.BoxGeometry(.11, .022, .09), mat('#d9a35d'), 0, .02, 0, brot);
  teil(new THREE.BoxGeometry(.115, .012, .095), mat('#6fbf4a'), 0, 0, 0, brot);
  teil(new THREE.BoxGeometry(.11, .01, .09), mat('#e06a6a'), 0, -.01, 0, brot);
  teil(new THREE.BoxGeometry(.11, .022, .09), mat('#d9a35d'), 0, -.03, 0, brot);
  const ben = person({x:.98, haut:'haut_m_dunkel.jpg', haar:'kurz', haarfarbe:'#151010', brille:true, shirt:'#d0892c',
    haltung:q => {
      q.beuge('Head', -.05); q.wende('Head', .15);
      const mund = q.pos('Head').add(V(0, .03, .13));
      q.greife('l', mund.clone().add(V(.04, -.09, .05)), V(.6, -1, 0));
      q.greife('r', V(.82, .97, -.46), RAUS_R);
      brot.position.copy(mund).add(V(.01, -.035, .045)); brot.rotation.set(-.2, .3, 1.2);
    }});
  alsFehler(brot, 'essen'); alsFehler(ben.p, 'essen');

  /* Ida hält das Becherglas direkt unter die Nase (Fehler: direkt riechen) */
  const becher = new THREE.Group(); scene.add(becher);
  {
    const glas = new THREE.Mesh(new THREE.CylinderGeometry(.045, .042, .1, 24, 1, true), new THREE.MeshPhysicalMaterial({color:'#eaf6ff', transparent:true, opacity:.3, roughness:.05, side:THREE.DoubleSide}));
    becher.add(glas);
    teil(new THREE.CylinderGeometry(.04, .04, .045, 24), mat('#f2e27a', {transparent:true, opacity:.8}), 0, -.025, 0, becher);
    teil(new THREE.TorusGeometry(.046, .003, 6, 24), glas.material, 0, .05, 0, becher).rotation.x = Math.PI/2;
  }
  const ida = person({x:1.92, frau:true, haut:'haut_w_dunkel.jpg', haar:'dutt', haarfarbe:'#1c1410', brille:true, shirt:'#2f8f8f', hose:'#4a3b2c',
    haltung:q => {
      q.beuge('spine_01', .08); q.beuge('Head', .3);
      const nase = q.pos('Head').add(V(0, .02, .1));
      becher.position.copy(nase).add(V(0, -.1, .07));
      q.greife('r', becher.position.clone().add(V(-.05, -.02, -.01)), V(-1, -.6, -.3));
      q.greife('l', V(2.08, .97, -.46), RAUS_L);
    }});
  alsFehler(ida.p, 'riechen'); alsFehler(becher, 'riechen');
  window.FERTIG = 1;
}
menschenLaden().catch(e => { console.error(e); const m = document.getElementById('l3-meldung'); m.textContent = 'Die Figuren konnten nicht geladen werden: ' + e.message; });

// Auf dem Tisch
alsFehler(getraenkeflasche(.45, .15), 'flasche');
const einsam = brenner(2.05, .25, true); alsFehler(einsam, 'allein');
becherglas(-1.45, .2, '#9fd0ff');
const staender = new THREE.Group(); staender.position.set(-2.0, .93, .15); scene.add(staender);
teil(new THREE.BoxGeometry(.36, .03, .1), mat('#b0793f'), 0, .1, 0, staender);
teil(new THREE.BoxGeometry(.36, .02, .1), mat('#b0793f'), 0, .01, 0, staender);
for (let i = 0; i < 4; i++){ const r = reagenzglas(['#ffb36b','#9fd0ff','#b6f08a','#f7a6c9'][i]); r.position.set(-.13 + i*.087, .09, 0); staender.add(r); }

// Laborstühle: grünes Metallgestell, graue Sitzschale
function stuhl(x, z, dreh){
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = dreh; scene.add(g);
  const rohr = mat('#2f7a4f', {metalness:.4, roughness:.45}), schale = mat('#d4d7d8', {roughness:.6});
  teil(new THREE.BoxGeometry(.42, .035, .4), schale, 0, .47, 0, g);
  const lehne = teil(new THREE.BoxGeometry(.4, .24, .025), schale, 0, .74, -.2, g); lehne.rotation.x = -.12;
  for (const sx of [-.18, .18]){
    teil(new THREE.CylinderGeometry(.012, .012, .3, 8), rohr, sx, .73, -.19, g);                // Lehnenrohr
    for (const sz of [-.17, .17]){ const b = teil(new THREE.CylinderGeometry(.012, .012, .46, 8), rohr, sx, .23, sz, g); b.rotation.x = sz > 0 ? -.08 : .08; }
    teil(new THREE.CylinderGeometry(.012, .012, .36, 8), rohr, sx, .012, 0, g).rotation.x = Math.PI/2;   // Kufe
  }
  return g;
}
[[-1.95, -1.5, .15], [-.9, -1.55, -.1], [.05, -1.45, .05], [1.0, -1.5, -.15], [1.95, -1.48, .1]].forEach(([x, z, d]) => stuhl(x, z, d));
[[-1.6, .95, .1], [-.45, 1.0, -.08], [1.6, .9, .15]].forEach(([x, z, d]) => stuhl(x, z, d));
// Lehrerpult mit gefliester Platte und Gasanschluss
{
  const pult = new THREE.Group(); pult.position.set(-3.75, 0, -2.05); scene.add(pult);
  teil(new THREE.BoxGeometry(1.6, .88, .75), mat('#eceee4'), 0, .44, 0, pult);
  const fliese = textTextur((c, w, h) => { c.fillStyle = '#e9ead8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b9bba6'; c.lineWidth = 3; for (let i = 0; i <= w; i += 32){ c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); } for (let i = 0; i <= h; i += 32){ c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }, 512, 256);
  teil(new THREE.BoxGeometry(1.68, .05, .8), new THREE.MeshStandardMaterial({map:fliese, roughness:.4}), 0, .905, 0, pult);
  teil(new THREE.BoxGeometry(.4, .3, .02), mat('#2b2f36'), .3, 1.08, -.1, pult).rotation.x = -.25;            // aufgeklappter Laptop
  teil(new THREE.BoxGeometry(.4, .02, .28), mat('#3a3f47'), .3, .94, .05, pult);
  teil(new THREE.BoxGeometry(.22, .03, .3), mat('#a33b2b'), -.4, .945, .1, pult);                            // Klassenbuch
}

// Schultasche im Gang vor dem Tisch
const tasche = new THREE.Group(); tasche.position.set(.9, 0, 1.15); tasche.rotation.y = .4; scene.add(tasche);
teil(new THREE.BoxGeometry(.42, .38, .2), mat('#2c5d9e', {roughness:.8}), 0, .19, 0, tasche);
teil(new THREE.BoxGeometry(.3, .18, .06), mat('#3b74bf', {roughness:.8}), 0, .14, .12, tasche);
teil(new THREE.TorusGeometry(.1, .015, 8, 20, Math.PI), mat('#1b1b1b'), 0, .38, 0, tasche);
teil(new THREE.BoxGeometry(.06, .06, .01), mat('#ffd23f'), .12, .26, .105, tasche);
alsFehler(tasche, 'tasche');

/* ---------- Spiel ---------- */
const gefunden = new Set();
const meldung = document.getElementById('l3-meldung');
const zaehler = document.getElementById('l3-zaehler');
const liste = document.getElementById('l3-liste');
const ANZ = Object.keys(FEHLER).length;
function anzeigen(){
  zaehler.textContent = `${gefunden.size} von ${ANZ} Fehlern gefunden`;
  liste.innerHTML = [...gefunden].map(id => `<li><strong>${FEHLER[id].titel}.</strong> ${FEHLER[id].regel}</li>`).join('');
}
const markierungen = [];
function markieren(obj){
  const box = new THREE.Box3().setFromObject(obj), mitte = box.getCenter(new THREE.Vector3()), gr = box.getSize(new THREE.Vector3());
  const r = Math.max(.12, Math.max(gr.x, gr.y, gr.z) * .65);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, .012, 8, 48), new THREE.MeshBasicMaterial({color:'#1e9e52', depthTest:false, transparent:true}));
  ring.position.copy(mitte); ring.renderOrder = 10; scene.add(ring); markierungen.push(ring);
}
const ray = new THREE.Raycaster(), zeiger = new THREE.Vector2();
let start = null;
renderer.domElement.addEventListener('pointerdown', e => { start = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!start || Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 6) return;   // war Drehen, kein Tippen
  const r = renderer.domElement.getBoundingClientRect();
  zeiger.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(zeiger, camera);
  const treffer = ray.intersectObjects(fehlerTeile, true)[0];
  if (!treffer){ meldung.className = 'meldung'; meldung.textContent = 'Hier ist kein Fehler. Dreh die Szene und schau genau hin.'; return; }
  const id = treffer.object.userData.fehler;
  if (gefunden.has(id)){ meldung.className = 'meldung'; meldung.textContent = `${FEHLER[id].titel}: schon gefunden.`; return; }
  gefunden.add(id);
  markieren(fehlerTeile.find(t => t.userData.fehler === id && (t === treffer.object || t.getObjectById(treffer.object.id))) || treffer.object);
  meldung.className = 'meldung ok';
  meldung.innerHTML = `<strong>${FEHLER[id].titel}.</strong> ${FEHLER[id].regel}`;
  if (gefunden.size === ANZ) meldung.innerHTML += ' <strong>Super, du hast alle Fehler gefunden!</strong>';
  anzeigen();
});
anzeigen();

/* ---------- Größe und Bildlauf ---------- */
function groesse(){
  const w = buehne.clientWidth, h = Math.round(w * 9 / 16);
  renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = 'auto';
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(groesse).observe(buehne); groesse();
const uhr = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const t = uhr.getElapsedTime();
  flammen.forEach((f, i) => { const s = 1 + Math.sin(t * 17 + i) * .06 + Math.sin(t * 31 + i * 2) * .04; f.scale.set(1, s, 1); });
  markierungen.forEach(m => m.lookAt(camera.position));
  controls.update();
  renderer.render(scene, camera);
});
window.__labor = {camera, controls, renderer, scene};
