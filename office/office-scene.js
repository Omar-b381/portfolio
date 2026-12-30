/* Omar's Tiny Office — Upgraded Warm Clay-3D Procedural Three.js World
   Features: Circular oak diorama base floating in deep teal (#205D58),
   monumental 3D cream "OMAR" letters along the back rim, 5 interactive stations,
   and 3 animated procedural characters (Omar, BI Bot, Auto Bot). */

import * as THREE from "https://esm.sh/three@0.170.0";
import { OrbitControls } from "https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js";

const PALETTE = {
  light: {
    bg: 0x205d58,
    rim: 0xc2986b,
    floor: 0xdfba8c,
    wall: 0xf4ece0,
    letters: 0xf8f1e5,
    hemiSky: 0xfff8ec,
    hemiGround: 0x245d57,
    hemiInt: 1.05,
    sunColor: 0xffeccf,
    sunInt: 1.45,
    lampInt: 0.9,
    screenEmissive: 0.3
  },
  dark: {
    bg: 0x0a1e20,
    rim: 0x3b3025,
    floor: 0x2a3b39,
    wall: 0x1a3536,
    letters: 0xe6decb,
    hemiSky: 0x9cd2c8,
    hemiGround: 0x0f2526,
    hemiInt: 0.9,
    sunColor: 0x8cc0de,
    sunInt: 0.78,
    lampInt: 2.9,
    screenEmissive: 0.65
  }
};

const BRAND = {
  ink: 0x122e2b,
  teal: 0x1e6b63,
  tealBright: 0x57bfb1,
  amber: 0xe59b2d,
  amberWarm: 0xd95b38,
  wood: 0xc9935e,
  woodDark: 0x8a5c36,
  metal: 0x223837,
  cream: 0xfaf7f0,
  plant: 0x3c8f6b,
  pot: 0xc76a48
};

const CAMERA_VIEWS = {
  overview: { pos: [0.4, 11.4, 14.8], target: [0.0, 0.9, 0.2] },
  powerbi: { pos: [-1.4, 5.1, 3.2], target: [-3.1, 1.3, -1.7] },
  ml: { pos: [5.4, 5.4, 3.2], target: [2.2, 1.4, -2.0] },
  automation: { pos: [5.8, 4.9, 6.2], target: [2.5, 1.1, 1.9] },
  omar: { pos: [1.8, 4.8, 6.4], target: [-1.1, 1.1, 1.8] },
  proof: { pos: [-1.2, 5.0, 7.0], target: [-3.8, 1.3, 2.2] }
};

const PIN_ANCHORS = {
  powerbi: new THREE.Vector3(-3.1, 3.2, -1.7),
  ml: new THREE.Vector3(2.2, 3.4, -2.0),
  automation: new THREE.Vector3(2.5, 2.85, 1.9),
  omar: new THREE.Vector3(-1.1, 2.8, 1.8),
  proof: new THREE.Vector3(-3.8, 3.1, 2.2)
};

