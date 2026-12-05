// Living backgrounds for the IELTS worlds, one per section, drawn from the reference photos:
// powder bursts (canvas), neon ribbons (SVG), translucent and paper waves (SVG), spray grain (CSS).
const host = () => document.querySelector('.paperworld');
let cur = null, raf = 0, onResize = null, resume = null;
document.addEventListener('visibilitychange', () => { if (!document.hidden && resume) resume(); });
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const WORLDS = {
  'ielts':      { kind: 'powder', bg: '#050508', mode: 'lighter', bursts: [[.82, .2, 1], [.08, .9, .8]], cols: ['#ff2d95', '#ff8a00', '#ffe14d', '#00d2ff', '#7a5cff', '#19f5a8'] },
  'ielts-sp':   { kind: 'powder', bg: '#ffffff', mode: 'source-over', bursts: [[.88, .16, 1], [.05, .85, .75]], cols: ['#ff2a2a', '#ff8a00', '#ffd400', '#00b8ff', '#7a3cff', '#ff2d95'] },
  'ielts-voc':  { kind: 'powder', bg: '#0a1236', mode: 'lighter', bursts: [[.86, .22, 1], [.1, .92, .7]], cols: ['#ffcf1a', '#2bd5ff', '#ff3d7f', '#8b5cff', '#19f5a8'] },
  'ielts-map':  { kind: 'ribbons', cols: [['#ff3d9a', '#ff8a00'], ['#ffe14d', '#19f5a8'], ['#00d2ff', '#7a5cff'], ['#ff2d55', '#ffcf1a']] },
  'ielts-play': { kind: 'ribbons', cols: [['#19f5a8', '#00d2ff'], ['#c6ff3d', '#19f5a8'], ['#00b8ff', '#7a5cff'], ['#ffe14d', '#c6ff3d']] },
  'ielts-t1':   { kind: 'glass' },
  'ielts-t2':   { kind: 'paper' },
  'ielts-mark': { kind: 'grain' }
};

export function setWorld(id) {
  if (id === cur) return; cur = id;
  const h = host(); if (!h) return;
  cancelAnimationFrame(raf); raf = 0;
  if (onResize) { removeEventListener('resize', onResize); onResize = null; }
  resume = null; [...h.querySelectorAll('.fx')].forEach(n => n.remove());
  const w = WORLDS[id]; if (!w) return;
  const layer = document.createElement('div'); layer.className = 'fx fx-' + w.kind; h.prepend(layer);
  if (w.kind === 'powder') powder(layer, w);
  else if (w.kind === 'ribbons') layer.innerHTML = ribbons(w);
  else if (w.kind === 'glass') layer.innerHTML = glassWaves();
  else if (w.kind === 'paper') layer.innerHTML = paperWaves();
}

/* ---------- powder: clouds drawn once, sparks drifting on top ---------- */
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function powder(layer, w) {
  const base = document.createElement('canvas'), live = document.createElement('canvas');
  layer.append(base, live);
  let W = 0, H = 0, dpr = 1, sparks = [];
  const draw = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    [base, live].forEach(c => { c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px'; });
    const g = base.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = w.bg; g.fillRect(0, 0, W, H);
    const R = rnd(7), M = Math.max(W, H);
    // soft clouds: painted small, then scaled up (cheap and naturally blurred)
    const k = .25, off = document.createElement('canvas'); off.width = Math.ceil(W * k); off.height = Math.ceil(H * k);
    const o = off.getContext('2d'); o.scale(k, k); o.globalCompositeOperation = w.mode;
    w.bursts.forEach(([bx, by, sc], bi) => {
      const cx = bx * W, cy = by * H, size = M * .42 * sc;
      for (let i = 0; i < 46; i++) {
        const a = R() * Math.PI * 2, d = Math.pow(R(), .7) * size, r = size * (.12 + R() * .22), col = w.cols[(i + bi) % w.cols.length];
        const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .8;
        const rg = o.createRadialGradient(x, y, 0, x, y, r);
        rg.addColorStop(0, col + (w.mode === 'lighter' ? '66' : '55')); rg.addColorStop(1, col + '00');
        o.fillStyle = rg; o.beginPath(); o.arc(x, y, r, 0, 7); o.fill();
      }
    });
    g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = w.mode; g.drawImage(off, 0, 0, W, H);
    // powder specks
    w.bursts.forEach(([bx, by, sc]) => {
      const cx = bx * W, cy = by * H, size = M * .42 * sc;
      for (let i = 0; i < 700; i++) {
        const a = R() * Math.PI * 2, d = Math.pow(R(), .45) * size * 1.25, col = w.cols[Math.floor(R() * w.cols.length)];
        g.globalAlpha = .2 + R() * .5; g.fillStyle = col;
        g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .8, .5 + R() * 2.2, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
    });
    g.filter = 'none'; g.globalCompositeOperation = 'source-over';
    if (w.bg === '#ffffff') { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 0, W, H); }
    const S = rnd(11);
    sparks = Array.from({ length: Math.round(Math.min(140, W * H / 9000)) }, () => {
      const b = w.bursts[Math.floor(S() * w.bursts.length)];
      return { x: b[0] * W + (S() - .5) * M * .6, y: b[1] * H + (S() - .5) * M * .5, r: .8 + S() * 2.2, vx: (S() - .5) * .25, vy: -.08 - S() * .25, c: w.cols[Math.floor(S() * w.cols.length)], p: S() * 6 };
    });
  };
  const ctx = live.getContext('2d');
  const frame = t => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = w.mode;
    for (const s of sparks) {
      s.x += s.vx; s.y += s.vy; if (s.y < -10) { s.y = H + 10; } if (s.x < -10) s.x = W + 10; if (s.x > W + 10) s.x = -10;
      ctx.globalAlpha = .35 + .35 * Math.sin(t / 900 + s.p); ctx.fillStyle = s.c;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!document.hidden) raf = requestAnimationFrame(frame); else raf = 0;
  };
  draw();
  if (!still()) raf = requestAnimationFrame(frame);
  let t0 = 0; onResize = () => { clearTimeout(t0); t0 = setTimeout(draw, 200); }; addEventListener('resize', onResize);
  resume = () => { if (!raf && !still()) raf = requestAnimationFrame(frame); };
}

