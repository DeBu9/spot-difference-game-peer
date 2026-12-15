// Lantern Lane boot: canvas sizing, the frame loop, status announcements.
import { W, H } from './config.js';
import { seedFromQuery } from './random.js';
import { createGame } from './game.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { shotFromQuery } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const game = createGame(seedFromQuery());
const shot = shotFromQuery();
if (shot) game.stageShot(shot);
else game.startLevel(0), (game.screen = 'title'), (game.banner = null);

const mouse = { x: -100, y: -100 };
attachInput(canvas, game, mouse);

// Exposed for play-testing: the live state, so a headless driver can click
// real differences and read the counter back.
window.__lanternLane = game;

let last = performance.now();
let lastStatus = '';
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  if (!shot) game.update(dt);
  render(ctx, game, mouse, nowMs / 1000);
  const line = game.screen === 'play'
    ? `${game.remaining()} differences left, score ${game.score}`
    : `Lantern Lane, ${game.screen}`;
  if (line !== lastStatus) { status.textContent = line; lastStatus = line; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