export function createOfficeScene({ container, assetPrefix, onSelectStation, onPinPositions }) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth <= 720;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch (e) {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    isMobile ? 42 : 34,
    container.clientWidth / Math.max(1, container.clientHeight),
    0.1,
    100
  );
  camera.position.set(...CAMERA_VIEWS.overview.pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.maxPolarAngle = Math.PI / 2.25;
  controls.minPolarAngle = Math.PI / 6.2;
  controls.minDistance = 6.0;
  controls.maxDistance = 24.0;
  controls.target.set(...CAMERA_VIEWS.overview.target);
  controls.update();

  /* ---------- Lights ---------- */
  const hemiLight = new THREE.HemisphereLight(0xfff8ec, 0x245d57, 1.05);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffeccf, 1.45);
  sunLight.position.set(9, 15, 10);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 40;
  const sd = 10;
  sunLight.shadow.camera.left = -sd;
  sunLight.shadow.camera.right = sd;
  sunLight.shadow.camera.top = sd;
  sunLight.shadow.camera.bottom = -sd;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const deskLamps = [];
  const emissiveScreens = [];
  const texLoader = new THREE.TextureLoader();

  function mat(color, roughness = 0.72, metalness = 0.06, extra = {}) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  }
  function box(w, h, d, material, cast = true, receive = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.castShadow = cast;
    m.receiveShadow = receive;
    return m;
  }
  function cyl(rt, rb, h, material, segs = 20) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), material);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  /* ---------- Circular Diorama Base & Curved Wall ---------- */
  const rimMat = mat(PALETTE.light.rim, 0.78, 0.04);

  /* Procedural warm parquet wood texture for miniature diorama floor */
  function makeWoodTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#dfb98a";
    ctx.fillRect(0, 0, 512, 512);
    const pw = 64, ph = 16;
    for (let y = 0; y < 512; y += ph) {
      const offset = ((y / ph) % 2) * (pw / 2);
      for (let x = -pw; x < 512 + pw; x += pw) {
        const shade = ((x * 7 + y * 13) % 18) - 9;
        ctx.fillStyle = `rgb(${220 + shade}, ${182 + shade}, ${134 + shade})`;
        ctx.fillRect(x + offset + 1, y + 1, pw - 2, ph - 2);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const floorMat = mat(0xffffff, 0.78, 0.04, { map: makeWoodTexture() });
  const wallMat = mat(PALETTE.light.wall, 0.85, 0.02);
  const letterMat = mat(PALETTE.light.letters, 0.65, 0.04);

  const baseCyl = new THREE.Mesh(new THREE.CylinderGeometry(6.35, 6.15, 0.62, 64), rimMat);
  baseCyl.position.y = -0.32;
  baseCyl.receiveShadow = true;
  scene.add(baseCyl);

  const floorDisc = new THREE.Mesh(new THREE.CylinderGeometry(5.95, 5.95, 0.08, 64), floorMat);
  floorDisc.position.y = -0.01;
  floorDisc.receiveShadow = true;
  scene.add(floorDisc);

  // Curved cutaway back wall (arc along -Z)
  const wallGeo = new THREE.CylinderGeometry(5.98, 5.98, 2.55, 48, 1, true, Math.PI * 0.68, Math.PI * 0.64);
  const backArc = new THREE.Mesh(wallGeo, new THREE.MeshStandardMaterial({ color: PALETTE.light.wall, roughness: 0.85, side: THREE.DoubleSide }));
  backArc.position.y = 1.28;
  backArc.receiveShadow = true;
  scene.add(backArc);

  /* ---------- Monumental 3D Block Letters "OMAR" rising behind the office ---------- */
  function buildBlockLetter(type) {
    const g = new THREE.Group();
    const t = 0.36;
    const d = 0.56;
    if (type === "O") {
      const l = box(t, 2.0, d, letterMat); l.position.set(-0.62, 1.0, 0);
      const r = box(t, 2.0, d, letterMat); r.position.set(0.62, 1.0, 0);
      const top = box(1.6, t, d, letterMat); top.position.set(0, 1.82, 0);
      const bot = box(1.6, t, d, letterMat); bot.position.set(0, 0.18, 0);
      g.add(l, r, top, bot);
    } else if (type === "M") {
      const l = box(t, 2.0, d, letterMat); l.position.set(-0.74, 1.0, 0);
      const r = box(t, 2.0, d, letterMat); r.position.set(0.74, 1.0, 0);
      const midL = box(t * 0.9, 1.2, d, letterMat); midL.position.set(-0.28, 1.32, 0); midL.rotation.z = 0.44;
      const midR = box(t * 0.9, 1.2, d, letterMat); midR.position.set(0.28, 1.32, 0); midR.rotation.z = -0.44;
      g.add(l, r, midL, midR);
    } else if (type === "A") {
      const l = box(t, 2.06, d, letterMat); l.position.set(-0.46, 1.0, 0); l.rotation.z = -0.22;
      const r = box(t, 2.06, d, letterMat); r.position.set(0.46, 1.0, 0); r.rotation.z = 0.22;
      const bar = box(1.05, t * 0.85, d, letterMat); bar.position.set(0, 0.78, 0);
      g.add(l, r, bar);
    } else if (type === "R") {
      const l = box(t, 2.0, d, letterMat); l.position.set(-0.56, 1.0, 0);
      const top = box(1.25, t, d, letterMat); top.position.set(0.05, 1.82, 0);
      const mid = box(1.25, t, d, letterMat); mid.position.set(0.05, 1.04, 0);
      const rTop = box(t, 0.92, d, letterMat); rTop.position.set(0.56, 1.43, 0);
      const leg = box(t, 1.15, d, letterMat); leg.position.set(0.32, 0.52, 0); leg.rotation.z = 0.46;
      g.add(l, top, mid, rTop, leg);
    }
    return g;
  }

  const omarLetters = new THREE.Group();
  [
    ["O", -3.15, -4.45, 0.36],
    ["M", -1.1, -5.25, 0.12],
    ["A", 1.1, -5.25, -0.12],
    ["R", 3.15, -4.45, -0.36]
  ].forEach(([ch, x, z, ry]) => {
    const l = buildBlockLetter(ch);
    l.position.set(x, 2.38, z);
    l.rotation.y = ry;
    omarLetters.add(l);
  });
  scene.add(omarLetters);

  /* ---------- Furniture & Prop Builders ---------- */
  function makeMonitor(w, h, imgFile) {
    const g = new THREE.Group();
    g.add(box(w + 0.08, h + 0.08, 0.07, mat(BRAND.metal, 0.45, 0.35)));
    const sMat = new THREE.MeshStandardMaterial({
      color: 0x163838,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.3,
      roughness: 0.32
    });
    if (imgFile) {
      texLoader.load(assetPrefix + imgFile, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        sMat.map = tex;
        sMat.emissiveMap = tex;
        sMat.color.setHex(0xffffff);
        sMat.needsUpdate = true;
      });
    }
    emissiveScreens.push(sMat);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), sMat);
    scr.position.z = 0.04;
    g.add(scr);
    const neck = box(0.1, 0.32, 0.07, mat(BRAND.metal, 0.4, 0.5));
    neck.position.set(0, -h / 2 - 0.16, -0.02);
    const base = box(0.48, 0.04, 0.28, mat(BRAND.metal, 0.4, 0.5));
    base.position.set(0, -h / 2 - 0.32, 0.02);
    g.add(neck, base);
    return g;
  }

  function makeDesk(w, d, topCol = BRAND.wood) {
    const g = new THREE.Group();
    const top = box(w, 0.09, d, mat(topCol, 0.62, 0.05));
    top.position.y = 0.76;
    g.add(top);
    const legMat = mat(BRAND.woodDark, 0.65, 0.08);
    const lx = w / 2 - 0.12;
    const lz = d / 2 - 0.12;
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
      const leg = box(0.08, 0.76, 0.08, legMat);
      leg.position.set(x, 0.38, z);
      g.add(leg);
    });
    return g;
  }

  function makeChair(col = BRAND.teal) {
    const g = new THREE.Group();
    const m = mat(col, 0.75, 0.04);
    const mt = mat(BRAND.metal, 0.45, 0.4);
    const b = cyl(0.24, 0.28, 0.05, mt, 12); b.position.y = 0.025;
    const s = cyl(0.04, 0.04, 0.36, mt, 10); s.position.y = 0.22;
    const seat = box(0.54, 0.09, 0.52, m); seat.position.y = 0.44;
    const back = box(0.52, 0.52, 0.08, m); back.position.set(0, 0.72, -0.22);
    g.add(b, s, seat, back);
    return g;
  }

  function makePlant(scale = 1) {
    const g = new THREE.Group();
    const pot = cyl(0.24, 0.18, 0.36, mat(BRAND.pot, 0.82, 0.02), 14);
    pot.position.y = 0.18;
    g.add(pot);
    const leafMat = mat(BRAND.plant, 0.65, 0.02);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.48, 6), leafMat);
      leaf.position.set(Math.cos(a) * 0.11, 0.52 + (i % 2) * 0.07, Math.sin(a) * 0.11);
      leaf.rotation.z = Math.cos(a) * 0.45;
      leaf.rotation.x = -Math.sin(a) * 0.45;
      leaf.castShadow = true;
      g.add(leaf);
    }
    g.scale.setScalar(scale);
    return g;
  }

  function makeCharacter({ bodyColor, headColor, accentColor, isBot = false, glasses = false }) {
    const g = new THREE.Group();
    const legM = mat(BRAND.ink, 0.8, 0.05);
    const bodyM = mat(bodyColor, 0.62, isBot ? 0.22 : 0.05);
    const headM = mat(headColor, 0.58, isBot ? 0.25 : 0.05);

    const legL = box(0.13, 0.32, 0.14, legM); legL.position.set(-0.1, 0.16, 0);
    const legR = box(0.13, 0.32, 0.14, legM); legR.position.set(0.1, 0.16, 0);
    const torso = box(0.42, 0.46, 0.26, bodyM); torso.position.y = 0.56;
    const armL = box(0.11, 0.34, 0.12, bodyM); armL.position.set(-0.28, 0.56, 0);
    const armR = box(0.11, 0.34, 0.12, bodyM); armR.position.set(0.28, 0.56, 0);
    const head = box(0.36, 0.34, 0.34, headM); head.position.y = 1.0;
    g.add(legL, legR, torso, armL, armR, head);

    if (isBot) {
      const visor = box(0.28, 0.12, 0.04, mat(0x102829, 0.2, 0.2), false, false);
      visor.position.set(0, 1.01, 0.17);
      const eyeL = box(0.05, 0.05, 0.05, mat(accentColor, 0.1, 0.1, { emissive: accentColor, emissiveIntensity: 1 }), false, false);
      eyeL.position.set(-0.07, 1.01, 0.18);
      const eyeR = eyeL.clone(); eyeR.position.x = 0.07;
      const ant = cyl(0.02, 0.02, 0.18, mat(BRAND.metal, 0.4, 0.5), 8); ant.position.set(0, 1.26, 0);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), mat(accentColor, 0.2, 0.1, { emissive: accentColor, emissiveIntensity: 0.9 }));
      bulb.position.set(0, 1.36, 0);
      g.add(visor, eyeL, eyeR, ant, bulb);
    } else {
      const hair = box(0.38, 0.12, 0.36, mat(0x1f2224, 0.85, 0.02));
      hair.position.set(0, 1.17, -0.01);
      const beard = box(0.36, 0.11, 0.12, mat(0x1f2224, 0.85, 0.02));
      beard.position.set(0, 0.88, 0.13);
      const eyeM = mat(0x111111, 0.3, 0.1);
      const eL = box(0.05, 0.05, 0.03, eyeM, false, false); eL.position.set(-0.08, 1.02, 0.17);
      const eR = eL.clone(); eR.position.x = 0.08;
      g.add(hair, beard, eL, eR);
      if (glasses) {
        const br = box(0.24, 0.025, 0.025, mat(BRAND.ink, 0.3, 0.4), false, false);
        br.position.set(0, 1.03, 0.185);
        g.add(br);
      }
    }
    g.userData.parts = { legL, legR, armL, armR, head };
    return g;
  }

  /* ---------- Interactive Stations ---------- */
  const stationRings = {};
  const pickables = [];

  function registerStation(id, x, z, radius = 1.65) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    scene.add(g);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.09, radius, 40),
      new THREE.MeshBasicMaterial({ color: BRAND.teal, transparent: true, opacity: 0.25, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    g.add(ring);
    stationRings[id] = ring;

    const hit = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 2.7, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.y = 1.35;
    hit.userData.stationId = id;
    g.add(hit);
    pickables.push(hit);
    return g;
  }

  /* Station 1: Power BI Wall */
  const biSt = registerStation("powerbi", -3.1, -1.7, 1.75);
  biSt.add(makeDesk(2.8, 1.1));
  const mC = makeMonitor(1.05, 0.64, "rfm.jpg"); mC.position.set(0, 1.48, -0.2); biSt.add(mC);
  const mL = makeMonitor(0.84, 0.54, "adidas.jpg"); mL.position.set(-0.98, 1.42, 0.0); mL.rotation.y = 0.34; biSt.add(mL);
  const mR = makeMonitor(0.84, 0.54, "saudi.jpg"); mR.position.set(0.98, 1.42, 0.0); mR.rotation.y = -0.34; biSt.add(mR);
  const biCh = makeChair(BRAND.cream); biCh.position.set(0, 0, 0.85); biCh.rotation.y = Math.PI; biSt.add(biCh);

  const chartBars = [];
  [0.32, 0.54, 0.42, 0.72].forEach((bh, i) => {
    const col = i === 3 ? BRAND.amberWarm : i === 2 ? BRAND.amber : BRAND.tealBright;
    const bar = box(0.14, bh, 0.14, mat(col, 0.3, 0.15, { emissive: col, emissiveIntensity: 0.4 }));
    bar.position.set(-0.3 + i * 0.2, 2.25 + bh / 2, -0.35);
    bar.userData.phase = i * 0.85;
    biSt.add(bar);
    chartBars.push(bar);
  });

  /* Station 2: ML Lab */
  const mlSt = registerStation("ml", 2.2, -2.0, 1.7);
  const mlDesk = makeDesk(2.0, 1.0); mlDesk.position.set(-0.45, 0, 0.1); mlSt.add(mlDesk);
  const mlM1 = makeMonitor(0.86, 0.56, "heart.jpg"); mlM1.position.set(-0.88, 1.42, -0.1); mlSt.add(mlM1);
  const mlM2 = makeMonitor(0.86, 0.56, "breast.jpg"); mlM2.position.set(0.02, 1.42, -0.1); mlSt.add(mlM2);

  const rack = box(0.85, 2.1, 0.82, mat(BRAND.ink, 0.45, 0.35));
  rack.position.set(1.12, 1.05, -0.15);
  mlSt.add(rack);
  const leds = [];
  for (let r = 0; r < 5; r++) {
    const col = r % 2 === 0 ? BRAND.amber : BRAND.tealBright;
    const led = box(0.09, 0.05, 0.05, mat(col, 0.2, 0.1, { emissive: col, emissiveIntensity: 0.9 }), false, false);
    led.position.set(1.36, 0.42 + r * 0.34, 0.28);
    mlSt.add(led);
    leds.push(led);
  }
  const mlOrb = new THREE.Group();
  mlOrb.position.set(1.12, 2.62, -0.15);
  mlOrb.add(
    new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), mat(BRAND.amber, 0.25, 0.2, { wireframe: true, emissive: BRAND.amber, emissiveIntensity: 0.8 })),
    new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), mat(BRAND.tealBright, 0.2, 0.2, { emissive: BRAND.tealBright, emissiveIntensity: 0.9 }))
  );
  mlSt.add(mlOrb);

  /* Station 3: AI Automation Corner */
  const autoSt = registerStation("automation", 2.5, 1.9, 1.65);
  autoSt.add(makeDesk(2.2, 1.15, BRAND.cream));
  const wfSurface = box(1.9, 0.04, 0.88, mat(BRAND.ink, 0.3, 0.2));
  wfSurface.position.y = 0.82;
  autoSt.add(wfSurface);
  [[-0.55, -0.12, BRAND.amber], [0, 0.1, BRAND.tealBright], [0.55, -0.12, BRAND.amberWarm]].forEach(([nx, nz, col]) => {
    const nd = box(0.24, 0.08, 0.18, mat(col, 0.25, 0.2, { emissive: col, emissiveIntensity: 0.7 }), false, false);
    nd.position.set(nx, 0.87, nz);
    autoSt.add(nd);
  });
  const wfPulse = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 10, 10),
    mat(0xffffff, 0.1, 0.1, { emissive: BRAND.amber, emissiveIntensity: 1 })
  );
  wfPulse.position.set(-0.55, 0.92, -0.12);
  autoSt.add(wfPulse);

  /* Station 4: Vibe Coding & Omar's Desk */
  const omarSt = registerStation("omar", -1.1, 1.8, 1.65);
  omarSt.add(makeDesk(2.1, 1.05));
  const lBase = box(0.56, 0.04, 0.38, mat(BRAND.metal, 0.35, 0.5)); lBase.position.set(0, 0.82, 0.04);
  const lLid = box(0.56, 0.36, 0.03, mat(BRAND.metal, 0.35, 0.5)); lLid.position.set(0, 0.99, -0.15); lLid.rotation.x = -0.24;
  const lScrMat = mat(BRAND.tealBright, 0.2, 0.1, { emissive: BRAND.tealBright, emissiveIntensity: 0.45 });
  emissiveScreens.push(lScrMat);
  const lScr = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), lScrMat); lScr.position.set(0, 0.99, -0.13); lScr.rotation.x = -0.24;
  omarSt.add(lBase, lLid, lScr);

  const lampArm = box(0.05, 0.52, 0.05, mat(BRAND.amber, 0.35, 0.4)); lampArm.position.set(-0.76, 1.06, -0.22); lampArm.rotation.z = -0.2;
  const lampHead = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.2, 12), mat(BRAND.amber, 0.3, 0.25, { emissive: BRAND.amber, emissiveIntensity: 0.55 }));
  lampHead.position.set(-0.65, 1.32, -0.22); lampHead.rotation.z = 0.5;
  omarSt.add(lampArm, lampHead);
  const omarLamp = new THREE.PointLight(0xffb85c, 1.1, 6.5, 1.8);
  omarLamp.position.set(-0.55, 1.25, -0.1);
  omarSt.add(omarLamp);
  deskLamps.push(omarLamp);

  const mug = cyl(0.065, 0.06, 0.13, mat(BRAND.cream, 0.4, 0.05), 12); mug.position.set(0.62, 0.87, 0.12); omarSt.add(mug);
  const omarCh = makeChair(BRAND.ink); omarCh.position.set(0, 0, 0.82); omarCh.rotation.y = Math.PI; omarSt.add(omarCh);

  /* Station 5: Proof, Blog & Contact */
  const proofSt = registerStation("proof", -3.8, 2.2, 1.55);
  const shelf = box(0.56, 2.0, 1.45, mat(BRAND.woodDark, 0.72, 0.05)); shelf.position.set(-0.65, 1.0, 0); proofSt.add(shelf);
  const bCols = [BRAND.amber, BRAND.teal, BRAND.amberWarm, BRAND.tealBright, BRAND.ink];
  for (let row = 0; row < 3; row++) {
    for (let b = 0; b < 4; b++) {
      const bk = box(0.28, 0.28, 0.16, mat(bCols[(row * 4 + b) % bCols.length], 0.6, 0.05));
      bk.position.set(-0.52, 0.48 + row * 0.54, -0.44 + b * 0.28);
      proofSt.add(bk);
    }
  }
  const ped = box(0.68, 0.95, 0.68, mat(BRAND.ink, 0.5, 0.2)); ped.position.set(0.32, 0.47, -0.15); proofSt.add(ped);
  const cup = cyl(0.2, 0.11, 0.34, mat(BRAND.amber, 0.25, 0.75, { emissive: BRAND.amber, emissiveIntensity: 0.3 }), 16);
  cup.position.set(0.32, 1.15, -0.15);
  proofSt.add(cup);

  /* Espresso Bar & Rising Steam Particles + Plants */
  const coffee = new THREE.Group();
  coffee.position.set(4.1, 0, -0.6);
  const cBox = box(1.1, 0.86, 0.64, mat(BRAND.wood, 0.65, 0.05)); cBox.position.y = 0.43;
  const esp = box(0.42, 0.46, 0.38, mat(BRAND.metal, 0.35, 0.5)); esp.position.set(0, 1.1, 0);
  coffee.add(cBox, esp);

  const steamPuffs = [];
  const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 });
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), steamMat.clone());
    puff.position.set((i % 2 === 0 ? -0.04 : 0.04), 1.42 + i * 0.22, 0);
    puff.userData.phase = i * 0.25;
    coffee.add(puff);
    steamPuffs.push(puff);
  }
  scene.add(coffee);

  const p1 = makePlant(1.05); p1.position.set(-4.6, 0, -0.9);
  const p2 = makePlant(0.95); p2.position.set(4.4, 0, -2.1);
  const p3 = makePlant(0.9); p3.position.set(4.4, 0, 2.5);
  scene.add(p1, p2, p3);

  /* Living Characters */
  const omarChar = makeCharacter({ bodyColor: 0x1d3557, headColor: 0xefc097, accentColor: BRAND.amber, isBot: false, glasses: true });
  omarChar.position.set(-1.1, 0, 2.55);
  omarChar.rotation.y = Math.PI;
  scene.add(omarChar);

  const biBot = makeCharacter({ bodyColor: 0x1e4d4f, headColor: 0xedf2f0, accentColor: BRAND.amber, isBot: true });
  biBot.position.set(-0.3, 0, -1.6);
  const cube = box(0.2, 0.2, 0.2, mat(BRAND.amber, 0.2, 0.2, { emissive: BRAND.amber, emissiveIntensity: 0.85 }));
  cube.position.set(0, 0.68, 0.32);
  biBot.add(cube);
  scene.add(biBot);

  const autoBot = makeCharacter({ bodyColor: BRAND.ink, headColor: 0xedf2f0, accentColor: BRAND.tealBright, isBot: true });
  autoBot.position.set(2.5, 0, 0.95);
  scene.add(autoBot);

  const biPath = [new THREE.Vector3(1.1, 0, -1.5), new THREE.Vector3(-0.3, 0, -1.5), new THREE.Vector3(-2.0, 0, -1.2), new THREE.Vector3(-0.3, 0, -1.5)];
  let biIdx = 0;

  /* ---------- Theme Sync ---------- */
  function applyTheme() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const t = isDark ? PALETTE.dark : PALETTE.light;
    scene.background = new THREE.Color(t.bg);
    rimMat.color.setHex(t.rim);
    floorMat.color.setHex(isDark ? 0x4b6360 : 0xffffff);
    backArc.material.color.setHex(t.wall);
    letterMat.color.setHex(t.letters);
    hemiLight.color.setHex(t.hemiSky);
    hemiLight.groundColor.setHex(t.hemiGround);
    hemiLight.intensity = t.hemiInt;
    sunLight.color.setHex(t.sunColor);
    sunLight.intensity = t.sunInt;
    deskLamps.forEach((l) => { l.intensity = t.lampInt; });
    emissiveScreens.forEach((m) => { m.emissiveIntensity = t.screenEmissive; });
  }
  applyTheme();
  const themeObs = new MutationObserver(applyTheme);
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  /* ---------- Focus, Raycast, Orbit ---------- */
  let activeId = null;
  let hoveredId = null;
  let camTween = null;

  function updateRings() {
    Object.keys(stationRings).forEach((id) => {
      const r = stationRings[id];
      const on = id === activeId || id === hoveredId;
      r.material.color.setHex(on ? BRAND.amberWarm : BRAND.teal);
      r.material.opacity = id === activeId ? 0.8 : hoveredId === id ? 0.52 : 0.24;
    });
  }

  function focusStation(id) {
    activeId = id || null;
    const v = CAMERA_VIEWS[id] || CAMERA_VIEWS.overview;
    const pos = new THREE.Vector3(...v.pos);
    const target = new THREE.Vector3(...v.target);
    // Offset camera target slightly away from the slide-over drawer so the station stays centered
    if (id && window.innerWidth > 720) {
      const isRtl = document.documentElement.dir === "rtl";
      target.x += isRtl ? -0.95 : 0.95;
    }
    camTween = { pos, target };
    updateRings();
  }

  controls.addEventListener("start", () => { camTween = null; });

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = null;

  function pick(cx, cy) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((cx - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((cy - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    return hits.length ? hits[0].object.userData.stationId : null;
  }

  renderer.domElement.addEventListener("pointermove", (e) => {
    const h = pick(e.clientX, e.clientY);
    if (h !== hoveredId) {
      hoveredId = h;
      container.classList.toggle("is-hovering", Boolean(h));
      updateRings();
    }
  });
  renderer.domElement.addEventListener("pointerdown", (e) => { downPos = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (!downPos) return;
    const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    downPos = null;
    if (moved > 7) return;
    const hit = pick(e.clientX, e.clientY);
    if (hit && onSelectStation) onSelectStation(hit);
  });

  window.addEventListener("resize", () => {
    const w = container.clientWidth;
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (camTween) {
      const a = reducedMotion ? 1 : Math.min(1, dt * 5.2);
      camera.position.lerp(camTween.pos, a);
      controls.target.lerp(camTween.target, a);
      if (camera.position.distanceTo(camTween.pos) < 0.04 && controls.target.distanceTo(camTween.target) < 0.04) {
        camTween = null;
      }
    }

    if (!reducedMotion) {
      chartBars.forEach((b) => { b.scale.y = 0.85 + Math.sin(t * 2.2 + b.userData.phase) * 0.16; });
      mlOrb.rotation.y = t * 0.65;
      mlOrb.rotation.x = Math.sin(t * 0.5) * 0.25;
      leds.forEach((l, i) => { l.material.emissiveIntensity = 0.4 + Math.max(0, Math.sin(t * 3.4 + i * 1.3)) * 0.9; });

      const ph = (t * 0.55) % 1;
      wfPulse.position.x = -0.55 + ph * 1.1;
      wfPulse.position.z = -0.12 + Math.sin(ph * Math.PI) * 0.22;

      const bt = biPath[biIdx];
      const dist = biBot.position.distanceTo(bt);
      if (dist < 0.08) {
        biIdx = (biIdx + 1) % biPath.length;
      } else {
        tmp.copy(bt).sub(biBot.position).normalize();
        biBot.position.addScaledVector(tmp, Math.min(dist, 0.95 * dt));
        biBot.rotation.y = Math.atan2(tmp.x, tmp.z);
        const p = biBot.userData.parts;
        const sw = Math.sin(t * 9) * 0.42;
        p.legL.rotation.x = sw; p.legR.rotation.x = -sw;
      }
      cube.rotation.y = t * 1.8;

      const op = omarChar.userData.parts;
      op.armL.rotation.x = -0.6 + Math.sin(t * 7.2) * 0.12;
      op.armR.rotation.x = -0.6 - Math.sin(t * 7.2) * 0.12;

      autoBot.position.y = Math.sin(t * 2.8) * 0.04;
      autoBot.userData.parts.armL.rotation.x = -0.5 + Math.sin(t * 5.8) * 0.14;
      autoBot.userData.parts.armR.rotation.x = -0.5 - Math.sin(t * 5.8) * 0.14;

      steamPuffs.forEach((p) => {
        const cyc = (t * 0.45 + p.userData.phase) % 1;
        p.position.y = 1.4 + cyc * 0.85;
        p.scale.setScalar(0.7 + cyc * 0.9);
        p.material.opacity = (1 - cyc) * 0.36;
      });
    }

    controls.update();
    renderer.render(scene, camera);

    if (onPinPositions) {
      const w = container.clientWidth;
      const h = container.clientHeight;
      const out = {};
      Object.keys(PIN_ANCHORS).forEach((id) => {
        tmp.copy(PIN_ANCHORS[id]).project(camera);
        out[id] = {
          x: Math.max(125, Math.min(w - 125, (tmp.x * 0.5 + 0.5) * w)),
          y: Math.max(88, Math.min(h - 82, (-tmp.y * 0.5 + 0.5) * h)),
          visible: tmp.z < 1
        };
      });
      onPinPositions(out);
    }
  }
  animate();

  return { focusStation };
}
