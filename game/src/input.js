(() => {
function makeInput(canvas, onStart, onItem) {
  const held = new Set();
  const keys = { ArrowUp: 'throttle', KeyW: 'throttle', ArrowDown: 'brake', KeyS: 'brake', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ShiftLeft: 'drift', ShiftRight: 'drift' };
  const set = (name, down) => down ? held.add(name) : held.delete(name);
  const keydown = e => {
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
    if (e.code === 'Enter' && !e.repeat) onStart();
    if (e.code === 'Space' && !e.repeat) onItem();
    if (keys[e.code]) set(keys[e.code], true);
  };
  const keyup = e => { if (keys[e.code]) set(keys[e.code], false); };
  window.addEventListener('keydown', keydown);
  window.addEventListener('keyup', keyup);
  window.addEventListener('blur', () => held.clear());
  let pointerHeld = false;
  const steerPointer = x => {
    set('left', x < .39);
    set('right', x > .61);
  };
  canvas.addEventListener('pointerdown', e => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * 1280 / r.width;
    const y = (e.clientY - r.top) * 720 / r.height;
    if (y > 590 && x > 1020) onItem();
    else {
      pointerHeld = true;
      set('throttle', true);
      steerPointer(x / 1280);
    }
  });
  canvas.addEventListener('pointermove', e => {
    if (!pointerHeld) return;
    const r = canvas.getBoundingClientRect();
    steerPointer((e.clientX - r.left) / r.width);
  });
  const releasePointer = () => { pointerHeld = false; set('throttle', false); set('left', false); set('right', false); };
  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);
  document.querySelectorAll('[data-control]').forEach(button => {
    const name = button.dataset.control;
    const press = e => { e.preventDefault(); if (name === 'item') onItem(); else set(name, true); };
    const release = e => { e.preventDefault(); set(name, false); };
    button.addEventListener('pointerdown', press);
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('pointerleave', release);
  });
  return { get throttle() { return held.has('throttle'); }, get brake() { return held.has('brake'); }, get left() { return held.has('left'); }, get right() { return held.has('right'); }, get drift() { return held.has('drift'); } };
}
window.BreakwaterInput = { makeInput };
})();
