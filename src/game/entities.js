import * as THREE from 'three';
import { WEAPONS } from './constants.js';

export function buildWeaponMesh(weaponId) {
  const cfg = WEAPONS[weaponId] || WEAPONS.m4a1;
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.45, metalness: 0.65 });
  const accMat = new THREE.MeshStandardMaterial({ color: cfg.accent, roughness: 0.6, metalness: 0.25 });

  // Receiver
  const recLen = weaponId === 'kar98k' ? 0.65 : weaponId === 'mp5k' ? 0.36 : 0.48;
  const rec = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, recLen), bodyMat);
  g.add(rec);

  // Barrel
  const barrelLen = weaponId === 'kar98k' ? 0.62 : weaponId === 'm870' ? 0.5 : weaponId === 'mp5k' ? 0.2 : 0.38;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, barrelLen, 8), bodyMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.025, recLen / 2 + barrelLen / 2 - 0.02);
  g.add(barrel);

  // Stock
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.09, 0.26), accMat);
  stock.position.set(0, -0.02, -recLen / 2 - 0.11);
  g.add(stock);

  // Mag
  if (weaponId !== 'm870') {
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.16, 0.07), bodyMat);
    mag.position.set(0, -0.1, 0.06);
    mag.rotation.x = weaponId === 'ak47' ? 0.22 : 0.08;
    g.add(mag);
  }

  // Scope for Sniper
  if (weaponId === 'kar98k') {
    const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.28, 10), bodyMat);
    scope.rotation.x = Math.PI / 2;
    scope.position.set(0, 0.1, 0.02);
    g.add(scope);
  }

  // Muzzle flash sprite
  const flashMat = new THREE.MeshBasicMaterial({
    color: 0xfff099,
    transparent: true,
    opacity: 0.95,
  });
  const flash = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), flashMat);
  flash.position.set(0, 0.025, recLen / 2 + barrelLen + 0.06);
  flash.visible = false;
  flash.name = 'muzzleFlash';
  g.add(flash);

  return g;
}

export function buildCharacterMesh(isPlayer = false, outfitColor = 0x3b4935) {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd4a985, roughness: 0.85 });
  const suitMat = new THREE.MeshStandardMaterial({ color: outfitColor, roughness: 0.86 });
  const vestMat = new THREE.MeshStandardMaterial({ color: isPlayer ? 0x262925 : 0x3a342c, roughness: 0.82 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: isPlayer ? 0x4b5642 : 0x3c4338, roughness: 0.65, metalness: 0.2 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x1e1d1b, roughness: 0.9 });

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.34), suitMat);
  torso.position.y = 1.15;
  torso.castShadow = true;
  torso.name = 'bodyHit';
  root.add(torso);

  // Tactical Vest
  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.52, 0.39), vestMat);
  vest.position.y = 1.19;
  vest.castShadow = true;
  vest.name = 'vestMesh';
  root.add(vest);

  // Backpack
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.22), new THREE.MeshStandardMaterial({ color: 0x4a4332, roughness: 0.9 }));
  pack.position.set(0, 1.2, -0.27);
  pack.castShadow = true;
  root.add(pack);

  // Head + Helmet
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.72;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), skinMat);
  head.castShadow = true;
  head.name = 'headHit';
  headGroup.add(head);

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), helmetMat);
  helmet.position.y = 0.04;
  helmet.castShadow = true;
  helmet.name = 'helmetMesh';
  headGroup.add(helmet);

  // Tactical visor/goggles strip
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.08), new THREE.MeshStandardMaterial({ color: 0x16181a, roughness: 0.25, metalness: 0.8 }));
  visor.position.set(0, 0.04, 0.18);
  headGroup.add(visor);

  root.add(headGroup);

  // Legs (pivot at hip for crisp run animation)
  const legGeo = new THREE.BoxGeometry(0.22, 0.72, 0.24);
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.16, 0.78, 0);
  const leftLeg = new THREE.Mesh(legGeo, suitMat);
  leftLeg.position.y = -0.36;
  leftLeg.castShadow = true;
  const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.16, 0.3), bootMat);
  leftBoot.position.set(0, -0.68, 0.04);
  leftLegPivot.add(leftLeg, leftBoot);
  root.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.16, 0.78, 0);
  const rightLeg = new THREE.Mesh(legGeo, suitMat);
  rightLeg.position.y = -0.36;
  rightLeg.castShadow = true;
  const rightBoot = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.16, 0.3), bootMat);
  rightBoot.position.set(0, -0.68, 0.04);
  rightLegPivot.add(rightLeg, rightBoot);
  root.add(rightLegPivot);

  // Arms + Weapon mount
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.36, 1.4, 0);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.18), suitMat);
  rightArm.position.set(0, -0.22, 0.18);
  rightArm.rotation.x = Math.PI * 0.38;
  rightArmPivot.add(rightArm);

  const weaponMount = new THREE.Group();
  weaponMount.position.set(-0.04, -0.18, 0.42);
  rightArmPivot.add(weaponMount);
  root.add(rightArmPivot);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.36, 1.4, 0);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.18), suitMat);
  leftArm.position.set(0.08, -0.22, 0.22);
  leftArm.rotation.set(Math.PI * 0.38, 0, -0.25);
  leftArmPivot.add(leftArm);
  root.add(leftArmPivot);

  // Parachute canopy (shown only while dropping)
  const parachute = new THREE.Group();
  const canopyMat = new THREE.MeshStandardMaterial({
    color: isPlayer ? 0xf59e0b : 0xd97706,
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(2.3, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.44), canopyMat);
  canopy.position.y = 5.2;
  canopy.scale.set(1.18, 0.54, 0.78);
  parachute.add(canopy);
  const ropeMat = new THREE.LineBasicMaterial({ color: 0x222222 });
  [[-1.9, 0], [1.9, 0], [0, -1.3], [0, 1.3]].forEach(([rx, rz]) => {
    const geom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(rx, 5.25, rz),
      new THREE.Vector3(0, 1.4, 0),
    ]);
    parachute.add(new THREE.Line(geom, ropeMat));
  });
  parachute.visible = false;
  root.add(parachute);

  return {
    root,
    torso,
    head,
    headGroup,
    vest,
    helmet,
    leftLegPivot,
    rightLegPivot,
    rightArmPivot,
    leftArmPivot,
    weaponMount,
    parachute,
    setWeapon(weaponId) {
      while (weaponMount.children.length > 0) {
        weaponMount.remove(weaponMount.children[0]);
      }
      const wMesh = buildWeaponMesh(weaponId);
      weaponMount.add(wMesh);
      return wMesh;
    },
    setArmorColors(helmetTier, vestTier) {
      const hColors = { 0: 0x3b4935, 1: 0x5c6654, 2: 0x364452, 3: 0x1d1f21 };
      const vColors = { 0: 0x3b4935, 1: 0x6b6a58, 2: 0x344656, 3: 0x1b1d1f };
      helmet.material.color.setHex(hColors[helmetTier] || hColors[0]);
      vest.material.color.setHex(vColors[vestTier] || vColors[0]);
    },
  };
}

