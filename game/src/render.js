(() => {
const TRACK = window.BreakwaterTrack.TRACK;
const standingsOf = window.BreakwaterRacers.standingsOf;

const TAU = Math.PI * 2;
const colors = { ink: '#0a1b21', mint: '#9de7c9', lime: '#d0ff5b', coral: '#ff8263', paper: '#f4f4df' };

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function ribbon(ctx, points, fill, stroke, line = 0) {
  ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(); }
}
function roadPoint(progress, side) {
  const p = TRACK.sample(progress);
  return { x: p.x + p.nx * TRACK.width * .5 * side, y: p.y + p.ny * TRACK.width * .5 * side };
}

function drawBackdrop(ctx, clock) {
  const g = ctx.createLinearGradient(0, 0, 1280, 720);
  g.addColorStop(0, '#09272b'); g.addColorStop(.48, '#103e40'); g.addColorStop(1, '#123137');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  ctx.save(); ctx.globalAlpha = .17; ctx.strokeStyle = '#83d6b0'; ctx.lineWidth = 1;
  for (let y = 8; y < 720; y += 26) {
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 24) {
      const yy = y + Math.sin(x * .012 + y * .05 + clock * .18) * 3 + Math.sin(x * .026 - y * .08) * 2;
      x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  for (let i = 0; i < 42; i++) {
    const a = i * 2.399;
    const rx = 500 + (i % 5) * 34, ry = 286 + (i % 4) * 26;
    const x = TRACK.cx + Math.cos(a) * rx, y = TRACK.cy + Math.sin(a) * ry;
    if (x < 5 || x > 1270 || y < 5 || y > 710) continue;
    ctx.fillStyle = i % 3 ? '#d7c68a' : '#81b98b'; ctx.globalAlpha = .56;
    ctx.beginPath(); ctx.ellipse(x, y, 7 + i % 7, 4 + i % 4, a, 0, TAU); ctx.fill();
    ctx.globalAlpha = .18; ctx.fillStyle = '#deffbb'; ctx.beginPath(); ctx.arc(x - 3, y - 2, 2, 0, TAU); ctx.fill();
  }
  ctx.restore();
  // A hazy moon and its broken reflection make the island feel surrounded by water.
  const moon = ctx.createRadialGradient(1060, 545, 5, 1060, 545, 132);
  moon.addColorStop(0, '#e9d89630'); moon.addColorStop(1, '#e9d89600');
  ctx.fillStyle = moon; ctx.fillRect(900, 385, 320, 280);
}

function drawTrack(ctx) {
  const outer = TRACK.pointList(1), inner = TRACK.pointList(-1);
  const shadow = TRACK.pointList(1.34), shadowInner = TRACK.pointList(-1.34);
  ribbon(ctx, [...shadow, ...shadowInner.reverse()], '#05181c77');
  // Outer berm: alternating sea-glass blocks around a pale boundary.
  ribbon(ctx, [...outer, ...inner.slice().reverse()], '#c3d5b5');
  ctx.save(); ctx.lineWidth = 7; ctx.setLineDash([20, 14]); ctx.lineCap = 'butt'; ctx.strokeStyle = '#ff886f';
  ctx.beginPath(); outer.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.stroke();
  ctx.lineDashOffset = 17; ctx.strokeStyle = '#fff0c5'; ctx.beginPath();
  outer.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.stroke();
  ctx.restore();
  const road = TRACK.pointList(.93), roadInner = TRACK.pointList(-.93);
  ribbon(ctx, [...road, ...roadInner.slice().reverse()], '#263237', '#14262a', 4);
  // Racing-line glints and dashed edge paint follow the actual centerline.
  ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = '#eff4d933'; ctx.setLineDash([5, 17]);
  ctx.beginPath(); for (let i = 0; i < TRACK.points; i++) { const p = TRACK.sample(i / TRACK.points); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); } ctx.closePath(); ctx.stroke();
  for (const side of [-1, 1]) {
    const edge = TRACK.pointList(side * .82); ctx.lineWidth = 3; ctx.strokeStyle = side > 0 ? '#f4e7c688' : '#83d9bd77'; ctx.setLineDash([11, 10]);
    ctx.beginPath(); edge.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
  // Start / finish stripe is laid across the full road at the shoreline bend.
  const a = roadPoint(0, 1), b = roadPoint(0, -1);
  ctx.save(); ctx.lineWidth = 18; ctx.strokeStyle = '#07171a'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  const dx = b.x - a.x, dy = b.y - a.y, n = 10;
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n;
    ctx.strokeStyle = i % 2 ? '#f6f3dc' : '#101a1d'; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(a.x + dx * t0, a.y + dy * t0); ctx.lineTo(a.x + dx * t1, a.y + dy * t1); ctx.stroke();
  }
  ctx.restore();
  // Painted sector markers and a few small marshal lights.
  for (const progress of [.25, .5, .75]) {
    const p = TRACK.sample(progress, 73);
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle + Math.PI / 2);
    ctx.fillStyle = '#081719'; ctx.fillRect(-3, -12, 6, 24); ctx.fillStyle = '#d0ff5b'; ctx.fillRect(-2, -10, 2, 6); ctx.fillStyle = '#ff8263'; ctx.fillRect(0, 2, 2, 6); ctx.restore();
  }
}

