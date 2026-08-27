import {
  CANVAS_W, CANVAS_H, CELL_SIZE,
  START_MOVES_PER_SEC, MAX_MOVES_PER_SEC, SPEED_STEP, SPEED_STEP_EVERY,
  START_LIVES, LEVELS, SNAKE_SKIN_TEXTURE, SKINS, assetUrl,
} from './config.js';
import { Snake } from './core/Snake.js';
import { PickupManager } from './core/PickupManager.js';
import { updateHighScore, loadSave, writeSave } from './state/Save.js';
import { Level2River } from './levels/Level2_River.js';
import { Level3Rickshaw } from './levels/Level3_Rickshaw.js';
import { Level4Flood } from './levels/Level4_Flood.js';
import { Level5Sundarbans } from './levels/Level5_Sundarbans.js';
import * as Synth from './audio/Synth.js';

// Registry mapping a level's `hazard` key (config.js) to its hazard module class.
// Each class implements the shared interface from GDD section 10:
//   init(config), update(dt, snake), render(ctx), checkHazardCollision(headCell)
// (plus the level-specific getDrift(headCell) extension used by Level 2's current).
const HAZARD_REGISTRY = {
  river: Level2River,
  rickshaw: Level3Rickshaw,
  flood: Level4Flood,
  tiger: Level5Sundarbans,
};

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const hud = document.getElementById('hud');
const hudScore = document.getElementById('hud-score');
const hudLives = document.getElementById('hud-lives');
const hudLevel = document.getElementById('hud-level');
const hudBoost = document.getElementById('hud-boost');
const hudShield = document.getElementById('hud-shield');
const overlay = document.getElementById('overlay');
const overlayMsg = document.getElementById('overlay-msg');
const overlaySub = document.getElementById('overlay-sub');
const overlayInner = document.getElementById('overlay-inner');
const skinPicker = document.getElementById('skin-picker');
const skinList = document.getElementById('skin-list');

// --- Skin selection/unlock (GDD sections 6-7; Save.js already had unlockedSkins/selectedSkin) ---
const SKIN_IMAGE_CACHE = {};
function getSkinImage(src) {
  if (!SKIN_IMAGE_CACHE[src]) {
    const img = new Image();
    img.src = assetUrl(src);
    SKIN_IMAGE_CACHE[src] = img;
  }
  return SKIN_IMAGE_CACHE[src];
}

let saveData = loadSave();

function applySelectedSkin() {
  const skin = SKINS.find((s) => s.id === saveData.selectedSkin) || SKINS[0];
  snake.skinImage = getSkinImage(skin.texture);
}

function unlockSkinsForLevelClear(clearedLevelIndex) {
  let changed = false;
  for (const skin of SKINS) {
    if (skin.unlockLevelIndex === clearedLevelIndex && !saveData.unlockedSkins.includes(skin.id)) {
      saveData.unlockedSkins.push(skin.id);
      changed = true;
    }
  }
  if (changed) writeSave(saveData);
  return changed;
}

function renderSkinPicker() {
  skinList.innerHTML = '';
  for (const skin of SKINS) {
    const unlocked = saveData.unlockedSkins.includes(skin.id);
    const el = document.createElement('div');
    el.className = 'skin-swatch' + (skin.id === saveData.selectedSkin ? ' selected' : '') + (unlocked ? '' : ' locked');
    el.style.backgroundImage = `url(${assetUrl(skin.texture)})`;
    el.title = unlocked ? skin.name : `${skin.name} — clear ${LEVELS[skin.unlockLevelIndex]?.name || '?'} to unlock`;
    if (!unlocked) {
      const lock = document.createElement('div');
      lock.className = 'lock-icon';
      lock.textContent = '🔒';
      el.appendChild(lock);
    }
    const label = document.createElement('div');
    label.className = 'skin-name';
    label.textContent = skin.name;
    el.appendChild(label);
    if (unlocked) {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        saveData.selectedSkin = skin.id;
        writeSave(saveData);
        applySelectedSkin();
        renderSkinPicker();
      });
    } else {
      el.addEventListener('click', (e) => e.stopPropagation());
    }
    skinList.appendChild(el);
  }
}

const BG_CACHE = {};
function getBgImage(src) {
  if (!BG_CACHE[src]) {
    const img = new Image();
    img.src = assetUrl(src);
    BG_CACHE[src] = img;
  }
  return BG_CACHE[src];
}

const titleBgImage = getBgImage('/assets/bg_title.jpg');

const SPAWN = { x: 5, y: Math.floor(16 / 2) };

