(() => {
const TRACK = {
  cx: 640, cy: 366, width: 144, points: 320,
  sample(progress, offset = 0) {
    const a = progress * Math.PI * 2;
    const rx = 390 + 22 * Math.sin(3 * a + .45) + 12 * Math.cos(5 * a - .2);
    const ry = 214 + 19 * Math.sin(2 * a - .8) + 10 * Math.cos(4 * a + .3);
    const x = this.cx + rx * Math.cos(a);
    const y = this.cy + ry * Math.sin(a);
    const da = .002;
    const b = a + da;
    const rx2 = 390 + 22 * Math.sin(3 * b + .45) + 12 * Math.cos(5 * b - .2);
    const ry2 = 214 + 19 * Math.sin(2 * b - .8) + 10 * Math.cos(4 * b + .3);
    const dx = this.cx + rx2 * Math.cos(b) - x;
    const dy = this.cy + ry2 * Math.sin(b) - y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    return { x: x + nx * offset, y: y + ny * offset, angle: Math.atan2(dy, dx), nx, ny };
  },
  pointList(side = 1, count = this.points) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const p = this.sample(i / count);
      out.push({ x: p.x + p.nx * this.width * .5 * side, y: p.y + p.ny * this.width * .5 * side });
    }
    return out;
  }
};

function wrapGap(a, b) {
  let d = a - b;
  d -= Math.round(d);
  return d;
}
window.BreakwaterTrack = { TRACK, wrapGap };
})();
