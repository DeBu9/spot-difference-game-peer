// Lantern Lane — shared constants: canvas, panel geometry, timing and scoring.
export const W = 1280;
export const H = 720;

// The two pictures. Scene space is PANEL.w x PANEL.h; painters draw in it.
export const PANEL = { w: 560, h: 452, y: 118, leftX: 36, rightX: 684 };
export const HUD_H = 96;

// Per-level rules: differences to find, seconds on the lantern clock, hints.
export const LEVELS = [
  { name: 'Harbor Dawn', scene: 'harbor', diffs: 5, time: 150, hints: 3 },
  { name: 'Market Noon', scene: 'market', diffs: 7, time: 180, hints: 3 },
  { name: 'Garden Dusk', scene: 'garden', diffs: 9, time: 210, hints: 2 },
  { name: 'Night Fair', scene: 'fair', diffs: 11, time: 240, hints: 2 },
];

export const SCORE = { find: 100, streakStep: 25, mistake: -40, hint: -60, secondLeft: 2 };
export const CLICK_SLOP = 14; // extra pixels of grace around a difference ring
export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