export function buildLootMesh(type, weaponId = null, tier = 1) {
  const g = new THREE.Group();

  // Subtle ground halo ring so loot reads clearly from a distance
  const ringColors = {
    weapon: 0xf59e0b,
    medkit: 0x22c55e,
    energy: 0x38bdf8,
    ammo: 0xeab308,
    helmet: 0x94a3b8,
    vest: 0x94a3b8,
    grenade: 0xef4444,
    crate: 0xf97316,
  };
  const ringMat = new THREE.MeshBasicMaterial({
    color: ringColors[type] || 0xf59e0b,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 20), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  g.add(ring);

  const itemGroup = new THREE.Group();
  itemGroup.position.y = 0.55;
  itemGroup.name = 'bobItem';

  if (type === 'weapon') {
    const w = buildWeaponMesh(weaponId || 'm4a1');
    w.scale.setScalar(1.35);
    w.rotation.y = Math.PI / 4;
    itemGroup.add(w);
  } else if (type === 'medkit') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 0.42), new THREE.MeshStandardMaterial({ color: 0xeef2f6, roughness: 0.55 }));
    const cross1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.08), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    cross1.position.y = 0.17;
    const cross2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.24), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    cross2.position.y = 0.17;
    itemGroup.add(box, cross1, cross2);
  } else if (type === 'energy') {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 12), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.6, roughness: 0.3 }));
    itemGroup.add(can);
  } else if (type === 'ammo') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.32), new THREE.MeshStandardMaterial({ color: 0x4d5d38, roughness: 0.7 }));
    itemGroup.add(box);
  } else if (type === 'helmet') {
    const c = tier === 3 ? 0x1e2022 : tier === 2 ? 0x3b5066 : 0x6f7360;
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65), new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, metalness: 0.4 }));
    itemGroup.add(helm);
  } else if (type === 'vest') {
    const c = tier === 3 ? 0x1e2022 : tier === 2 ? 0x3b5066 : 0x6f7360;
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.26), new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.25 }));
    itemGroup.add(vest);
  } else if (type === 'grenade') {
    const nade = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), new THREE.MeshStandardMaterial({ color: 0x3f4e37, roughness: 0.5 }));
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.08), new THREE.MeshStandardMaterial({ color: 0xeab308 }));
    pin.position.y = 0.2;
    itemGroup.add(nade, pin);
  } else if (type === 'crate') {
    itemGroup.position.y = 0.42;
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, 0.75), new THREE.MeshStandardMaterial({ color: 0x4a3b2a, roughness: 0.85 }));
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.99, 0.12, 0.79), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 }));
    itemGroup.add(crate, band);
  }

  g.add(itemGroup);
  return g;
}

export function buildAirdropMesh() {
  const g = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.65 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.8, 2.1), redMat);
  body.position.y = 0.9;
  body.castShadow = true;
  g.add(body);

  const lid = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.36, 2.2), blueMat);
  lid.position.y = 1.92;
  g.add(lid);

  const chute = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.46),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, side: THREE.DoubleSide, roughness: 0.85 })
  );
  chute.position.y = 7.4;
  chute.scale.set(1.15, 0.65, 1.15);
  chute.name = 'airdropChute';
  g.add(chute);

  return g;
}
