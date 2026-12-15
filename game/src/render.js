// Rendering: frame, HUD with the remaining counter, both pictures, markers
// on found differences, hint pulse, and the title / clear / end overlays.
import { W, H, PANEL, LEVELS, FONT } from './config.js';
import { paintObject } from './paint.js';
import { drawBackdrop } from './scenes.js';
import { sfx } from './audio.js';

export const buttons = [];
function button(id, x, y, w, h, label, opts = {}) {
  buttons.push({ id, x, y, w, h });
  return { id, x, y, w, h, label, ...opts };
}
function drawButton(ctx, b, mouse) {
  const hover = mouse && mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 12);
  ctx.fillStyle = b.primary ? (hover ? '#ffb84d' : '#f2a541') : (hover ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.12)');
  ctx.fill();
  ctx.strokeStyle = b.primary ? '#c97a1e' : 'rgba(255,235,200,0.5)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = b.primary ? '#4a2c10' : '#ffeecf';
  ctx.font = `bold ${b.font || 19}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
}

function panelFrame(ctx, x, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#f7ecd4';
  ctx.beginPath();
  ctx.roundRect(x - 10, PANEL.y - 10, PANEL.w + 20, PANEL.h + 20, 14);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#6b5636';
  ctx.font = `bold 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + PANEL.w / 2, PANEL.y + PANEL.h + 30);
}

function drawPicture(ctx, scene, objects, x) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, PANEL.y, PANEL.w, PANEL.h, 8);
  ctx.clip();
  ctx.translate(x, PANEL.y);
  drawBackdrop(ctx, scene);
  for (const o of objects) paintObject(ctx, o);
  ctx.restore();
}

