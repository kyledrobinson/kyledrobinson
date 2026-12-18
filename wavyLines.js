
// ---- Wavy Lines Background Script ----
const CIRCLES = [
  { gradient: "wavyGradient1", r: 140 * 1.45, speed: -0.05, ox: 0.18, oy: 0.23, amp: 8, freq: 3 },
  { gradient: "wavyGradient2", r: 100 * 1.55, speed: -0.08, ox: 0.72, oy: 0.33, amp: 12, freq: 4 },
  { gradient: "wavyGradient3", r: 180 * 1.65, speed: -0.01, ox: 0.41, oy: 0.62, amp: 10, freq: 3 },
  { gradient: "wavyGradient4", r: 120 * 1.75, speed: -0.04, ox: 0.65, oy: 0.80, amp: 8.5, freq: 5 },
];
const POINTS = 520;
const EASE = 0.18;

const bubblesDiv = document.getElementById('bubbles');
const cards = Array.from(document.querySelectorAll('.card'));
let W = window.innerWidth, H = window.innerHeight;
function resize() { W = window.innerWidth; H = window.innerHeight; }
window.addEventListener('resize', resize);

class WavyCircle {
  constructor(opts, idx) {
    this.opts = opts;
    this.idx = idx;
    this.cx = W * opts.ox;
    this.cy = H * opts.oy;
    this.r = opts.r;
    this.amp = opts.amp;
    this.freq = opts.freq;
    this.speed = opts.speed;
    this.phase = Math.random() * Math.PI * 2;
    this.active = false;
    this.el = document.createElement('div');
    this.el.className = 'circle-bubble';
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('width', W);
    this.svg.setAttribute('height', H);
    this.path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    this.path.classList.add('bubble-path');
    this.path.setAttribute('stroke', `url(#${opts.gradient})`);
    this.svg.appendChild(this.path);
    this.el.appendChild(this.svg);
    bubblesDiv.appendChild(this.el);
    this.targetMouseInfl = 0;
    this.mouseInfl = 0;
    this.mouseAngle = 0;
    this.morphCtr = Math.random() * 10000;
  }

  animate(t, mouse) {
    let drift = Math.sin(t * this.speed * 0.08 + this.phase) * 0.812;
    this.cx += Math.cos(this.phase) * 0.019 + drift * 0.2;
    this.cy += Math.sin(this.phase) * 0.013 + drift / 7.2;

    if (this.cx < -this.r) this.cx = W + this.r;
    if (this.cx > W + this.r) this.cx = -this.r;
    if (this.cy < -this.r) this.cy = H + this.r;
    if (this.cy > H + this.r) this.cy = -this.r;

    let mouseDist = mouse ? Math.hypot(mouse.x - this.cx, mouse.y - this.cy) : 1e9;
    let near = mouseDist < this.r * 1.5;
    this.targetMouseInfl = near ? Math.max(0, 1 - mouseDist / (this.r * 1.6)) : 0;
    this.mouseAngle = near && mouse ? Math.atan2(mouse.y - this.cy, mouse.x - this.cx) : 0;
    this.mouseInfl = lerp(this.mouseInfl, this.targetMouseInfl, EASE);

    this.el.classList.toggle('active', this.mouseInfl > 0.05);

    let d = '';
    let basePhase = t * 0.06 + this.phase;
    let pts = [];
    for (let i = 0; i < POINTS; i++) {
      let ang = (Math.PI * 2 * i) / POINTS;
      let morph = Math.sin(basePhase + ang * this.freq + Math.sin(t * 0.04 + ang * 2) * 0.7) * this.amp;
      let mouseMorph = 0;
      if (this.mouseInfl > 0.01) {
        let da = angleDiff(ang, this.mouseAngle);
        mouseMorph = Math.exp(-da * da / 0.5) * this.mouseInfl * this.r * 0.18 * Math.cos(t * 0.10 + ang * 4 + this.idx * 0.5);
      }
      let rr = this.r + morph + mouseMorph;
      let x = this.cx + rr * Math.cos(ang);
      let y = this.cy + rr * Math.sin(ang);
      pts.push([x, y]);
    }
    let avgX = (pts[0][0] + pts[pts.length - 1][0]) / 2;
    let avgY = (pts[0][1] + pts[pts.length - 1][1]) / 2;
    pts[0][0] = avgX; pts[0][1] = avgY;
    pts[pts.length - 1][0] = avgX; pts[pts.length - 1][1] = avgY;
    for (let i = 0; i < pts.length; i++) {
      d += (i === 0 ? 'M' : 'L') + pts[i][0] + ',' + pts[i][1];
    }
    d += 'Z';
    this.path.setAttribute('d', d);
  }
}

