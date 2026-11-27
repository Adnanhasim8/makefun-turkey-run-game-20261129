// main.js — the game loop and the screens: title, run, caught / escaped, restart.
// Keyboard + mouse, pause, mute, best score in localStorage, and ?shot= staging.
import { VIEW } from './config.js';
import { World } from './world.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, mouseButtons, render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW.width * dpr;
  canvas.height = VIEW.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 20261129);

const world = new World(seed);
const sounds = new SoundBank();
const input = new Input(canvas);

let screen = SCREEN_TITLE;
let best = 0;
try { best = Number(window.localStorage.getItem('turkey-run-best') || 0) || 0; } catch { best = 0; }
let paused = false;
let time = 0;
let last = performance.now();
let staged = false;

function announce(text) { if (statusEl) statusEl.textContent = text; }

function startRun() {
  world.reset();
  screen = SCREEN_PLAY;
  paused = false;
  sounds.ensure();
  sounds.startMusic();
  announce('Run started. Dodge the farmer, the oven and the carving knife. Reach 3000 metres to escape.');
}

function endRun() {
  screen = SCREEN_OVER;
  sounds.stopMusic();
  const score = Math.floor(world.score);
  if (score > best) {
    best = score;
    try { window.localStorage.setItem('turkey-run-best', String(best)); } catch { /* offline play: no storage, no problem */ }
  }
  if (world.escaped) { sounds.escaped(); announce(`Escaped! Score ${score}. The turkey reached Freedom Woods.`); }
  else { sounds.caught(); announce(`Caught! Score ${score}. Farmer Jed got his turkey.`); }
}

function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

function handleClicks() {
  for (const click of input.takeClicks()) {
    if (screen === SCREEN_TITLE) {
      if (inRect(click.x, click.y, { x: 520, y: 736, w: 240, h: 52 })) startRun();
    } else if (screen === SCREEN_OVER) {
      if (inRect(click.x, click.y, { x: 500, y: 590, w: 280, h: 54 })) startRun();
    } else if (screen === SCREEN_PLAY) {
      for (const b of mouseButtons()) {
        if (inRect(click.x, click.y, b)) {
          if (b.id === 'left') world.moveLane(-1);
          if (b.id === 'right') world.moveLane(1);
          if (b.id === 'jump' && world.jump()) sounds.jump();
          if (b.id === 'dash' && world.dash()) sounds.dash();
        }
      }
    }
  }
}

function handleActions(actions) {
  for (const action of actions) {
    if (action === 'mute') {
      const muted = sounds.toggleMute();
      if (muted) sounds.stopMusic(); else if (screen === SCREEN_PLAY) sounds.startMusic();
      continue;
    }
    if (action === 'pause' && screen === SCREEN_PLAY) { paused = !paused; continue; }
    if (screen === SCREEN_TITLE && (action === 'start' || action === 'jump' || action === 'dash')) { startRun(); continue; }
    if (screen === SCREEN_OVER && (action === 'restart' || action === 'start' || action === 'jump')) { startRun(); continue; }
    if (screen !== SCREEN_PLAY || paused) continue;
    if (action === 'left') world.moveLane(-1);
    if (action === 'right') world.moveLane(1);
    if (action === 'jump' && world.jump()) sounds.jump();
    if (action === 'dash' && world.dash()) sounds.dash();
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;

  // Screenshot staging: freeze the game on the requested scene.
  if (shotName && !staged) {
    staged = true;
    const stagedShot = stageShot(shotName, world);
    screen = stagedShot.screen;
    best = Math.max(best, Math.floor(stagedShot.best));
    render(ctx, screen, world, best, time, false);
    document.title = `Turkey Run — shot:${shotName}`;
    return; // one frozen frame: the screenshot is this exact render
  }

  handleActions(input.takeActions());
  handleClicks();

  if (screen === SCREEN_PLAY && !paused) {
    // Actions were already applied by handleActions above; step the world once.
    const events = world.step(dt, null);
    if (events & 2) sounds.pickup();
    if (events & 4) sounds.nearMiss();
    if (events & 1) { sounds.thud(); sounds.shout(); }
    if (events & 64) sounds.dash();
    if (events & 128) sounds.gobble();
    if (world.over) endRun();
  }

  render(ctx, screen, world, best, time, paused);
  requestAnimationFrame(frame);
}

// Expose the live state for headless playtesting (no network, same-origin only).
window.__turkeyRun = {
  get screen() { return screen; },
  get world() { return world; },
  get best() { return best; },
  startRun, endRun,
};

requestAnimationFrame(frame);