function drawMarkers(ctx, game, now) {
  for (const d of game.scene.diffs) {
    if (!d.found) continue;
    const pop = 1 + d.pop * 0.45;
    for (const px of [PANEL.leftX, PANEL.rightX]) {
      const cx = px + d.x, cy = PANEL.y + d.y, r = d.r * pop;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffcf4d';
      ctx.lineWidth = 4.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(214,69,65,0.9)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // a small tick badge at the ring's shoulder
      const bx = cx + r * 0.72, by = cy - r * 0.72;
      ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#57a773'; ctx.fill();
      ctx.strokeStyle = '#fdf6e3'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 4.5, by);
      ctx.lineTo(bx - 1, by + 4);
      ctx.lineTo(bx + 5, by - 4.5);
      ctx.stroke();
    }
  }
  if (game.hintPulse) {
    const d = game.hintPulse.diff;
    const pulse = 0.5 + 0.5 * Math.sin(now * 7);
    for (const px of [PANEL.leftX, PANEL.rightX]) {
      ctx.beginPath();
      ctx.arc(px + d.x, PANEL.y + d.y, d.r + 14 + pulse * 12, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(127,196,217,${0.35 + pulse * 0.55})`;
      ctx.lineWidth = 3.5;
      ctx.setLineDash([8, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const m of game.missMarks) {
    const px = m.panel === 'left' ? PANEL.leftX : PANEL.rightX;
    const cx = px + m.x, cy = PANEL.y + m.y, a = Math.min(1, m.t * 1.6);
    ctx.strokeStyle = `rgba(224,49,49,${a})`;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 11, cy - 11); ctx.lineTo(cx + 11, cy + 11);
    ctx.moveTo(cx + 11, cy - 11); ctx.lineTo(cx - 11, cy + 11);
    ctx.stroke();
  }
}

function drawHud(ctx, game, mouse) {
  const def = LEVELS[game.levelIndex];
  ctx.fillStyle = '#ffeecf';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText('Lantern Lane', 36, 34);
  ctx.font = `17px ${FONT}`;
  ctx.fillStyle = 'rgba(255,238,207,0.8)';
  ctx.fillText(`Level ${game.levelIndex + 1} of ${LEVELS.length} · ${def.name}`, 38, 66);

  // The remaining counter, big in the middle, with one pip per difference.
  const left = game.remaining();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffcf4d';
  ctx.font = `bold 44px ${FONT}`;
  ctx.fillText(`${left} left`, W / 2, 36);
  const total = game.scene.diffs.length;
  const pipW = 22, startX = W / 2 - ((total - 1) * pipW) / 2;
  game.scene.diffs.forEach((d, i) => {
    ctx.beginPath();
    ctx.arc(startX + i * pipW, 72, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = d.found ? '#57a773' : 'rgba(255,238,207,0.25)';
    ctx.fill();
    if (d.found) {
      ctx.strokeStyle = '#fdf6e3'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(startX + i * pipW - 3.4, 72);
      ctx.lineTo(startX + i * pipW - 0.8, 75);
      ctx.lineTo(startX + i * pipW + 3.8, 68.6);
      ctx.stroke();
    }
  });

  // Lantern clock: a draining bar that warms as time runs out.
  const frac = Math.max(0, game.timeLeft / def.time);
  const barX = 880, barW = 364;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffeecf';
  ctx.font = `bold 24px ${FONT}`;
  const secs = Math.ceil(game.timeLeft);
  ctx.fillText(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, barX + barW, 30);
  ctx.beginPath(); ctx.roundRect(barX, 48, barW, 13, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
  ctx.beginPath(); ctx.roundRect(barX, 48, barW * frac, 13, 6);
  ctx.fillStyle = frac > 0.35 ? '#f2a541' : (Math.sin(performance.now() / 160) > 0 ? '#e2543e' : '#f2a541');
  ctx.fill();
  ctx.font = `17px ${FONT}`;
  ctx.fillStyle = 'rgba(255,238,207,0.85)';
  ctx.fillText(`Score ${game.score}${game.streak >= 2 ? `   ·   streak ×${game.streak}` : ''}`, barX + barW, 78);

  const hintBtn = button('hint', 36, H - 62, 196, 44,
    `Hint (${game.hintsLeft})  [H]`, { font: 18 });
  drawButton(ctx, hintBtn, mouse);
  const muteBtn = button('mute', W - 232, H - 62, 196, 44,
    sfx.muted ? 'Sound off  [M]' : 'Sound on  [M]', { font: 18 });
  drawButton(ctx, muteBtn, mouse);
  ctx.textAlign = 'center';
  ctx.font = `16px ${FONT}`;
  ctx.fillStyle = 'rgba(255,238,207,0.65)';
  ctx.fillText('Click a difference on either picture. A wrong click costs 5 seconds.', W / 2, H - 40);
}

function overlayPanel(ctx, w, h) {
  const x = (W - w) / 2, y = (H - h) / 2;
  ctx.fillStyle = 'rgba(16,10,28,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 8;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 20);
  ctx.fillStyle = '#2b2140'; ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,207,77,0.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 20); ctx.stroke();
  return { x, y, w, h };
}

function drawOverlay(ctx, game, mouse) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (game.screen === 'title') {
    const p = overlayPanel(ctx, 620, 392);
    ctx.fillStyle = '#ffcf4d';
    ctx.font = `bold 54px ${FONT}`;
    ctx.fillText('Lantern Lane', W / 2, p.y + 72);
    ctx.fillStyle = '#ffeecf';
    ctx.font = `21px ${FONT}`;
    ctx.fillText('Two pictures, a handful of quiet changes.', W / 2, p.y + 122);
    ctx.font = `18px ${FONT}`;
    ctx.fillStyle = 'rgba(255,238,207,0.82)';
    ctx.fillText('Click each difference on either side to ring it.', W / 2, p.y + 162);
    ctx.fillText('Four scenes, more changes each time, one lantern clock.', W / 2, p.y + 192);
    ctx.fillText('Hints pulse where to look — wrong clicks cost 5 seconds.', W / 2, p.y + 222);
    const b = button('start', W / 2 - 130, p.y + 262, 260, 58, 'Start the hunt', { primary: true, font: 23 });
    drawButton(ctx, b, mouse);
    ctx.font = `15px ${FONT}`;
    ctx.fillStyle = 'rgba(255,238,207,0.55)';
    ctx.fillText('Enter to start · H hint · M mute', W / 2, p.y + 352);
  } else if (game.screen === 'clear' || game.screen === 'win' || game.screen === 'over') {
    const won = game.screen === 'win';
    const over = game.screen === 'over';
    const p = overlayPanel(ctx, 600, won || over ? 452 : 360);
    ctx.fillStyle = over ? '#e88a7a' : '#ffcf4d';
    ctx.font = `bold 44px ${FONT}`;
    ctx.fillText(
      over ? 'The lanterns dimmed' : won ? 'Every lane lit!' : `${LEVELS[game.levelIndex].name} clear!`,
      W / 2, p.y + 62,
    );
    ctx.fillStyle = '#ffeecf';
    ctx.font = `20px ${FONT}`;
    if (over) {
      ctx.fillText(`${game.remaining()} still hiding in ${LEVELS[game.levelIndex].name}.`, W / 2, p.y + 112);
    } else if (!won) {
      const r = game.levelResults[game.levelResults.length - 1];
      ctx.fillText(`All ${r.total} found · time bonus +${r.bonus}`, W / 2, p.y + 112);
    }
    let ly = p.y + 146;
    if (won || over) {
      ctx.font = `19px ${FONT}`;
      for (const r of game.levelResults) {
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(255,238,207,0.9)';
        ctx.fillText(r.name, p.x + 90, ly);
        ctx.textAlign = 'right';
        ctx.fillText(`${r.found}/${r.total}  ·  +${r.bonus}`, p.x + p.w - 90, ly);
        ly += 32;
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,238,207,0.75)';
      ctx.font = `17px ${FONT}`;
      ctx.fillText(
        `${game.foundTotal} differences found · best streak ×${game.bestStreak} · ${game.mistakes} wrong clicks · ${game.hintsUsed} hints`,
        W / 2, ly + 8,
      );
      ly += 40;
    }
    ctx.fillStyle = '#ffcf4d';
    ctx.font = `bold 30px ${FONT}`;
    ctx.fillText(`Score ${game.score}`, W / 2, ly + 16);
    const label = game.screen === 'clear' ? `Next: ${LEVELS[game.levelIndex + 1].name}` : 'Play again';
    const b = button(game.screen === 'clear' ? 'next' : 'again', W / 2 - 140, p.y + p.h - 92, 280, 58, label, { primary: true, font: 22 });
    drawButton(ctx, b, mouse);
  }
}

export function render(ctx, game, mouse, now) {
  buttons.length = 0;
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#241a3d');
  bg.addColorStop(1, '#171126');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  panelFrame(ctx, PANEL.leftX, 'the lane as it was');
  panelFrame(ctx, PANEL.rightX, 'the lane as it is');
  drawPicture(ctx, game.scene, game.scene.left, PANEL.leftX);
  drawPicture(ctx, game.scene, game.scene.right, PANEL.rightX);
  drawMarkers(ctx, game, now);
  drawHud(ctx, game, mouse);

  if (game.banner && game.screen === 'play') {
    const a = Math.min(1, game.banner.t);
    ctx.fillStyle = `rgba(27,18,44,${0.72 * a})`;
    ctx.beginPath();
    ctx.roundRect(W / 2 - 270, 250, 540, 64, 16);
    ctx.fill();
    ctx.fillStyle = `rgba(255,207,77,${a})`;
    ctx.font = `bold 30px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(game.banner.text, W / 2, 283);
  }
  if (game.screen !== 'play') drawOverlay(ctx, game, mouse);
}
