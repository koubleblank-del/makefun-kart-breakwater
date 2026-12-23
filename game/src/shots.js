(() => {
function photoPreset(state, name) {
  const p = state.player;
  state.running = true;
  state.startedAt = 0;
  state.lapTime = name === 'finish' ? 68.42 : name === 'last-lap' ? 49.76 : .58;
  state.startScreen = false;
  if (name === 'grid') {
    p.progress = .018; p.speed = 176; p.lane = -25;
    state.racers[1].progress = .035; state.racers[2].progress = .006;
    state.racers[3].progress = -.019; state.racers[4].progress = -.035; state.racers[5].progress = -.061;
  } else if (name === 'last-lap') {
    p.progress = 2.18; p.speed = 264; p.lane = 25; p.drift = .72; p.boost = .55;
    state.racers.forEach((r, i) => { if (!r.player) { r.progress = 2.12 - i * .037; r.speed = 233; } });
    state.item = 'pulse'; p.item = 'pulse';
    state.toast = 'BREAKWAVE / OUTWARD'; state.toastAt = 0;
  } else if (name === 'finish') {
    p.progress = 3; p.speed = 301; p.lane = -13; p.boost = 1.8;
    state.racers.forEach((r, i) => { if (!r.player) r.progress = 2.89 - i * .045; });
    state.finished = true; state.winner = p;
  } else {
    p.progress = .91; p.speed = 238; p.lane = 16; p.drift = .88;
    state.racers.forEach((r, i) => { if (!r.player) r.progress = .89 - i * .025; });
    state.item = 'shield'; p.item = 'shield';
    state.pickups[1].taken = true;
  }
}
window.BreakwaterShots = { photoPreset };
})();
