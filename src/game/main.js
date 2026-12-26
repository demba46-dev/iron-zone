import { IronZoneGame } from './engine.js';
import { sound } from './audio.js';
import { ISLAND_RADIUS } from './constants.js';

const lang = localStorage.getItem('ironzone_lang') === 'en' ? 'en' : 'ar';
document.documentElement.lang = lang;
document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

const S = lang === 'ar' ? {
  lobbySub: 'منطقة الحديد — باتل رويال ثلاثية الأبعاد',
  lblDiff: 'مستوى الذكاء الاصطناعي',
  diffEasy: 'سهل', diffNormal: 'متوازن', diffHard: 'قاسٍ',
  lblCam: 'منظور اللعب الافتراضي',
  camTpp: 'شخص ثالث (TPP)', camFpp: 'شخص أول (FPP)',
  lblQual: 'جودة الرسوميات',
  qualHigh: 'عالية (ظلال كاملة)', qualPerf: 'أداء سريع',
  startBtn: 'بدء المعركة',
  backHome: 'العودة للموقع الرسمي والتحميلات',
  alive: 'متبقٍ', kills: 'إقصاء',
  alt: 'متر ارتفاع',
  reloading: 'إعادة التعبئة…',
  healing: 'جارٍ العلاج…',
  lootAirdrop: 'إمداد جوي (Kar98k + Lv3)',
  lootCrate: 'نهب صندوق الخصم',
  lootWeapon: 'التقاط',
  pauseTitle: 'إيقاف مؤقت',
  resume: 'متابعة القتال',
  restart: 'مباراة جديدة',
  exit: 'الموقع الرسمي',
  winTitle: 'انتصار ساحق! الناجي الأخير',
  loseTitle: 'تم إقصاؤك — حظ أوفر',
  endKills: 'الإقصاءات', endDmg: 'إجمالي الضرر', endHs: 'إصابات الرأس', endTime: 'زمن البقاء',
  playAgain: 'إعادة اللعب',
  mapTitle: 'خريطة جزيرة الحديد',
  eliminated: 'تم إقصاء',
  headshot: 'إصابة رأس!',
} : {
  lobbySub: 'Tactical 3D Battle Royale',
  lblDiff: 'AI Difficulty',
  diffEasy: 'Easy', diffNormal: 'Normal', diffHard: 'Hard',
  lblCam: 'Default Camera View',
  camTpp: 'Third-Person (TPP)', camFpp: 'First-Person (FPP)',
  lblQual: 'Graphics Quality',
  qualHigh: 'High (Shadows)', qualPerf: 'Performance',
  startBtn: 'DEPLOY',
  backHome: 'Back to Official Site & Downloads',
  alive: 'ALIVE', kills: 'KILLS',
  alt: 'METERS ALT',
  reloading: 'Reloading…',
  healing: 'Applying Medkit…',
  lootAirdrop: 'Supply Drop (Kar98k + Lv3)',
  lootCrate: 'Loot Enemy Crate',
  lootWeapon: 'Pickup',
  pauseTitle: 'PAUSED',
  resume: 'Resume Match',
  restart: 'New Match',
  exit: 'Official Site',
  winTitle: 'VICTORY! Last Survivor',
  loseTitle: 'ELIMINATED',
  endKills: 'Eliminations', endDmg: 'Damage Dealt', endHs: 'Headshots', endTime: 'Survived',
  playAgain: 'Play Again',
  mapTitle: 'Iron Island Tactical Map',
  eliminated: 'ELIMINATED',
  headshot: 'HEADSHOT!',
};

