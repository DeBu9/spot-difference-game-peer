// Game state and rules: levels, the lantern clock, hints, streaks, scoring.
import { LEVELS, SCORE, CLICK_SLOP } from './config.js';
import { makeRng } from './random.js';
import { buildLevel } from './scenes.js';
import { sfx } from './audio.js';

export function createGame(seed) {
  const game = {
    seed,
    screen: 'title', // title | play | clear | over | win
    levelIndex: 0,
    scene: null,
    timeLeft: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsLeft: 0,
    hintsUsed: 0,
    foundTotal: 0,
    hintPulse: null, // {diff, t}
    missMarks: [], // {panel, x, y, t}
    banner: null, // {text, t}
    lastTickSecond: -1,
    levelResults: [],
  };

  game.startRun = () => {
    game.score = 0;
    game.streak = 0;
    game.bestStreak = 0;
    game.mistakes = 0;
    game.hintsUsed = 0;
    game.foundTotal = 0;
    game.levelResults = [];
    game.startLevel(0);
  };

  game.startLevel = (i) => {
    const def = LEVELS[i];
    game.levelIndex = i;
    const rng = makeRng(game.seed + i * 7919);
    game.scene = buildLevel(def.scene, def.diffs, rng);
    game.timeLeft = def.time;
    game.hintsLeft = def.hints;
    game.streak = 0;
    game.hintPulse = null;
    game.missMarks = [];
    game.lastTickSecond = -1;
    game.screen = 'play';
    game.banner = { text: `${def.name} — find ${def.diffs}`, t: 2.2 };
  };

  game.remaining = () => game.scene.diffs.filter((d) => !d.found).length;
  game.found = () => game.scene.diffs.filter((d) => d.found).length;

  // A click in scene coordinates on either picture.
  game.clickPanel = (panel, x, y) => {
    if (game.screen !== 'play') return null;
    const hit = game.scene.diffs.find(
      (d) => !d.found && Math.hypot(d.x - x, d.y - y) <= d.r + CLICK_SLOP,
    );
    if (hit) {
      hit.found = true;
      hit.pop = 1;
      game.streak += 1;
      game.bestStreak = Math.max(game.bestStreak, game.streak);
      game.foundTotal += 1;
      const gained = SCORE.find + (game.streak - 1) * SCORE.streakStep;
      game.score += gained;
      if (game.hintPulse && game.hintPulse.diff === hit) game.hintPulse = null;
      sfx.find(game.streak);
      if (game.remaining() === 0) game.clearLevel();
      return { type: 'find', diff: hit, gained };
    }
    // Clicking an already-found ring is forgiven; anywhere else is a miss.
    const already = game.scene.diffs.some(
      (d) => d.found && Math.hypot(d.x - x, d.y - y) <= d.r + CLICK_SLOP,
    );
    if (already) return { type: 'already' };
    game.streak = 0;
    game.mistakes += 1;
    game.score = Math.max(0, game.score + SCORE.mistake);
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.missMarks.push({ panel, x, y, t: 0.9 });
    sfx.miss();
    return { type: 'miss' };
  };

  game.useHint = () => {
    if (game.screen !== 'play' || game.hintsLeft <= 0) return false;
    const left = game.scene.diffs.filter((d) => !d.found);
    if (!left.length) return false;
    game.hintsLeft -= 1;
    game.hintsUsed += 1;
    game.score = Math.max(0, game.score + SCORE.hint);
    game.hintPulse = { diff: left[0], t: 2.6 };
    sfx.hint();
    return true;
  };

  game.clearLevel = () => {
    const bonus = Math.floor(game.timeLeft) * SCORE.secondLeft;
    game.score += bonus;
    game.levelResults.push({
      name: LEVELS[game.levelIndex].name,
      found: game.found(),
      total: game.scene.diffs.length,
      bonus,
    });
    sfx.levelClear();
    game.screen = game.levelIndex + 1 >= LEVELS.length ? 'win' : 'clear';
  };

  game.nextLevel = () => {
    if (game.screen === 'clear') game.startLevel(game.levelIndex + 1);
  };

  game.update = (dt) => {
    if (game.banner) {
      game.banner.t -= dt;
      if (game.banner.t <= 0) game.banner = null;
    }
    for (const d of game.scene?.diffs ?? []) if (d.pop > 0) d.pop = Math.max(0, d.pop - dt * 2.4);
    game.missMarks = game.missMarks.filter((m) => (m.t -= dt) > 0);
    if (game.hintPulse) {
      game.hintPulse.t -= dt;
      if (game.hintPulse.t <= 0) game.hintPulse = null;
    }
    if (game.screen !== 'play') return;
    game.timeLeft -= dt;
    const sec = Math.ceil(game.timeLeft);
    if (sec <= 10 && sec >= 1 && sec !== game.lastTickSecond) {
      game.lastTickSecond = sec;
      sfx.tick();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      game.screen = 'over';
      sfx.gameOver();
    }
  };

  // Deterministic staged states for screenshots (?shot=...).
  game.stageShot = (kind) => {
    if (kind === 'start') {
      game.startLevel(0);
      game.screen = 'title';
      game.scene.diffs.slice(0, 2).forEach((d) => { d.found = true; });
      game.score = 225;
      game.banner = null;
    } else if (kind === 'play') {
      game.startLevel(1);
      game.scene.diffs.slice(0, 4).forEach((d) => { d.found = true; });
      game.score = 1450;
      game.streak = 4;
      game.bestStreak = 4;
      game.foundTotal = 9;
      game.timeLeft = 96;
      game.banner = null;
    } else if (kind === 'end') {
      game.startLevel(3);
      game.scene.diffs.forEach((d) => { d.found = true; });
      game.levelResults = LEVELS.map((l, i) => ({
        name: l.name, found: l.diffs, total: l.diffs, bonus: [180, 210, 160, 240][i],
      }));
      game.score = 6850;
      game.bestStreak = 9;
      game.foundTotal = 32;
      game.mistakes = 3;
      game.hintsUsed = 2;
      game.banner = null;
      game.screen = 'win';
    }
  };

  return game;
}
