// Verdant Vale v2 — boot and the frame loop: build the state (or stage
// one for a screenshot), wire mouse and keyboard, and draw every frame.
// The game is one canvas; the loop redraws, ages particles, and keeps
// the garden clock running so bees, butterflies and weather move even
// while the player thinks. v2 adds ambient weather: rain streaks, snow,
// drifting petals and pollen, spawned from the day's weather and season.

import { CANVAS_W, CANVAS_H } from './config.js';
import { newGame, seasonIndex } from './state.js';
import { drawScreen, plotRect } from './render.js';
import { clickAt, keyDown, hitTest } from './input.js';
import { SHOTS } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const state = shot && SHOTS[shot] ? SHOTS[shot]() : newGame();

const ui = {
  mouse: null,
  hoverPlot: -1,
  particles: [],
};

// Small bursts for feedback: planting, watering, harvest, coins.
const fx = {
  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const speed = 30 + Math.random() * 60;
      ui.particles.push({
        x, y,
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 20,
        r: 2 + Math.random() * 3, color, life: 0.6, max: 0.6,
      });
    }
  },
  drops(x, y) {
    for (let i = 0; i < 12; i++) {
      ui.particles.push({
        x: x - 20 + Math.random() * 40, y: y + Math.random() * 10,
        vx: 0, vy: 90 + Math.random() * 60,
        r: 2.5, color: '#6aa8c8', life: 0.5, max: 0.5,
      });
    }
  },
};

// Ambient weather: a few motes per frame, so the garden never sits
// still. Rain falls fast and straight, snow drifts, spring sheds petals
// and summer sheds pollen over the beds.
function spawnAmbient() {
  const season = seasonIndex(state.day);
  if (state.weather === 'rainy') {
    if (ui.particles.filter((p) => p.kind === 'rain').length < 26) {
      ui.particles.push({
        x: 262 + Math.random() * 1000, y: 70,
        vx: -14, vy: 340, r: 2, color: '#8fc4dd',
        life: 1.6, max: 1.6, kind: 'rain',
      });
    }
  } else if (season === 3) {
    if (ui.particles.filter((p) => p.kind === 'snow').length < 18) {
      ui.particles.push({
        x: 262 + Math.random() * 1000, y: 70,
        vx: -8 + Math.random() * 16, vy: 26 + Math.random() * 20,
        r: 2 + Math.random() * 2, color: '#f7f3e8',
        life: 9, max: 9, kind: 'snow',
      });
    }
  } else if (season === 0) {
    if (ui.particles.filter((p) => p.kind === 'petal').length < 8) {
      ui.particles.push({
        x: 262 + Math.random() * 1000, y: 80,
        vx: -10 - Math.random() * 14, vy: 14 + Math.random() * 12,
        r: 3, color: '#f2b8c6', life: 12, max: 12, kind: 'petal',
      });
    }
  } else if (state.weather === 'sunny') {
    if (ui.particles.filter((p) => p.kind === 'pollen').length < 10) {
      ui.particles.push({
        x: 262 + Math.random() * 1000, y: 90 + Math.random() * 500,
        vx: 6 + Math.random() * 10, vy: -4 + Math.random() * 8,
        r: 2, color: '#f2e3a0', life: 8, max: 8, kind: 'pollen',
      });
    }
  }
}

function toCanvas(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (CANVAS_W / rect.width),
    y: (e.clientY - rect.top) * (CANVAS_H / rect.height),
  };
}

canvas.addEventListener('mousemove', (e) => {
  const p = toCanvas(e);
  ui.mouse = p;
  const hit = hitTest(state, p.x, p.y);
  ui.hoverPlot = hit && hit.kind === 'plot' ? hit.index : -1;
});

canvas.addEventListener('mouseleave', () => {
  ui.mouse = null;
  ui.hoverPlot = -1;
});

canvas.addEventListener('click', (e) => {
  const p = toCanvas(e);
  const before = state.message;
  clickAt(state, p.x, p.y, fx);
  if (state.message !== before) {
    if (state.tool === 'harvest') sfx.harvest();
    else if (state.tool === 'water') sfx.water();
    else if (state.tool === 'plant') sfx.plant();
    else if (state.tool === 'sprinkler' || state.tool === 'scarecrow' || state.tool === 'hive') sfx.place();
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key === ' ') e.preventDefault();
  keyDown(state, e.key, fx);
  if (e.key === ' ') sfx.day();
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  spawnAmbient();
  for (const p of ui.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind !== 'rain') p.vy += 12 * dt;
    p.life -= dt;
  }
  ui.particles = ui.particles.filter((p) => p.life > 0 && p.y < CANVAS_H + 20);
  drawScreen(ctx, state, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Expose the live state for play-testing and the autopilot bot.
window.__vale = { state, plotRect };