// Apply static localized labels
document.getElementById('lobbySub').textContent = S.lobbySub;
document.getElementById('lblDiff').textContent = S.lblDiff;
document.getElementById('diffEasy').textContent = S.diffEasy;
document.getElementById('diffNormal').textContent = S.diffNormal;
document.getElementById('diffHard').textContent = S.diffHard;
document.getElementById('lblCam').textContent = S.lblCam;
document.getElementById('camTpp').textContent = S.camTpp;
document.getElementById('camFpp').textContent = S.camFpp;
document.getElementById('lblQual').textContent = S.lblQual;
document.getElementById('qualHigh').textContent = S.qualHigh;
document.getElementById('qualPerf').textContent = S.qualPerf;
document.getElementById('startBtn').textContent = S.startBtn;
document.getElementById('backHomeBtn').textContent = S.backHome;
document.getElementById('lblAlive').textContent = S.alive;
document.getElementById('lblKills').textContent = S.kills;
document.getElementById('altLbl').textContent = S.alt;
document.getElementById('pauseTitle').textContent = S.pauseTitle;
document.getElementById('resumeBtn').textContent = S.resume;
document.getElementById('restartFromPauseBtn').textContent = S.restart;
document.getElementById('exitToSiteBtn').textContent = S.exit;
document.getElementById('lblEndKills').textContent = S.endKills;
document.getElementById('lblEndDmg').textContent = S.endDmg;
document.getElementById('lblEndHs').textContent = S.endHs;
document.getElementById('lblEndTime').textContent = S.endTime;
document.getElementById('playAgainBtn').textContent = S.playAgain;
document.getElementById('endHomeBtn').textContent = S.exit;
document.getElementById('mapTitle').textContent = S.mapTitle;

// Element references
const canvas = document.getElementById('gameCanvas');
const hudLayer = document.getElementById('hudLayer');
const lobbyOverlay = document.getElementById('lobbyOverlay');
const pauseOverlay = document.getElementById('pauseOverlay');
const endOverlay = document.getElementById('endOverlay');
const fullmapOverlay = document.getElementById('fullmapOverlay');
const touchControls = document.getElementById('touchControls');
const minimapCtx = document.getElementById('minimapCanvas').getContext('2d');
const fullmapCtx = document.getElementById('fullmapCanvas').getContext('2d');

let toastTimer = null;
let killBannerTimer = null;

