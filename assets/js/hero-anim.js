/* Madar hero background: live canvas animation (replaces the video file, ~12 KB). */
(function () {
  'use strict';
  var cv = document.querySelector('canvas.hero-anim');
  if (!cv || !cv.getContext) return;
  var g = cv.getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Madar hero background loop: network of nodes, flowing data, perspective grid and the logo's orbit.
// Everything is periodic over T seconds so the video loops seamlessly.
const W = 1280, H = 720, T = 12, TAU = Math.PI * 2;
const OXF = document.documentElement.dir === 'ltr' ? 0.7 : 0.3;

const ICON_SVG = ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"128\" height=\"128\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.1 9.2 4.5 4.5 0 0 0 7 18z\"></path></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"128\" height=\"128\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6l8-3z\"></path><path d=\"M9 12l2 2 4-4\"></path></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"128\" height=\"128\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"7\" rx=\"2\"></rect><rect x=\"3\" y=\"13\" width=\"18\" height=\"7\" rx=\"2\"></rect><path d=\"M7 7.5h.01M7 16.5h.01\"></path></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"128\" height=\"128\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z\"></path><path d=\"M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z\"></path></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"128\" height=\"128\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"12\" cy=\"5.5\" rx=\"7.5\" ry=\"2.8\"></ellipse><path d=\"M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8\"></path></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"128\" height=\"128\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14\"></path></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"128\" height=\"128\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"9\"></circle><path d=\"M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z\"></path></svg>", "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"128\" height=\"128\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"8\" width=\"14\" height=\"10\" rx=\"3\"></rect><path d=\"M12 4v4M9 13h.01M15 13h.01M3 12v3M21 12v3M8 21l1-3M16 21l-1-3\"></path><circle cx=\"12\" cy=\"3.5\" r=\"1\"></circle></svg>"];
const ICON_IMG = ICON_SVG.map(sv => { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sv); return im; });
const LOGO = new Image(); LOGO.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-63.3 -158.3 352.6 352.6" width="705" height="705"><path fill="#FFFFFF" d="M4 100C1.79 100 0.45 98.21 1 96L42.39 -70C42.94 -72.21 45.17 -74 47.38 -74H92.17C94.13 -74 95.62 -72.86 95.99 -71.07L112.71 10.01C113.19 12.35 116.52 12.35 118.17 10.01L175.32 -71.07C176.58 -72.86 178.64 -74 180.6 -74H225.38C227.59 -74 228.94 -72.21 228.39 -70L204.46 25.96C192.79 39.68 179.07 53.34 163.62 66.3C158.58 70.53 153.49 74.57 148.38 78.41L167.93 0L115.05 69.29C113.78 70.95 111.8 72 109.93 72H90.03C88.16 72 86.7 70.95 86.26 69.29L67.93 0L44 96C43.45 98.21 41.21 100 39 100ZM195.04 63.73 187 96C186.45 98.21 184.21 100 182 100H153.37C158.9 95.87 164.41 91.51 169.85 86.94C178.81 79.43 187.22 71.66 195.04 63.73Z"/><path fill="#FFFFFF" d="M255.44 -78.19C266 -38.12 230.25 28.43 165.99 82.35C91.53 144.83 7 166.67 -22.82 131.13C-47.25 102.02 -27.39 43.44 21.53 -11.15L16.16 10.37C-15.94 53.96 -27.09 96.49 -8.27 118.92C18.78 151.15 97.46 129.65 167.48 70.89C227.28 20.72 261.41 -40.4 253.26 -77.25C254.01 -77.52 254.74 -77.83 255.44 -78.19ZM231.64 -106.56C231.17 -105.92 230.73 -105.26 230.33 -104.58C201.75 -116.4 152.17 -103.08 102.28 -70.25L101.86 -72.28Q101.34 -74.8 99.76 -76.62C151.33 -108.49 202.04 -120.21 231.64 -106.56ZM259.32 -95.13C259.32 -88.23 253.73 -82.63 246.82 -82.63C239.92 -82.63 234.32 -88.23 234.32 -95.13C234.32 -102.03 239.92 -107.63 246.82 -107.63C253.73 -107.63 259.32 -102.03 259.32 -95.13Z"/></svg>');
window.iconsReady = Promise.all([LOGO].concat(ICON_IMG).map(im => im.decode ? im.decode() : new Promise(r => im.onload = r)));
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// nodes drift on small circles with whole-number cycles per loop
const nodes = [];
for (let i = 0; i < 74; i++) {
  nodes.push({ x: rnd() * W, y: 40 + rnd() * (H * 0.72), r: 12 + rnd() * 34, k: 1 + Math.floor(rnd() * 2), ph: rnd() * TAU, s: 1.6 + rnd() * 2.4 });
}
function pos(n, t) { const a = n.ph + TAU * n.k * t / T; return [n.x + Math.cos(a) * n.r, n.y + Math.sin(a) * n.r * 0.6]; }
// fixed set of edges carrying data pulses
const pulses = [];
for (let i = 0; i < 26; i++) pulses.push({ a: Math.floor(rnd() * nodes.length), m: 1 + Math.floor(rnd() * 3), off: rnd(), orange: rnd() < 0.35 });
// bar columns on the floor
const bars = []; for (let i = 0; i < 18; i++) bars.push({ x: 60 + i * 68 + rnd() * 20, h: 40 + rnd() * 90, k: 1 + Math.floor(rnd() * 2), ph: rnd() * TAU });