let state = 'menu'; // menu | playing | paused | gameover | levelclear
let levelIndex = 0;
let level = LEVELS[levelIndex];
let bgImage = getBgImage(level.bg);
let hazard = null; // active level's hazard module instance (shared interface, GDD section 10)
let snake = new Snake(SPAWN, getSkinImage(SKINS.find((s) => s.id === saveData.selectedSkin)?.texture || SNAKE_SKIN_TEXTURE));
let pickups = new PickupManager(level.pickupTable);
let score = 0;
let lives = START_LIVES;
let pickupsEaten = 0;
let baseMovesPerSec = START_MOVES_PER_SEC; // permanent speed, ratcheted up by SPEED_STEP every SPEED_STEP_EVERY pickups
let boostTimer = 0; // seconds remaining on an active temporary speed boost (e.g. `cha` pickup)
let boostAmount = 0; // moves/sec added on top of baseMovesPerSec while boostTimer > 0
let stepAccumulator = 0;
let lastTime = performance.now();
let flashTimer = 0; // hazard-hit red flash
let shieldFlashTimer = 0; // Doi Shield absorb — blue flash instead of a life loss
let particles = [];
let shakeTimer = 0; // hazard-hit screen shake (GDD section 8)
let shakeMag = 0;

function loadLevel(index) {
  levelIndex = index;
  level = LEVELS[levelIndex];
  bgImage = getBgImage(level.bg);
  pickups = new PickupManager(level.pickupTable);
  const HazardClass = HAZARD_REGISTRY[level.hazard];
  hazard = HazardClass ? new HazardClass() : null;
  if (hazard && hazard.init) hazard.init(level);
  hudLevel.textContent = level.subtitle;
}

loadLevel(0);

function newRun() {
  loadLevel(0);
  snake.reset(SPAWN);
  score = 0;
  lives = START_LIVES;
  pickupsEaten = 0;
  baseMovesPerSec = START_MOVES_PER_SEC;
  boostTimer = 0;
  boostAmount = 0;
  stepAccumulator = 0;
  particles = [];
  hudShield.classList.add('hidden');
  spawnPickup();
  updateHud();
}

/** Advance to the next level keeping score/lives, or restart the run if this was the last one. */
function advanceOrRestart() {
  if (levelIndex + 1 < LEVELS.length) {
    loadLevel(levelIndex + 1);
    snake.reset(SPAWN);
    baseMovesPerSec = START_MOVES_PER_SEC;
    boostTimer = 0;
    boostAmount = 0;
    hudBoost.classList.add('hidden');
    hudShield.classList.add('hidden');
    spawnPickup();
    state = 'playing';
    hideOverlay();
    updateHud();
  } else {
    state = 'playing';
    hideOverlay();
    newRun();
  }
}

function spawnPickup() {
  pickups.spawn(snake.segments);
}

function updateHud() {
  hudScore.textContent = `Score: ${score}`;
  hudLives.textContent = '♥'.repeat(Math.max(lives, 0)) + '♡'.repeat(Math.max(START_LIVES - lives, 0));
}

function showOverlay(title, sub) {
  overlayMsg.textContent = title;
  overlaySub.textContent = sub;
  overlay.classList.remove('hidden');
  updateSkinPickerVisibility();
}

function hideOverlay() {
  overlay.classList.add('hidden');
}

/** Skin picker (GDD sections 6-7) is only shown on the title/menu screen, not mid-run overlays. */
function updateSkinPickerVisibility() {
  if (state === 'menu') {
    renderSkinPicker();
    skinPicker.classList.remove('hidden');
    hud.classList.add('hidden'); // score/lives/level HUD is meaningless on the title screen
  } else {
    skinPicker.classList.add('hidden');
    hud.classList.remove('hidden');
  }
}

function spawnParticles(cell, color) {
  const cx = cell.x * CELL_SIZE + CELL_SIZE / 2;
  const cy = cell.y * CELL_SIZE + CELL_SIZE / 2;
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI * 2 * i) / 10;
    particles.push({
      x: cx, y: cy,
      vx: Math.cos(angle) * (60 + Math.random() * 40),
      vy: Math.sin(angle) * (60 + Math.random() * 40),
      life: 0.5,
      maxLife: 0.5,
      color,
    });
  }
}

function updateParticles(dt) {
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  }
  particles = particles.filter((p) => p.life > 0);
}

