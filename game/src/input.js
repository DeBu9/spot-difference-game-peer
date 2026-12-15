// Mouse and keyboard: panel clicks become scene-coordinate guesses,
// buttons and shortcuts drive hints, sound and the overlays.
import { W, H, PANEL } from './config.js';
import { buttons } from './render.js';
import { sfx } from './audio.js';

export function attachInput(canvas, game, mouse) {
  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * W,
      y: ((e.clientY - r.top) / r.height) * H,
    };
  };

  canvas.addEventListener('pointermove', (e) => Object.assign(mouse, toCanvas(e)));
  canvas.addEventListener('pointerdown', (e) => {
    sfx.unlock();
    const p = toCanvas(e);
    Object.assign(mouse, p);
    const btn = buttons.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (btn) {
      sfx.click();
      if (btn.id === 'start' || btn.id === 'again') game.startRun();
      else if (btn.id === 'next') game.nextLevel();
      else if (btn.id === 'hint') game.useHint();
      else if (btn.id === 'mute') sfx.toggleMute();
      return;
    }
    if (game.screen !== 'play') return;
    for (const [panel, px] of [['left', PANEL.leftX], ['right', PANEL.rightX]]) {
      if (p.x >= px && p.x <= px + PANEL.w && p.y >= PANEL.y && p.y <= PANEL.y + PANEL.h) {
        game.clickPanel(panel, p.x - px, p.y - PANEL.y);
        return;
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      sfx.unlock();
      if (game.screen === 'title' || game.screen === 'win' || game.screen === 'over') game.startRun();
      else if (game.screen === 'clear') game.nextLevel();
      e.preventDefault();
    } else if (e.key === 'h' || e.key === 'H') {
      game.useHint();
    } else if (e.key === 'm' || e.key === 'M') {
      sfx.toggleMute();
    }
  });
}
