import * as THREE from 'three';
import { WORLD_SIZE, ISLAND_RADIUS, POIS } from './constants.js';
import {
  createConcreteTexture,
  createWoodCrateTexture,
  createContainerTexture,
  createRoofTileTexture,
  createWaterTexture,
  createSkyTexture,
} from './textures.js';

// Simple seeded PRNG so every match shares the same crisp island layout
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getTerrainHeight(x, z) {
  const dist = Math.hypot(x, z);
  const norm = dist / ISLAND_RADIUS;
  if (norm > 1.25) return -7;

  // Smooth island bowl/plateau falloff into the sea
  const edge = Math.max(0, 1 - Math.pow(Math.max(0, norm - 0.62) / 0.45, 2.2));

  // Gentle rolling hills
  let h =
    Math.sin(x * 0.032) * Math.cos(z * 0.028) * 3.1 +
    Math.sin(x * 0.068 + 1.2) * Math.sin(z * 0.055 - 0.4) * 1.15 +
    Math.cos((x + z) * 0.02) * 1.4;

  // Flatten POI compounds slightly so buildings sit naturally
  const flatten = (px, pz, r, targetH) => {
    const d = Math.hypot(x - px, z - pz);
    if (d < r) {
      const t = Math.min(1, d / r);
      const blend = 1 - t * t * (3 - 2 * t);
      h = h * (1 - blend) + targetH * blend;
    }
  };

  flatten(0, -8, 42, 2.2);     // Military base
  flatten(-72, 24, 34, 1.0);   // Cargo harbor
  flatten(64, 54, 34, 1.8);    // Village
  flatten(58, -64, 28, 7.2);   // Elevated Radio Tower ridge
  flatten(-50, -56, 32, 2.0);  // Warehouses

  // Extra boost for Radio Tower ridge
  const towerDist = Math.hypot(x - 58, z + 64);
  const ridge = Math.max(0, 1 - towerDist / 58);

  const seaFloor = -6.5;
  const landH = (2.1 + h + ridge * 3.8) * edge + seaFloor * (1 - edge);
  return Math.max(-6.8, landH);
}

