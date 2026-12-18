import { SoundEngine } from './audio.js';
import { SkinManager } from './skin-manager.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const p1HpEl = document.getElementById('p1-hp');
const p2HpEl = document.getElementById('p2-hp');
const statusEl = document.getElementById('status');

const sound = new SoundEngine();
const skins = new SkinManager();

const GROUND = 210;
const p1 = { x: 110, y: GROUND, vx: 0, vy: 0, hp: 100, dir: 1, atk: 0, hitFlash: 0 };
const p2 = { x: 350, y: GROUND, vx: 0, vy: 0, hp: 100, dir: -1, atk: 0, hitFlash: 0 };

function resetMatch() {
  p1.x = 110; p1.y = GROUND; p1.vx = 0; p1.vy = 0; p1.hp = 100; p1.atk = 0;
  p2.x = 350; p2.y = GROUND; p2.vx = 0; p2.vy = 0; p2.hp = 100; p2.atk = 0;
  statusEl.textContent = 'FIGHT!';
}

function attack(attacker, defender) {
  if (attacker.atk > 0) return;
  sound.unlock();
  attacker.atk = 14;
  const dist = Math.abs(attacker.x - defender.x);
  if (dist < 62 && Math.abs(attacker.y - defender.y) < 40) {
    defender.hp = Math.max(0, defender.hp - 12);
    defender.vx = attacker.dir * 6;
    defender.hitFlash = 8;
    sound.hit();
    if (defender.hp === 0) {
      sound.ko();
      statusEl.textContent = attacker === p1 ? 'P1 WIN!' : 'CPU WIN!';
      setTimeout(resetMatch, 1600);
    }
  }
}

function jump(f) {
  sound.unlock();
  if (f.y >= GROUND) {
    f.vy = -11;
    sound.jump();
  }
}

function bindControls() {
  const map = {
    'btn-left': () => { p1.vx = -3.4; p1.dir = -1; },
    'btn-right': () => { p1.vx = 3.4; p1.dir = 1; },
    'btn-jump': () => jump(p1),
    'btn-atk': () => attack(p1, p2),
    'btn-skin': () => {
      const s = skins.cycleSkin();
      statusEl.textContent = `SKIN: ${s.name.toUpperCase()}`;
    }
  };

  Object.entries(map).forEach(([id, fn]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      fn();
    });
  });
}

function updateFighter(f) {
  f.x += f.vx;
  f.vx *= 0.82;
  f.x = Math.max(24, Math.min(canvas.width - 24, f.x));

  f.vy += 0.55;
  f.y += f.vy;
  if (f.y >= GROUND) {
    f.y = GROUND;
    f.vy = 0;
  }
  if (f.atk > 0) f.atk--;
  if (f.hitFlash > 0) f.hitFlash--;
}

function updateAI() {
  if (p2.hp <= 0 || p1.hp <= 0) return;
  const dx = p1.x - p2.x;
  p2.dir = dx >= 0 ? 1 : -1;
  if (Math.abs(dx) > 52) {
    p2.vx += p2.dir * 0.45;
  } else if (Math.random() < 0.05) {
    attack(p2, p1);
  }
}

function drawFighter(f, bodyColor, accentColor) {
  ctx.save();
  ctx.translate(Math.round(f.x), Math.round(f.y));
  ctx.fillStyle = f.hitFlash > 0 ? '#ffffff' : bodyColor;
  ctx.fillRect(-16, -44, 32, 44);
  ctx.fillStyle = accentColor;
  ctx.fillRect(f.dir > 0 ? 4 : -20, -34, 16, 8);
  if (f.atk > 0) {
    ctx.fillStyle = '#ffe66d';
    ctx.fillRect(f.dir > 0 ? 16 : -42, -32, 26, 12);
  }
  ctx.restore();
}

function loop() {
  updateAI();
  updateFighter(p1);
  updateFighter(p2);

  ctx.fillStyle = '#15192b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#2b3252';
  ctx.fillRect(0, GROUND, canvas.width, canvas.height - GROUND);

  const skin = skins.getSkin();
  drawFighter(p1, skin.body, skin.accent);
  drawFighter(p2, '#a55eea', '#d1d8e0');

  p1HpEl.style.width = `${p1.hp}%`;
  p2HpEl.style.width = `${p2.hp}%`;

  requestAnimationFrame(loop);
}

bindControls();
loop();