function formatClock(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function drawTacticalMap(ctx, size, d, isFull = false) {
  const scale = size / ((ISLAND_RADIUS + 26) * 2);
  const cx = size / 2;
  const cy = size / 2;
  const toX = (wx) => cx + wx * scale;
  const toY = (wz) => cy + wz * scale;

  // Ocean
  ctx.fillStyle = '#113044';
  ctx.fillRect(0, 0, size, size);

  // Island sand coast
  ctx.fillStyle = '#b9a37d';
  ctx.beginPath();
  ctx.arc(cx, cy, ISLAND_RADIUS * 0.94 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Island green land
  ctx.fillStyle = '#4e6338';
  ctx.beginPath();
  ctx.arc(cx, cy, ISLAND_RADIUS * 0.87 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Roads
  ctx.strokeStyle = 'rgba(182, 162, 128, 0.72)';
  ctx.lineWidth = isFull ? 3 : 1.8;
  for (const [ax, az, bx, bz] of d.roadPairs) {
    ctx.beginPath();
    ctx.moveTo(toX(ax), toY(az));
    ctx.lineTo(toX(bx), toY(bz));
    ctx.stroke();
  }

  // POI markers
  for (const poi of d.pois) {
    ctx.fillStyle = 'rgba(18, 22, 18, 0.45)';
    ctx.beginPath();
    ctx.arc(toX(poi.x), toY(poi.z), (isFull ? 10 : 5), 0, Math.PI * 2);
    ctx.fill();
    if (isFull) {
      ctx.fillStyle = '#f3f1eb';
      ctx.font = 'bold 12px Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(lang === 'ar' ? poi.nameAr : poi.nameEn, toX(poi.x), toY(poi.z) - 12);
    }
  }

  // Next Safe Zone (White circle)
  ctx.strokeStyle = '#f3f1eb';
  ctx.lineWidth = isFull ? 2.2 : 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(toX(d.zone.nextCx), toY(d.zone.nextCz), d.zone.nextRadius * scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Current Blue Zone
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = isFull ? 3 : 2;
  ctx.beginPath();
  ctx.arc(toX(d.zone.cx), toY(d.zone.cz), d.zone.radius * scale, 0, Math.PI * 2);
  ctx.stroke();

  // Firing pings
  for (const fp of d.firingPings) {
    ctx.fillStyle = `rgba(239, 68, 68, ${Math.min(0.9, fp.time / 1.3)})`;
    ctx.beginPath();
    ctx.arc(toX(fp.x), toY(fp.z), isFull ? 6 : 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Airdrop crate marker
  if (d.airdrop) {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(toX(d.airdrop.x) - 4, toY(d.airdrop.z) - 4, 8, 8);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(toX(d.airdrop.x) - 4, toY(d.airdrop.z) - 4, 8, 8);
  }

  // Player chevron
  const px = toX(d.px);
  const py = toY(d.pz);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-d.yaw);
  ctx.fillStyle = '#f59e0b';
  ctx.strokeStyle = '#11110e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, isFull ? -10 : -7);
  ctx.lineTo(isFull ? 7 : 5, isFull ? 7 : 5);
  ctx.lineTo(0, isFull ? 3 : 2);
  ctx.lineTo(isFull ? -7 : -5, isFull ? 7 : 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

const game = new IronZoneGame(canvas, {
  onStateChange(st) {
    lobbyOverlay.classList.toggle('open', st === 'lobby');
    pauseOverlay.classList.toggle('open', st === 'paused');
    endOverlay.classList.toggle('open', st === 'victory' || st === 'eliminated');
    hudLayer.classList.toggle('active', st === 'playing' || st === 'dropping');
    touchControls.classList.toggle('show', isTouch && (st === 'playing' || st === 'dropping'));
    if (st !== 'playing' && st !== 'dropping') {
      fullmapOverlay.classList.remove('open');
      document.getElementById('scope4x').classList.remove('open');
      document.getElementById('scopeReddot').classList.remove('open');
    }
  },
  onToast(msg) {
    const el = document.getElementById('toastMsg');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  },
  onKillBanner(name, isHead) {
    const el = document.getElementById('killBanner');
    el.textContent = `${S.eliminated} ${name}${isHead ? ` — ${S.headshot}` : ''}`;
    el.classList.add('show');
    clearTimeout(killBannerTimer);
    killBannerTimer = setTimeout(() => el.classList.remove('show'), 1900);
  },
  onKillFeed(list) {
    const feed = document.getElementById('killFeed');
    feed.innerHTML = list.map((it) => `
      <div class="kf-row ${it.isPlayer ? 'player' : ''}">
        <span>${it.killer}</span>
        <span class="kf-wpn">[${it.weapon}]</span>
        <span>${it.victim}</span>
      </div>
    `).join('');
  },
  onMapToggle(open) {
    fullmapOverlay.classList.toggle('open', open);
  },
  onMatchEnd(r) {
    document.getElementById('endRank').textContent = `#${r.rank} / ${r.total}`;
    document.getElementById('endTitle').textContent = r.outcome === 'victory' ? S.winTitle : S.loseTitle;
    document.getElementById('endKills').textContent = r.kills;
    document.getElementById('endDamage').textContent = r.damage;
    document.getElementById('endHeadshots').textContent = r.headshots;
    document.getElementById('endTime').textContent = `${r.time}s`;
  },
  onHudUpdate(d) {
    if (d.state !== 'playing' && d.state !== 'dropping') return;

    // Compass
    const deg = ((Math.round((-d.yaw * 180) / Math.PI) % 360) + 360) % 360;
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    document.getElementById('compassDir').textContent = dirs[Math.round(deg / 45) % 8];
    document.getElementById('compassDeg').textContent = `${String(deg).padStart(3, '0')}°`;

    document.getElementById('hudAlive').textContent = d.alive;
    document.getElementById('hudKills').textContent = d.kills;
    document.getElementById('btnCamToggle').textContent = d.cameraMode;

    // Zone status
    const zs = document.getElementById('zoneStatus');
    zs.classList.toggle('danger', d.outsideZone || d.zoneState === 'shrinking');
    document.getElementById('zoneText').textContent = `P${d.zonePhase} • ${formatClock(d.zoneTimer)}`;

    // Vitals
    const hpFill = document.getElementById('hpFill');
    hpFill.style.width = `${Math.max(0, d.hp)}%`;
    hpFill.classList.toggle('low', d.hp <= 30);
    document.getElementById('hpNum').textContent = d.hp;
    document.getElementById('boostFill').style.width = `${Math.max(0, d.boost)}%`;

    const hBadge = document.getElementById('helmetBadge');
    hBadge.textContent = `H${d.helmet}`;
    hBadge.className = `armor-badge ${d.helmet ? `lv${d.helmet}` : ''}`;
    const vBadge = document.getElementById('vestBadge');
    vBadge.textContent = `V${d.vest}`;
    vBadge.className = `armor-badge ${d.vest ? `lv${d.vest}` : ''}`;

    document.getElementById('medCount').textContent = d.medkits;
    document.getElementById('nadeCount').textContent = d.grenades;

    // Weapon slots
    const wRow = document.getElementById('weaponsRow');
    wRow.innerHTML = d.slots.map((s, idx) => `
      <div class="slot-card ${idx === d.activeSlot ? 'active' : ''} ${!s ? 'empty' : ''}" data-slot="${idx}">
        <div>
          <div class="slot-num">${idx + 1}</div>
          <div class="slot-name">${s ? s.name : '---'}</div>
        </div>
        <div class="slot-ammo">${s ? `${s.ammo}/${s.reserve}` : ''}</div>
      </div>
    `).join('');
    wRow.querySelectorAll('.slot-card').forEach((card) => {
      card.addEventListener('click', () => game.selectSlot(Number(card.dataset.slot)));
    });

    // Crosshair & scopes
    const s4 = document.getElementById('scope4x');
    const srd = document.getElementById('scopeReddot');
    const ch = document.getElementById('crosshair');
    const show4x = d.ads && d.scopeType === '4x' && d.state === 'playing';
    const showRd = d.ads && d.scopeType === 'reddot' && d.cameraMode === 'FPP' && d.state === 'playing';
    s4.classList.toggle('open', show4x);
    srd.classList.toggle('open', showRd);
    ch.style.display = show4x || showRd ? 'none' : 'block';

    const sp = Math.min(22, d.crosshairSpread);
    document.getElementById('chTop').style.top = `${14 - sp}px`;
    document.getElementById('chBot').style.bottom = `${14 - sp}px`;
    document.getElementById('chLeft').style.left = `${14 - sp}px`;
    document.getElementById('chRight').style.right = `${14 - sp}px`;

    const hm = document.getElementById('hitmarker');
    hm.classList.toggle('show', d.hitmarker);
    hm.classList.toggle('head', d.hitmarkerHead);

    // Damage & zone vignettes
    document.getElementById('vignetteDamage').style.opacity = d.damageFlash.toFixed(2);
    document.getElementById('vignetteZone').style.opacity = d.outsideZone ? '0.85' : '0';

    // Altitude gauge
    const altGauge = document.getElementById('altGauge');
    altGauge.classList.toggle('show', d.state === 'dropping');
    document.getElementById('altVal').textContent = d.altitude;

    // Action progress bar
    const ab = document.getElementById('actionBarWrap');
    if (d.reloading) {
      ab.classList.add('show');
      document.getElementById('actionBarLabel').textContent = S.reloading;
      document.getElementById('actionBarFill').style.width = `${Math.round(d.reloadProgress * 100)}%`;
    } else if (d.healing) {
      ab.classList.add('show');
      document.getElementById('actionBarLabel').textContent = S.healing;
      document.getElementById('actionBarFill').style.width = `${Math.round(d.healProgress * 100)}%`;
    } else {
      ab.classList.remove('show');
    }

    // Loot prompt
    const lp = document.getElementById('lootPrompt');
    if (d.nearbyLoot && d.state === 'playing') {
      lp.classList.add('show');
      let label = S.lootWeapon;
      if (d.nearbyLoot.type === 'airdrop') label = S.lootAirdrop;
      else if (d.nearbyLoot.type === 'crate') label = S.lootCrate;
      else if (d.nearbyLoot.type === 'weapon') label = `${S.lootWeapon} ${d.nearbyLoot.weaponId.toUpperCase()}`;
      document.getElementById('lootPromptText').textContent = label;
    } else {
      lp.classList.remove('show');
    }

    // Minimap & Fullmap
    drawTacticalMap(minimapCtx, 220, d, false);
    if (fullmapOverlay.classList.contains('open')) {
      drawTacticalMap(fullmapCtx, 520, d, true);
    }
  },
});

// Lobby option selectors
document.querySelectorAll('#diffGroup .seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#diffGroup .seg-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    game.setConfig({ difficulty: btn.dataset.diff });
  });
});

document.querySelectorAll('#camGroup .seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#camGroup .seg-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    game.setConfig({ cameraMode: btn.dataset.cam });
  });
});

document.querySelectorAll('#qualGroup .seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#qualGroup .seg-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    game.setConfig({ highQuality: btn.dataset.qual === 'high' });
  });
});

