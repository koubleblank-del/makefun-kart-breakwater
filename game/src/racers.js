(() => {
const TRACK = window.BreakwaterTrack.TRACK;

const rivalData = [
  ['MICA', '#ff775f', '#ffe2a2', 'SUNSET'],
  ['VOLT', '#65d9ff', '#d8fcff', 'ION'],
  ['IRIS', '#ba84ff', '#f2d8ff', 'VIOLET'],
  ['KELP', '#54e2aa', '#d1ffe8', 'REEF'],
  ['ROOK', '#f1c24e', '#fff0b6', 'BRASS']
];

function makeRacers() {
  return [
    { id: 'you', name: 'YOU', color: '#d0ff5b', trim: '#fffbd4', lane: -26, progress: 0, speed: 0, player: true, item: null, drift: 0, boost: 0, shield: 0, pulse: 0, spin: 0, done: false },
    ...rivalData.map(([name, color, trim, tag], i) => ({
      id: name.toLowerCase(), name, tag, color, trim, lane: (i % 2 ? 1 : -1) * (30 + (i % 3) * 23),
      progress: -.018 - Math.floor(i / 2) * .024 + (i % 2) * .002, speed: 0, player: false,
      item: null, drift: 0, boost: 0, shield: 0, pulse: 0, spin: 0, done: false, phase: i * 1.31
    }))
  ];
}

function standingsOf(racers) {
  return [...racers].sort((a, b) => b.progress - a.progress);
}

function updateRacers(state, dt) {
  const player = state.player;
  if (!state.running || state.finished) return;
  for (const kart of state.racers) {
    if (kart.player) continue;
    const fieldFront = Math.max(...state.racers.filter(x => x !== kart).map(x => x.progress));
    const catchup = Math.max(-.012, Math.min(.018, (fieldFront - kart.progress) * .16));
    const rhythm = .93 + .045 * Math.sin(state.clock * .72 + kart.phase) + .025 * Math.sin(state.clock * 1.81 + kart.phase * 2);
    kart.speed = Math.max(182, Math.min(270, 228 * rhythm + catchup * 1100)) * (kart.spin > 0 ? .34 : 1);
    kart.progress += kart.speed * dt / 2900;
    kart.lane += Math.sin(state.clock * .9 + kart.phase) * dt * 8;
    kart.lane = Math.max(-55, Math.min(55, kart.lane));
    kart.spin = Math.max(0, kart.spin - dt);
    kart.shield = Math.max(0, kart.shield - dt);
    if (kart.progress >= state.lapsToWin) kart.done = true;
  }
  if (player.spin > 0) player.spin = Math.max(0, player.spin - dt);
  if (player.shield > 0) player.shield = Math.max(0, player.shield - dt);
  if (player.pulse > 0) player.pulse = Math.max(0, player.pulse - dt);
  if (player.boost > 0) player.boost = Math.max(0, player.boost - dt);
  if (player.progress >= state.lapsToWin || state.racers.some(r => !r.player && r.progress >= state.lapsToWin)) {
    state.finished = true;
    state.winner = standingsOf(state.racers)[0];
  }
}

function updatePlayer(state, input, dt) {
  if (!state.running || state.finished) return;
  const k = state.player;
  const throttle = input.throttle ? 1 : 0;
  const brake = input.brake ? 1 : 0;
  const top = k.boost > 0 ? 355 : 282;
  k.speed += (throttle * 205 - brake * 310 - (throttle ? 18 : 72)) * dt;
  k.speed = Math.max(0, Math.min(top, k.speed));
  const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const grip = input.drift ? 1.65 : 1;
  k.lane += steer * dt * (48 + k.speed * .22) * grip;
  k.lane = Math.max(-65, Math.min(65, k.lane));
  if (input.drift && Math.abs(steer) > 0 && k.speed > 100) k.drift = Math.min(1, k.drift + dt * .58);
  else if (k.drift > .38) { k.boost = Math.max(k.boost, .9 + k.drift * 1.5); state.toast = 'TIDELINE DRIFT / BOOST'; state.toastAt = state.clock; k.drift = 0; }
  else k.drift = Math.max(0, k.drift - dt * .7);
  const spinFactor = k.spin > 0 ? .58 : 1;
  k.progress += k.speed * dt * spinFactor / 2900;
  k.item = state.item;
  if (k.progress >= state.lapsToWin) k.done = true;
}

function collectItem(state) {
  const k = state.player;
  if (!state.running || k.item) return false;
  const pick = state.pickups.find(p => !p.taken && Math.abs(p.progress - k.progress) < .014 && Math.abs(p.lane - k.lane) < 60);
  if (!pick) return false;
  pick.taken = true;
  const types = ['boost', 'pulse', 'shield'];
  state.item = types[(pick.index + state.pickupsTaken) % types.length];
  state.pickupsTaken++;
  state.toast = `${state.item.toUpperCase()} / READY`;
  state.toastAt = state.clock;
  return true;
}

function useItem(state) {
  const k = state.player;
  const item = state.item;
  if (!state.running || !item) return false;
  state.item = null; k.item = null;
  if (item === 'boost') { k.boost = 2.35; state.toast = 'JETTISON / FULL THROTTLE'; }
  if (item === 'shield') { k.shield = 4.2; state.toast = 'SHELL GLASS / ARMED'; }
  if (item === 'pulse') {
    k.pulse = .7; state.toast = 'BREAKWAVE / OUTWARD';
    for (const rival of state.racers) if (!rival.player && Math.abs(rival.progress - k.progress) < .12 && rival.shield <= 0) rival.spin = Math.max(rival.spin, .85);
  }
  state.toastAt = state.clock;
  return true;
}
window.BreakwaterRacers = { makeRacers, standingsOf, updateRacers, updatePlayer, collectItem, useItem };
})();
