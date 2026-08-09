/* ══════════════════════════════════════════════════════
   ORBIT PILLS AROUND CUBE
══════════════════════════════════════════════════════ */
(function OrbitPills() {
  const ring  = document.getElementById('orbitRing');
  if (!ring) return;
  const pills = Array.from(ring.querySelectorAll('.tech-pill'));
  const COUNT = pills.length;
  const RADIUS = 240;          // orbit radius px
  const SPEED  = 0.0004;       // radians per ms
  let   angle  = 0;
  let   last   = null;

  // Position orbit-ring center over the canvas
  function centerOnCanvas() {
    const canvas = document.getElementById('rubiksCanvas');
    if (!canvas) return;
    const cw = ring.closest('.cube-wrapper');
    const cwRect = cw.getBoundingClientRect();
    const cvRect = canvas.getBoundingClientRect();
    const ox = cvRect.left - cwRect.left + cvRect.width  / 2;
    const oy = cvRect.top  - cwRect.top  + cvRect.height / 2;
    ring.style.left = ox + 'px';
    ring.style.top  = oy + 'px';
  }

  window.addEventListener('resize', centerOnCanvas);
  // wait for layout
  setTimeout(centerOnCanvas, 100);

  function tick(ts) {
    if (last === null) last = ts;
    const dt = ts - last;
    last = ts;
    angle += SPEED * dt;

    pills.forEach((pill, i) => {
      const a = angle + (i / COUNT) * Math.PI * 2;
      const x = Math.cos(a) * RADIUS;
      const y = Math.sin(a) * RADIUS * 0.38; // flatten to ellipse
      pill.style.left = x + 'px';
      pill.style.top  = y + 'px';
      // scale slightly for depth feel
      const scale = 0.85 + 0.18 * ((Math.sin(a) + 1) / 2);
      const opacity = 0.55 + 0.45 * ((Math.sin(a) + 1) / 2);
      pill.style.transform = `translate(-50%,-50%) scale(${scale.toFixed(3)})`;
      pill.style.opacity   = opacity.toFixed(3);
      pill.style.zIndex    = Math.round(scale * 10);
    });

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

/* ══════════════════════════════════════════════════════
   AURORA BACKGROUND
══════════════════════════════════════════════════════ */
(function Aurora() {
  const canvas = document.getElementById('auroraCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, t = 0;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  const blobs = [
    { x: 0.3, y: 0.4, r: 0.45, h: 260, s: 0.0007 },
    { x: 0.7, y: 0.5, r: 0.38, h: 190, s: 0.0009 },
    { x: 0.5, y: 0.7, r: 0.30, h: 320, s: 0.0006 },
    { x: 0.15, y: 0.6, r: 0.28, h: 150, s: 0.0011 },
  ];

  function draw() {
    t += 1;
    ctx.clearRect(0, 0, W, H);
    blobs.forEach((b, i) => {
      const bx = W * (b.x + 0.12 * Math.sin(t * b.s * 1000 + i));
      const by = H * (b.y + 0.08 * Math.cos(t * b.s * 1200 + i * 2));
      const r  = Math.min(W, H) * b.r;
      const hue = (b.h + t * 0.05) % 360;
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, r);
      g.addColorStop(0,   `hsla(${hue},100%,60%,0.18)`);
      g.addColorStop(0.5, `hsla(${hue+40},100%,50%,0.08)`);
      g.addColorStop(1,   `hsla(${hue+80},100%,40%,0)`);
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ══════════════════════════════════════════════════════
   3D TILT ON PROJECT CARDS
══════════════════════════════════════════════════════ */
document.querySelectorAll('.project-card').forEach(card => {
  // inject shine layer
  const shine = document.createElement('div');
  shine.className = 'card-shine';
  card.appendChild(shine);

  card.addEventListener('mousemove', e => {
    const r  = card.getBoundingClientRect();
    const x  = e.clientX - r.left;
    const y  = e.clientY - r.top;
    const cx = r.width  / 2;
    const cy = r.height / 2;
    const rx = (y - cy) / cy * -10;
    const ry = (x - cx) / cx *  10;
    card.style.transform = `perspective(600px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-8px)`;
    shine.style.setProperty('--mx', `${(x / r.width  * 100).toFixed(1)}%`);
    shine.style.setProperty('--my', `${(y / r.height * 100).toFixed(1)}%`);
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

/* ══════════════════════════════════════════════════════
   ANIMATED COUNTERS
══════════════════════════════════════════════════════ */
const counterIO = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el      = entry.target;
    const target  = parseFloat(el.dataset.target);
    const decimal = parseInt(el.dataset.decimal || '0');
    const suffix  = el.dataset.suffix || '';
    const duration = 1600;
    const start    = performance.now();

    function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      const val  = target * ease;
      el.textContent = val.toFixed(decimal) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    counterIO.unobserve(el);
  });
}, { threshold: 0.5 });
document.querySelectorAll('.counter').forEach(el => counterIO.observe(el));

/* ══════════════════════════════════════════════════════
   ABOUT ME — scroll reveal + skill bars + counters
══════════════════════════════════════════════════════ */
(function AboutMe() {

  /* left/right slide-in */
  const amIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('am-visible'); amIO.unobserve(e.target); }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.am-left, .am-right').forEach(el => amIO.observe(el));

  /* info card items stagger */
  const amCardIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const items = e.target.querySelectorAll('.am-info-item');
        items.forEach((item, i) => {
          setTimeout(() => item.classList.add('am-visible'), i * 120);
        });
        amCardIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });
  const amInfoCard = document.querySelector('.am-info-card');
  if (amInfoCard) amCardIO.observe(amInfoCard);

  /* skill bar rows stagger */
  const amSkillIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const rows = e.target.querySelectorAll('.am-skill-row');
        rows.forEach((row, i) => {
          setTimeout(() => row.classList.add('am-visible'), i * 100);
        });
        amSkillIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });
  const amSkillsGrid = document.querySelector('.am-skills-grid');
  if (amSkillsGrid) amSkillIO.observe(amSkillsGrid);

  /* stat cards stagger */
  const amStatIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const cards = e.target.querySelectorAll('.am-stat-card');
        cards.forEach((card, i) => {
          setTimeout(() => card.classList.add('am-visible'), i * 120);
        });
        amStatIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });
  const amStatsGrid = document.querySelector('.am-stats-grid');
  if (amStatsGrid) amStatIO.observe(amStatsGrid);

  /* counters */
  const amCounterIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el     = e.target;
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const dur    = 1600;
      const start  = performance.now();
      function tick(now) {
        const p   = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * ease) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      amCounterIO.unobserve(el);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.am-counter').forEach(el => amCounterIO.observe(el));

})();

