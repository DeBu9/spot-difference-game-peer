// Screenshot staging: ?shot=start|play|end&seed=N deals a fixed, readable
// state (markers found, several still hiding, the counter mid-hunt) so the
// hand-in screenshots show the game itself at its most complete.
export function shotFromQuery() {
  const q = new URLSearchParams(location.search);
  const shot = q.get('shot');
  return ['start', 'play', 'end'].includes(shot) ? shot : null;
}