function draw(t) {
  // background
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#04102E'); bg.addColorStop(0.55, '#0A2A66'); bg.addColorStop(1, '#0E4693');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W * OXF, H * 0.42, 10, W * OXF, H * 0.42, 520);
  glow.addColorStop(0, 'rgba(31,143,232,0.40)'); glow.addColorStop(1, 'rgba(31,143,232,0)');
  g.fillStyle = glow; g.fillRect(0, 0, W, H);

  // perspective floor grid moving toward the viewer
  const hz = 470, vx = W * 0.5;
  g.lineWidth = 1;
  for (let i = -22; i <= 22; i++) {
    g.strokeStyle = 'rgba(111,187,255,0.13)';
    g.beginPath(); g.moveTo(vx + i * 18, hz); g.lineTo(vx + i * 150, H); g.stroke();
  }
  const phase = (t / T * 4) % 1;
  for (let j = 0; j < 14; j++) {
    const z = (j + phase) / 14;               // 0 at horizon, 1 at bottom
    const y = hz + Math.pow(z, 2.2) * (H - hz);
    g.strokeStyle = `rgba(111,187,255,${0.04 + z * 0.16})`;
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
  }
  const fade = g.createLinearGradient(0, hz - 10, 0, hz + 60);
  fade.addColorStop(0, 'rgba(10,42,102,0.9)'); fade.addColorStop(1, 'rgba(10,42,102,0)');
  g.fillStyle = fade; g.fillRect(0, hz - 10, W, 70);

  // glowing bar columns
  bars.forEach(b => {
    const hh = b.h * (0.6 + 0.4 * Math.sin(b.ph + TAU * b.k * t / T));
    const gr = g.createLinearGradient(0, 640 - hh, 0, 640);
    gr.addColorStop(0, 'rgba(79,176,255,0.55)'); gr.addColorStop(1, 'rgba(79,176,255,0.03)');
    g.fillStyle = gr; g.fillRect(b.x, 640 - hh, 14, hh);
  });

  // network lines
  const P = nodes.map(n => pos(n, t));
  g.lineWidth = 1.1;
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
    const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.hypot(dx, dy);
    if (d < 170) { g.strokeStyle = `rgba(181,218,255,${(1 - d / 170) * 0.42})`; g.beginPath(); g.moveTo(P[i][0], P[i][1]); g.lineTo(P[j][0], P[j][1]); g.stroke(); }
  }
  // data pulses travel to the nearest neighbour
  pulses.forEach(p => {
    const a = P[p.a]; let best = -1, bd = 1e9;
    for (let j = 0; j < P.length; j++) { if (j === p.a) continue; const d = Math.hypot(P[j][0] - a[0], P[j][1] - a[1]); if (d < bd) { bd = d; best = j; } }
    const b = P[best], u = (p.off + t / T * p.m) % 1;
    const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
    const col = p.orange ? '255,166,64' : '140,205,255';
    const rg = g.createRadialGradient(x, y, 0, x, y, 12); rg.addColorStop(0, `rgba(${col},0.95)`); rg.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fill();
  });
  // nodes
  P.forEach((p, i) => {
    const n = nodes[i], tw = 0.55 + 0.45 * Math.sin(n.ph * 3 + TAU * 2 * t / T);
    g.fillStyle = `rgba(200,230,255,${0.5 + 0.5 * tw})`; g.beginPath(); g.arc(p[0], p[1], n.s, 0, TAU); g.fill();
  });

  // the orbit (from the logo), with a satellite going round once per loop
  const ox = W * OXF, oy = H * 0.42, rx = 330, ry = 118, rot = -16 * Math.PI / 180;
  const IRX = 255, IRY = 96;
  // positions of the IT icons on the inner ring (one lap per loop, opposite direction to the outer satellite)
  const icons = ICON_IMG.map((im, k) => {
    const a = TAU * k / ICON_IMG.length - TAU * t / T;
    const lx = Math.cos(a) * IRX, ly = Math.sin(a) * IRY;
    const x = ox + lx * Math.cos(rot) - ly * Math.sin(rot), y = oy + lx * Math.sin(rot) + ly * Math.cos(rot);
    const depth = (Math.sin(a) + 1) / 2;       // 0 = far (top), 1 = near (bottom)
    return { im, x, y, depth, accent: k % 4 === 1 };
  });
  const badge = (b) => {
    const r = 22 + 10 * b.depth, al = 0.55 + 0.45 * b.depth;
    g.save(); g.globalAlpha = al;
    const gl = g.createRadialGradient(b.x, b.y, r * 0.6, b.x, b.y, r * 2.1);
    gl.addColorStop(0, b.accent ? 'rgba(255,150,50,0.45)' : 'rgba(79,176,255,0.45)'); gl.addColorStop(1, 'rgba(79,176,255,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(b.x, b.y, r * 2.1, 0, TAU); g.fill();
    const fill = g.createLinearGradient(b.x - r, b.y - r, b.x + r, b.y + r);
    fill.addColorStop(0, b.accent ? '#F58A1F' : '#1F8FE8'); fill.addColorStop(1, b.accent ? '#B23A05' : '#0A2A66');
    g.fillStyle = fill; g.beginPath(); g.arc(b.x, b.y, r, 0, TAU); g.fill();
    g.lineWidth = 1.6; g.strokeStyle = 'rgba(220,238,255,0.85)'; g.stroke();
    const s2 = r * 1.2; g.drawImage(b.im, b.x - s2 / 2, b.y - s2 / 2, s2, s2);
    g.restore();
  };
  g.save(); g.translate(ox, oy); g.rotate(rot);
  g.lineWidth = 2; g.strokeStyle = 'rgba(181,218,255,0.28)';
  g.beginPath(); g.ellipse(0, 0, IRX, IRY, 0, 0, TAU); g.stroke();
  const og = g.createLinearGradient(-rx, 0, rx, 0); og.addColorStop(0, '#DB560C'); og.addColorStop(0.5, '#F58A1F'); og.addColorStop(1, '#FFA640');
  g.lineWidth = 7; g.lineCap = 'round'; g.strokeStyle = og;
  const start = TAU * t / T;
  g.beginPath(); g.ellipse(0, 0, rx, ry, 0, start, start + TAU * 0.82); g.stroke();
  const sa = start + TAU * 0.82 + 0.0;
  const sx = Math.cos(sa) * rx, sy = Math.sin(sa) * ry;
  const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 34); sg.addColorStop(0, 'rgba(255,166,64,0.9)'); sg.addColorStop(1, 'rgba(255,166,64,0)');
  g.fillStyle = sg; g.beginPath(); g.arc(sx, sy, 34, 0, TAU); g.fill();
  g.fillStyle = '#FFB566'; g.beginPath(); g.arc(sx, sy, 10, 0, TAU); g.fill();
  g.restore();
  icons.filter(b => b.depth < 0.5).forEach(badge);
  // core glow at the orbit centre
  const cg = g.createRadialGradient(ox, oy, 0, ox, oy, 120); cg.addColorStop(0, 'rgba(140,205,255,0.35)'); cg.addColorStop(1, 'rgba(140,205,255,0)');
  g.fillStyle = cg; g.beginPath(); g.arc(ox, oy, 120, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(181,218,255,0.5)'; g.lineWidth = 2; g.beginPath(); g.arc(ox, oy, 56, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(181,218,255,0.25)'; g.beginPath(); g.arc(ox, oy, 56 + 10 * (0.5 + 0.5 * Math.sin(TAU * 3 * t / T)), 0, TAU); g.stroke();
  g.save(); g.globalAlpha = 0.95; g.drawImage(LOGO, ox - 40, oy - 40, 80, 80); g.restore();
  icons.filter(b => b.depth >= 0.5).forEach(badge);
}


  var visible = true, paused = reduce, start = null, last = 0, raf = 0;
  var btn = document.querySelector('.vid-toggle');
  function fit() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
  }
  function frame(ts) {
    raf = 0;
    if (start === null) start = ts - last * 1000;
    var t = paused ? last : ((ts - start) / 1000) % T;
    last = t;
    var s = Math.max(cv.width / W, cv.height / H), ox = (cv.width - W * s) * 0.35, oy = (cv.height - H * s) / 2;
    g.setTransform(s, 0, 0, s, ox, oy);
    draw(t);
    if (!paused && visible) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) { start = null; raf = requestAnimationFrame(frame); } }
  window.addEventListener('resize', function () { fit(); kick(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) kick(); }).observe(cv);
  document.addEventListener('visibilitychange', function () { visible = !document.hidden; if (visible) kick(); });
  function setPaused(p) {
    paused = p; kick();
    if (btn) { btn.setAttribute('aria-pressed', p ? 'true' : 'false'); btn.setAttribute('aria-label', btn.getAttribute(p ? 'data-play' : 'data-pause')); }
  }
  if (btn) btn.addEventListener('click', function () { setPaused(!paused); });
  fit();
  window.iconsReady.then(function () { cv.classList.add('ready'); setPaused(paused); });
})();
