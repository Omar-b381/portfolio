/* Omar's Tiny Data Studio — Procedural Three.js Isometric Office.
   Inspired by iNATS/tiny-office (living 3D office with working agents)
   and img2threejs/img2threejs (100% code-native procedural Three.js geometry, zero GLB downloads). */

import * as THREE from "https://esm.sh/three@0.170.0";
import { OrbitControls } from "https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js";

const PALETTE = {
  light: {
    bg: 0xeef3f2,
    floor: 0xf6f4ee,
    floorEdge: 0xd8dfd9,
    wall: 0xffffff,
    wallTrim: 0x0c3b3c,
    ambient: 0xffffff,
    ambientInt: 0.92,
    sunColor: 0xfff5e4,
    sunInt: 1.35,
    fillColor: 0xb7e4dc,
    fillInt: 0.45,
    lampInt: 0.35,
    screenEmissive: 0.18
  },
  dark: {
    bg: 0x0b1f21,
    floor: 0x1a3a3c,
    floorEdge: 0x102829,
    wall: 0x153335,
    wallTrim: 0x5fb5a9,
    ambient: 0xaadbd4,
    ambientInt: 0.95,
    sunColor: 0x9ecce8,
    sunInt: 0.85,
    fillColor: 0x5fb5a9,
    fillInt: 0.55,
    lampInt: 2.8,
    screenEmissive: 0.6
  }
};

const BRAND = {
  ink: 0x0c3b3c,
  teal: 0x2e7d74,
  tealBright: 0x5fb5a9,
  amber: 0xe8a33d,
  amberWarm: 0xf5b95b,
  wood: 0xd6a674,
  woodDark: 0x9b6b43,
  metal: 0x263b3c,
  screenBg: 0x0d2122,
  cream: 0xf9f6ef,
  plant: 0x3b8c6e,
  pot: 0xc86d4b
};

const CAMERA_VIEWS = {
  overview: { pos: [12.5, 10.2, 12.5], target: [0.0, 0.7, 0.0] },
  powerbi: { pos: [-0.8, 5.1, 2.2], target: [-3.4, 1.3, -3.2] },
  automation: { pos: [6.8, 4.9, 5.6], target: [3.0, 1.1, 1.2] },
  ml: { pos: [6.8, 5.2, 1.8], target: [3.2, 1.3, -3.2] },
  omar: { pos: [2.8, 4.9, 5.6], target: [-1.4, 1.0, 0.8] },
  proof: { pos: [0.6, 4.8, 6.8], target: [-4.4, 1.3, 2.4] }
};

const PIN_ANCHORS = {
  powerbi: new THREE.Vector3(-3.4, 3.35, -3.2),
  automation: new THREE.Vector3(3.1, 2.95, 1.3),
  ml: new THREE.Vector3(3.2, 3.35, -3.2),
  omar: new THREE.Vector3(-1.4, 2.8, 0.8),
  proof: new THREE.Vector3(-4.5, 3.25, 2.4)
};

