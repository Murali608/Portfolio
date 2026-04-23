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

  /* ── Cube colours (6 faces) ── */
  const FACE_COLORS = {
    U: '#ffffff', // white  top
    D: '#f59e0b', // yellow bottom
    F: '#ef4444', // red    front
    B: '#f97316', // orange back
    L: '#3b82f6', // blue   left
    R: '#22c55e', // green  right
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

    // Transform + compute depth
    const rendered = allFaces.map(f => {
      const tPts = f.pts.map(p => transform(p));
      const depth = tPts.reduce((s,p) => s + p[2], 0) / 4;
      // back-face culling via normal
      const tn = transform(f.n);
      const visible = tn[2] > 0;
      return { ...f, tPts, depth, visible };
    });

    // Sort back-to-front
    rendered.sort((a,b) => a.depth - b.depth);

    rendered.forEach(f => {
      if (!f.visible) return;
      const pts2d = f.tPts.map(p => project(p));

      ctx.beginPath();
      ctx.moveTo(pts2d[0][0], pts2d[0][1]);
      for (let i=1; i<pts2d.length; i++) ctx.lineTo(pts2d[i][0], pts2d[i][1]);
      ctx.closePath();

      if (f.face) {
        const si = stickerIndex(f.face, f.ix, f.iy, f.iz);
        const colorKey = cube[f.face][si];
        ctx.fillStyle = FACE_COLORS[colorKey];
      } else {
        ctx.fillStyle = '#111118';
      }
      ctx.fill();

      ctx.strokeStyle = '#0a0a0f';
      ctx.lineWidth = 2;
      ctx.stroke();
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