/* ══════════════════════════════════════════════════════
   FLOAT NAME — mark done after entrance so bob loop starts
══════════════════════════════════════════════════════ */
document.querySelectorAll('.float-word').forEach(el => {
  const delay = parseFloat(getComputedStyle(el).animationDelay) * 1000 + 700;
  setTimeout(() => el.classList.add('done'), delay);
});

/* ══════════════════════════════════════════════════════
   PARTICLE STARS BACKGROUND
══════════════════════════════════════════════════════ */
(function Particles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, stars = [];

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function rand(min, max) { return Math.random() * (max - min) + min; }

  function makeStar() {
    return {
      x: rand(0, W), y: rand(0, H),
      r: rand(0.5, 2),
      alpha: rand(0.2, 0.9),
      speed: rand(0.1, 0.4),
      drift: rand(-0.15, 0.15),
      pulse: rand(0, Math.PI * 2)
    };
  }

  for (let i = 0; i < 120; i++) stars.push(makeStar());

  function drawStars() {
    ctx.clearRect(0, 0, W, H);
    stars.forEach(s => {
      s.pulse += 0.02;
      s.y -= s.speed;
      s.x += s.drift;
      const a = s.alpha * (0.6 + 0.4 * Math.sin(s.pulse));
      if (s.y < -4 || s.x < -4 || s.x > W + 4) {
        s.y = H + 4; s.x = rand(0, W);
      }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,212,255,${a})`;
      ctx.fill();
    });
    requestAnimationFrame(drawStars);
  }
  drawStars();
})();

/* ══════════════════════════════════════════════════════
   MOUSE TRAIL
══════════════════════════════════════════════════════ */
(function MouseTrail() {
  const canvas = document.getElementById('trailCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const trail = [];
  const MAX = 28;

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  window.addEventListener('mousemove', e => {
    trail.push({ x: e.clientX, y: e.clientY, life: 1 });
    if (trail.length > MAX) trail.shift();
  });

  function drawTrail() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 1; i < trail.length; i++) {
      const p = trail[i - 1], c = trail[i];
      const t = i / trail.length;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(c.x, c.y);
      ctx.strokeStyle = `hsla(${200 + t * 80}, 100%, 65%, ${t * 0.45})`;
      ctx.lineWidth = t * 3;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    // fade all points
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= 0.035;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }
    requestAnimationFrame(drawTrail);
  }
  drawTrail();
})();

/* ══════════════════════════════════════════════════════
   BACK TO TOP
══════════════════════════════════════════════════════ */
const backTop = document.getElementById('backTop');
window.addEventListener('scroll', () => {
  backTop.classList.toggle('visible', window.scrollY > 400);
});
backTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ══════════════════════════════════════════════════════
   CUSTOM CURSOR
══════════════════════════════════════════════════════ */
const dot  = document.querySelector('.cursor-dot');
const ring = document.querySelector('.cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  dot.style.left  = mx + 'px';
  dot.style.top   = my + 'px';
});

(function animRing() {
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;
  ring.style.left = rx + 'px';
  ring.style.top  = ry + 'px';
  requestAnimationFrame(animRing);
})();

document.querySelectorAll('a, button, .ctrl-btn, .skill-card, .project-card').forEach(el => {
  el.addEventListener('mouseenter', () => ring.classList.add('hovered'));
  el.addEventListener('mouseleave', () => ring.classList.remove('hovered'));
});

/* ══════════════════════════════════════════════════════
   SCROLL PROGRESS
══════════════════════════════════════════════════════ */
const scrollBar = document.querySelector('.scroll-bar');
window.addEventListener('scroll', () => {
  const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
  scrollBar.style.width = pct + '%';
});

/* ══════════════════════════════════════════════════════
   NAVBAR ACTIVE + SCROLL STYLE
══════════════════════════════════════════════════════ */
const navLinks = document.querySelectorAll('.nav-links a');
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  navLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
});

/* hamburger */
const hamburger = document.querySelector('.hamburger');
const navList   = document.querySelector('.nav-links');
hamburger.addEventListener('click', () => navList.classList.toggle('open'));
navList.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navList.classList.remove('open')));

/* ══════════════════════════════════════════════════════
   TYPEWRITER
══════════════════════════════════════════════════════ */
const words = ['Java Full Stack Developer', 'Problem Solver', 'Web Developer', 'CS Student'];
let wi = 0, ci = 0, deleting = false;
const tw = document.getElementById('typewriter');

function type() {
  const word = words[wi];
  tw.textContent = deleting ? word.slice(0, ci--) : word.slice(0, ci++);
  if (!deleting && ci > word.length)      { deleting = true; setTimeout(type, 1200); return; }
  if (deleting  && ci < 0)               { deleting = false; wi = (wi + 1) % words.length; ci = 0; }
  setTimeout(type, deleting ? 60 : 100);
}
type();

/* ══════════════════════════════════════════════════════
   INTERSECTION OBSERVER — skill bars + fade-in
══════════════════════════════════════════════════════ */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      // apply color var from data-color
      const c = e.target.dataset.color;
      if (c) e.target.style.setProperty('--c', c);
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.skill-card').forEach(el => io.observe(el));

// fade-in for cards
const fadeIO = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.project-card, .timeline-card, .stat, .edu-card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  fadeIO.observe(el);
});

/* ══════════════════════════════════════════════════════
   CONTACT FORM
══════════════════════════════════════════════════════ */
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const msg = document.getElementById('formMsg');
  msg.textContent = '✅ Message sent! I\'ll get back to you soon.';
  e.target.reset();
  setTimeout(() => msg.textContent = '', 4000);
});

/* ══════════════════════════════════════════════════════
   RUBIK'S CUBE — Canvas 3D (pure JS, no libs)
══════════════════════════════════════════════════════ */
(function RubiksCube() {
  const canvas = document.getElementById('rubiksCanvas');
  const ctx    = canvas.getContext('2d');
  const SIZE   = 420;
  canvas.width  = SIZE;
  canvas.height = SIZE;

  /* ── Cube colours (6 faces) — vibrant neon palette ── */
  const FACE_COLORS = {
    U: '#ffffff', // white  top
    D: '#facc15', // yellow bottom
    F: '#f43f5e', // rose   front
    B: '#fb923c', // orange back
    L: '#38bdf8', // sky    left
    R: '#4ade80', // green  right
  };

  /* ── State: 6 faces × 9 stickers ── */
  function makeCube() {
    const c = {};
    Object.keys(FACE_COLORS).forEach(f => { c[f] = Array(9).fill(f); });
    return c;
  }
  let cube = makeCube();

  /* ── Camera angles ── */
  let rotX = 0.5, rotY = -0.6;

  /* ── Drag ── */
  let dragging = false, lastX = 0, lastY = 0;
  canvas.addEventListener('mousedown',  e => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
  canvas.addEventListener('touchstart', e => { dragging = true; lastX = e.touches[0].clientX; lastY = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('mouseup',  () => dragging = false);
  window.addEventListener('touchend', () => dragging = false);
  window.addEventListener('mousemove', e => {
    if (!dragging) return;
    rotY += (e.clientX - lastX) * 0.01;
    rotX += (e.clientY - lastY) * 0.01;
    lastX = e.clientX; lastY = e.clientY;
  });
  window.addEventListener('touchmove', e => {
    if (!dragging) return;
    rotY += (e.touches[0].clientX - lastX) * 0.01;
    rotX += (e.touches[0].clientY - lastY) * 0.01;
    lastX = e.touches[0].clientX; lastY = e.touches[0].clientY;
  }, { passive: true });

  /* ── 3D projection helpers ── */
  function rotateX(p, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [p[0], p[1]*c - p[2]*s, p[1]*s + p[2]*c];
  }
  function rotateY(p, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [p[0]*c + p[2]*s, p[1], -p[0]*s + p[2]*c];
  }
  function project(p) {
    const fov = 6;
    const z = p[2] + fov;
    return [p[0] / z * SIZE * 1.2 + SIZE/2, p[1] / z * SIZE * 1.2 + SIZE/2];
  }
  function transform(p) {
    let q = rotateX(p, rotX);
    q = rotateY(q, rotY);
    return q;
  }

  /* ── Build cubie faces ── */
  const S = 0.32; // half-size of one cubie
  const G = 0.04; // gap

  function cubieCenter(ix, iy, iz) {
    return [(ix-1)*(2*S+G), (iy-1)*(2*S+G), (iz-1)*(2*S+G)];
  }

  // Each face: 4 corners + which face of the big cube it belongs to (or null = inner)
  function getCubieFaces(ix, iy, iz) {
    const [cx, cy, cz] = cubieCenter(ix, iy, iz);
    const faces = [];
    // +Y = U face (top), -Y = D face (bottom)
    // +Z = F face (front), -Z = B face (back)
    // -X = L face (left), +X = R face (right)
    const defs = [
      { face: iy===0 ? 'U' : null, pts: [[-S,S,-S],[S,S,-S],[S,S,S],[-S,S,S]], n:[0,1,0] },
      { face: iy===2 ? 'D' : null, pts: [[-S,-S,S],[S,-S,S],[S,-S,-S],[-S,-S,-S]], n:[0,-1,0] },
      { face: iz===2 ? 'F' : null, pts: [[-S,-S,S],[S,-S,S],[S,S,S],[-S,S,S]], n:[0,0,1] },
      { face: iz===0 ? 'B' : null, pts: [[S,-S,-S],[-S,-S,-S],[-S,S,-S],[S,S,-S]], n:[0,0,-1] },
      { face: ix===0 ? 'L' : null, pts: [[-S,-S,-S],[-S,-S,S],[-S,S,S],[-S,S,-S]], n:[-1,0,0] },
      { face: ix===2 ? 'R' : null, pts: [[S,-S,S],[S,-S,-S],[S,S,-S],[S,S,S]], n:[1,0,0] },
    ];
    defs.forEach(d => {
      const worldPts = d.pts.map(p => [p[0]+cx, p[1]+cy, p[2]+cz]);
      faces.push({ face: d.face, pts: worldPts, n: d.n, ix, iy, iz });
    });
    return faces;
  }

  /* ── Sticker index mapping ── */
  // For each face, map (ix,iy,iz) to sticker index 0-8
  function stickerIndex(face, ix, iy, iz) {
    // row/col within the face
    let r, c;
    if (face === 'U') { r = iz; c = ix; }
    else if (face === 'D') { r = 2-iz; c = ix; }
    else if (face === 'F') { r = 2-iy; c = ix; }
    else if (face === 'B') { r = 2-iy; c = 2-ix; }
    else if (face === 'L') { r = 2-iy; c = iz; }
    else if (face === 'R') { r = 2-iy; c = 2-iz; }
    return r * 3 + c;
  }

  /* ── Collect all faces for rendering ── */
  function getAllFaces() {
    const all = [];
    for (let ix=0; ix<3; ix++)
      for (let iy=0; iy<3; iy++)
        for (let iz=0; iz<3; iz++)
          getCubieFaces(ix,iy,iz).forEach(f => all.push(f));
    return all;
  }

  /* ── Draw ── */
  function draw() {
    ctx.clearRect(0, 0, SIZE, SIZE);

    const allFaces = getAllFaces();

    const rendered = allFaces.map(f => {
      const tPts = f.pts.map(p => transform(p));
      const depth = tPts.reduce((s,p) => s + p[2], 0) / 4;
      const tn = transform(f.n);
      const visible = tn[2] > 0;
      // simple directional lighting
      const light = Math.max(0.45,
        tn[0] * 0.25 + tn[1] * (-0.4) + tn[2] * 0.9
      );
      return { ...f, tPts, depth, visible, light };
    });

    rendered.sort((a, b) => a.depth - b.depth);

    rendered.forEach(f => {
      if (!f.visible) return;
      const pts2d = f.tPts.map(p => project(p));

      ctx.beginPath();
      ctx.moveTo(pts2d[0][0], pts2d[0][1]);
      for (let i = 1; i < pts2d.length; i++) ctx.lineTo(pts2d[i][0], pts2d[i][1]);
      ctx.closePath();

      if (f.face) {
        const si       = stickerIndex(f.face, f.ix, f.iy, f.iz);
        const colorKey = cube[f.face][si];
        const base     = FACE_COLORS[colorKey];

        // parse hex → rgb and apply lighting
        const r = parseInt(base.slice(1,3), 16);
        const g = parseInt(base.slice(3,5), 16);
        const b = parseInt(base.slice(5,7), 16);
        const l = f.light;
        ctx.fillStyle = `rgb(${Math.round(r*l)},${Math.round(g*l)},${Math.round(b*l)})`;
        ctx.fill();

        // thin gloss highlight in top-left corner
        const cx = pts2d.reduce((s,p)=>s+p[0],0)/4;
        const cy = pts2d.reduce((s,p)=>s+p[1],0)/4;
        const grd = ctx.createRadialGradient(
          pts2d[0][0], pts2d[0][1], 0, cx, cy,
          Math.hypot(pts2d[2][0]-pts2d[0][0], pts2d[2][1]-pts2d[0][1]) * 0.55
        );
        grd.addColorStop(0,   'rgba(255,255,255,0.22)');
        grd.addColorStop(0.6, 'rgba(255,255,255,0.04)');
        grd.addColorStop(1,   'rgba(0,0,0,0)');
        ctx.fillStyle = grd;
        ctx.fill();

        // black gap border
        ctx.strokeStyle = '#000';
        ctx.lineWidth   = 2.5;
        ctx.stroke();

      } else {
        // inner (non-sticker) face — dark grey so gaps look solid
        ctx.fillStyle   = '#1c1c2e';
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.lineWidth   = 2.5;
        ctx.stroke();
      }
    });
  }

  /* ── Moves ── */
  // Rotate a face array 90° clockwise
  function rotateFaceCW(f) {
    const [a,b,c,d,e,ff,g,h,i] = f;
    return [g,d,a,h,e,b,i,ff,c];
  }
  function rotateFaceCCW(f) {
    return rotateFaceCW(rotateFaceCW(rotateFaceCW(f)));
  }

  // All 18 moves
  const MOVES = {
    U:  () => moveU(true),  "U'": () => moveU(false),
    D:  () => moveD(true),  "D'": () => moveD(false),
    F:  () => moveF(true),  "F'": () => moveF(false),
    B:  () => moveB(true),  "B'": () => moveB(false),
    L:  () => moveL(true),  "L'": () => moveL(false),
    R:  () => moveR(true),  "R'": () => moveR(false),
  };

  function moveU(cw) {
    cube.U = cw ? rotateFaceCW(cube.U) : rotateFaceCCW(cube.U);
    const [F,R,B,L] = [cube.F, cube.R, cube.B, cube.L];
    const tmp = [F[0],F[1],F[2]];
    if (cw) {
      [F[0],F[1],F[2]] = [L[0],L[1],L[2]];
      [L[0],L[1],L[2]] = [B[0],B[1],B[2]];
      [B[0],B[1],B[2]] = [R[0],R[1],R[2]];
      [R[0],R[1],R[2]] = tmp;
    } else {
      [F[0],F[1],F[2]] = [R[0],R[1],R[2]];
      [R[0],R[1],R[2]] = [B[0],B[1],B[2]];
      [B[0],B[1],B[2]] = [L[0],L[1],L[2]];
      [L[0],L[1],L[2]] = tmp;
    }
  }

  function moveD(cw) {
    cube.D = cw ? rotateFaceCW(cube.D) : rotateFaceCCW(cube.D);
    const [F,R,B,L] = [cube.F, cube.R, cube.B, cube.L];
    const tmp = [F[6],F[7],F[8]];
    if (cw) {
      [F[6],F[7],F[8]] = [R[6],R[7],R[8]];
      [R[6],R[7],R[8]] = [B[6],B[7],B[8]];
      [B[6],B[7],B[8]] = [L[6],L[7],L[8]];
      [L[6],L[7],L[8]] = tmp;
    } else {
      [F[6],F[7],F[8]] = [L[6],L[7],L[8]];
      [L[6],L[7],L[8]] = [B[6],B[7],B[8]];
      [B[6],B[7],B[8]] = [R[6],R[7],R[8]];
      [R[6],R[7],R[8]] = tmp;
    }
  }

  function moveF(cw) {
    cube.F = cw ? rotateFaceCW(cube.F) : rotateFaceCCW(cube.F);
    const [U,R,D,L] = [cube.U, cube.R, cube.D, cube.L];
    const tmp = [U[6],U[7],U[8]];
    if (cw) {
      [U[6],U[7],U[8]] = [L[8],L[5],L[2]];
      [L[2],L[5],L[8]] = [D[0],D[1],D[2]];
      [D[0],D[1],D[2]] = [R[6],R[3],R[0]];
      [R[0],R[3],R[6]] = tmp;
    } else {
      [U[6],U[7],U[8]] = [R[0],R[3],R[6]];
      [R[0],R[3],R[6]] = [D[2],D[1],D[0]];
      [D[0],D[1],D[2]] = [L[8],L[5],L[2]];
      [L[2],L[5],L[8]] = tmp;
    }
  }

  function moveB(cw) {
    cube.B = cw ? rotateFaceCW(cube.B) : rotateFaceCCW(cube.B);
    const [U,R,D,L] = [cube.U, cube.R, cube.D, cube.L];
    const tmp = [U[0],U[1],U[2]];
    if (cw) {
      [U[0],U[1],U[2]] = [R[2],R[5],R[8]];
      [R[2],R[5],R[8]] = [D[8],D[7],D[6]];
      [D[6],D[7],D[8]] = [L[0],L[3],L[6]];
      [L[0],L[3],L[6]] = [tmp[2],tmp[1],tmp[0]];
    } else {
      [U[0],U[1],U[2]] = [L[6],L[3],L[0]];
      [L[0],L[3],L[6]] = [D[6],D[7],D[8]];
      [D[6],D[7],D[8]] = [R[8],R[5],R[2]];
      [R[2],R[5],R[8]] = tmp;
    }
  }

  function moveL(cw) {
    cube.L = cw ? rotateFaceCW(cube.L) : rotateFaceCCW(cube.L);
    const [U,F,D,B] = [cube.U, cube.F, cube.D, cube.B];
    const tmp = [U[0],U[3],U[6]];
    if (cw) {
      [U[0],U[3],U[6]] = [B[8],B[5],B[2]];
      [B[2],B[5],B[8]] = [D[6],D[3],D[0]];
      [D[0],D[3],D[6]] = [F[0],F[3],F[6]];
      [F[0],F[3],F[6]] = tmp;
    } else {
      [U[0],U[3],U[6]] = [F[0],F[3],F[6]];
      [F[0],F[3],F[6]] = [D[0],D[3],D[6]];
      [D[0],D[3],D[6]] = [B[8],B[5],B[2]];
      [B[2],B[5],B[8]] = [tmp[2],tmp[1],tmp[0]];
    }
  }

  function moveR(cw) {
    cube.R = cw ? rotateFaceCW(cube.R) : rotateFaceCCW(cube.R);
    const [U,F,D,B] = [cube.U, cube.F, cube.D, cube.B];
    const tmp = [U[2],U[5],U[8]];
    if (cw) {
      [U[2],U[5],U[8]] = [F[2],F[5],F[8]];
      [F[2],F[5],F[8]] = [D[2],D[5],D[8]];
      [D[2],D[5],D[8]] = [B[6],B[3],B[0]];
      [B[0],B[3],B[6]] = [tmp[2],tmp[1],tmp[0]];
    } else {
      [U[2],U[5],U[8]] = [B[6],B[3],B[0]];
      [B[0],B[3],B[6]] = [D[8],D[5],D[2]];
      [D[2],D[5],D[8]] = [F[2],F[5],F[8]];
      [F[2],F[5],F[8]] = tmp;
    }
  }

  /* ── Scramble ── */
  const MOVE_KEYS = Object.keys(MOVES);
  let animQueue = [];
  let animating = false;

  function applyMoveAnimated(key, delay) {
    animQueue.push({ key, delay });
  }

  function processQueue() {
    if (animQueue.length === 0) { animating = false; return; }
    animating = true;
    const { key, delay } = animQueue.shift();
    MOVES[key]();
    setTimeout(processQueue, delay);
  }

  document.getElementById('scrambleBtn').addEventListener('click', () => {
    if (animating) return;
    animQueue = [];
    for (let i = 0; i < 20; i++) {
      const k = MOVE_KEYS[Math.floor(Math.random() * MOVE_KEYS.length)];
      applyMoveAnimated(k, 80);
    }
    processQueue();
  });

  /* ── Solve (reset) ── */
  document.getElementById('solveBtn').addEventListener('click', () => {
    if (animating) return;
    // Animate solve: apply U×4 on each face to "spin" then reset
    const solveSeq = ['U','U','U','U','D','D','D','D','F','F','F','F','R','R','R','R'];
    animQueue = solveSeq.map(k => ({ key: k, delay: 60 }));
    animQueue.push({ key: '_reset', delay: 100 });
    // patch processQueue to handle _reset
    animating = true;
    function runSolve() {
      if (animQueue.length === 0) { animating = false; return; }
      const { key, delay } = animQueue.shift();
      if (key === '_reset') { cube = makeCube(); }
      else MOVES[key]();
      setTimeout(runSolve, delay);
    }
    runSolve();
  });

  /* ── Auto-rotate when not dragging ── */
  let autoRotate = true;
  canvas.addEventListener('mousedown',  () => autoRotate = false);
  canvas.addEventListener('touchstart', () => autoRotate = false, { passive: true });
  window.addEventListener('mouseup',  () => setTimeout(() => autoRotate = true, 2000));
  window.addEventListener('touchend', () => setTimeout(() => autoRotate = true, 2000));

  /* ── Render loop ── */
  function loop() {
    if (autoRotate) rotY += 0.005;
    draw();
    requestAnimationFrame(loop);
  }
  loop();

})();