export function createStudioScene({ container, assetPrefix, onSelectStation, onHoverStation, onPinPositions }) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth <= 720;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch (err) {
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
  controls.maxPolarAngle = Math.PI / 2.22;
  controls.minPolarAngle = Math.PI / 6.5;
  controls.minDistance = 5.5;
  controls.maxDistance = 24;
  controls.target.set(...CAMERA_VIEWS.overview.target);
  controls.update();

  /* ---------- Lights ---------- */
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x2e7d74, 0.9);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff5e4, 1.3);
  sunLight.position.set(10, 16, 8);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 38;
  const d = 10;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0006;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xb7e4dc, 0.45);
  fillLight.position.set(-9, 7, -6);
  scene.add(fillLight);

  const deskLamps = [];
  const emissiveScreens = [];
  const textureLoader = new THREE.TextureLoader();

  /* ---------- Helpers ---------- */
  function mat(color, roughness = 0.72, metalness = 0.08, extra = {}) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  }

  function box(w, h, d, material, cast = true, receive = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.castShadow = cast;
    m.receiveShadow = receive;
    return m;
  }

  function cyl(rt, rb, h, material, segs = 16) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), material);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  function makeFallbackScreenTexture(title, accentHex) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 160;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0b2223";
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = accentHex;
    ctx.fillRect(14, 14, 74, 10);
    ctx.fillStyle = "#2e7d74";
    for (let i = 0; i < 6; i++) {
      const h = 34 + ((i * 23) % 68);
      ctx.fillRect(20 + i * 36, 140 - h, 22, h);
    }
    ctx.fillStyle = "#e7f0ee";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(title, 14, 46);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeMonitor(w, h, imgFile, fallbackLabel) {
    const g = new THREE.Group();
    const bezel = box(w + 0.1, h + 0.1, 0.08, mat(BRAND.metal, 0.45, 0.35));
    g.add(bezel);

    const screenMat = new THREE.MeshStandardMaterial({
      map: makeFallbackScreenTexture(fallbackLabel, "#e8a33d"),
      emissive: new THREE.Color(0xffffff),
      emissiveMap: null,
      emissiveIntensity: 0.25,
      roughness: 0.3,
      metalness: 0.05
    });
    if (imgFile) {
      textureLoader.load(assetPrefix + imgFile, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        screenMat.map = tex;
        screenMat.emissiveMap = tex;
        screenMat.needsUpdate = true;
      });
    }
    emissiveScreens.push(screenMat);

    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat);
    screen.position.z = 0.045;
    g.add(screen);

    const neck = box(0.12, 0.35, 0.08, mat(BRAND.metal, 0.4, 0.5));
    neck.position.set(0, -h / 2 - 0.18, -0.02);
    g.add(neck);

    const base = box(0.55, 0.04, 0.34, mat(BRAND.metal, 0.4, 0.5));
    base.position.set(0, -h / 2 - 0.35, 0.02);
    g.add(base);
    return g;
  }

  function makeDesk(w, d, h = 0.78, topColor = BRAND.wood) {
    const g = new THREE.Group();
    const top = box(w, 0.09, d, mat(topColor, 0.62, 0.05));
    top.position.y = h;
    g.add(top);

    const legMat = mat(BRAND.metal, 0.5, 0.4);
    const lx = w / 2 - 0.12;
    const lz = d / 2 - 0.12;
    [
      [-lx, -lz],
      [lx, -lz],
      [-lx, lz],
      [lx, lz]
    ].forEach(([x, z]) => {
      const leg = box(0.08, h, 0.08, legMat);
      leg.position.set(x, h / 2, z);
      g.add(leg);
    });
    return g;
  }

  function makeChair(seatColor = BRAND.teal) {
    const g = new THREE.Group();
    const mSeat = mat(seatColor, 0.75, 0.05);
    const mMetal = mat(BRAND.metal, 0.45, 0.45);
    const base = cyl(0.28, 0.32, 0.06, mMetal, 12);
    base.position.y = 0.03;
    g.add(base);
    const stem = cyl(0.04, 0.04, 0.38, mMetal, 10);
    stem.position.y = 0.24;
    g.add(stem);
    const seat = box(0.58, 0.09, 0.56, mSeat);
    seat.position.y = 0.46;
    g.add(seat);
    const back = box(0.56, 0.56, 0.09, mSeat);
    back.position.set(0, 0.76, -0.25);
    g.add(back);
    return g;
  }

  function makePlant(scale = 1) {
    const g = new THREE.Group();
    const pot = cyl(0.26, 0.2, 0.38, mat(BRAND.pot, 0.85, 0.02), 12);
    pot.position.y = 0.19;
    g.add(pot);
    const soil = cyl(0.23, 0.23, 0.04, mat(0x4b3629, 0.95, 0), 12);
    soil.position.y = 0.38;
    g.add(soil);
    const leafMat = mat(BRAND.plant, 0.65, 0.02);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.52, 6), leafMat);
      leaf.position.set(Math.cos(angle) * 0.12, 0.56 + (i % 2) * 0.08, Math.sin(angle) * 0.12);
      leaf.rotation.z = Math.cos(angle) * 0.45;
      leaf.rotation.x = -Math.sin(angle) * 0.45;
      leaf.castShadow = true;
      g.add(leaf);
    }
    g.scale.setScalar(scale);
    return g;
  }

  function makeCharacter({ bodyColor, headColor, accentColor, isBot = false, glasses = false }) {
    const g = new THREE.Group();
    const legMat = mat(BRAND.ink, 0.8, 0.05);
    const bodyMat = mat(bodyColor, 0.65, isBot ? 0.25 : 0.05);
    const headMat = mat(headColor, 0.6, isBot ? 0.3 : 0.05);

    const legL = box(0.13, 0.34, 0.14, legMat);
    legL.position.set(-0.1, 0.17, 0);
    const legR = box(0.13, 0.34, 0.14, legMat);
    legR.position.set(0.1, 0.17, 0);
    g.add(legL, legR);

    const torso = box(0.42, 0.48, 0.26, bodyMat);
    torso.position.y = 0.58;
    g.add(torso);

    const armL = box(0.11, 0.36, 0.12, bodyMat);
    armL.position.set(-0.28, 0.58, 0);
    const armR = box(0.11, 0.36, 0.12, bodyMat);
    armR.position.set(0.28, 0.58, 0);
    g.add(armL, armR);

    const head = box(0.36, 0.34, 0.34, headMat);
    head.position.y = 1.02;
    g.add(head);

    if (isBot) {
      const visor = box(0.28, 0.11, 0.04, mat(accentColor, 0.2, 0.2, { emissive: accentColor, emissiveIntensity: 0.75 }), false, false);
      visor.position.set(0, 1.03, 0.17);
      g.add(visor);
      const ant = cyl(0.02, 0.02, 0.2, mat(BRAND.metal, 0.4, 0.5), 8);
      ant.position.set(0, 1.28, 0);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 10, 10),
        mat(accentColor, 0.2, 0.1, { emissive: accentColor, emissiveIntensity: 0.9 })
      );
      bulb.position.set(0, 1.39, 0);
      g.add(ant, bulb);
    } else {
      const hair = box(0.38, 0.12, 0.36, mat(0x1f2426, 0.85, 0.02));
      hair.position.set(0, 1.19, -0.01);
      g.add(hair);
      const eyeMat = mat(0x111111, 0.4, 0.1);
      const eyeL = box(0.05, 0.05, 0.03, eyeMat, false, false);
      eyeL.position.set(-0.08, 1.03, 0.17);
      const eyeR = box(0.05, 0.05, 0.03, eyeMat, false, false);
      eyeR.position.set(0.08, 1.03, 0.17);
      g.add(eyeL, eyeR);
      if (glasses) {
        const frameMat = mat(BRAND.amber, 0.35, 0.4);
        const bridge = box(0.24, 0.02, 0.02, frameMat, false, false);
        bridge.position.set(0, 1.04, 0.185);
        g.add(bridge);
      }
    }

    g.userData.parts = { legL, legR, armL, armR, head };
    return g;
  }

  /* ---------- Architecture: Floor & Cutaway Walls ---------- */
  const floorMat = mat(PALETTE.light.floor, 0.86, 0.03);
  const floorEdgeMat = mat(PALETTE.light.floorEdge, 0.8, 0.05);
  const wallMat = mat(PALETTE.light.wall, 0.88, 0.02);
  const wallTrimMat = mat(PALETTE.light.wallTrim, 0.65, 0.12);

  const floorSlab = box(13.4, 0.4, 11.4, floorEdgeMat, false, true);
  floorSlab.position.set(0, -0.22, 0);
  scene.add(floorSlab);

  const floorTop = box(13.0, 0.06, 11.0, floorMat, false, true);
  floorTop.position.set(0, -0.01, 0);
  scene.add(floorTop);

  // Subtle architectural grid lines on floor
  const grid = new THREE.GridHelper(11, 11, 0x2e7d74, 0xcbd6d3);
  grid.position.set(0, 0.025, 0);
  grid.material.opacity = 0.22;
  grid.material.transparent = true;
  scene.add(grid);

  // Back wall (-Z)
  const backWall = box(13.2, 4.2, 0.24, wallMat, true, true);
  backWall.position.set(0, 2.08, -5.58);
  scene.add(backWall);

  const backTrim = box(13.26, 0.16, 0.3, wallTrimMat, false, true);
  backTrim.position.set(0, 4.2, -5.58);
  scene.add(backTrim);

  // Left wall (-X)
  const leftWall = box(0.24, 4.2, 11.2, wallMat, true, true);
  leftWall.position.set(-6.58, 2.08, 0);
  scene.add(leftWall);

  const leftTrim = box(0.3, 0.16, 11.26, wallTrimMat, false, true);
  leftTrim.position.set(-6.58, 4.2, 0);
  scene.add(leftTrim);

  // Architectural window glow on left wall
  const windowFrame = box(0.1, 2.0, 2.8, mat(BRAND.ink, 0.5, 0.2));
  windowFrame.position.set(-6.44, 2.35, -0.5);
  scene.add(windowFrame);
  const windowGlassMat = mat(0xdff4f0, 0.15, 0.05, { emissive: 0x9ce3d8, emissiveIntensity: 0.32 });
  emissiveScreens.push(windowGlassMat);
  const windowGlass = box(0.06, 1.78, 2.56, windowGlassMat, false, false);
  windowGlass.position.set(-6.41, 2.35, -0.5);
  scene.add(windowGlass);

  /* ---------- Interactive Station Groups ---------- */
  const stationGroups = {};
  const stationRings = {};
  const pickables = [];

  function registerStation(id, x, z, radius = 1.95) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.userData.stationId = id;
    scene.add(g);
    stationGroups[id] = g;

    // Subtle zone rug / floor highlight ring
    const ringGeo = new THREE.RingGeometry(radius - 0.1, radius, 40);
    const ringMat = new THREE.MeshBasicMaterial({
      color: BRAND.teal,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.032;
    g.add(ring);
    stationRings[id] = ring;

    // Invisible click cylinder for forgiving raycast hit area
    const hit = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 2.8, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.y = 1.4;
    hit.userData.stationId = id;
    g.add(hit);
    pickables.push(hit);

    return g;
  }

  /* ===== STATION 1: Power BI & Dashboards Wall ===== */
  const biStation = registerStation("powerbi", -3.4, -3.2, 2.1);
  const biDesk = makeDesk(3.2, 1.25, 0.78, BRAND.wood);
  biStation.add(biDesk);

  const monCenter = makeMonitor(1.25, 0.74, "rfm.jpg", "RFM BI");
  monCenter.position.set(0, 1.56, -0.24);
  biStation.add(monCenter);

  const monLeft = makeMonitor(0.95, 0.62, "adidas.jpg", "Adidas");
  monLeft.position.set(-1.14, 1.49, -0.02);
  monLeft.rotation.y = 0.34;
  biStation.add(monLeft);

  const monRight = makeMonitor(0.95, 0.62, "saudi.jpg", "Saudi BI");
  monRight.position.set(1.14, 1.49, -0.02);
  monRight.rotation.y = -0.34;
  biStation.add(monRight);

  const biChair = makeChair(BRAND.teal);
  biChair.position.set(0, 0, 0.95);
  biChair.rotation.y = Math.PI;
  biStation.add(biChair);

  // Floating 3D Bar-Chart Sculpture beside Power BI desk
  const chartBars = [];
  const barPedestal = box(1.1, 0.14, 0.52, mat(BRAND.ink, 0.5, 0.2));
  barPedestal.position.set(0, 2.38, -0.45);
  biStation.add(barPedestal);
  [0.34, 0.58, 0.44, 0.78].forEach((bh, idx) => {
    const bMat = mat(idx === 3 ? BRAND.amber : BRAND.tealBright, 0.3, 0.15, {
      emissive: idx === 3 ? BRAND.amber : BRAND.teal,
      emissiveIntensity: 0.38
    });
    const bar = box(0.16, bh, 0.16, bMat);
    bar.position.set(-0.34 + idx * 0.23, 2.45 + bh / 2, -0.45);
    bar.userData.baseY = bar.position.y;
    bar.userData.phase = idx * 0.9;
    biStation.add(bar);
    chartBars.push(bar);
  });

  /* ===== STATION 2: AI & Automation Corner (n8n) ===== */
  const autoStation = registerStation("automation", 3.1, 1.3, 1.95);
  const autoDesk = makeDesk(2.5, 1.15, 0.78, BRAND.woodDark);
  autoStation.add(autoDesk);

  const autoMon = makeMonitor(1.22, 0.74, "ai-sales-agent.jpg", "n8n AI");
  autoMon.position.set(-0.42, 1.56, -0.2);
  autoStation.add(autoMon);

  // 3D glowing n8n workflow node board
  const wfBoard = box(0.92, 0.66, 0.06, mat(BRAND.ink, 0.3, 0.2));
  wfBoard.position.set(0.68, 1.48, -0.18);
  wfBoard.rotation.y = -0.22;
  autoStation.add(wfBoard);

  const wfNodes = [];
  [
    [-0.26, 0.12, BRAND.amber],
    [0.0, -0.06, BRAND.tealBright],
    [0.26, 0.12, BRAND.amber]
  ].forEach(([nx, ny, col]) => {
    const nMesh = box(0.15, 0.15, 0.08, mat(col, 0.25, 0.2, { emissive: col, emissiveIntensity: 0.65 }), false, false);
    nMesh.position.set(nx, ny, 0.05);
    wfBoard.add(nMesh);
    wfNodes.push(nMesh);
  });
  const wfPulse = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 10, 10),
    mat(0xffffff, 0.1, 0.1, { emissive: BRAND.amber, emissiveIntensity: 1.0 })
  );
  wfPulse.position.set(-0.26, 0.12, 0.08);
  wfBoard.add(wfPulse);

  const autoChair = makeChair(BRAND.amber);
  autoChair.position.set(0, 0, 0.92);
  autoChair.rotation.y = Math.PI;
  autoStation.add(autoChair);

  /* ===== STATION 3: Data & ML Lab ===== */
  const mlStation = registerStation("ml", 3.2, -3.2, 2.05);
  const mlDesk = makeDesk(2.3, 1.15, 0.78, BRAND.wood);
  mlDesk.position.set(-0.35, 0, 0);
  mlStation.add(mlDesk);

  const mlMon1 = makeMonitor(0.98, 0.64, "heart.jpg", "ML Model");
  mlMon1.position.set(-0.82, 1.5, -0.2);
  mlMon1.rotation.y = 0.15;
  mlStation.add(mlMon1);

  const mlMon2 = makeMonitor(0.98, 0.64, "breast.jpg", "Python");
  mlMon2.position.set(0.16, 1.5, -0.2);
  mlMon2.rotation.y = -0.15;
  mlStation.add(mlMon2);

  // Server rack tower with blinking status LEDs
  const rack = box(0.86, 2.15, 0.86, mat(BRAND.ink, 0.45, 0.4));
  rack.position.set(1.38, 1.08, -0.15);
  mlStation.add(rack);
  const serverLeds = [];
  for (let r = 0; r < 5; r++) {
    const slot = box(0.7, 0.18, 0.04, mat(0x163839, 0.5, 0.3), false, false);
    slot.position.set(1.38, 0.45 + r * 0.34, 0.29);
    mlStation.add(slot);
    const ledColor = r % 2 === 0 ? BRAND.amber : BRAND.tealBright;
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.05, 0.05),
      mat(ledColor, 0.2, 0.1, { emissive: ledColor, emissiveIntensity: 0.9 })
    );
    led.position.set(1.64, 0.45 + r * 0.34, 0.31);
    mlStation.add(led);
    serverLeds.push(led);
  }

  // Rotating 3D Neural / Data Cluster Sculpture above server rack
  const mlOrb = new THREE.Group();
  mlOrb.position.set(1.38, 2.68, -0.15);
  const coreMesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.32, 0),
    mat(BRAND.tealBright, 0.25, 0.2, { wireframe: true, emissive: BRAND.teal, emissiveIntensity: 0.7 })
  );
  const innerMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.16, 0),
    mat(BRAND.amber, 0.2, 0.3, { emissive: BRAND.amber, emissiveIntensity: 0.85 })
  );
  mlOrb.add(coreMesh, innerMesh);
  mlStation.add(mlOrb);

  /* ===== STATION 4: Omar's Main Desk ===== */
  const omarStation = registerStation("omar", -1.4, 0.8, 1.95);
  const omarDesk = makeDesk(2.4, 1.2, 0.78, BRAND.wood);
  omarStation.add(omarDesk);

  // Laptop
  const laptopBase = box(0.62, 0.04, 0.42, mat(BRAND.metal, 0.35, 0.6));
  laptopBase.position.set(0, 0.84, 0.05);
  omarStation.add(laptopBase);
  const laptopLid = box(0.62, 0.4, 0.03, mat(BRAND.metal, 0.35, 0.6));
  laptopLid.position.set(0, 1.03, -0.16);
  laptopLid.rotation.x = -0.22;
  omarStation.add(laptopLid);
  const laptopScreenMat = mat(BRAND.tealBright, 0.2, 0.1, { emissive: BRAND.tealBright, emissiveIntensity: 0.45 });
  emissiveScreens.push(laptopScreenMat);
  const laptopScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.34), laptopScreenMat);
  laptopScreen.position.set(0, 1.03, -0.14);
  laptopScreen.rotation.x = -0.22;
  omarStation.add(laptopScreen);

  // Warm Architect Desk Lamp
  const lampBase = cyl(0.14, 0.16, 0.05, mat(BRAND.ink, 0.4, 0.4));
  lampBase.position.set(-0.88, 0.84, -0.32);
  const lampArm = box(0.05, 0.56, 0.05, mat(BRAND.amber, 0.4, 0.5));
  lampArm.position.set(-0.88, 1.12, -0.32);
  lampArm.rotation.z = -0.18;
  const lampHead = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.22, 12),
    mat(BRAND.amber, 0.35, 0.3, { emissive: BRAND.amber, emissiveIntensity: 0.45 })
  );
  lampHead.position.set(-0.76, 1.38, -0.32);
  lampHead.rotation.z = 0.5;
  omarStation.add(lampBase, lampArm, lampHead);

  const omarLampLight = new THREE.PointLight(0xffb85c, 0.8, 6.5, 1.8);
  omarLampLight.position.set(-0.68, 1.32, -0.2);
  omarStation.add(omarLampLight);
  deskLamps.push(omarLampLight);

  // Coffee Mug
  const mug = cyl(0.07, 0.065, 0.14, mat(BRAND.cream, 0.4, 0.05), 12);
  mug.position.set(0.75, 0.89, 0.15);
  omarStation.add(mug);

  const omarChair = makeChair(BRAND.ink);
  omarChair.position.set(0, 0, 0.92);
  omarChair.rotation.y = Math.PI;
  omarStation.add(omarChair);

  /* ===== STATION 5: Trophy Shelf (47), Blog Library & Contact ===== */
  const proofStation = registerStation("proof", -4.5, 2.4, 1.9);

  // Bookshelf (12 Blog Articles)
  const shelfFrame = box(0.65, 2.25, 1.75, mat(BRAND.woodDark, 0.72, 0.05));
  shelfFrame.position.set(-0.95, 1.12, 0);
  proofStation.add(shelfFrame);
  const bookColors = [BRAND.amber, BRAND.teal, BRAND.ink, BRAND.tealBright, 0xd97757, BRAND.amberWarm];
  for (let row = 0; row < 3; row++) {
    for (let b = 0; b < 5; b++) {
      const bh = 0.28 + ((row + b) % 3) * 0.05;
      const book = box(0.32, bh, 0.16, mat(bookColors[(row * 5 + b) % bookColors.length], 0.6, 0.05));
      book.position.set(-0.78, 0.56 + row * 0.58, -0.58 + b * 0.28);
      proofStation.add(book);
    }
  }

  // Golden "47" DataCamp Trophy Pedestal + Contact Kiosk
  const pedestal = box(0.82, 1.05, 0.82, mat(BRAND.ink, 0.5, 0.2));
  pedestal.position.set(0.28, 0.52, -0.32);
  proofStation.add(pedestal);
  const trophyCup = cyl(0.22, 0.12, 0.36, mat(BRAND.amber, 0.25, 0.75, { emissive: BRAND.amber, emissiveIntensity: 0.28 }), 16);
  trophyCup.position.set(0.28, 1.28, -0.32);
  const trophyRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.035, 10, 24),
    mat(BRAND.amberWarm, 0.25, 0.8)
  );
  trophyRing.position.set(0.28, 1.32, -0.32);
  proofStation.add(trophyCup, trophyRing);

  // Glowing Contact Mailbox Terminal
  const kioskPost = box(0.18, 1.15, 0.18, mat(BRAND.metal, 0.45, 0.5));
  kioskPost.position.set(0.45, 0.58, 0.72);
  const kioskHead = box(0.64, 0.44, 0.42, mat(BRAND.teal, 0.4, 0.2, { emissive: BRAND.teal, emissiveIntensity: 0.35 }));
  kioskHead.position.set(0.45, 1.26, 0.72);
  const mailBadge = box(0.42, 0.24, 0.05, mat(BRAND.amber, 0.25, 0.2, { emissive: BRAND.amber, emissiveIntensity: 0.7 }), false, false);
  mailBadge.position.set(0.45, 1.26, 0.94);
  proofStation.add(kioskPost, kioskHead, mailBadge);

  const proofLamp = new THREE.PointLight(0xe8a33d, 0.65, 5.5, 1.8);
  proofLamp.position.set(0.45, 1.7, 0.7);
  proofStation.add(proofLamp);
  deskLamps.push(proofLamp);

  /* ---------- Cozy Espresso Corner & Plants (tiny-office charm) ---------- */
  const coffeeGroup = new THREE.Group();
  coffeeGroup.position.set(0.1, 0, -4.55);
  const counter = box(1.5, 0.9, 0.72, mat(BRAND.ink, 0.6, 0.15));
  counter.position.y = 0.45;
  const counterTop = box(1.58, 0.08, 0.78, mat(BRAND.wood, 0.55, 0.05));
  counterTop.position.y = 0.93;
  const espresso = box(0.48, 0.5, 0.42, mat(BRAND.metal, 0.35, 0.6));
  espresso.position.set(-0.25, 1.22, -0.05);
  const brewLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 8, 8),
    mat(BRAND.amber, 0.2, 0.1, { emissive: BRAND.amber, emissiveIntensity: 1 })
  );
  brewLight.position.set(-0.25, 1.36, 0.18);
  coffeeGroup.add(counter, counterTop, espresso, brewLight);
  scene.add(coffeeGroup);

  const plant1 = makePlant(1.15);
  plant1.position.set(-5.7, 0, -4.7);
  const plant2 = makePlant(1.0);
  plant2.position.set(5.4, 0, -4.7);
  const plant3 = makePlant(0.92);
  plant3.position.set(5.3, 0, 4.1);
  scene.add(plant1, plant2, plant3);

  /* ---------- Living Procedural Characters (tiny-office spirit) ---------- */
  const omarChar = makeCharacter({
    bodyColor: BRAND.teal,
    headColor: 0xf1c29b,
    accentColor: BRAND.amber,
    isBot: false,
    glasses: true
  });
  omarChar.position.set(-1.4, 0, 1.55);
  omarChar.rotation.y = Math.PI;
  scene.add(omarChar);

  const biBot = makeCharacter({
    bodyColor: 0x1b4547,
    headColor: 0xe6eeec,
    accentColor: BRAND.amber,
    isBot: true
  });
  biBot.position.set(0.2, 0, -2.2);
  scene.add(biBot);

  // Glowing data cube carried by BI Bot
  const dataCube = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.22, 0.22),
    mat(BRAND.amber, 0.2, 0.2, { emissive: BRAND.amber, emissiveIntensity: 0.85 })
  );
  dataCube.position.set(0, 0.72, 0.34);
  biBot.add(dataCube);

  const autoBot = makeCharacter({
    bodyColor: BRAND.ink,
    headColor: 0xdce8e6,
    accentColor: BRAND.tealBright,
    isBot: true
  });
  autoBot.position.set(3.1, 0, 2.15);
  autoBot.rotation.y = Math.PI;
  scene.add(autoBot);

  // Waypoint paths for living office loop
  const biBotPath = [
    new THREE.Vector3(2.2, 0, -1.7),
    new THREE.Vector3(0.1, 0, -2.0),
    new THREE.Vector3(-2.3, 0, -1.7),
    new THREE.Vector3(0.1, 0, -2.0)
  ];

  const omarPath = [
    { pos: new THREE.Vector3(-1.4, 0, 1.55), face: Math.PI, wait: 6.5 },
    { pos: new THREE.Vector3(-0.2, 0, -0.5), face: Math.PI, wait: 0.2 },
    { pos: new THREE.Vector3(0.1, 0, -3.55), face: Math.PI, wait: 3.5 }, // Espresso break
    { pos: new THREE.Vector3(-0.2, 0, -0.5), face: 0, wait: 0.2 }
  ];

  let biIdx = 0;
  let omarIdx = 0;
  let omarWait = 4.0;

  /* ---------- Theme Sync (Light / Dark) ---------- */
  function applyTheme() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const t = isDark ? PALETTE.dark : PALETTE.light;
    scene.background = new THREE.Color(t.bg);
    floorMat.color.setHex(t.floor);
    floorEdgeMat.color.setHex(t.floorEdge);
    wallMat.color.setHex(t.wall);
    wallTrimMat.color.setHex(t.wallTrim);
    hemiLight.color.setHex(t.ambient);
    hemiLight.intensity = t.ambientInt;
    sunLight.color.setHex(t.sunColor);
    sunLight.intensity = t.sunInt;
    fillLight.color.setHex(t.fillColor);
    fillLight.intensity = t.fillInt;
    deskLamps.forEach((l) => {
      l.intensity = t.lampInt;
    });
    emissiveScreens.forEach((m) => {
      m.emissiveIntensity = t.screenEmissive;
    });
  }
  applyTheme();

  const themeObserver = new MutationObserver(applyTheme);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  /* ---------- Camera Tweening & Station Focus ---------- */
  let activeStation = null;
  let hoveredStation = null;
  let camTween = null;

  function focusStation(id) {
    activeStation = id || null;
    const view = CAMERA_VIEWS[id] || CAMERA_VIEWS.overview;
    camTween = {
      targetPos: new THREE.Vector3(...view.pos),
      targetLook: new THREE.Vector3(...view.target),
      progress: 0
    };
    updateRingStates();
  }

  function updateRingStates() {
    Object.keys(stationRings).forEach((id) => {
      const ring = stationRings[id];
      const isAct = id === activeStation;
      const isHov = id === hoveredStation;
      ring.material.color.setHex(isAct || isHov ? BRAND.amber : BRAND.teal);
      ring.material.opacity = isAct ? 0.78 : isHov ? 0.52 : 0.2;
    });
  }

  controls.addEventListener("start", () => {
    camTween = null; // User drag takes immediate priority
  });

  /* ---------- Pointer Raycasting ---------- */
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = null;

  function getHitStation(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    return hits.length ? hits[0].object.userData.stationId : null;
  }

  function onPointerMove(e) {
    const hit = getHitStation(e.clientX, e.clientY);
    if (hit !== hoveredStation) {
      hoveredStation = hit;
      container.classList.toggle("is-hovering", Boolean(hit));
      updateRingStates();
      if (onHoverStation) onHoverStation(hit);
    }
  }

  function onPointerDown(e) {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  }

  function onPointerUp(e) {
    if (!pointerDownPos) return;
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    pointerDownPos = null;
    if (Math.hypot(dx, dy) > 7) return; // Ignore orbit drags
    const hit = getHitStation(e.clientX, e.clientY);
    if (hit && onSelectStation) {
      onSelectStation(hit);
    }
  }

  renderer.domElement.addEventListener("pointermove", onPointerMove);
  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("pointerup", onPointerUp);

  /* ---------- Resize ---------- */
  function onResize() {
    const w = container.clientWidth;
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener("resize", onResize);

  /* ---------- Animation Loop ---------- */
  const clock = new THREE.Clock();
  const tempVec = new THREE.Vector3();
  let animId = null;
  let paused = false;

  function stepWalk(char, targetPos, speed, dt, t) {
    const dist = char.position.distanceTo(targetPos);
    if (dist < 0.08) return true;
    const dir = tempVec.copy(targetPos).sub(char.position).normalize();
    char.position.addScaledVector(dir, Math.min(dist, speed * dt));
    const desiredYaw = Math.atan2(dir.x, dir.z);
    char.rotation.y = desiredYaw;
    const p = char.userData.parts;
    const swing = Math.sin(t * 9.5) * 0.45;
    p.legL.rotation.x = swing;
    p.legR.rotation.x = -swing;
    p.armL.rotation.x = -swing * 0.7;
    p.armR.rotation.x = swing * 0.7;
    return false;
  }

  function animate() {
    animId = requestAnimationFrame(animate);
    if (paused) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (camTween) {
      const alpha = reducedMotion ? 1 : Math.min(1, dt * 5.2);
      camera.position.lerp(camTween.targetPos, alpha);
      controls.target.lerp(camTween.targetLook, alpha);
      if (
        camera.position.distanceTo(camTween.targetPos) < 0.04 &&
        controls.target.distanceTo(camTween.targetLook) < 0.04
      ) {
        camTween = null;
      }
    }

    if (!reducedMotion) {
      // BI chart bars gentle breathing
      chartBars.forEach((bar) => {
        bar.scale.y = 0.85 + Math.sin(t * 2.1 + bar.userData.phase) * 0.16;
      });

      // ML neural orb slow spin
      mlOrb.rotation.y = t * 0.65;
      mlOrb.rotation.x = Math.sin(t * 0.5) * 0.25;

      // Server rack LED blink
      serverLeds.forEach((led, idx) => {
        led.material.emissiveIntensity = 0.45 + Math.max(0, Math.sin(t * 3.5 + idx * 1.4)) * 0.85;
      });

      // n8n workflow pulse moving across nodes
      const pPhase = (t * 0.55) % 1;
      wfPulse.position.x = -0.26 + pPhase * 0.52;
      wfPulse.position.y = Math.sin(pPhase * Math.PI) * -0.18 + 0.12;

      // BI Bot waypoint loop carrying glowing data cube
      const biTarget = biBotPath[biIdx];
      if (stepWalk(biBot, biTarget, 1.05, dt, t)) {
        biIdx = (biIdx + 1) % biBotPath.length;
      }
      dataCube.rotation.y = t * 1.8;

      // Omar desk typing + occasional coffee break
      const oNode = omarPath[omarIdx];
      if (omarWait > 0) {
        omarWait -= dt;
        omarChar.rotation.y = oNode.face;
        const p = omarChar.userData.parts;
        p.legL.rotation.x = 0;
        p.legR.rotation.x = 0;
        p.armL.rotation.x = -0.6 + Math.sin(t * 7.5) * 0.12;
        p.armR.rotation.x = -0.6 - Math.sin(t * 7.5) * 0.12;
      } else {
        const nextIdx = (omarIdx + 1) % omarPath.length;
        if (stepWalk(omarChar, omarPath[nextIdx].pos, 1.15, dt, t)) {
          omarIdx = nextIdx;
          omarWait = omarPath[omarIdx].wait;
        }
      }

      // Auto Bot subtle hover/work motion at Automation desk
      autoBot.position.y = Math.sin(t * 2.8) * 0.04;
      autoBot.userData.parts.armL.rotation.x = -0.55 + Math.sin(t * 6) * 0.15;
      autoBot.userData.parts.armR.rotation.x = -0.55 - Math.sin(t * 6) * 0.15;
    }

    controls.update();
    renderer.render(scene, camera);

    // Project 3D station anchors to 2D screen coordinates for crisp HTML labels
    if (onPinPositions) {
      const w = container.clientWidth;
      const h = container.clientHeight;
      const projected = {};
      Object.keys(PIN_ANCHORS).forEach((id) => {
        tempVec.copy(PIN_ANCHORS[id]).project(camera);
        projected[id] = {
          x: (tempVec.x * 0.5 + 0.5) * w,
          y: (-tempVec.y * 0.5 + 0.5) * h,
          visible: tempVec.z < 1
        };
      });
      onPinPositions(projected);
    }
  }

  animate();

  return {
    focusStation,
    setPaused(flag) {
      paused = flag;
      if (!flag) {
        onResize();
      }
    },
    dispose() {
      if (animId) cancelAnimationFrame(animId);
      themeObserver.disconnect();
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    }
  };
}