function drawPickup(ctx, pick, clock) {
  if (pick.taken) return;
  const p = TRACK.sample(pick.progress, pick.lane);
  const beat = .5 + .5 * Math.sin(clock * 4 + pick.index);
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(clock * .65 + pick.index); ctx.shadowColor = '#d0ff5b'; ctx.shadowBlur = 20 + beat * 12;
  ctx.fillStyle = '#101e24'; ctx.strokeStyle = '#d0ff5b'; ctx.lineWidth = 3;
  ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; const x = Math.cos(a) * 18, y = Math.sin(a) * 18; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.rotate(-clock * .65 - pick.index); ctx.fillStyle = '#f7f6d8'; ctx.font = '900 15px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✦', 0, 1);
  ctx.restore();
}

function drawKart(ctx, kart, rank, clock) {
  const p = TRACK.sample(kart.progress, kart.lane);
  const skid = kart.spin > 0 ? Math.sin(clock * 30) * .5 : 0;
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle + skid);
  ctx.fillStyle = '#02101477'; ctx.beginPath(); ctx.ellipse(1, 11, 29, 16, 0, 0, TAU); ctx.fill();
  if (kart.shield > 0) { ctx.strokeStyle = '#a6f9ffbb'; ctx.lineWidth = 3; ctx.shadowColor = '#6af2ff'; ctx.shadowBlur = 15; ctx.beginPath(); ctx.ellipse(0, 0, 31, 23, 0, 0, TAU); ctx.stroke(); }
  if (kart.boost > 0 || kart.player && kart.drift > .35) {
    ctx.fillStyle = kart.boost > 0 ? '#ffad58' : '#76e7ff'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 16;
    const flame = 40 + 7 * (.5 + .5 * Math.sin(clock * 31 + rank * 4));
    ctx.beginPath(); ctx.moveTo(-23, -5); ctx.lineTo(-flame, 0); ctx.lineTo(-23, 5); ctx.fill();
  }
  ctx.fillStyle = '#12191a';
  for (const y of [-12, 12]) { rounded(ctx, -17, y - 4, 11, 8, 3); ctx.fill(); rounded(ctx, 9, y - 4, 11, 8, 3); ctx.fill(); }
  ctx.shadowColor = kart.color; ctx.shadowBlur = 10; rounded(ctx, -24, -10, 48, 20, 8); ctx.fillStyle = kart.color; ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = kart.trim; rounded(ctx, -9, -7, 20, 14, 5); ctx.fill();
  ctx.fillStyle = '#0d1c20'; rounded(ctx, 3, -6, 12, 12, 4); ctx.fill();
  ctx.fillStyle = '#eaffd7'; ctx.fillRect(20, -7, 4, 5); ctx.fillRect(20, 2, 4, 5);
  ctx.fillStyle = '#ff725e'; ctx.fillRect(-24, -7, 3, 5); ctx.fillRect(-24, 2, 3, 5);
  ctx.fillStyle = '#101d20'; ctx.font = '900 8px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(rank).padStart(2, '0'), -2, .3);
  ctx.restore();
  ctx.save(); ctx.textAlign = 'center'; ctx.font = '900 10px monospace'; ctx.fillStyle = '#061419aa'; rounded(ctx, p.x - 26, p.y - 38, 52, 15, 5); ctx.fill();
  ctx.fillStyle = kart.player ? '#d0ff5b' : '#ecf2d7'; ctx.fillText(kart.name, p.x, p.y - 28); ctx.restore();
}

