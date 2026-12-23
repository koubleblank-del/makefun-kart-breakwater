(() => {
function makeSound() {
  let ctx = null;
  let engine = null, engineGain = null;
  function ready() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio();
    engine = ctx.createOscillator(); engine.type = 'sawtooth';
    engineGain = ctx.createGain(); engineGain.gain.value = .0001;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 410;
    engine.connect(filter).connect(engineGain).connect(ctx.destination); engine.start();
  }
  function tone(freq, duration, type = 'sine', volume = .08) {
    ready(); if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(Math.max(55, freq * .55), ctx.currentTime + duration);
    g.gain.setValueAtTime(volume, ctx.currentTime); g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + duration);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + duration + .02);
  }
  return {
    start() { ready(); tone(262, .16); setTimeout(() => tone(392, .24), 125); },
    item() { tone(680, .13, 'triangle', .06); setTimeout(() => tone(960, .18, 'triangle', .055), 75); },
    boost() { tone(190, .32, 'sawtooth', .09); },
    hit() { tone(105, .24, 'square', .06); },
    update(speed, running) {
      if (!ctx || !engine) return;
      engine.frequency.setTargetAtTime(58 + speed * .72, ctx.currentTime, .08);
      engineGain.gain.setTargetAtTime(running ? .018 + speed / 18000 : .0001, ctx.currentTime, .09);
    }
  };
}
window.BreakwaterSound = { makeSound };
})();