// Buttons
document.getElementById('startBtn').addEventListener('click', () => game.startMatch());
document.getElementById('playAgainBtn').addEventListener('click', () => game.startMatch());
document.getElementById('restartFromPauseBtn').addEventListener('click', () => game.startMatch());
document.getElementById('resumeBtn').addEventListener('click', () => game.togglePause());
document.getElementById('btnPause').addEventListener('click', () => game.togglePause());
document.getElementById('btnCamToggle').addEventListener('click', () => game.toggleCameraMode());
document.getElementById('btnHeal').addEventListener('click', () => game.triggerHeal());
document.getElementById('btnGrenade').addEventListener('click', () => game.triggerGrenade());
document.getElementById('minimapWrap').addEventListener('click', () => game.toggleMap());
document.getElementById('closeMapBtn').addEventListener('click', () => game.toggleMap());

document.getElementById('btnMute').addEventListener('click', () => {
  const muted = sound.toggleMute();
  document.getElementById('btnMute').textContent = muted ? 'OFF' : 'SFX';
});

// Touch Controls
if (isTouch) {
  const joy = document.getElementById('joystickZone');
  const knob = document.getElementById('joystickKnob');
  let joyId = null;

  const resetJoy = () => {
    joyId = null;
    knob.style.transform = 'translate(-50%, -50%)';
    game.touchMove.x = 0;
    game.touchMove.y = 0;
  };

  joy.addEventListener('touchstart', (e) => {
    const t = e.changedTouches[0];
    joyId = t.identifier;
    sound.unlock();
  });
  joy.addEventListener('touchmove', (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier !== joyId) continue;
      const rect = joy.getBoundingClientRect();
      const dx = t.clientX - (rect.left + rect.width / 2);
      const dy = t.clientY - (rect.top + rect.height / 2);
      const maxR = 44;
      const d = Math.min(maxR, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);
      const ox = Math.cos(ang) * d;
      const oy = Math.sin(ang) * d;
      knob.style.transform = `translate(calc(-50% + ${ox}px), calc(-50% + ${oy}px))`;
      game.touchMove.x = ox / maxR;
      game.touchMove.y = -oy / maxR;
    }
  });
  joy.addEventListener('touchend', resetJoy);
  joy.addEventListener('touchcancel', resetJoy);

  // Touch look on canvas
  let lookId = null;
  let lastT = { x: 0, y: 0 };
  canvas.addEventListener('touchstart', (e) => {
    const t = e.changedTouches[0];
    lookId = t.identifier;
    lastT = { x: t.clientX, y: t.clientY };
    sound.unlock();
  });
  canvas.addEventListener('touchmove', (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier !== lookId) continue;
      const dx = t.clientX - lastT.x;
      const dy = t.clientY - lastT.y;
      game.player.yaw -= dx * 0.0055;
      game.player.pitch = Math.max(-1.2, Math.min(1.1, game.player.pitch - dy * 0.0055));
      lastT = { x: t.clientX, y: t.clientY };
    }
  });
  canvas.addEventListener('touchend', () => { lookId = null; });

  document.getElementById('tFire').addEventListener('touchstart', (e) => { e.preventDefault(); game.mouseDown = true; });
  document.getElementById('tFire').addEventListener('touchend', () => { game.mouseDown = false; });
  document.getElementById('tAds').addEventListener('touchstart', (e) => { e.preventDefault(); game.ads = !game.ads; });
  document.getElementById('tReload').addEventListener('touchstart', (e) => { e.preventDefault(); game.triggerReload(); });
  document.getElementById('tJump').addEventListener('touchstart', (e) => { e.preventDefault(); game.keys.add('Space'); });
  document.getElementById('tJump').addEventListener('touchend', () => { game.keys.delete('Space'); });
  document.getElementById('tLoot').addEventListener('touchstart', (e) => { e.preventDefault(); game.triggerLoot(); });
}

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