function panel(ctx, x, y, w, h) {
  ctx.save(); rounded(ctx, x, y, w, h, 10); ctx.fillStyle = '#081a20d9'; ctx.fill(); ctx.strokeStyle = '#bcebd137'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
}
function drawHud(ctx, state) {
  const sorted = standingsOf(state.racers), place = sorted.findIndex(k => k.player) + 1;
  panel(ctx, 24, 22, 245, 111);
  ctx.fillStyle = '#9de7c9'; ctx.font = '800 10px monospace'; ctx.fillText('TIDEGLASS / RACE CONTROL', 40, 43);
  ctx.fillStyle = '#f5f4dc'; ctx.font = '900 24px monospace'; ctx.fillText(`LAP ${Math.min(state.lapsToWin, Math.floor(Math.max(0, state.player.progress)) + 1)} / ${state.lapsToWin}`, 40, 73);
  ctx.fillStyle = '#97a99f'; ctx.font = '700 10px monospace'; ctx.fillText(`SALT LINE   •   ${state.lapTime.toFixed(2)} SEC`, 41, 98);
  ctx.fillStyle = '#d0ff5b'; ctx.font = '900 15px monospace'; ctx.fillText(`${String(place).padStart(2, '0')} / 06`, 191, 74);

  panel(ctx, 1010, 22, 246, 126);
  ctx.fillStyle = '#9de7c9'; ctx.font = '800 9px monospace'; ctx.fillText('ISLAND ROUTE / LIVE', 1025, 42);
  ctx.save(); ctx.translate(1133, 91); ctx.scale(.245, .235); ctx.translate(-TRACK.cx, -TRACK.cy);
  const o = TRACK.pointList(1.1), i = TRACK.pointList(-1.1); ribbon(ctx, [...o, ...i.reverse()], '#c0d0ad');
  const r1 = TRACK.pointList(.87), r2 = TRACK.pointList(-.87); ribbon(ctx, [...r1, ...r2.reverse()], '#30393a');
  for (const kart of state.racers) { const p = TRACK.sample(kart.progress, kart.lane); ctx.fillStyle = kart.player ? '#d0ff5b' : kart.color; ctx.beginPath(); ctx.arc(p.x, p.y, kart.player ? 12 : 8, 0, TAU); ctx.fill(); }
  ctx.restore();
  panel(ctx, 24, 579, 269, 116);
  ctx.fillStyle = '#879b90'; ctx.font = '800 9px monospace'; ctx.fillText('POSITION / ISLAND CIRCUIT', 40, 600);
  sorted.slice(0, 4).forEach((kart, i) => {
    const yy = 621 + i * 16; ctx.fillStyle = i === 0 ? '#d0ff5b' : '#61736e'; ctx.font = '900 10px monospace'; ctx.fillText(String(i + 1).padStart(2, '0'), 42, yy);
    ctx.fillStyle = kart.color; ctx.fillRect(68, yy - 7, 6, 9); ctx.fillStyle = kart.player ? '#e7ffae' : '#dae3d5'; ctx.font = '800 10px monospace'; ctx.fillText(kart.name, 82, yy);
    ctx.fillStyle = '#81958b'; ctx.textAlign = 'right'; ctx.fillText(`${Math.max(0, sorted[0].progress - kart.progress).toFixed(3)}L`, 273, yy); ctx.textAlign = 'left';
  });
  panel(ctx, 1010, 579, 246, 116);
  ctx.fillStyle = '#879b90'; ctx.font = '800 9px monospace'; ctx.fillText('PIT RADIO / LOADOUT', 1027, 600);
  const speed = Math.round(state.player.speed);
  ctx.fillStyle = '#f4f2d8'; ctx.font = '900 37px monospace'; ctx.fillText(String(speed).padStart(3, '0'), 1027, 647);
  ctx.fillStyle = '#91a39a'; ctx.font = '800 9px monospace'; ctx.fillText('KM/H', 1116, 645);
  ctx.fillStyle = '#14272a'; rounded(ctx, 1027, 660, 127, 7, 4); ctx.fill();
  ctx.fillStyle = state.player.boost > 0 ? '#ff9b5f' : '#d0ff5b'; rounded(ctx, 1027, 660, 127 * Math.min(1, speed / 290), 7, 4); ctx.fill();
  const item = state.item || '—';
  ctx.fillStyle = '#9de7c9'; ctx.font = '800 9px monospace'; ctx.fillText('ITEM', 1171, 625);
  ctx.fillStyle = '#f4f2d8'; ctx.font = '900 13px monospace'; ctx.fillText(item.toUpperCase(), 1171, 646);
  ctx.fillStyle = '#81958b'; ctx.font = '700 8px monospace'; ctx.fillText('SPACE / TAP', 1171, 662);

  const driftWidth = 174 * state.player.drift;
  if (state.player.drift > .05) {
    panel(ctx, 466, 665, 348, 23); ctx.fillStyle = '#9de7c9'; ctx.font = '800 9px monospace'; ctx.fillText('SLIP ANGLE', 480, 680);
    ctx.fillStyle = '#1a3031'; ctx.fillRect(579, 673, 174, 7); ctx.fillStyle = '#80e7fb'; ctx.fillRect(579, 673, driftWidth, 7);
    ctx.fillStyle = state.player.drift > .8 ? '#d0ff5b' : '#a1f5e8'; ctx.font = '900 9px monospace'; ctx.fillText(state.player.drift > .8 ? 'RELEASE!' : 'HOLD', 770, 680);
  }
  ctx.fillStyle = '#a9bbb0'; ctx.font = '800 9px monospace'; ctx.textAlign = 'center';
  ctx.fillText('W / ↑ GO    A D / ← → STEER    SHIFT DRIFT    SPACE ITEM    MOUSE HOLD + SLIDE', 640, 24);
  ctx.textAlign = 'left';
  if (state.toast && state.clock - state.toastAt < 1.65) {
    ctx.save(); ctx.globalAlpha = Math.min(1, (1.65 - (state.clock - state.toastAt)) * 2); panel(ctx, 484, 91, 312, 36);
    ctx.fillStyle = '#d0ff5b'; ctx.font = '900 13px monospace'; ctx.textAlign = 'center'; ctx.fillText(state.toast, 640, 114); ctx.restore();
  }
  if (state.finished) {
    ctx.fillStyle = '#031116b9'; ctx.fillRect(0, 0, 1280, 720);
    panel(ctx, 374, 220, 532, 274);
    ctx.fillStyle = '#d0ff5b'; ctx.font = '900 12px monospace'; ctx.textAlign = 'center'; ctx.fillText(state.winner?.player ? 'THE SALT LINE IS YOURS' : 'THE TIDE TURNED', 640, 269);
    ctx.fillStyle = '#f7f4dc'; ctx.font = '1000 64px Trebuchet MS, sans-serif'; ctx.fillText(state.winner?.player ? 'ISLAND ACE' : `${state.winner?.name || 'RACE'} WINS`, 640, 345);
    ctx.fillStyle = '#9cb1a7'; ctx.font = '800 13px monospace'; ctx.fillText(state.winner?.player ? 'THREE CLEAN LAPS. A VERY MESSY PODIUM.' : 'THE MARSHALS ARE RESETTING THE GRID.', 640, 382);
    ctx.fillStyle = '#ff8263'; ctx.font = '900 16px monospace'; ctx.fillText('ENTER / TAP TO RACE AGAIN', 640, 442); ctx.textAlign = 'left';
  }
}

function render(ctx, state) {
  drawBackdrop(ctx, state.clock); drawTrack(ctx);
  for (const pick of state.pickups) drawPickup(ctx, pick, state.clock);
  const sorted = standingsOf(state.racers);
  for (const kart of [...state.racers].sort((a, b) => a.progress - b.progress)) drawKart(ctx, kart, sorted.indexOf(kart) + 1, state.clock);
  drawHud(ctx, state);
}
window.BreakwaterRender = { render };
})();