function renderParticles() {
  for (const p of particles) {
    const alpha = Math.max(p.life / p.maxLife, 0);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function loseLife(reason) {
  lives--;
  flashTimer = 0.25;
  shakeTimer = 0.28;
  shakeMag = 8;
  Synth.playHazardHit();
  updateHud();
  if (lives <= 0) {
    endRun();
    return;
  }
  snake.reset(SPAWN);
  baseMovesPerSec = START_MOVES_PER_SEC;
  boostTimer = 0;
  boostAmount = 0;
  hudBoost.classList.add('hidden');
  hudShield.classList.add('hidden');
  spawnPickup();
}

function endRun() {
  state = 'gameover';
  Synth.playGameOver();
  const save = updateHighScore(score);
  showOverlay(
    `Game Over — Score ${score}`,
    `High score: ${save.highScore}. Press Space or Enter to try again`
  );
}

/**
 * Handle a hazard-collision hit (rickshaw, flood water, etc — NOT wall/self, which
 * always cost a life). If the Doi Shield is active (GDD section 6: Narikel grants a
 * single-use hazard-hit shield), it absorbs this hit instead of costing a life.
 * Returns true if the hit was absorbed (caller should keep going), false if a life
 * was lost (caller should stop this step, same as the existing loseLife() call sites).
 */
function handleHazardHit() {
  if (snake.shielded) {
    snake.shielded = false;
    hudShield.classList.add('hidden');
    shieldFlashTimer = 0.25;
    Synth.playShieldAbsorb();
    spawnParticles(snake.head, '#3fa9f5');
    return true;
  }
  loseLife('hazard');
  return false;
}

function checkLevelClear() {
  if (score >= level.scoreTarget) {
    state = 'levelclear';
    Synth.playLevelClear();
    updateHighScore(score);
    unlockSkinsForLevelClear(levelIndex);
    const hasNext = levelIndex + 1 < LEVELS.length;
    showOverlay(
      `Level Clear! ${level.name}`,
      hasNext
        ? `Score ${score} — Press Space or Enter for ${LEVELS[levelIndex + 1].name}`
        : `Score ${score} — final level cleared! Press Space or Enter to play again`
    );
  }
}

function doStep() {
  const result = snake.step(level.walled);
  if (result.hitWall || result.hitSelf) {
    loseLife(result.hitWall ? 'wall' : 'self');
    return;
  }
  if (hazard && hazard.checkHazardCollision(result.head)) {
    if (!handleHazardHit()) return;
  }

  // Level-specific non-lethal drift (e.g. Level 2's river current, GDD section 5):
  // nudges the snake one extra cell in the current's direction after a normal step.
  let eatCell = result.head;
  if (hazard && hazard.getDrift) {
    const drift = hazard.getDrift(result.head);
    if (drift) {
      const driftResult = snake.driftStep(drift, level.walled);
      if (driftResult.hitWall || driftResult.hitSelf) {
        loseLife(driftResult.hitWall ? 'wall' : 'self');
        return;
      }
      if (hazard.checkHazardCollision(driftResult.head)) {
        if (!handleHazardHit()) return;
      }
      eatCell = driftResult.head;
    }
  }

  const eaten = pickups.checkEaten(eatCell);
  if (eaten) {
    pickupsEaten++;
    score += eaten.def.score;
    snake.grow(eaten.def.growth);
    spawnParticles(eaten, eaten.def.color || '#ffffff');
    Synth.playPickup(eaten.def.rarity, !!eaten.def.golden);
    if (pickupsEaten % SPEED_STEP_EVERY === 0) {
      baseMovesPerSec = Math.min(baseMovesPerSec + SPEED_STEP, MAX_MOVES_PER_SEC);
    }
    if (eaten.def.shield) {
      // Doi Shield (GDD section 6, Narikel): single-use, absorbs the next hazard hit
      // instead of costing a life. Re-eating another narikel while already shielded
      // just keeps the single charge (no stacking — matches how `cha`'s boost refreshes
      // rather than stacks).
      snake.shielded = true;
      hudShield.classList.remove('hidden');
    }
    if (eaten.def.speedBoost) {
      // Temporary speed boost (e.g. `cha`, GDD section 6): stacks its duration/amount fresh
      // on re-trigger rather than adding — eating another cha just refreshes the timer.
      boostAmount = eaten.def.speedBoost.amount;
      boostTimer = eaten.def.speedBoost.duration;
      hudBoost.classList.remove('hidden');
    }
    updateHud();
    checkLevelClear();
    if (state === 'playing') spawnPickup();
  }
}

function update(dt) {
  if (state !== 'playing') return;
  updateParticles(dt);
  if (hazard) hazard.update(dt, snake);
  if (flashTimer > 0) flashTimer = Math.max(0, flashTimer - dt);
  if (shieldFlashTimer > 0) shieldFlashTimer = Math.max(0, shieldFlashTimer - dt);
  if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
  if (boostTimer > 0) {
    boostTimer = Math.max(0, boostTimer - dt);
    if (boostTimer === 0) hudBoost.classList.add('hidden');
  }
  stepAccumulator += dt;
  const effectiveMovesPerSec = baseMovesPerSec + (boostTimer > 0 ? boostAmount : 0);
  const stepInterval = 1 / effectiveMovesPerSec;
  // Cap catch-up steps so a lag spike can't cause a burst of moves
  let stepsThisFrame = 0;
  while (stepAccumulator >= stepInterval && stepsThisFrame < 5) {
    stepAccumulator -= stepInterval;
    doStep();
    stepsThisFrame++;
    if (state !== 'playing') { stepAccumulator = 0; break; }
  }
}

function render() {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.save();
  if (shakeTimer > 0) {
    // GDD section 8: screen-shake juice on hazard hits, decaying with the flash timer.
    const amt = shakeMag * (shakeTimer / 0.28);
    ctx.translate((Math.random() * 2 - 1) * amt, (Math.random() * 2 - 1) * amt);
  }

  // Dedicated title-screen art (GDD section 8) replaces the level background while on
  // the menu state, instead of reusing Level 1's paddy-field backdrop.
  const activeBg = state === 'menu' ? titleBgImage : bgImage;
  if (activeBg.complete && activeBg.naturalWidth > 0) {
    ctx.drawImage(activeBg, 0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = 'rgba(10, 20, 5, 0.18)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  } else {
    ctx.fillStyle = '#274d1f';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  if (hazard) hazard.render(ctx);
  pickups.render(ctx);
  snake.render(ctx);
  renderParticles();
  ctx.restore(); // undo shake translate before drawing full-screen flash overlays

  if (flashTimer > 0) {
    ctx.fillStyle = `rgba(200, 20, 20, ${(flashTimer / 0.25) * 0.35})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }
  if (shieldFlashTimer > 0) {
    ctx.fillStyle = `rgba(63, 169, 245, ${(shieldFlashTimer / 0.25) * 0.35})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }
}

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

const KEY_DIR = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right',
  W: 'up', S: 'down', A: 'left', D: 'right',
};

/** Space/Enter/tap "confirm" action — shared by keyboard and mobile-tap handling. */
function confirmAction() {
  Synth.unlock();
  if (state === 'menu' || state === 'gameover') {
    state = 'playing';
    hideOverlay();
    newRun();
  } else if (state === 'levelclear') {
    advanceOrRestart();
  } else if (state === 'playing') {
    state = 'paused';
    showOverlay('Paused', 'Press Space or Enter to resume');
  } else if (state === 'paused') {
    state = 'playing';
    hideOverlay();
  }
}

window.addEventListener('keydown', (e) => {
  Synth.unlock();
  if (KEY_DIR[e.key]) {
    e.preventDefault();
    if (state === 'playing') snake.queueDirection(KEY_DIR[e.key]);
    return;
  }
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    confirmAction();
  }
});

// --- Mobile swipe controls (GDD section 9) ---------------------------------
// touchstart/touchend gesture detection feeding the *same* input-buffer queue the
// keyboard uses (snake.queueDirection), so buffering/anti-reversal behavior is identical
// on mobile and desktop. A short tap (small movement) on the overlay is treated as the
// same "confirm" action as Space/Enter, so a phone with no keyboard can still start/
// resume/advance the game. Tapping a skin swatch (inside #skin-picker) never triggers
// confirm — that listener already calls stopPropagation().
const SWIPE_MIN_DISTANCE = 24; // px, avoids treating a stationary tap as a swipe
let touchStartX = 0, touchStartY = 0, touchStartTime = 0;

const gameWrap = document.getElementById('game-wrap');

gameWrap.addEventListener('touchstart', (e) => {
  Synth.unlock();
  const t = e.changedTouches[0];
  touchStartX = t.clientX;
  touchStartY = t.clientY;
  touchStartTime = performance.now();
}, { passive: true });

gameWrap.addEventListener('touchend', (e) => {
  if (e.target.closest && e.target.closest('#skin-picker')) return; // let skin-swatch clicks through untouched
  const t = e.changedTouches[0];
  const dx = t.clientX - touchStartX;
  const dy = t.clientY - touchStartY;
  const absX = Math.abs(dx), absY = Math.abs(dy);

  if (Math.max(absX, absY) < SWIPE_MIN_DISTANCE) {
    // Treat as a tap, not a swipe.
    if (state !== 'playing') {
      e.preventDefault();
      confirmAction();
    }
    return;
  }

  if (state !== 'playing') return; // don't queue directions while an overlay is up
  e.preventDefault();
  const dir = absX > absY ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  snake.queueDirection(dir);
}, { passive: false });

if (saveData.highScore > 0) {
  overlaySub.textContent = `Best score: ${saveData.highScore} — Press Space/Enter or tap to start`;
}

applySelectedSkin();
updateSkinPickerVisibility();
updateHud();
requestAnimationFrame(loop);
