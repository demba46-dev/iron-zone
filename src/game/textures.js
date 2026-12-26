import * as THREE from 'three';

function makeCanvas(size = 256) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return c;
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createConcreteTexture(tint = '#8c897f', repeat = 2) {
  const c = makeCanvas(256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle speckle noise
  for (let i = 0; i < 3600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = Math.random() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${Math.random() * 0.065})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // Panel seam lines
  ctx.strokeStyle = 'rgba(30,28,24,0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 254, 126);
  ctx.strokeRect(1, 129, 254, 126);

  return finalizeTexture(c, repeat, repeat);
}

export function createWoodCrateTexture() {
  const c = makeCanvas(256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#7e5c38';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? 'rgba(40,24,12,0.14)' : 'rgba(255,220,170,0.06)';
    ctx.fillRect(0, y, 256, 30);
    ctx.strokeStyle = 'rgba(32,20,10,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  // Outer frame + diagonal brace
  ctx.strokeStyle = '#533a20';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 238, 238);
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(16, 16);
  ctx.lineTo(240, 240);
  ctx.stroke();

  return finalizeTexture(c, 1, 1);
}

export function createContainerTexture(baseColor = '#8c3728') {
  const c = makeCanvas(256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  // Corrugated ribs
  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(x, 0, 5, 256);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(x + 6, 0, 4, 256);
  }
  // Rust streaks
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(60,30,15,${Math.random() * 0.14})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 200, 4 + Math.random() * 8, 20 + Math.random() * 50);
  }
  // Border frame
  ctx.strokeStyle = 'rgba(15,15,15,0.35)';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 246);

  return finalizeTexture(c, 1, 1);
}

export function createRoofTileTexture() {
  const c = makeCanvas(256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9a4f34';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 24) {
    for (let x = 0; x < 256; x += 32) {
      const shade = (Math.random() - 0.5) * 24;
      ctx.fillStyle = `rgb(${154 + shade}, ${78 + shade * 0.6}, ${50 + shade * 0.5})`;
      ctx.fillRect(x + 1, y + 1, 30, 21);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(x, y + 21, 32, 3);
    }
  }
  return finalizeTexture(c, 2, 2);
}

export function createWaterTexture() {
  const c = makeCanvas(256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#185978';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = `rgba(170,225,245,${0.04 + Math.random() * 0.08})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 18 + Math.random() * 34, 2 + Math.random() * 3);
  }
  return finalizeTexture(c, 18, 18);
}

export function createSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#1e4268');
  grad.addColorStop(0.38, '#5386b0');
  grad.addColorStop(0.62, '#c8b698');
  grad.addColorStop(0.75, '#f0c282');
  grad.addColorStop(1.0, '#7c8b8e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Soft wispy clouds
  for (let i = 0; i < 42; i++) {
    const cx = Math.random() * 512;
    const cy = 48 + Math.random() * 90;
    const rx = 24 + Math.random() * 56;
    const ry = 5 + Math.random() * 14;
    ctx.fillStyle = `rgba(255,246,232,${0.08 + Math.random() * 0.14})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