export function buildWorld(scene, highQuality = true) {
  const rng = mulberry32(202607);
  const colliders = [];     // { minX, maxX, minZ, maxZ, minY, maxY, isWall }
  const shootables = [];    // meshes bullets can impact
  const lootSpawns = [];    // candidate loot points { x, y, z, tier }

  // Sky dome
  const skyGeo = new THREE.SphereGeometry(520, 32, 20);
  const skyMat = new THREE.MeshBasicMaterial({ map: createSkyTexture(), side: THREE.BackSide, fog: false });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  scene.add(sky);

  // Subtle glowing sun disc in sky
  const sunGeo = new THREE.SphereGeometry(14, 16, 16);
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xffe8b0, fog: false });
  const sunDisc = new THREE.Mesh(sunGeo, sunMat);
  sunDisc.position.set(220, 145, -240);
  scene.add(sunDisc);

  // Lighting
  const hemi = new THREE.HemisphereLight(0xd9e8f5, 0x5c6244, 0.92);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffe7c2, 1.85);
  sun.position.set(110, 130, -90);
  sun.castShadow = highQuality;
  if (highQuality) {
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 20;
    sun.shadow.camera.far = 360;
    const d = 155;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0006;
  }
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0x88b4d8, 0.35);
  fill.position.set(-100, 60, 110);
  scene.add(fill);

  // Terrain mesh with vertex colors (sand, grass, olive hills, dirt roads)
  const segs = 128;
  const terrGeo = new THREE.PlaneGeometry(WORLD_SIZE + 80, WORLD_SIZE + 80, segs, segs);
  terrGeo.rotateX(-Math.PI / 2);

  const pos = terrGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cSand = new THREE.Color(0xcab48a);
  const cGrassA = new THREE.Color(0x556b3d);
  const cGrassB = new THREE.Color(0x6d7f48);
  const cRock = new THREE.Color(0x7d7a6e);
  const cRoad = new THREE.Color(0x9a896d);
  const cBasePad = new THREE.Color(0x828179);
  const tmpColor = new THREE.Color();

  // Road segment distance helper
  const distToSeg = (px, pz, ax, az, bx, bz) => {
    const abx = bx - ax, abz = bz - az;
    const lenSq = abx * abx + abz * abz || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq));
    return Math.hypot(px - (ax + t * abx), pz - (az + t * abz));
  };
  const roadPairs = [
    [0, -8, -72, 24],
    [0, -8, 64, 54],
    [0, -8, 58, -64],
    [0, -8, -50, -56],
    [-50, -56, -72, 24],
    [58, -64, 64, 54],
  ];

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    if (y < 0.8) {
      tmpColor.copy(cSand);
    } else if (y > 6.8) {
      tmpColor.copy(cGrassB).lerp(cRock, Math.min(1, (y - 6.8) / 4.2));
    } else {
      const patch = 0.5 + 0.5 * Math.sin(x * 0.05) * Math.cos(z * 0.05);
      tmpColor.copy(cGrassA).lerp(cGrassB, patch);
    }

    // Coastal sand blend
    if (y >= 0.8 && y < 1.85) {
      const t = (y - 0.8) / 1.05;
      tmpColor.copy(cSand).lerp(tmpColor, t);
    }

    // Dirt roads
    for (const [ax, az, bx, bz] of roadPairs) {
      const d = distToSeg(x, z, ax, az, bx, bz);
      if (d < 4.5 && y > 0.6) {
        const blend = 1 - Math.max(0, (d - 2.2) / 2.3);
        tmpColor.lerp(cRoad, Math.min(0.85, blend));
      }
    }

    // Military base concrete ground
    if (Math.abs(x) < 28 && Math.abs(z + 8) < 24) {
      tmpColor.lerp(cBasePad, 0.72);
    }

    // Slight natural noise
    const n = (Math.sin(x * 0.7 + z * 0.3) * 0.03);
    colors[i * 3] = Math.max(0, Math.min(1, tmpColor.r + n));
    colors[i * 3 + 1] = Math.max(0, Math.min(1, tmpColor.g + n));
    colors[i * 3 + 2] = Math.max(0, Math.min(1, tmpColor.b + n));
  }

  terrGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrGeo.computeVertexNormals();

  const terrMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.02,
  });
  const terrain = new THREE.Mesh(terrGeo, terrMat);
  terrain.receiveShadow = true;
  terrain.name = 'terrain';
  scene.add(terrain);
  shootables.push(terrain);

  // Ocean plane
  const waterTex = createWaterTexture();
  const oceanGeo = new THREE.PlaneGeometry(1100, 1100, 1, 1);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMat = new THREE.MeshStandardMaterial({
    map: waterTex,
    color: 0x2a7d9f,
    roughness: 0.25,
    metalness: 0.3,
    transparent: true,
    opacity: 0.88,
  });
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  ocean.position.y = -0.35;
  scene.add(ocean);

  // Shared materials
  const matConcrete = new THREE.MeshStandardMaterial({ map: createConcreteTexture('#8f8b80', 2), roughness: 0.9 });
  const matConcreteDark = new THREE.MeshStandardMaterial({ map: createConcreteTexture('#666760', 2), roughness: 0.92 });
  const matWallWarm = new THREE.MeshStandardMaterial({ map: createConcreteTexture('#c6b698', 2), roughness: 0.9 });
  const matWood = new THREE.MeshStandardMaterial({ map: createWoodCrateTexture(), roughness: 0.85 });
  const matRoof = new THREE.MeshStandardMaterial({ map: createRoofTileTexture(), roughness: 0.88 });
  const matSteel = new THREE.MeshStandardMaterial({ color: 0x454a4f, roughness: 0.5, metalness: 0.65 });
  const matSandbag = new THREE.MeshStandardMaterial({ color: 0x9b8d6e, roughness: 0.95 });
  const matContainerRed = new THREE.MeshStandardMaterial({ map: createContainerTexture('#8c3227'), roughness: 0.72, metalness: 0.35 });
  const matContainerBlue = new THREE.MeshStandardMaterial({ map: createContainerTexture('#2c5273'), roughness: 0.72, metalness: 0.35 });
  const matContainerGreen = new THREE.MeshStandardMaterial({ map: createContainerTexture('#3b563c'), roughness: 0.72, metalness: 0.35 });
  const matContainerRust = new THREE.MeshStandardMaterial({ map: createContainerTexture('#8c5a2b'), roughness: 0.78, metalness: 0.3 });
  const containerMats = [matContainerRed, matContainerBlue, matContainerGreen, matContainerRust];

  function addBox(x, yCenter, z, w, h, d, mat, opts = {}) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, yCenter, z);
    if (opts.rotY) mesh.rotation.y = opts.rotY;
    mesh.castShadow = highQuality && opts.castShadow !== false;
    mesh.receiveShadow = true;
    scene.add(mesh);
    if (!opts.noCollide) {
      // Approximate AABB for rotated boxes
      const cos = Math.abs(Math.cos(opts.rotY || 0));
      const sin = Math.abs(Math.sin(opts.rotY || 0));
      const bw = w * cos + d * sin;
      const bd = w * sin + d * cos;
      colliders.push({
        minX: x - bw / 2,
        maxX: x + bw / 2,
        minZ: z - bd / 2,
        maxZ: z + bd / 2,
        minY: yCenter - h / 2,
        maxY: yCenter + h / 2,
        isWall: opts.isWall !== false,
      });
    }
    if (opts.shootable !== false) {
      shootables.push(mesh);
    }
    return mesh;
  }

  function addCrateCluster(cx, cz, count = 2, tier = 1) {
    const baseY = getTerrainHeight(cx, cz);
    for (let i = 0; i < count; i++) {
      const ox = (rng() - 0.5) * 3.0;
      const oz = (rng() - 0.5) * 3.0;
      const s = 1.2 + rng() * 0.45;
      const py = getTerrainHeight(cx + ox, cz + oz);
      addBox(cx + ox, py + s / 2 - 0.05, cz + oz, s, s, s, matWood, { rotY: rng() * 0.8 });
    }
    lootSpawns.push({ x: cx + (rng() - 0.5) * 2.5, y: baseY + 0.1, z: cz + (rng() - 0.5) * 2.5, tier });
  }

  // Enterable Building helper (4 walls with doorways + roof)
  function addHouse(cx, cz, w, d, h, wallMat, roofMat, openSides = ['south']) {
    const groundY = getTerrainHeight(cx, cz);
    const thick = 0.55;
    const doorW = 3.2;

    // Floor slab slightly above terrain
    addBox(cx, groundY + 0.08, cz, w, 0.45, d, matConcreteDark, { noCollide: true });

    const buildWallWithDoor = (isXAxis, fixedCoord, length, hasDoor) => {
      if (!hasDoor) {
        if (isXAxis) {
          addBox(cx, groundY + h / 2, fixedCoord, length, h, thick, wallMat);
        } else {
          addBox(fixedCoord, groundY + h / 2, cz, thick, h, length, wallMat);
        }
      } else {
        const seg = (length - doorW) / 2;
        if (seg > 0.4) {
          if (isXAxis) {
            addBox(cx - (doorW / 2 + seg / 2), groundY + h / 2, fixedCoord, seg, h, thick, wallMat);
            addBox(cx + (doorW / 2 + seg / 2), groundY + h / 2, fixedCoord, seg, h, thick, wallMat);
            // Lintel above door
            addBox(cx, groundY + h - 0.65, fixedCoord, doorW + 0.2, 1.3, thick, wallMat, { noCollide: true });
          } else {
            addBox(fixedCoord, groundY + h / 2, cz - (doorW / 2 + seg / 2), thick, h, seg, wallMat);
            addBox(fixedCoord, groundY + h / 2, cz + (doorW / 2 + seg / 2), thick, h, seg, wallMat);
            addBox(fixedCoord, groundY + h - 0.65, cz, thick, 1.3, doorW + 0.2, wallMat, { noCollide: true });
          }
        }
      }
    };

    buildWallWithDoor(true, cz + d / 2, w, openSides.includes('south'));
    buildWallWithDoor(true, cz - d / 2, w, openSides.includes('north'));
    buildWallWithDoor(false, cx + w / 2, d, openSides.includes('east'));
    buildWallWithDoor(false, cx - w / 2, d, openSides.includes('west'));

    // Roof
    addBox(cx, groundY + h + 0.28, cz, w + 1.0, 0.5, d + 1.0, roofMat, { noCollide: true });

    // Inside cover crate + guaranteed loot
    addBox(cx + w * 0.25, groundY + 0.65, cz - d * 0.22, 1.3, 1.2, 1.3, matWood);
    lootSpawns.push({ x: cx - w * 0.18, y: groundY + 0.35, z: cz + d * 0.12, tier: 2 });
    lootSpawns.push({ x: cx + w * 0.12, y: groundY + 0.35, z: cz + d * 0.22, tier: 1 });
  }

  // Open-ended military hangar
  function addHangar(cx, cz, w, d, h) {
    const groundY = getTerrainHeight(cx, cz);
    addBox(cx, groundY + 0.05, cz, w, 0.4, d, matConcreteDark, { noCollide: true });
    // Side walls only (north/south open for fast combat flow)
    addBox(cx - w / 2, groundY + h / 2, cz, 0.7, h, d, matConcrete);
    addBox(cx + w / 2, groundY + h / 2, cz, 0.7, h, d, matConcrete);
    // Steel roof
    addBox(cx, groundY + h + 0.3, cz, w + 1.2, 0.65, d + 1.0, matSteel, { noCollide: true });
    // Interior cover & loot
    addBox(cx - 2.4, groundY + 0.85, cz - 2, 2.2, 1.6, 1.4, matWood);
    addBox(cx + 2.6, groundY + 0.85, cz + 2.5, 2.2, 1.6, 1.4, matSandbag);
    lootSpawns.push({ x: cx, y: groundY + 0.25, z: cz, tier: 3 });
    lootSpawns.push({ x: cx + 2.2, y: groundY + 0.25, z: cz - 4, tier: 2 });
    lootSpawns.push({ x: cx - 2.4, y: groundY + 0.25, z: cz + 4, tier: 2 });
  }

  function addWatchtower(cx, cz) {
    const y = getTerrainHeight(cx, cz);
    const legH = 7.5;
    const off = 1.6;
    [[-off, -off], [off, -off], [-off, off], [off, off]].forEach(([ox, oz]) => {
      addBox(cx + ox, y + legH / 2, cz + oz, 0.45, legH, 0.45, matConcreteDark);
    });
    addBox(cx, y + legH, cz, 4.4, 0.45, 4.4, matSteel, { noCollide: true });
    addBox(cx, y + legH + 0.85, cz + 2.0, 4.4, 1.1, 0.25, matSteel, { noCollide: true });
    addBox(cx, y + legH + 0.85, cz - 2.0, 4.4, 1.1, 0.25, matSteel, { noCollide: true });
    addBox(cx + 2.0, y + legH + 0.85, cz, 0.25, 1.1, 4.4, matSteel, { noCollide: true });
    addBox(cx - 2.0, y + legH + 0.85, cz, 0.25, 1.1, 4.4, matSteel, { noCollide: true });
    // Roof canopy
    addBox(cx, y + legH + 3.1, cz, 4.8, 0.35, 4.8, matConcreteDark, { noCollide: true });
    lootSpawns.push({ x: cx, y: y + 0.15, z: cz, tier: 2 });
  }

  function addContainer(cx, cz, length = 6.4, rotY = 0, stack = 1) {
    const groundY = getTerrainHeight(cx, cz);
    const h = 2.65;
    const w = 2.6;
    for (let i = 0; i < stack; i++) {
      const mat = containerMats[Math.floor(rng() * containerMats.length)];
      addBox(cx, groundY + h / 2 + i * h - 0.1, cz, length, h, w, mat, { rotY });
    }
  }

  // ===== POI 1: MILITARY BASE (center) =====
  addHangar(-12, -12, 12, 22, 6.2);
  addHangar(12, -10, 12, 20, 6.2);
  addWatchtower(-24, 10);
  addWatchtower(24, -26);
  // Perimeter walls with clear openings
  addBox(-16, getTerrainHeight(-16, 14) + 1.4, 14, 18, 2.8, 0.8, matConcrete);
  addBox(16, getTerrainHeight(16, 14) + 1.4, 14, 18, 2.8, 0.8, matConcrete);
  addBox(-16, getTerrainHeight(-16, -28) + 1.4, -28, 18, 2.8, 0.8, matConcrete);
  addBox(16, getTerrainHeight(16, -28) + 1.4, -28, 18, 2.8, 0.8, matConcrete);
  // Center sandbag barricade + high-tier crates
  addBox(0, getTerrainHeight(0, 4) + 0.65, 4, 6.5, 1.3, 1.2, matSandbag);
  addCrateCluster(0, -10, 3, 3);
  addCrateCluster(0, 8, 2, 2);

  // ===== POI 2: CARGO HARBOR (west) =====
  // Concrete pier floor
  addBox(-74, getTerrainHeight(-74, 24) - 0.1, 24, 42, 0.8, 48, matConcreteDark, { noCollide: true });
  addContainer(-80, 12, 8.5, 0, 2);
  addContainer(-68, 12, 8.5, 0, 1);
  addContainer(-82, 24, 8.5, 0, 1);
  addContainer(-66, 28, 8.0, Math.PI / 2, 2);
  addContainer(-74, 38, 8.5, 0, 1);
  addContainer(-60, 20, 7.0, 0.35, 1);
  addHouse(-86, 36, 12, 10, 4.4, matConcrete, matSteel, ['east', 'north']);
  addCrateCluster(-72, 20, 3, 2);
  addCrateCluster(-64, 36, 2, 2);
  addCrateCluster(-78, 6, 2, 3);

  // ===== POI 3: COASTAL VILLAGE (southeast) =====
  addHouse(56, 46, 9.5, 8.5, 4.2, matWallWarm, matRoof, ['south', 'west']);
  addHouse(72, 48, 10, 9, 4.3, matWallWarm, matRoof, ['south', 'east']);
  addHouse(64, 64, 11, 8.5, 4.2, matWallWarm, matRoof, ['north', 'west']);
  addHouse(48, 62, 8.5, 8, 4.0, matWallWarm, matRoof, ['east', 'north']);
  addHouse(78, 62, 8.5, 8.5, 4.1, matWallWarm, matRoof, ['west', 'south']);
  addCrateCluster(64, 54, 2, 2);
  addCrateCluster(52, 54, 2, 1);

  // ===== POI 4: RADIO TOWER (northeast ridge) =====
  const rtY = getTerrainHeight(58, -64);
  addBox(58, rtY + 0.1, -64, 22, 0.7, 22, matConcreteDark, { noCollide: true });
  // Tall lattice tower legs
  [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]].forEach(([ox, oz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 26, 6), matContainerRed);
    leg.position.set(58 + ox, rtY + 13, -64 + oz);
    leg.castShadow = highQuality;
    scene.add(leg);
  });
  // Cross rings + antenna mast
  [6, 12, 18, 24].forEach((ry) => {
    const r = 4.6 - ry * 0.08;
    addBox(58, rtY + ry, -64, r, 0.25, r, matSteel, { noCollide: true, shootable: false });
  });
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xff3b30 })
  );
  beacon.position.set(58, rtY + 26.8, -64);
  scene.add(beacon);

  addHouse(68, -62, 8, 7.5, 4.0, matConcrete, matSteel, ['west']);
  addCrateCluster(54, -56, 3, 3);
  addCrateCluster(60, -72, 2, 2);

  // ===== POI 5: NORTH WAREHOUSES (northwest) =====
  addHangar(-52, -52, 12, 20, 5.6);
  addHangar(-36, -60, 11, 18, 5.4);
  addContainer(-64, -62, 7.5, 0.15, 1);
  addCrateCluster(-46, -42, 3, 2);
  addCrateCluster(-58, -56, 2, 2);

  // ===== TREES (Pines + Coastal Palms) =====
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c422c, roughness: 0.95 });
  const pineMat1 = new THREE.MeshStandardMaterial({ color: 0x2f4d2d, roughness: 0.92 });
  const pineMat2 = new THREE.MeshStandardMaterial({ color: 0x3b5d34, roughness: 0.92 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x76746b, roughness: 0.94 });

  function isNearPoiOrRoad(x, z) {
    for (const p of POIS) {
      if (Math.hypot(x - p.x, z - p.z) < p.radius - 2) return true;
    }
    for (const [ax, az, bx, bz] of roadPairs) {
      if (distToSeg(x, z, ax, az, bx, bz) < 6.5) return true;
    }
    return false;
  }

  let treesPlaced = 0;
  for (let attempt = 0; attempt < 900 && treesPlaced < 125; attempt++) {
    const angle = rng() * Math.PI * 2;
    const rad = 26 + Math.sqrt(rng()) * (ISLAND_RADIUS - 36);
    const x = Math.cos(angle) * rad;
    const z = Math.sin(angle) * rad;
    const y = getTerrainHeight(x, z);
    if (y < 1.2 || isNearPoiOrRoad(x, z)) continue;

    const scale = 0.8 + rng() * 0.65;
    const group = new THREE.Group();
    group.position.set(x, y - 0.15, z);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.36 * scale, 2.8 * scale, 6), trunkMat);
    trunk.position.y = 1.4 * scale;
    trunk.castShadow = highQuality;
    group.add(trunk);

    const cone1 = new THREE.Mesh(new THREE.ConeGeometry(2.4 * scale, 4.0 * scale, 7), pineMat1);
    cone1.position.y = 3.8 * scale;
    cone1.castShadow = highQuality;
    group.add(cone1);

    const cone2 = new THREE.Mesh(new THREE.ConeGeometry(1.7 * scale, 3.2 * scale, 7), pineMat2);
    cone2.position.y = 5.8 * scale;
    cone2.castShadow = highQuality;
    group.add(cone2);

    scene.add(group);
    colliders.push({
      minX: x - 0.55 * scale,
      maxX: x + 0.55 * scale,
      minZ: z - 0.55 * scale,
      maxZ: z + 0.55 * scale,
      minY: y - 1,
      maxY: y + 6 * scale,
      isWall: false,
    });
    shootables.push(trunk, cone1, cone2);
    treesPlaced++;
  }

  // Scattered tactical boulders & road cover crates
  for (let i = 0; i < 48; i++) {
    const angle = rng() * Math.PI * 2;
    const rad = 28 + Math.sqrt(rng()) * (ISLAND_RADIUS - 34);
    const x = Math.cos(angle) * rad;
    const z = Math.sin(angle) * rad;
    const y = getTerrainHeight(x, z);
    if (y < 0.7 || isNearPoiOrRoad(x, z)) continue;

    const r = 1.1 + rng() * 1.4;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rockMat);
    rock.position.set(x, y + r * 0.42, z);
    rock.rotation.set(rng() * 3, rng() * 3, rng() * 3);
    rock.scale.set(1.2, 0.75, 1.0);
    rock.castShadow = highQuality;
    rock.receiveShadow = true;
    scene.add(rock);
    shootables.push(rock);
    colliders.push({
      minX: x - r * 0.9,
      maxX: x + r * 0.9,
      minZ: z - r * 0.85,
      maxZ: z + r * 0.85,
      minY: y - 1,
      maxY: y + r * 1.2,
      isWall: true,
    });
  }

  // Extra scattered roadside loot points
  for (let i = 0; i < 32; i++) {
    const angle = rng() * Math.PI * 2;
    const rad = 18 + rng() * (ISLAND_RADIUS - 42);
    const x = Math.cos(angle) * rad;
    const z = Math.sin(angle) * rad;
    const y = getTerrainHeight(x, z);
    if (y > 1.2) {
      lootSpawns.push({ x, y: y + 0.12, z, tier: rng() > 0.7 ? 2 : 1 });
    }
  }

  // Shrinking Blue Zone glowing energy cylinder
  const zoneGeo = new THREE.CylinderGeometry(1, 1, 140, 64, 1, true);
  const zoneMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const blueZoneMesh = new THREE.Mesh(zoneGeo, zoneMat);
  blueZoneMesh.position.y = 48;
  scene.add(blueZoneMesh);

  // Top glowing rim ring for zone visibility
  const rimGeo = new THREE.TorusGeometry(1, 0.015, 8, 72);
  rimGeo.rotateX(Math.PI / 2);
  const rimMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.65 });
  const zoneRim = new THREE.Mesh(rimGeo, rimMat);
  zoneRim.position.y = 22;
  scene.add(zoneRim);

  return {
    terrain,
    ocean,
    colliders,
    shootables,
    lootSpawns,
    blueZoneMesh,
    zoneRim,
    beacon,
    pois: POIS,
    roadPairs,
  };
}