function lerp(a, b, t) { return a + (b - a) * t; }
function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI*2;
  while (d < -Math.PI) d += Math.PI*2;
  return d;
}

function animateCards(t, mouse) {
  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const phase = i * 0.73;
    const driftX = Math.sin(t * 1.2 + phase) * 5.5 + Math.cos(t * 0.55 + phase * 1.7) * 2.2;
    const driftY = Math.cos(t * 1.05 + phase * 1.3) * 7 + Math.sin(t * 0.42 + phase) * 2.6;
    const driftR = Math.sin(t * 0.58 + phase) * 1.35;
    let fieldX = 0;
    let fieldY = 0;

    let mouseX = 24;
    let mouseY = 22;
    let mouseGlow = 0.16;
    let edgeGlow = 0.2;
    let mousePushX = 0;
    let mousePushY = 0;

    for (let j = 0; j < circles.length; j++) {
      const circle = circles[j];
      const dx = cx - circle.cx;
      const dy = cy - circle.cy;
      const dist = Math.hypot(dx, dy) || 1;
      const range = circle.r * 2.35;
      const near = Math.max(0, 1 - dist / range);

      if (!near) continue;

      const ux = dx / dist;
      const uy = dy / dist;
      const swirl = Math.sin(t * 3.4 + phase + j * 0.9) * near * 2.4;
      const pulse = Math.cos(t * 2.1 + j + phase * 0.5) * near * 1.6;

      fieldX += (-uy * swirl) + (ux * pulse);
      fieldY += (ux * swirl) + (uy * pulse * 0.75);
      edgeGlow += near * 0.035;
    }

    if (mouse) {
      const dx = mouse.x - cx;
      const dy = mouse.y - cy;
      const dist = Math.hypot(dx, dy);
      const limit = Math.max(rect.width, rect.height) * 1.35;
      const near = Math.max(0, 1 - dist / limit);

      mouseX = Math.max(12, Math.min(88, 50 + (dx / Math.max(rect.width, 1)) * 38));
      mouseY = Math.max(10, Math.min(90, 50 + (dy / Math.max(rect.height, 1)) * 42));
      mouseGlow += near * 0.1;
      edgeGlow += near * 0.12;
      mousePushX = (-dx / Math.max(rect.width, 1)) * near * 8;
      mousePushY = (-dy / Math.max(rect.height, 1)) * near * 8;
    }

    const finalX = driftX + fieldX + mousePushX;
    const finalY = driftY + fieldY + mousePushY;
    const finalR = driftR + fieldX * 0.12;

    card.style.setProperty('--float-x', `${finalX.toFixed(2)}px`);
    card.style.setProperty('--float-y', `${finalY.toFixed(2)}px`);
    card.style.setProperty('--float-r', `${finalR.toFixed(2)}deg`);
    card.style.setProperty('--glow-x', `${mouseX.toFixed(2)}%`);
    card.style.setProperty('--glow-y', `${mouseY.toFixed(2)}%`);
    card.style.setProperty('--glow-alpha', mouseGlow.toFixed(3));
    card.style.setProperty('--edge-alpha', edgeGlow.toFixed(3));
  }
}

let circles = [];
function init() {
  bubblesDiv.innerHTML = '';
  circles = [];
  resize();
  for (let i = 0; i < CIRCLES.length; ++i) {
    circles.push(new WavyCircle(CIRCLES[i], i));
  }
}
init();
window.addEventListener('resize', init);

let mouse = null;
window.addEventListener('mousemove', e => {
  mouse = { x: e.clientX, y: e.clientY };
});
window.addEventListener('mouseleave', () => { mouse = null; });
window.addEventListener('touchmove', e => {
  if (e.touches && e.touches[0]) {
    mouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }
}, { passive: true });

function animate() {
  const now = performance.now();
  const bubbleTime = now * 0.000001;
  const cardTime = now * 0.00022;
  for (let c of circles) c.animate(bubbleTime, mouse);
  animateCards(cardTime, mouse);
  requestAnimationFrame(animate);
}
animate();