/* ---------- neon ribbons with white hairlines and sparkles ---------- */
function ribbons(w) {
  const paths = ['M-100,620 C200,420 420,760 760,520 S1240,260 1560,420', 'M-100,700 C260,520 520,820 820,600 S1260,380 1560,520',
    'M-100,180 C220,320 480,40 760,200 S1220,420 1560,240', 'M-100,260 C260,380 520,120 820,280 S1260,480 1560,320'];
  const stars = Array.from({ length: 34 }, (_, i) => { const r = rnd(i * 97 + 3); return `<circle cx="${(r() * 1440).toFixed(0)}" cy="${(r() * 900).toFixed(0)}" r="${(1 + r() * 2.4).toFixed(1)}" style="animation-delay:-${(r() * 4).toFixed(2)}s"/>`; }).join('');
  return `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice"><defs>${w.cols.map(([a, b], i) => `<linearGradient id="rg${i}" x1="0" x2="1"><stop offset="0" stop-color="${a}" stop-opacity="0"/><stop offset=".3" stop-color="${a}"/><stop offset=".75" stop-color="${b}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></linearGradient>`).join('')}<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter></defs>
    <g class="rb-glow" filter="url(#glow)">${paths.map((d, i) => `<path d="${d}" stroke="url(#rg${i})" stroke-width="${[90, 60, 70, 46][i]}" fill="none" stroke-linecap="round"/>`).join('')}</g>
    <g class="rb-core">${paths.map((d, i) => `<path d="${d}" stroke="url(#rg${i})" stroke-width="${[38, 24, 30, 18][i]}" fill="none" stroke-linecap="round" class="rb${i}"/>`).join('')}</g>
    <g class="rb-lines">${paths.map((d, i) => `<path d="${d}" transform="translate(0,${[-34, 26, -28, 22][i]})" fill="none"/>`).join('')}</g>
    <g class="rb-stars">${stars}</g></svg>`;
}

/* ---------- translucent rainbow waves on white (Task 1) ---------- */
function glassWaves() {
  const waves = [['#00b8ff', '#7a3cff', 'M0,560 C240,470 420,650 720,560 S1200,420 1440,520 L1440,900 L0,900 Z'], ['#ff3d9a', '#ffb020', 'M0,640 C300,560 520,740 820,640 S1260,520 1440,600 L1440,900 L0,900 Z'],
    ['#19f5a8', '#00b8ff', 'M0,720 C260,660 560,800 860,720 S1280,640 1440,700 L1440,900 L0,900 Z'], ['#7a3cff', '#ff3d9a', 'M0,120 C300,200 560,40 860,140 S1260,260 1440,160 L1440,0 L0,0 Z']];
  return `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice"><defs>${waves.map(([a, b], i) => `<linearGradient id="gw${i}" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${a}" stop-opacity=".55"/><stop offset="1" stop-color="${b}" stop-opacity=".35"/></linearGradient>`).join('')}<filter id="gsoft"><feGaussianBlur stdDeviation="2"/></filter></defs>
    ${waves.map(([, , d], i) => `<path class="gw gw${i}" d="${d}" fill="url(#gw${i})"/>`).join('')}
    ${waves.map(([, , d], i) => `<path class="gw-edge gw${i}" d="${d}" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="2"/>`).join('')}</svg>`;
}

/* ---------- layered paper waves (Task 2) ---------- */
function paperWaves() {
  const cols = ['#ff3d7f', '#ff7a00', '#ffcf1a', '#19c7a8', '#2b6bff', '#7a3cff'];
  const layers = cols.map((c, i) => { const y = 600 + i * 46; return `<path class="pw${i}" d="M0,${y} C260,${y - 90} 520,${y + 80} 780,${y} S1240,${y - 110} 1440,${y - 20} L1440,900 L0,900 Z" fill="${c}"/>`; }).join('');
  const top = cols.slice(0, 3).reverse().map((c, i) => { const y = 150 - i * 40; return `<path d="M0,${y} C320,${y + 80} 600,${y - 70} 900,${y + 10} S1300,${y + 90} 1440,${y + 20} L1440,0 L0,0 Z" fill="${c}"/>`; }).join('');
  return `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice"><defs><filter id="pshadow" x="-5%" y="-20%" width="110%" height="140%"><feDropShadow dx="0" dy="-8" stdDeviation="10" flood-color="#000" flood-opacity=".22"/></filter></defs>
    <g filter="url(#pshadow)" class="pw-top">${top}</g><g filter="url(#pshadow)" class="pw-bot">${layers}</g></svg>`;
}
