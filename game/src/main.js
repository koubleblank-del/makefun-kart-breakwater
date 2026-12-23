const { makeRacers, updateRacers, updatePlayer, collectItem, useItem } = window.BreakwaterRacers;
const { makeInput } = window.BreakwaterInput;
const { makeSound } = window.BreakwaterSound;
const { render } = window.BreakwaterRender;
const { photoPreset } = window.BreakwaterShots;

const canvas = document.querySelector('#race');
const ctx = canvas.getContext('2d', { alpha: false });
const startScreen = document.querySelector('#start-screen');
const sound = makeSound();

function createState() {
  return {
    racers: makeRacers(), player: null, running: false, finished: false, winner: null,
    clock: 0, lapTime: 0, startedAt: 0, lapsToWin: 3, item: null, pickupsTaken: 0,
    toast: '', toastAt: -99,
    pickups: [.105,.29,.47,.655,.835].map((progress, index) => ({ progress, lane: index % 2 ? 35 : -37, index, taken: false }))
  };
}
const state = createState(); state.player = state.racers[0];
let previous = performance.now();
function startRace() {
  if (state.finished) {
    const fresh = createState(); Object.assign(state, fresh); state.player = state.racers[0];
  }
  state.running = true; state.finished = false; state.startedAt = state.clock;
  startScreen.classList.add('hidden'); sound.start();
}
function fireItem() { if (state.item) { const used = state.item; if (useItem(state)) used === 'boost' ? sound.boost() : sound.item(); } }
document.querySelector('#start-button').addEventListener('click', startRace);
const input = makeInput(canvas, startRace, fireItem);

const photo = new URLSearchParams(location.search).get('photo');
if (photo) { photoPreset(state, photo); startScreen.classList.add('hidden'); }

function frame(now) {
  const dt = Math.min(.04, (now - previous) / 1000); previous = now;
  state.clock += dt;
  if (state.running && !photo) {
    state.lapTime = state.clock - state.startedAt;
    updatePlayer(state, input, dt);
    if (collectItem(state)) sound.item();
    updateRacers(state, dt);
    sound.update(state.player.speed, true);
  } else sound.update(0, false);
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.addEventListener('keydown', e => {
  if (e.code === 'Enter' && state.finished) startRace();
});

// Resize by CSS only: the 1280×720 drawing surface stays crisp and screenshot-stable.
canvas.addEventListener('contextmenu', e => e.preventDefault());
