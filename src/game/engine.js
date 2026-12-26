import * as THREE from 'three';
import {
  ISLAND_RADIUS,
  TOTAL_BOTS,
  WEAPONS,
  WEAPON_LIST,
  ZONE_PHASES,
  POIS,
  DIFFICULTY,
  BOT_NAMES,
  ARMOR_REDUCTION,
} from './constants.js';
import { sound } from './audio.js';
import { buildWorld, getTerrainHeight } from './world.js';
import { buildCharacterMesh, buildLootMesh, buildAirdropMesh } from './entities.js';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function makeWeaponInstance(weaponId) {
  const cfg = WEAPONS[weaponId];
  return {
    id: weaponId,
    ammo: cfg.magSize,
    reserve: cfg.defaultReserve,
  };
}

export class IronZoneGame {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ui = ui;

    this.lang = localStorage.getItem('ironzone_lang') === 'en' ? 'en' : 'ar';
    this.difficultyKey = 'normal';
    this.highQuality = true;
    this.cameraMode = 'TPP'; // 'TPP' | 'FPP'

    this.state = 'lobby'; // 'lobby' | 'dropping' | 'playing' | 'paused' | 'victory' | 'eliminated'

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xbfd0d9, 0.0036);

    this.camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.15, 650);
    this.raycaster = new THREE.Raycaster();
    this.clock = new THREE.Clock();

    // Dynamic world state
    this.world = buildWorld(this.scene, this.highQuality);
    this.bots = [];
    this.loot = [];
    this.tracers = [];
    this.particles = [];
    this.grenades = [];
    this.airdrop = null;
    this.firingPings = []; // { x, z, time }

    // Zone state
    this.zone = {
      phase: 0,
      phaseState: 'waiting', // 'waiting' | 'shrinking'
      timer: ZONE_PHASES[0].wait,
      cx: 0,
      cz: 0,
      radius: ISLAND_RADIUS + 18,
      startCx: 0,
      startCz: 0,
      startRadius: ISLAND_RADIUS + 18,
      nextCx: 0,
      nextCz: 0,
      nextRadius: ZONE_PHASES[0].radius,
      dmg: ZONE_PHASES[0].dmg,
    };

    // Player state
    this.player = null;
    this.playerMesh = null;
    this.playerWeaponMesh = null;

    // Input state
    this.keys = new Set();
    this.mouseDown = false;
    this.ads = false;
    this.pointerLocked = false;
    this.draggingLook = false;
    this.lastPointer = { x: 0, y: 0 };
    this.touchMove = { x: 0, y: 0 };
    this.mapOpen = false;

    // Visual feedback state
    this.lobbyAngle = 0;
    this.screenShake = 0;
    this.hitmarkerTimer = 0;
    this.hitmarkerHead = false;
    this.damageFlash = 0;
    this.matchTime = 0;
    this.stats = { kills: 0, damage: 0, headshots: 0, distance: 0, bestWeapon: 'M4A1' };
    this.airdropTimer = 36;
    this.zoneDmgTick = 0;
    this.stepTimer = 0;
    this.uiTick = 0;
    this.killFeed = [];
    this.nearbyLoot = null;

    this._createPlayer();
    this._bindEvents();
    this._animate();
  }

  _createPlayer() {
    this.playerMesh = buildCharacterMesh(true, 0x3b4d34);
    this.scene.add(this.playerMesh.root);

    this.player = {
      x: 0,
      y: 80,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw: 0,
      pitch: -0.18,
      hp: 100,
      maxHp: 100,
      boost: 0,
      helmet: 0,
      vest: 0,
      crouching: false,
      grounded: false,
      slots: [makeWeaponInstance('m4a1'), null, null],
      activeSlot: 0,
      medkits: 2,
      energy: 1,
      grenades: 2,
      fireCooldown: 0,
      reloading: false,
      reloadTimer: 0,
      healing: false,
      healTimer: 0,
      recoilOffset: 0,
      muzzleTimer: 0,
      walkCycle: 0,
      alive: true,
    };

    this.playerWeaponMesh = this.playerMesh.setWeapon('m4a1');
    this.playerMesh.root.visible = false;
  }

  setConfig({ difficulty, cameraMode, highQuality, lang }) {
    if (difficulty && DIFFICULTY[difficulty]) this.difficultyKey = difficulty;
    if (cameraMode) this.cameraMode = cameraMode;
    if (typeof highQuality === 'boolean') {
      this.highQuality = highQuality;
      this.renderer.shadowMap.enabled = highQuality;
    }
    if (lang) this.lang = lang;
  }

  startMatch() {
    sound.unlock();
    this._clearDynamicObjects();

    // Reset player on parachute drop over a scenic random vector framing the whole island
    const startAngle = Math.random() * Math.PI * 2;
    const startDist = 18 + Math.random() * 14;
    this.player.x = Math.cos(startAngle) * startDist;
    this.player.z = Math.sin(startAngle) * startDist;
    this.player.y = 58;
    this.player.vx = 0;
    this.player.vy = -8;
    this.player.vz = 0;
    this.player.yaw = Math.atan2(this.player.x, this.player.z); // face toward center (0,0) because camera looks down -Z
    this.player.pitch = -0.6;
    this.player.hp = 100;
    this.player.boost = 20;
    this.player.helmet = 1;
    this.player.vest = 1;
    this.player.crouching = false;
    this.player.grounded = false;
    this.player.slots = [makeWeaponInstance('mp5k'), makeWeaponInstance('m4a1'), null];
    this.player.activeSlot = 1;
    this.player.medkits = 2;
    this.player.energy = 2;
    this.player.grenades = 2;
    this.player.fireCooldown = 0;
    this.player.reloading = false;
    this.player.reloadTimer = 0;
    this.player.healing = false;
    this.player.healTimer = 0;
    this.player.recoilOffset = 0;
    this.player.alive = true;

    this.playerWeaponMesh = this.playerMesh.setWeapon('m4a1');
    this.playerMesh.setArmorColors(1, 1);
    this.playerMesh.parachute.visible = true;
    this.playerMesh.root.visible = this.cameraMode === 'TPP';
    this.playerMesh.root.position.set(this.player.x, this.player.y, this.player.z);

    // Reset zone
    const firstCx = (Math.random() - 0.5) * 44;
    const firstCz = (Math.random() - 0.5) * 44;
    this.zone = {
      phase: 0,
      phaseState: 'waiting',
      timer: ZONE_PHASES[0].wait,
      cx: 0,
      cz: 0,
      radius: ISLAND_RADIUS + 18,
      startCx: 0,
      startCz: 0,
      startRadius: ISLAND_RADIUS + 18,
      nextCx: firstCx,
      nextCz: firstCz,
      nextRadius: ZONE_PHASES[0].radius,
      dmg: ZONE_PHASES[0].dmg,
    };

    // Reset stats & timers
    this.stats = { kills: 0, damage: 0, headshots: 0, distance: 0, bestWeapon: 'M4A1' };
    this.matchTime = 0;
    this.airdropTimer = 30;
    this.killFeed = [];
    this.ads = false;
    this.mapOpen = false;
    this.damageFlash = 0;
    this.screenShake = 0;
    this.state = 'dropping';

    this._spawnLoot();
    this._spawnBots();
    this._updateZoneVisual();

    this.ui.onStateChange?.('dropping');
    this.ui.onKillFeed?.([]);
    this.ui.onToast?.(this.lang === 'ar' ? 'اختر مكان الهبوط — Space للنزول السريع' : 'Steer your landing — Space to fast-drop');

    // Request pointer lock on non-touch devices
    if (!('ontouchstart' in window)) {
      this.requestLock();
    }
  }

  _clearDynamicObjects() {
    for (const b of this.bots) this.scene.remove(b.mesh.root);
    this.bots = [];

    for (const l of this.loot) this.scene.remove(l.mesh);
    this.loot = [];

    for (const t of this.tracers) this.scene.remove(t.mesh);
    this.tracers = [];

    for (const p of this.particles) this.scene.remove(p.mesh);
    this.particles = [];

    for (const g of this.grenades) this.scene.remove(g.mesh);
    this.grenades = [];

    if (this.airdrop) {
      this.scene.remove(this.airdrop.mesh);
      this.airdrop = null;
    }
    this.firingPings = [];
  }

  _spawnLoot() {
    for (const sp of this.world.lootSpawns) {
      const r = Math.random();
      if (r < 0.34) {
        // Weapon spawn
        let pool = ['mp5k', 'm870', 'm4a1'];
        if (sp.tier === 2) pool = ['m4a1', 'ak47', 'mp5k', 'm870'];
        if (sp.tier === 3) pool = ['m4a1', 'ak47', 'kar98k'];
        const wId = pool[Math.floor(Math.random() * pool.length)];
        this._addLootItem(sp.x, sp.z, 'weapon', { weaponId: wId });
      } else if (r < 0.52) {
        this._addLootItem(sp.x, sp.z, 'ammo', { amount: 40 });
      } else if (r < 0.68) {
        this._addLootItem(sp.x, sp.z, 'medkit', { amount: 1 });
      } else if (r < 0.8) {
        this._addLootItem(sp.x, sp.z, 'energy', { amount: 1 });
      } else if (r < 0.88) {
        const tier = sp.tier === 3 ? 3 : sp.tier === 2 ? 2 : 1;
        this._addLootItem(sp.x, sp.z, Math.random() > 0.5 ? 'helmet' : 'vest', { tier });
      } else {
        this._addLootItem(sp.x, sp.z, 'grenade', { amount: 1 });
      }
    }
  }

  _addLootItem(x, z, type, extra = {}) {
    const y = getTerrainHeight(x, z);
    const mesh = buildLootMesh(type, extra.weaponId, extra.tier || 1);
    mesh.position.set(x, y + 0.05, z);
    this.scene.add(mesh);
    this.loot.push({
      id: Math.random().toString(36).slice(2),
      x,
      y,
      z,
      type,
      mesh,
      ...extra,
    });
  }

  _spawnBots() {
    const shuffledNames = [...BOT_NAMES].sort(() => Math.random() - 0.5);
    const outfitPalette = [0x4b4237, 0x3b484d, 0x514734, 0x3f4338, 0x4c3c3a, 0x383e46];

    for (let i = 0; i < TOTAL_BOTS; i++) {
      // Spread bots across POIs and outer terrain
      let x, z;
      if (i < POIS.length * 3) {
        const poi = POIS[i % POIS.length];
        const a = Math.random() * Math.PI * 2;
        const d = 6 + Math.random() * (poi.radius - 4);
        x = poi.x + Math.cos(a) * d;
        z = poi.z + Math.sin(a) * d;
      } else {
        const a = Math.random() * Math.PI * 2;
        const d = 25 + Math.random() * (ISLAND_RADIUS - 38);
        x = Math.cos(a) * d;
        z = Math.sin(a) * d;
      }
      const y = getTerrainHeight(x, z);
      const mesh = buildCharacterMesh(false, outfitPalette[i % outfitPalette.length]);
      const weaponId = WEAPON_LIST[Math.floor(Math.random() * 4)]; // m4/ak/mp5/kar (weighted away from shotgun at range)
      const wMesh = mesh.setWeapon(weaponId);
      const helmet = Math.random() > 0.55 ? 2 : Math.random() > 0.35 ? 1 : 0;
      const vest = Math.random() > 0.5 ? 2 : Math.random() > 0.3 ? 1 : 0;
      mesh.setArmorColors(helmet, vest);
      mesh.root.position.set(x, y, z);
      this.scene.add(mesh.root);

      this.bots.push({
        id: `bot_${i}`,
        name: shuffledNames[i % shuffledNames.length],
        x,
        y,
        z,
        yaw: Math.random() * Math.PI * 2,
        hp: 100,
        helmet,
        vest,
        weaponId,
        mesh,
        weaponMesh: wMesh,
        alive: true,
        target: null,
        moveTarget: { x: x + (Math.random() - 0.5) * 30, z: z + (Math.random() - 0.5) * 30 },
        fireCooldown: 0.8 + Math.random() * 1.4,
        decisionTimer: Math.random() * 2,
        strafeDir: Math.random() > 0.5 ? 1 : -1,
        walkCycle: Math.random() * 6,
        muzzleTimer: 0,
        zoneDmgTick: 0,
        dyingTimer: 0,
      });
    }
  }

  _spawnAirdrop() {
    const a = Math.random() * Math.PI * 2;
    const d = Math.random() * Math.min(48, this.zone.nextRadius * 0.65);
    const x = clamp(this.zone.nextCx + Math.cos(a) * d, -100, 100);
    const z = clamp(this.zone.nextCz + Math.sin(a) * d, -100, 100);
    const groundY = getTerrainHeight(x, z);
    const mesh = buildAirdropMesh();
    mesh.position.set(x, 78, z);
    this.scene.add(mesh);
    this.airdrop = {
      x,
      z,
      y: 78,
      groundY,
      mesh,
      landed: false,
      looted: false,
      smokeTimer: 0,
    };
    sound.playAirdrop();
    this.ui.onToast?.(this.lang === 'ar' ? 'تم رصد صندوق إمداد جوي! ابحث عن الدخان الأحمر' : 'Supply Drop incoming! Watch for the red smoke');
  }

  requestLock() {
    try {
      if (this.canvas.requestPointerLock) {
        this.canvas.requestPointerLock();
      }
    } catch {
      // Fallback drag aim handles unlocked mode seamlessly
    }
  }

  togglePause() {
    if (this.state === 'playing' || this.state === 'dropping') {
      this.prevPlayState = this.state;
      this.state = 'paused';
      if (document.pointerLockElement) document.exitPointerLock?.();
      this.ui.onStateChange?.('paused');
    } else if (this.state === 'paused') {
      this.state = this.prevPlayState || 'playing';
      this.ui.onStateChange?.(this.state);
      if (!('ontouchstart' in window)) this.requestLock();
    }
  }

  toggleCameraMode() {
    this.cameraMode = this.cameraMode === 'TPP' ? 'FPP' : 'TPP';
    if (this.playerMesh) {
      this.playerMesh.root.visible = this.cameraMode === 'TPP' && this.state !== 'lobby';
    }
    this.ui.onToast?.(this.cameraMode === 'TPP'
      ? (this.lang === 'ar' ? 'منظور الشخص الثالث (TPP)' : 'Third-Person View (TPP)')
      : (this.lang === 'ar' ? 'منظور الشخص الأول (FPP)' : 'First-Person View (FPP)'));
  }

  toggleMap() {
    if (this.state !== 'playing' && this.state !== 'dropping') return;
    this.mapOpen = !this.mapOpen;
    this.ui.onMapToggle?.(this.mapOpen);
  }

  selectSlot(index) {
    if (!this.player || !this.player.slots[index]) return;
    if (this.player.activeSlot === index) return;
    this.player.activeSlot = index;
    this.player.reloading = false;
    this.player.healing = false;
    const w = this.player.slots[index];
    this.playerWeaponMesh = this.playerMesh.setWeapon(w.id);
    sound.playReload();
  }

  triggerReload() {
    const p = this.player;
    const w = p.slots[p.activeSlot];
    if (!w || p.reloading || this.state !== 'playing') return;
    const cfg = WEAPONS[w.id];
    if (w.ammo >= cfg.magSize || w.reserve <= 0) return;
    p.reloading = true;
    p.healing = false;
    p.reloadTimer = cfg.reloadTime;
    sound.playReload();
  }

  triggerHeal() {
    const p = this.player;
    if (p.healing || this.state !== 'playing') return;
    if (p.hp < p.maxHp && p.medkits > 0) {
      p.healing = true;
      p.reloading = false;
      p.healTimer = 2.6;
      this.ui.onToast?.(this.lang === 'ar' ? 'جارٍ استخدام حقيبة الإسعاف…' : 'Applying Medkit…');
    } else if (p.boost < 90 && p.energy > 0) {
      p.energy--;
      p.boost = Math.min(100, p.boost + 40);
      sound.playHeal();
      this.ui.onToast?.(this.lang === 'ar' ? 'مشروب الطاقة (+40 تعزيز)' : 'Energy Drink (+40 Boost)');
    }
  }

  triggerGrenade() {
    const p = this.player;
    if (this.state !== 'playing' || p.grenades <= 0) return;
    p.grenades--;

    const dir = new THREE.Vector3(0, 0, -1);
    dir.applyEuler(new THREE.Euler(p.pitch + 0.25, p.yaw, 0, 'YXZ')).normalize();

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x3b4933, roughness: 0.45, emissive: 0x551100, emissiveIntensity: 0.5 })
    );
    mesh.position.set(p.x, p.y + 1.5, p.z);
    this.scene.add(mesh);

    this.grenades.push({
      x: p.x,
      y: p.y + 1.5,
      z: p.z,
      vx: dir.x * 26,
      vy: dir.y * 20 + 4.5,
      vz: dir.z * 26,
      fuse: 2.35,
      mesh,
      owner: 'player',
    });
    sound.playBounce();
  }

  triggerLoot() {
    if (!this.nearbyLoot || this.state !== 'playing') return;
    const item = this.nearbyLoot;
    const p = this.player;

    if (item.type === 'airdrop') {
      if (item.looted) return;
      item.looted = true;
      p.helmet = 3;
      p.vest = 3;
      p.medkits += 2;
      p.energy += 2;
      p.grenades += 2;
      this.playerMesh.setArmorColors(3, 3);
      // Give Kar98k sniper!
      this._equipWeapon('kar98k', true);
      sound.playPickup();
      this.ui.onToast?.(this.lang === 'ar' ? 'حصلت على إمداد جوي: Kar98k + دروع مستوى 3!' : 'Supply Drop: Kar98k + Level 3 Armor!');
      return;
    }

    if (item.type === 'crate') {
      p.medkits += 1;
      p.grenades += 1;
      for (const s of p.slots) {
        if (s) s.reserve += WEAPONS[s.id].magSize;
      }
      if (item.helmet > p.helmet) p.helmet = item.helmet;
      if (item.vest > p.vest) p.vest = item.vest;
      this.playerMesh.setArmorColors(p.helmet, p.vest);
      this._removeLoot(item);
      sound.playPickup();
      this.ui.onToast?.(this.lang === 'ar' ? 'تم نهب صندوق الخصم' : 'Eliminated loot crate collected');
      return;
    }

    if (item.type === 'weapon') {
      this._equipWeapon(item.weaponId, true);
      this._removeLoot(item);
      sound.playPickup();
      this.ui.onToast?.(`${WEAPONS[item.weaponId].fullName}`);
      return;
    }

    this._consumeUtilityLoot(item);
  }

  _equipWeapon(weaponId, switchNow = false) {
    const p = this.player;
    // Check if already owned -> add ammo
    const existing = p.slots.find((s) => s && s.id === weaponId);
    if (existing) {
      existing.reserve += WEAPONS[weaponId].magSize * 2;
      return;
    }
    const emptyIdx = p.slots.findIndex((s) => s === null);
    const targetIdx = emptyIdx !== -1 ? emptyIdx : p.activeSlot;
    p.slots[targetIdx] = makeWeaponInstance(weaponId);
    if (switchNow || emptyIdx !== -1) {
      p.activeSlot = targetIdx;
      p.reloading = false;
      this.playerWeaponMesh = this.playerMesh.setWeapon(weaponId);
    }
  }

  _consumeUtilityLoot(item) {
    const p = this.player;
    if (item.type === 'ammo') {
      for (const s of p.slots) {
        if (s) s.reserve += Math.round(WEAPONS[s.id].magSize * 1.5);
      }
      sound.playPickup();
      this._removeLoot(item);
    } else if (item.type === 'medkit') {
      p.medkits += 1;
      sound.playPickup();
      this._removeLoot(item);
    } else if (item.type === 'energy') {
      p.energy += 1;
      sound.playPickup();
      this._removeLoot(item);
    } else if (item.type === 'grenade') {
      p.grenades += 1;
      sound.playPickup();
      this._removeLoot(item);
    } else if (item.type === 'helmet' && item.tier > p.helmet) {
      p.helmet = item.tier;
      this.playerMesh.setArmorColors(p.helmet, p.vest);
      sound.playPickup();
      this._removeLoot(item);
    } else if (item.type === 'vest' && item.tier > p.vest) {
      p.vest = item.tier;
      this.playerMesh.setArmorColors(p.helmet, p.vest);
      sound.playPickup();
      this._removeLoot(item);
    }
  }

  _removeLoot(item) {
    this.scene.remove(item.mesh);
    this.loot = this.loot.filter((l) => l !== item);
    if (this.nearbyLoot === item) this.nearbyLoot = null;
  }

  // ===== Collision resolution =====
  _resolveHorizontalCollision(x, y, z, radius = 0.48) {
    let rx = x, rz = z;
    // Clamp inside island coastal boundary
    const dist = Math.hypot(rx, rz);
    const maxR = ISLAND_RADIUS - 12;
    if (dist > maxR) {
      rx = (rx / dist) * maxR;
      rz = (rz / dist) * maxR;
    }

    for (const c of this.world.colliders) {
      if (y + 1.6 < c.minY || y > c.maxY - 0.1) continue;
      const closestX = clamp(rx, c.minX, c.maxX);
      const closestZ = clamp(rz, c.minZ, c.maxZ);
      const dx = rx - closestX;
      const dz = rz - closestZ;
      const dSq = dx * dx + dz * dz;
      if (dSq < radius * radius) {
        const d = Math.sqrt(dSq);
        if (d > 0.0001) {
          const push = radius - d;
          rx += (dx / d) * push;
          rz += (dz / d) * push;
        } else {
          // Inside box: eject along shallowest axis
          const left = Math.abs(rx - c.minX);
          const right = Math.abs(c.maxX - rx);
          const top = Math.abs(rz - c.minZ);
          const bottom = Math.abs(c.maxZ - rz);
          const m = Math.min(left, right, top, bottom);
          if (m === left) rx = c.minX - radius;
          else if (m === right) rx = c.maxX + radius;
          else if (m === top) rz = c.minZ - radius;
          else rz = c.maxZ + radius;
        }
      }
    }
    return { x: rx, z: rz };
  }

  // ===== Player Fire & Ballistics =====
  _firePlayerWeapon() {
    const p = this.player;
    const w = p.slots[p.activeSlot];
    if (!w || p.reloading || p.fireCooldown > 0 || this.state !== 'playing') return;

    if (w.ammo <= 0) {
      this.triggerReload();
      return;
    }

    const cfg = WEAPONS[w.id];
    w.ammo--;
    p.fireCooldown = cfg.fireRate;
    p.healing = false;
    p.muzzleTimer = 0.055;
    p.recoilOffset = Math.min(0.14, p.recoilOffset + cfg.recoil * (p.crouching ? 0.65 : 1.0));
    p.pitch = clamp(p.pitch + cfg.recoil * (this.ads ? 0.35 : 0.48), -1.2, 1.15);
    this.screenShake = Math.min(0.35, this.screenShake + (w.id === 'kar98k' || w.id === 'm870' ? 0.2 : 0.06));

    sound.playShot(w.id, 0);
    this.firingPings.push({ x: p.x, z: p.z, time: 1.5 });

    // Muzzle world origin for tracer
    const eyePos = new THREE.Vector3();
    this.camera.getWorldPosition(eyePos);
    const muzzleWorld = new THREE.Vector3(p.x, p.y + (p.crouching ? 1.15 : 1.45), p.z);

    // Collect bot hitboxes
    const botHitMeshes = [];
    for (const b of this.bots) {
      if (!b.alive) continue;
      b.mesh.torso.userData = { bot: b, headshot: false };
      b.mesh.head.userData = { bot: b, headshot: true };
      botHitMeshes.push(b.mesh.torso, b.mesh.head);
    }
    const allTargets = [...this.world.shootables, ...botHitMeshes];

    const spreadBase = (this.ads ? cfg.adsSpread : cfg.spread) * (p.crouching ? 0.72 : 1.0);

    for (let pel = 0; pel < cfg.pellets; pel++) {
      const sx = (Math.random() - 0.5) * 2 * spreadBase;
      const sy = (Math.random() - 0.5) * 2 * spreadBase;

      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
      forward.x += sx;
      forward.y += sy;
      forward.normalize();

      this.raycaster.set(eyePos, forward);
      this.raycaster.far = cfg.range;
      const hits = this.raycaster.intersectObjects(allTargets, false);

      let endPoint = eyePos.clone().addScaledVector(forward, cfg.range);

      if (hits.length > 0) {
        // Skip hits closer than player back in TPP
        let chosen = hits[0];
        if (this.cameraMode === 'TPP' && chosen.distance < 1.8 && hits.length > 1) {
          chosen = hits[1];
        }
        endPoint = chosen.point.clone();

        const hitData = chosen.object.userData;
        if (hitData && hitData.bot && hitData.bot.alive) {
          const bot = hitData.bot;
          const isHead = !!hitData.headshot;
          const armorTier = isHead ? bot.helmet : bot.vest;
          const reduction = ARMOR_REDUCTION[armorTier] || 0;
          const dmg = Math.round(cfg.damage * (isHead ? cfg.headshotMult : 1) * (1 - reduction));
          this._damageBot(bot, dmg, 'player', w.name, isHead);
          this._spawnImpactParticles(endPoint, isHead ? 0xf59e0b : 0xef4444, isHead ? 7 : 5);
        } else {
          this._spawnImpactParticles(endPoint, 0xd4c7ab, 4);
        }
      }

      this._spawnTracer(muzzleWorld, endPoint, 0xffe48f);
    }

    if (w.ammo === 0 && w.reserve > 0) {
      this.triggerReload();
    }
  }

  _damageBot(bot, dmg, attacker, weaponName, isHeadshot = false) {
    if (!bot.alive) return;
    bot.hp -= dmg;

    if (attacker === 'player') {
      this.stats.damage += dmg;
      if (isHeadshot) this.stats.headshots++;
      this.hitmarkerTimer = 0.22;
      this.hitmarkerHead = isHeadshot;
      sound.playHit(isHeadshot);
      // Bot reacts to being shot!
      bot.target = { type: 'player' };
      bot.decisionTimer = 0.1;
    }

    if (bot.hp <= 0) {
      bot.hp = 0;
      bot.alive = false;
      bot.dyingTimer = 0.7;

      const killerName = attacker === 'player' ? (this.lang === 'ar' ? 'أنت' : 'YOU') : attacker;
      this._pushKillFeed(killerName, bot.name, weaponName, attacker === 'player');

      if (attacker === 'player') {
        this.stats.kills++;
        this.stats.bestWeapon = weaponName;
        sound.playKill();
        this.ui.onKillBanner?.(bot.name, isHeadshot);
      }

      // Drop loot crate!
      this._addLootItem(bot.x, bot.z, 'crate', { helmet: bot.helmet, vest: bot.vest });

      this._checkVictory();
    }
  }

  _damagePlayer(dmg, attackerName = 'ZONE', weaponName = '') {
    if (!this.player.alive || this.state === 'victory' || this.state === 'eliminated') return;
    const red = ARMOR_REDUCTION[this.player.vest] || 0;
    const finalDmg = attackerName === 'ZONE' ? dmg : Math.max(2, Math.round(dmg * (1 - red)));
    this.player.hp -= finalDmg;
    this.damageFlash = Math.min(0.85, this.damageFlash + 0.45);
    if (attackerName !== 'ZONE') sound.playDamage();

    if (this.player.hp <= 0) {
      this.player.hp = 0;
      this.player.alive = false;
      this._pushKillFeed(attackerName, this.lang === 'ar' ? 'أنت' : 'YOU', weaponName || 'ZONE', false);
      this._finishMatch('eliminated');
    }
  }

  _checkVictory() {
    if (!this.player.alive) return;
    const aliveBots = this.bots.filter((b) => b.alive).length;
    if (aliveBots === 0) {
      sound.playVictory();
      this._finishMatch('victory');
    }
  }

  _finishMatch(outcome) {
    this.state = outcome;
    if (document.pointerLockElement) document.exitPointerLock?.();
    const aliveBots = this.bots.filter((b) => b.alive).length;
    const rank = outcome === 'victory' ? 1 : aliveBots + 1;
    this.ui.onMatchEnd?.({
      outcome,
      rank,
      total: TOTAL_BOTS + 1,
      kills: this.stats.kills,
      damage: this.stats.damage,
      headshots: this.stats.headshots,
      time: Math.floor(this.matchTime),
      distance: Math.round(this.stats.distance),
      weapon: this.stats.bestWeapon,
    });
    this.ui.onStateChange?.(outcome);
  }

  _pushKillFeed(killer, victim, weapon, isPlayer) {
    this.killFeed.unshift({ killer, victim, weapon, isPlayer, timer: 5.5 });
    if (this.killFeed.length > 5) this.killFeed.pop();
    this.ui.onKillFeed?.(this.killFeed);
  }

  // ===== Visual FX =====
  _spawnTracer(from, to, color = 0xffe48f) {
    const geom = new THREE.BufferGeometry().setFromPoints([from, to]);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.78 });
    const line = new THREE.Line(geom, mat);
    this.scene.add(line);
    this.tracers.push({ mesh: line, life: 0.075 });
  }

  _spawnImpactParticles(pos, color = 0xd4c7ab, count = 5) {
    const geo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
    const mat = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(pos);
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 7,
        vy: Math.random() * 5 + 1.5,
        vz: (Math.random() - 0.5) * 7,
        life: 0.28 + Math.random() * 0.25,
        gravity: 16,
      });
    }
  }

  _explodeGrenade(g) {
    const distToPlayer = Math.hypot(g.x - this.player.x, g.z - this.player.z);
    sound.playExplosion(distToPlayer);
    if (distToPlayer < 35) {
      this.screenShake = Math.min(0.65, this.screenShake + (1 - distToPlayer / 35) * 0.6);
    }

    // Fireball burst particles
    const colors = [0xffa500, 0xef4444, 0xfef08a, 0x3f3f46];
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.28 + Math.random() * 0.35, 6, 6),
        new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true, opacity: 0.9 })
      );
      m.position.set(g.x, g.y + 0.3, g.z);
      this.scene.add(m);
      const ang = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 14;
      this.particles.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: Math.random() * 11 + 3,
        vz: Math.sin(ang) * spd,
        life: 0.45 + Math.random() * 0.45,
        gravity: 10,
      });
    }

    // Radial damage
    const radius = 12;
    for (const bot of this.bots) {
      if (!bot.alive) continue;
      const d = Math.hypot(bot.x - g.x, bot.z - g.z);
      if (d < radius) {
        const dmg = Math.round((1 - d / radius) * 140);
        this._damageBot(bot, dmg, 'player', 'FRAG', false);
      }
    }
    if (distToPlayer < radius) {
      const dmg = Math.round((1 - distToPlayer / radius) * 85);
      this._damagePlayer(dmg, this.lang === 'ar' ? 'قنبلة' : 'FRAG', 'FRAG');
    }
  }

  // ===== Zone Logic =====
  _updateZone(dt) {
    const z = this.zone;
    const phaseCfg = ZONE_PHASES[Math.min(z.phase, ZONE_PHASES.length - 1)];
    z.timer -= dt;

    if (z.phaseState === 'waiting') {
      if (z.timer <= 0) {
        z.phaseState = 'shrinking';
        z.startCx = z.cx;
        z.startCz = z.cz;
        z.startRadius = z.radius;
        z.timer = phaseCfg.shrink;
        z.dmg = phaseCfg.dmg;
        this.ui.onToast?.(this.lang === 'ar' ? `تحذير: الدائرة الزرقاء تتقلص (المرحلة ${z.phase + 1})` : `Blue Zone shrinking — Phase ${z.phase + 1}`);
      }
    } else {
      const progress = clamp(1 - z.timer / phaseCfg.shrink, 0, 1);
      z.cx = z.startCx + (z.nextCx - z.startCx) * progress;
      z.cz = z.startCz + (z.nextCz - z.startCz) * progress;
      z.radius = z.startRadius + (z.nextRadius - z.startRadius) * progress;

      if (z.timer <= 0) {
        z.phase = Math.min(ZONE_PHASES.length - 1, z.phase + 1);
        const nextCfg = ZONE_PHASES[z.phase];
        z.phaseState = 'waiting';
        z.timer = nextCfg.wait;
        // Choose next safe circle inside current circle
        const maxShift = Math.max(0, z.radius - nextCfg.radius) * 0.65;
        const ang = Math.random() * Math.PI * 2;
        z.nextCx = z.cx + Math.cos(ang) * Math.random() * maxShift;
        z.nextCz = z.cz + Math.sin(ang) * Math.random() * maxShift;
        z.nextRadius = nextCfg.radius;
      }
    }

    this._updateZoneVisual();

    // Outside zone damage to player
    const pDist = Math.hypot(this.player.x - z.cx, this.player.z - z.cz);
    if (this.state === 'playing' && pDist > z.radius) {
      this.zoneDmgTick += dt;
      if (this.zoneDmgTick >= 1.0) {
        this.zoneDmgTick = 0;
        this._damagePlayer(z.dmg, 'ZONE', 'BLUE ZONE');
      }
    }
  }

  _updateZoneVisual() {
    this.world.blueZoneMesh.position.set(this.zone.cx, 48, this.zone.cz);
    this.world.blueZoneMesh.scale.set(this.zone.radius, 1, this.zone.radius);
    this.world.zoneRim.position.set(this.zone.cx, 16, this.zone.cz);
    this.world.zoneRim.scale.set(this.zone.radius, this.zone.radius, 1);
  }

  // ===== Bot AI =====
  _updateBots(dt) {
    const diff = DIFFICULTY[this.difficultyKey] || DIFFICULTY.normal;
    const z = this.zone;

    for (const bot of this.bots) {
      if (!bot.alive) {
        if (bot.dyingTimer > 0) {
          bot.dyingTimer -= dt;
          bot.mesh.root.rotation.x = THREE.MathUtils.lerp(bot.mesh.root.rotation.x, -Math.PI / 2, dt * 8);
          if (bot.dyingTimer <= 0) {
            this.scene.remove(bot.mesh.root);
          }
        }
        continue;
      }

      if (bot.muzzleTimer > 0) {
        bot.muzzleTimer -= dt;
        const fl = bot.weaponMesh?.getObjectByName('muzzleFlash');
        if (fl) fl.visible = bot.muzzleTimer > 0;
      }

      // Zone damage for bots
      const bZoneDist = Math.hypot(bot.x - z.cx, bot.z - z.cz);
      if (bZoneDist > z.radius) {
        bot.zoneDmgTick += dt;
        if (bot.zoneDmgTick >= 1.2) {
          bot.zoneDmgTick = 0;
          bot.hp -= z.dmg * 0.9;
          if (bot.hp <= 0) {
            this._damageBot(bot, 999, 'ZONE', 'BLUE ZONE', false);
            continue;
          }
        }
      }

      bot.decisionTimer -= dt;
      bot.fireCooldown = Math.max(0, bot.fireCooldown - dt);

      // Find nearest visible enemy (player or another bot)
      let bestDist = 78;
      let targetEntity = null;
      let targetType = null;

      if (this.player.alive && this.state === 'playing') {
        const dp = Math.hypot(this.player.x - bot.x, this.player.z - bot.z);
        if (dp < bestDist) {
          bestDist = dp;
          targetEntity = this.player;
          targetType = 'player';
        }
      }
      for (const other of this.bots) {
        if (!other.alive || other === bot) continue;
        const doDist = Math.hypot(other.x - bot.x, other.z - bot.z);
        if (doDist < bestDist * 0.92) {
          bestDist = doDist;
          targetEntity = other;
          targetType = 'bot';
        }
      }

      const mustRotate = bZoneDist > z.nextRadius * 0.92;
      let moveX = 0, moveZ = 0, speed = 5.4;

      if (targetEntity && bestDist < 72 && !mustRotate) {
        // Face target & strafe
        const dx = targetEntity.x - bot.x;
        const dz = targetEntity.z - bot.z;
        bot.yaw = Math.atan2(dx, dz);

        if (bot.decisionTimer <= 0) {
          bot.strafeDir = Math.random() > 0.5 ? 1 : -1;
          bot.decisionTimer = 1.2 + Math.random() * 1.4;
        }
        // Strafe + adjust optimal range
        const perpX = Math.cos(bot.yaw) * bot.strafeDir;
        const perpZ = -Math.sin(bot.yaw) * bot.strafeDir;
        moveX = perpX * 0.72;
        moveZ = perpZ * 0.72;
        if (bestDist > 26) {
          moveX += (dx / bestDist) * 0.65;
          moveZ += (dz / bestDist) * 0.65;
        } else if (bestDist < 12) {
          moveX -= (dx / bestDist) * 0.5;
          moveZ -= (dz / bestDist) * 0.5;
        }
        speed = 4.6;

        // Shoot if cooldown ready and has clear line of sight
        if (bot.fireCooldown <= 0 && this._hasLineOfSight(bot, targetEntity)) {
          const wCfg = WEAPONS[bot.weaponId];
          bot.fireCooldown = Math.max(0.22, wCfg.fireRate * diff.botFireScale * (targetType === 'player' ? 1.5 : 1.15));
          bot.muzzleTimer = 0.06;
          const dToPlayer = Math.hypot(bot.x - this.player.x, bot.z - this.player.z);
          sound.playShot(bot.weaponId, dToPlayer);
          this.firingPings.push({ x: bot.x, z: bot.z, time: 1.3 });

          const from = new THREE.Vector3(bot.x, bot.y + 1.4, bot.z);
          const hitRoll = Math.random() < diff.botAcc * Math.max(0.35, 1 - bestDist / 110);
          const to = new THREE.Vector3(
            targetEntity.x + (hitRoll ? 0 : (Math.random() - 0.5) * 2.6),
            targetEntity.y + 1.2 + (hitRoll ? 0 : (Math.random() - 0.5) * 1.1),
            targetEntity.z + (hitRoll ? 0 : (Math.random() - 0.5) * 2.6)
          );
          this._spawnTracer(from, to, 0xffc873);

          if (hitRoll) {
            const dmg = wCfg.damage * (targetType === 'player' ? diff.botDmgMult * 0.42 : 0.65);
            if (targetType === 'player') {
              this._damagePlayer(dmg, bot.name, wCfg.name);
            } else {
              this._damageBot(targetEntity, dmg, bot.name, wCfg.name, false);
            }
          }
        }
      } else {
        // Patrol or rotate inside next safe zone
        if (bot.decisionTimer <= 0 || Math.hypot(bot.moveTarget.x - bot.x, bot.moveTarget.z - bot.z) < 4) {
          if (mustRotate) {
            const ang = Math.random() * Math.PI * 2;
            const r = Math.random() * z.nextRadius * 0.6;
            bot.moveTarget = { x: z.nextCx + Math.cos(ang) * r, z: z.nextCz + Math.sin(ang) * r };
          } else {
            const poi = POIS[Math.floor(Math.random() * POIS.length)];
            bot.moveTarget = { x: poi.x + (Math.random() - 0.5) * 32, z: poi.z + (Math.random() - 0.5) * 32 };
          }
          bot.decisionTimer = 4 + Math.random() * 4;
        }
        const dx = bot.moveTarget.x - bot.x;
        const dz = bot.moveTarget.z - bot.z;
        const d = Math.hypot(dx, dz) || 1;
        moveX = dx / d;
        moveZ = dz / d;
        bot.yaw = Math.atan2(moveX, moveZ);
        speed = mustRotate ? 6.4 : 4.8;
      }

      const len = Math.hypot(moveX, moveZ) || 1;
      const nx = bot.x + (moveX / len) * speed * dt;
      const nz = bot.z + (moveZ / len) * speed * dt;
      const resolved = this._resolveHorizontalCollision(nx, bot.y, nz, 0.5);
      bot.x = resolved.x;
      bot.z = resolved.z;
      bot.y = getTerrainHeight(bot.x, bot.z);

      // Animate bot mesh
      bot.walkCycle += dt * speed * 1.4;
      bot.mesh.leftLegPivot.rotation.x = Math.sin(bot.walkCycle) * 0.45;
      bot.mesh.rightLegPivot.rotation.x = -Math.sin(bot.walkCycle) * 0.45;
      bot.mesh.root.position.set(bot.x, bot.y, bot.z);
      bot.mesh.root.rotation.y = bot.yaw;
    }
  }

  _hasLineOfSight(a, b) {
    const start = new THREE.Vector3(a.x, a.y + 1.45, a.z);
    const end = new THREE.Vector3(b.x, b.y + 1.3, b.z);
    const dir = end.clone().sub(start);
    const dist = dir.length();
    dir.normalize();
    this.raycaster.set(start, dir);
    this.raycaster.far = dist - 0.5;
    const hits = this.raycaster.intersectObjects(this.world.shootables, false);
    return hits.length === 0;
  }

  // ===== Main Player Update =====
  _updatePlayer(dt) {
    const p = this.player;
    if (!p.alive) return;

    p.fireCooldown = Math.max(0, p.fireCooldown - dt);
    p.recoilOffset = THREE.MathUtils.lerp(p.recoilOffset, 0, dt * 10);

    // Passive energy boost healing + speed
    if (p.boost > 0) {
      p.boost = Math.max(0, p.boost - dt * 1.1);
      if (p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + dt * 2.2);
    }

    // Muzzle flash
    if (p.muzzleTimer > 0) {
      p.muzzleTimer -= dt;
      const fl = this.playerWeaponMesh?.getObjectByName('muzzleFlash');
      if (fl) fl.visible = p.muzzleTimer > 0;
    }

    // Reload timer
    if (p.reloading) {
      p.reloadTimer -= dt;
      if (p.reloadTimer <= 0) {
        const w = p.slots[p.activeSlot];
        if (w) {
          const cfg = WEAPONS[w.id];
          const need = cfg.magSize - w.ammo;
          const take = Math.min(need, w.reserve);
          w.ammo += take;
          w.reserve -= take;
        }
        p.reloading = false;
      }
    }

    // Heal timer
    if (p.healing) {
      p.healTimer -= dt;
      if (p.healTimer <= 0) {
        if (p.medkits > 0) {
          p.medkits--;
          p.hp = Math.min(p.maxHp, p.hp + 70);
          sound.playHeal();
        }
        p.healing = false;
      }
    }

    // Movement input vector
    let inFwd = 0, inRight = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) inFwd += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) inFwd -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) inRight += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) inRight -= 1;

    inFwd += this.touchMove.y;
    inRight += this.touchMove.x;
    const inLen = Math.hypot(inFwd, inRight);
    if (inLen > 1) {
      inFwd /= inLen;
      inRight /= inLen;
    }

    // Local forward/right from yaw
    const fwdX = -Math.sin(p.yaw);
    const fwdZ = -Math.cos(p.yaw);
    const rightX = Math.cos(p.yaw);
    const rightZ = -Math.sin(p.yaw);

    if (this.state === 'dropping') {
      const dive = this.keys.has('ShiftLeft') || this.keys.has('Space');
      const glideSpeed = dive ? 19 : 14;
      const sinkSpeed = dive ? 22 : 10.5;
      const mx = fwdX * (inFwd || 0.45) + rightX * inRight;
      const mz = fwdZ * (inFwd || 0.45) + rightZ * inRight;
      const ml = Math.hypot(mx, mz) || 1;
      p.x = clamp(p.x + (mx / ml) * glideSpeed * dt, -ISLAND_RADIUS + 20, ISLAND_RADIUS - 20);
      p.z = clamp(p.z + (mz / ml) * glideSpeed * dt, -ISLAND_RADIUS + 20, ISLAND_RADIUS - 20);
      p.y -= sinkSpeed * dt;

      const groundY = getTerrainHeight(p.x, p.z);
      if (p.y <= groundY + 0.05) {
        p.y = groundY;
        p.grounded = true;
        p.vy = 0;
        this.playerMesh.parachute.visible = false;
        this.state = 'playing';
        this.ui.onStateChange?.('playing');
        this.ui.onToast?.(this.lang === 'ar' ? 'هبطت بنجاح! ابحث عن الغنائم وراقب الدائرة' : 'Landed! Loot up and watch the Blue Zone');
        sound.playStep(true);
      }
    } else {
      const sprinting = (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) && !this.ads && !p.crouching && inFwd > 0.2;
      const boostBonus = p.boost > 50 ? 1.12 : 1.0;
      const speed = (p.crouching ? 4.2 : sprinting ? 10.2 : this.ads ? 5.2 : 7.4) * boostBonus;

      const dx = (fwdX * inFwd + rightX * inRight) * speed * dt;
      const dz = (fwdZ * inFwd + rightZ * inRight) * speed * dt;
      const prevX = p.x, prevZ = p.z;
      const res = this._resolveHorizontalCollision(p.x + dx, p.y, p.z + dz, 0.48);
      p.x = res.x;
      p.z = res.z;
      this.stats.distance += Math.hypot(p.x - prevX, p.z - prevZ);

      // Jump & gravity
      const groundY = getTerrainHeight(p.x, p.z);
      if (this.keys.has('Space') && p.grounded) {
        p.vy = 8.4;
        p.grounded = false;
      }
      p.vy -= 22 * dt;
      p.y += p.vy * dt;
      if (p.y <= groundY) {
        p.y = groundY;
        p.vy = 0;
        p.grounded = true;
      }

      // Footsteps & run animation
      const moving = inLen > 0.1 && p.grounded;
      if (moving) {
        p.walkCycle += dt * speed * 1.45;
        this.stepTimer -= dt;
        if (this.stepTimer <= 0) {
          sound.playStep(sprinting);
          this.stepTimer = sprinting ? 0.3 : 0.42;
        }
      } else {
        p.walkCycle = THREE.MathUtils.lerp(p.walkCycle, 0, dt * 8);
      }

      // Fire weapon when holding left mouse
      if (this.mouseDown && !this.mapOpen) {
        const w = p.slots[p.activeSlot];
        if (w && (WEAPONS[w.id].auto || p.fireCooldown <= 0)) {
          this._firePlayerWeapon();
          if (w && !WEAPONS[w.id].auto) this.mouseDown = false;
        }
      }
    }

    // Update player character mesh
    this.playerMesh.root.position.set(p.x, p.y, p.z);
    this.playerMesh.root.rotation.y = p.yaw + Math.PI; // model faces +Z, camera faces -Z
    const legSwing = Math.sin(p.walkCycle) * 0.45;
    this.playerMesh.leftLegPivot.rotation.x = legSwing;
    this.playerMesh.rightLegPivot.rotation.x = -legSwing;
    this.playerMesh.torso.position.y = p.crouching ? 0.92 : 1.15;
    this.playerMesh.headGroup.position.y = p.crouching ? 1.42 : 1.72;
    this.playerMesh.root.visible = this.cameraMode === 'TPP';

    // Update camera (smooth TPP over-the-shoulder with wall pull-in, or FPP)
    const eyeHeight = p.crouching ? 1.25 : 1.62;
    const pivot = new THREE.Vector3(p.x, p.y + eyeHeight, p.z);
    const rot = new THREE.Euler(p.pitch, p.yaw, 0, 'YXZ');

    const wCfg = p.slots[p.activeSlot] ? WEAPONS[p.slots[p.activeSlot].id] : WEAPONS.m4a1;
    const targetFov = this.ads ? wCfg.adsZoom : 68;
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, dt * 12);
    this.camera.updateProjectionMatrix();

    if (this.cameraMode === 'FPP' || (this.ads && wCfg.scopeType === '4x')) {
      this.playerMesh.root.visible = false;
      this.camera.position.copy(pivot);
      this.camera.quaternion.setFromEuler(rot);
    } else {
      const shoulderDist = this.state === 'dropping' ? 8.5 : this.ads ? 2.15 : 4.2;
      const shoulderSide = this.state === 'dropping' ? 0 : this.ads ? 0.58 : 0.78;
      const offset = new THREE.Vector3(shoulderSide, 0.42, shoulderDist).applyEuler(rot);
      const desired = pivot.clone().add(offset);

      // Camera collision ray against buildings/terrain so camera doesn't clip through walls
      const dir = desired.clone().sub(pivot);
      const maxD = dir.length();
      dir.normalize();
      this.raycaster.set(pivot, dir);
      this.raycaster.far = maxD;
      const camHits = this.raycaster.intersectObjects(this.world.shootables, false);
      if (camHits.length > 0) {
        const safeD = Math.max(0.8, camHits[0].distance - 0.35);
        desired.copy(pivot).addScaledVector(dir, safeD);
      }

      const groundAtCam = getTerrainHeight(desired.x, desired.z) + 0.5;
      if (desired.y < groundAtCam) desired.y = groundAtCam;

      this.camera.position.copy(desired);
      this.camera.quaternion.setFromEuler(rot);
    }

    // Apply subtle screen shake
    if (this.screenShake > 0.005) {
      this.camera.position.x += (Math.random() - 0.5) * this.screenShake * 0.25;
      this.camera.position.y += (Math.random() - 0.5) * this.screenShake * 0.25;
      this.screenShake = THREE.MathUtils.lerp(this.screenShake, 0, dt * 12);
    }

    // Loot auto-pickup & nearby prompt
    this._updateLootInteraction(dt);
  }

  _updateLootInteraction(dt) {
    const p = this.player;
    this.nearbyLoot = null;
    let bestD = 3.2;

    for (const item of [...this.loot]) {
      const bob = item.mesh.getObjectByName('bobItem');
      if (bob) {
        bob.rotation.y += dt * 1.4;
        bob.position.y = (item.type === 'crate' ? 0.42 : 0.55) + Math.sin(performance.now() * 0.003 + item.x) * 0.07;
      }
      const d = Math.hypot(item.x - p.x, item.z - p.z);
      if (d < 1.8 && ['ammo', 'medkit', 'energy', 'grenade'].includes(item.type)) {
        this._consumeUtilityLoot(item);
        continue;
      }
      if (d < 1.8 && ((item.type === 'helmet' && item.tier > p.helmet) || (item.type === 'vest' && item.tier > p.vest))) {
        this._consumeUtilityLoot(item);
        continue;
      }
      if (d < bestD && this.state === 'playing') {
        bestD = d;
        this.nearbyLoot = item;
      }
    }

    // Airdrop descent, smoke plume, and interact prompt
    if (this.airdrop) {
      const ad = this.airdrop;
      if (!ad.landed) {
        ad.y -= 6.5 * dt;
        if (ad.y <= ad.groundY) {
          ad.y = ad.groundY;
          ad.landed = true;
          const chute = ad.mesh.getObjectByName('airdropChute');
          if (chute) chute.visible = false;
        }
        ad.mesh.position.set(ad.x, ad.y, ad.z);
      }
      if (!ad.looted) {
        ad.smokeTimer -= dt;
        if (ad.smokeTimer <= 0) {
          ad.smokeTimer = 0.22;
          const s = new THREE.Mesh(
            new THREE.SphereGeometry(0.45 + Math.random() * 0.35, 6, 6),
            new THREE.MeshBasicMaterial({ color: 0xdc2626, transparent: true, opacity: 0.48 })
          );
          s.position.set(ad.x + (Math.random() - 0.5) * 0.8, ad.y + 2.2, ad.z + (Math.random() - 0.5) * 0.8);
          this.scene.add(s);
          this.particles.push({
            mesh: s,
            vx: (Math.random() - 0.5) * 1.4,
            vy: 6.5,
            vz: (Math.random() - 0.5) * 1.4,
            life: 2.2,
            gravity: -0.6,
          });
        }
        const dAd = Math.hypot(ad.x - p.x, ad.z - p.z);
        if (dAd < 4.5 && ad.landed && this.state === 'playing') {
          this.nearbyLoot = { type: 'airdrop', looted: false, x: ad.x, z: ad.z };
        }
      }
    }
  }

  _updateEffects(dt) {
    // Tracers
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const t = this.tracers[i];
      t.life -= dt;
      if (t.life <= 0) {
        this.scene.remove(t.mesh);
        t.mesh.geometry.dispose();
        t.mesh.material.dispose();
        this.tracers.splice(i, 1);
      }
    }
    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.scene.remove(pt.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      pt.vy -= (pt.gravity || 12) * dt;
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y += pt.vy * dt;
      pt.mesh.position.z += pt.vz * dt;
    }
    // Grenades
    for (let i = this.grenades.length - 1; i >= 0; i--) {
      const g = this.grenades[i];
      g.fuse -= dt;
      g.vy -= 22 * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.z += g.vz * dt;
      const gy = getTerrainHeight(g.x, g.z) + 0.18;
      if (g.y < gy) {
        g.y = gy;
        g.vy = -g.vy * 0.42;
        g.vx *= 0.65;
        g.vz *= 0.65;
        if (Math.abs(g.vy) > 1.2) sound.playBounce();
      }
      g.mesh.position.set(g.x, g.y, g.z);
      if (g.fuse <= 0) {
        this.scene.remove(g.mesh);
        this._explodeGrenade(g);
        this.grenades.splice(i, 1);
      }
    }
    // Kill feed expiration
    let changed = false;
    for (let i = this.killFeed.length - 1; i >= 0; i--) {
      this.killFeed[i].timer -= dt;
      if (this.killFeed[i].timer <= 0) {
        this.killFeed.splice(i, 1);
        changed = true;
      }
    }
    if (changed) this.ui.onKillFeed?.(this.killFeed);

    // Firing pings
    for (let i = this.firingPings.length - 1; i >= 0; i--) {
      this.firingPings[i].time -= dt;
      if (this.firingPings[i].time <= 0) this.firingPings.splice(i, 1);
    }

    // Beacon pulse
    if (this.world.beacon) {
      this.world.beacon.visible = Math.sin(performance.now() * 0.008) > -0.2;
    }

    this.hitmarkerTimer = Math.max(0, this.hitmarkerTimer - dt);
    this.damageFlash = Math.max(0, this.damageFlash - dt * 1.8);
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const dt = Math.min(0.05, this.clock.getDelta());

    // Ocean shimmer
    if (this.world.ocean.material.map) {
      this.world.ocean.material.map.offset.x += dt * 0.025;
      this.world.ocean.material.map.offset.y += dt * 0.015;
    }

    if (this.state === 'lobby') {
      this.lobbyAngle += dt * 0.14;
      const r = 105;
      this.camera.position.set(Math.cos(this.lobbyAngle) * r, 46, Math.sin(this.lobbyAngle) * r);
      this.camera.lookAt(0, 5, -6);
      this.world.blueZoneMesh.position.set(0, 48, 0);
      this.world.blueZoneMesh.scale.set(138, 1, 138);
      this.world.zoneRim.position.set(0, 16, 0);
      this.world.zoneRim.scale.set(138, 138, 1);
    } else if (this.state === 'dropping' || this.state === 'playing') {
      this.matchTime += dt;
      if (this.state === 'playing') {
        this.airdropTimer -= dt;
        if (this.airdropTimer <= 0 && !this.airdrop) {
          this._spawnAirdrop();
          this.airdropTimer = 65;
        }
      }
      this._updateZone(dt);
      this._updatePlayer(dt);
      this._updateBots(dt);
      this._updateEffects(dt);
    }

    this.renderer.render(this.scene, this.camera);

    // Push HUD snapshot at ~20Hz for silky UI performance
    this.uiTick -= dt;
    if (this.uiTick <= 0) {
      this.uiTick = 0.05;
      this._emitHud();
    }
  }

  _emitHud() {
    if (!this.ui.onHudUpdate) return;
    const p = this.player;
    const activeW = p.slots[p.activeSlot];
    const aliveCount = (p.alive ? 1 : 0) + this.bots.filter((b) => b.alive).length;
    const outsideZone = Math.hypot(p.x - this.zone.cx, p.z - this.zone.cz) > this.zone.radius;

    this.ui.onHudUpdate({
      state: this.state,
      hp: Math.ceil(p.hp),
      boost: Math.round(p.boost),
      helmet: p.helmet,
      vest: p.vest,
      altitude: Math.max(0, Math.round(p.y - getTerrainHeight(p.x, p.z))),
      alive: aliveCount,
      kills: this.stats.kills,
      slots: p.slots.map((s) => (s ? { id: s.id, name: WEAPONS[s.id].name, type: WEAPONS[s.id].type, ammo: s.ammo, reserve: s.reserve } : null)),
      activeSlot: p.activeSlot,
      activeWeapon: activeW ? WEAPONS[activeW.id] : null,
      medkits: p.medkits,
      energy: p.energy,
      grenades: p.grenades,
      reloading: p.reloading,
      reloadProgress: p.reloading && activeW ? 1 - p.reloadTimer / WEAPONS[activeW.id].reloadTime : 0,
      healing: p.healing,
      healProgress: p.healing ? 1 - p.healTimer / 2.6 : 0,
      ads: this.ads,
      scopeType: activeW ? WEAPONS[activeW.id].scopeType : 'reddot',
      crosshairSpread: (this.ads ? 4 : 10) + p.recoilOffset * 220,
      hitmarker: this.hitmarkerTimer > 0,
      hitmarkerHead: this.hitmarkerHead,
      damageFlash: this.damageFlash,
      outsideZone,
      zoneState: this.zone.phaseState,
      zoneTimer: Math.max(0, Math.ceil(this.zone.timer)),
      zonePhase: this.zone.phase + 1,
      yaw: p.yaw,
      px: p.x,
      pz: p.z,
      zone: this.zone,
      airdrop: this.airdrop && !this.airdrop.looted ? { x: this.airdrop.x, z: this.airdrop.z } : null,
      firingPings: this.firingPings,
      nearbyLoot: this.nearbyLoot,
      cameraMode: this.cameraMode,
      pointerLocked: this.pointerLocked,
      roadPairs: this.world.roadPairs,
      pois: POIS,
    });
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.canvas;
      this.ui.onPointerLock?.(this.pointerLocked);
    });

    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      this.keys.add(e.code);

      if (e.code === 'Escape') {
        if (this.mapOpen) this.toggleMap();
        else this.togglePause();
      }
      if (this.state !== 'playing' && this.state !== 'dropping') return;

      if (e.code === 'KeyV') this.toggleCameraMode();
      if (e.code === 'KeyR') this.triggerReload();
      if (e.code === 'KeyC') this.player.crouching = !this.player.crouching;
      if (e.code === 'KeyF' || e.code === 'KeyE') {
        if (this.state === 'dropping') this.player.y = Math.min(this.player.y, getTerrainHeight(this.player.x, this.player.z) + 4);
        else this.triggerLoot();
      }
      if (e.code === 'KeyH') this.triggerHeal();
      if (e.code === 'KeyG') this.triggerGrenade();
      if (e.code === 'KeyM') this.toggleMap();
      if (e.code === 'Digit1') this.selectSlot(0);
      if (e.code === 'Digit2') this.selectSlot(1);
      if (e.code === 'Digit3') this.selectSlot(2);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    this.canvas.addEventListener('mousedown', (e) => {
      if (this.state !== 'playing' && this.state !== 'dropping') return;
      sound.unlock();
      if (!this.pointerLocked && !('ontouchstart' in window)) {
        this.requestLock();
      }
      if (e.button === 0) {
        this.mouseDown = true;
        if (this.state === 'playing') this._firePlayerWeapon();
      }
      if (e.button === 2) {
        this.ads = true;
      }
      this.draggingLook = true;
      this.lastPointer = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouseDown = false;
      if (e.button === 2) this.ads = false;
      this.draggingLook = false;
    });

    window.addEventListener('mousemove', (e) => {
      if (this.state !== 'playing' && this.state !== 'dropping') return;
      const sens = this.ads ? 0.0014 : 0.0024;
      if (this.pointerLocked) {
        this.player.yaw -= e.movementX * sens;
        this.player.pitch = clamp(this.player.pitch - e.movementY * sens, -1.25, 1.15);
      } else if (this.draggingLook) {
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.player.yaw -= dx * sens * 1.4;
        this.player.pitch = clamp(this.player.pitch - dy * sens * 1.4, -1.25, 1.15);
        this.lastPointer = { x: e.clientX, y: e.clientY };
      }
    });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    // Wheel switches weapon
    window.addEventListener('wheel', (e) => {
      if (this.state !== 'playing') return;
      const dir = e.deltaY > 0 ? 1 : -1;
      for (let i = 1; i <= 3; i++) {
        const next = (this.player.activeSlot + dir * i + 3) % 3;
        if (this.player.slots[next]) {
          this.selectSlot(next);
          break;
        }
      }
    }, { passive: true });
  }
}
