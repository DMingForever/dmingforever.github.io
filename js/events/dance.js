/* D&M: Sip, Dine & Dance: "electric forest" world (sangeet + reception, the grand finale).
 *
 * A bioluminescent forest rave at night. The sky runs from the last of the sunset (the
 * day-rave world above) into UV night; a faceted disco-ball moon hangs over the canopy;
 * soft laser fans rise from a stage glow through drifting fog; glowing mushrooms, neon
 * ferns and mehndi-traced leaves line the forest floor; fireflies drift on a canvas.
 * Below the hero, a details block and a light-up dance floor fade into the site footer.
 *
 * The forest is generated (seeded, so every frame is identical) to the real hero size,
 * so the clearing stays centred on any screen. Motion (fireflies, parallax, CSS sway and
 * pulse) runs only between enter() and leave(), and only while the tab is visible.
 * With DM.reducedMotion (and ?shot) everything is drawn once as a still frame.
 */
(function () {
  "use strict";

  const ID = "dance";
  const C = { lime: "#b4ff4d", mint: "#4dffb8", cyan: "#3df2ff", violet: "#a35bff", pink: "#ff4fd8", gold: "#ffe27a" };
  const NEON = [C.cyan, C.violet, C.lime, C.pink, C.mint];

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const isTBA = s => !s || /to be announced|tba|tbd/i.test(s);
  const f = n => Math.round(n * 10) / 10;
  function rng(seed) {
    let t = seed >>> 0;
    return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
  }
  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  }

  // ---------- geometry helpers ----------
  // all filled shapes are wound the same way so overlapping blobs never punch holes
  function poly(pts) {
    let s = 0;
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1]; }
    if (s > 0) pts = pts.slice().reverse();
    return "M" + pts.map(p => f(p[0]) + " " + f(p[1])).join("L") + "Z";
  }
  const circ = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;

  // a broad-leaf tree: tapered trunk, a few branches, a lumpy canopy of blobs
  function tree(R, x, base, h, bottom, slim) {
    const lean = (R() - .5) * h * .1;
    const tw = Math.max(2.5, h * (.018 + R() * .014));
    const topX = x + lean, topY = base - h * .74;
    let d = poly([[x - tw, bottom], [x - tw * .8, base], [topX - tw * .3, topY], [topX + tw * .3, topY], [x + tw * .8, base], [x + tw, bottom]]);
    const cr = h * (slim ? .085 + R() * .035 : .1 + R() * .05);
    const blobs = [];
    const nb = 2 + (R() * 3 | 0);
    for (let i = 0; i < nb; i++) {
      const t = .4 + R() * .45, bx = x + (topX - x) * t, by = base - h * .74 * t;
      const s = i % 2 ? 1 : -1, bl = h * (.1 + R() * .12);
      const ex = bx + s * bl, ey = by - bl * (.45 + R() * .5);
      d += poly([[bx, by - tw * .45], [ex, ey], [bx, by + tw * .45]]);
      blobs.push([ex, ey, cr * (.4 + R() * .25)]);
    }
    const n = 6 + (R() * 5 | 0);
    for (let i = 0; i < n; i++) blobs.push([topX + (R() - .5) * cr * 2.4, topY + (R() - .55) * cr * 1.5, cr * (.45 + R() * .55)]);
    blobs.push([topX, topY - cr * .5, cr * .8]);
    for (const b of blobs) d += circ(b[0], b[1], b[2]);
    return { d, topX, topY, cr, tw, x, base, blobs };
  }
  // a pine: stacked tiers
  function pine(R, x, base, h, bottom) {
    const tw = Math.max(2, h * .02), w = h * (.16 + R() * .06);
    let d = poly([[x - tw, bottom], [x - tw, base - h * .2], [x + tw, base - h * .2], [x + tw, bottom]]);
    const tiers = 4 + (R() * 2 | 0);
    for (let i = 0; i < tiers; i++) {
      const t = i / tiers, y0 = base - h * (.15 + t * .78), ww = w * (1 - t * .75);
      d += poly([[x - ww, y0], [x, y0 - h * .3], [x + ww, y0]]);
    }
    return d;
  }

  // bioluminescent bits: a mushroom (cap gradient + glow pool)
  function mushroom(x, y, s, col, lean) {
    const cw = s, ch = s * .62, hs = s * 1.05;
    const tx = x + lean * s * .35, ty = y - hs;
    return `<circle cx="${f(tx)}" cy="${f(ty)}" r="${f(s * 2.4)}" fill="url(#df-g-${col})" opacity=".55"/>` +
      `<path d="M${f(x - s * .16)} ${f(y)}Q${f(x + lean * s * .1)} ${f(y - hs * .5)} ${f(tx - s * .1)} ${f(ty)}L${f(tx + s * .1)} ${f(ty)}Q${f(x + lean * s * .2 + s * .12)} ${f(y - hs * .5)} ${f(x + s * .16)} ${f(y)}Z" fill="#cfe9ff" opacity=".78"/>` +
      `<path d="M${f(tx - cw)} ${f(ty + 1)}Q${f(tx - cw)} ${f(ty - ch)} ${f(tx)} ${f(ty - ch)}Q${f(tx + cw)} ${f(ty - ch)} ${f(tx + cw)} ${f(ty + 1)}Q${f(tx)} ${f(ty - ch * .22)} ${f(tx - cw)} ${f(ty + 1)}Z" fill="url(#df-cap-${col})"/>` +
      `<circle cx="${f(tx - cw * .4)}" cy="${f(ty - ch * .52)}" r="${f(s * .07)}" fill="#fff" opacity=".75"/>` +
      `<circle cx="${f(tx + cw * .18)}" cy="${f(ty - ch * .74)}" r="${f(s * .05)}" fill="#fff" opacity=".7"/>` +
      `<circle cx="${f(tx + cw * .55)}" cy="${f(ty - ch * .35)}" r="${f(s * .045)}" fill="#fff" opacity=".6"/>`;
  }
  // a fern frond, as glowing leaflet strokes along a bent stem
  function frond(x, y, a, L, bend) {
    const p1 = [x + Math.sin(a + bend) * L * .55, y - Math.cos(a + bend) * L * .55];
    const p2 = [x + Math.sin(a) * L, y - Math.cos(a) * L];
    let d = `M${f(x)} ${f(y)}Q${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])}`;
    const n = 11;
    for (let i = 1; i < n; i++) {
      const t = i / n, u = 1 - t;
      const px = u * u * x + 2 * u * t * p1[0] + t * t * p2[0], py = u * u * y + 2 * u * t * p1[1] + t * t * p2[1];
      const dx = 2 * u * (p1[0] - x) + 2 * t * (p2[0] - p1[0]), dy = 2 * u * (p1[1] - y) + 2 * t * (p2[1] - p1[1]);
      const m = Math.hypot(dx, dy) || 1, tx = dx / m, ty = dy / m;
      const ll = L * .2 * Math.pow(u, .6) + 2;
      for (const s of [-1, 1]) {
        const ang = s * 1.0, cx = tx * Math.cos(ang) - ty * Math.sin(ang), cy = tx * Math.sin(ang) + ty * Math.cos(ang);
        d += `M${f(px)} ${f(py)}l${f(cx * ll)} ${f(cy * ll)}`;
      }
    }
    return d;
  }
  // a big leaf, outlined in neon with mehndi tracery: vine curls along the midrib, dotted edge
  function mehndiLeaf(x, y, rot, L, W, col) {
    const out = `M0 0C${f(W)} ${f(-L * .2)} ${f(W * .9)} ${f(-L * .72)} 0 ${f(-L)}C${f(-W * .9)} ${f(-L * .72)} ${f(-W)} ${f(-L * .2)} 0 0Z`;
    const bz = (t, sx) => { const u = 1 - t; return [sx * (3 * u * u * t * W + 3 * u * t * t * W * .9), -(3 * u * u * t * L * .2 + 3 * u * t * t * L * .72 + t * t * t * L)]; };
    let lines = `M0 0L0 ${f(-L * .97)}`, dots = "", curls = "";
    for (let i = 1; i < 9; i++) {
      const t = .08 + i * .095, yy = -L * t, s = i % 2 ? 1 : -1;
      const hw = Math.abs(bz(Math.min(.95, t + .02), 1)[0]) * .9;
      const ex = s * hw * .62, ey = yy - hw * .32, rr = Math.max(2.5, hw * .13);
      lines += `M0 ${f(yy)}Q${f(s * hw * .3)} ${f(yy + hw * .04)} ${f(ex)} ${f(ey)}`;
      curls += `<circle cx="${f(ex + s * rr * .2)}" cy="${f(ey - rr)}" r="${f(rr)}"/>`;
      dots += `<circle cx="${f(ex + s * rr * .2)}" cy="${f(ey - rr)}" r="${f(rr * .32)}"/>`;
      // small teardrop on the opposite flank
      const qx = -s * hw * .45, qy = yy - hw * .1;
      lines += `M${f(qx)} ${f(qy)}q${f(-s * hw * .16)} ${f(-hw * .16)} 0 ${f(-hw * .34)}q${f(s * hw * .16)} ${f(hw * .18)} 0 ${f(hw * .34)}`;
    }
    for (let i = 1; i < 18; i++) {
      const t = i / 18;
      for (const s of [-1, 1]) { const p = bz(t, s); dots += `<circle cx="${f(p[0] * .84)}" cy="${f(p[1] * .97 - 2)}" r="${f(Math.max(1, W * .016))}"/>`; }
    }
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" style="--c:${col}">` +
      `<path d="${out}" fill="#07030f" stroke="${col}" stroke-width="1.8" class="df-leaf-edge"/>` +
      `<g fill="none" stroke="${col}" stroke-width="1.2" stroke-linecap="round" opacity=".85"><path d="${lines}"/>${curls}</g>` +
      `<g fill="${col}" opacity=".9">${dots}</g></g>`;
  }
  // paisley (kairi) with concentric tracery and a little flower at its heart
  function paisley(x, y, rot, s, col) {
    const P = "M0 45C-30 45-46 22-44-4C-41-34-14-50 8-62C24-71 30-86 22-99C46-92 54-62 48-32C52 4 34 45 0 45Z";
    let petals = "";
    for (let i = 0; i < 8; i++) petals += `<ellipse cx="0" cy="-7" rx="3.2" ry="7" transform="rotate(${i * 45})"/>`;
    let dots = "";
    const ring = [[0, 54], [-22, 50], [-40, 36], [-52, 14], [-54, -10], [-48, -32], [-32, -50], [-12, -62], [6, -72], [20, -82], [58, -60], [60, -34], [60, -8], [54, 18], [40, 40], [22, 52]];
    for (const p of ring) dots += `<circle cx="${p[0]}" cy="${p[1]}" r="2.2"/>`;
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s * 100) / 100})" style="--c:${col}">` +
      `<path d="${P}" fill="#07030f" stroke="${col}" stroke-width="2.2" class="df-leaf-edge"/>` +
      `<g fill="none" stroke="${col}" stroke-width="1.4" opacity=".85"><path d="${P}" transform="translate(2 6) scale(.72)"/><path d="${P}" transform="translate(3 10) scale(.44)" stroke-dasharray="2 4" stroke-linecap="round"/></g>` +
      `<g transform="translate(2 8)" fill="${col}" opacity=".9">${petals}<circle r="3.2" fill="#fff"/></g>` +
      `<g fill="${col}" opacity=".8">${dots}</g></g>`;
  }

  // ---------- the disco-ball moon ----------
  function moonSVG() {
    const R = 100, rnd = rng(1708);
    const L = [-.55, -.62, .56]; // light from the upper left
    let facets = "";
    const rows = 15;
    for (let i = 0; i < rows; i++) {
      const la0 = -Math.PI / 2 + i * Math.PI / rows, la1 = la0 + Math.PI / rows, lac = (la0 + la1) / 2;
      const n = Math.max(6, Math.round(2 * rows * Math.cos(lac)));
      const off = rnd() * Math.PI * 2 / n;
      for (let j = 0; j < n; j++) {
        let lo0 = -Math.PI + off + j * 2 * Math.PI / n, lo1 = lo0 + 2 * Math.PI / n;
        const loc = (lo0 + lo1) / 2;
        if (Math.cos(loc) < .05) continue;
        lo0 = Math.max(-Math.PI / 2, lo0); lo1 = Math.min(Math.PI / 2, lo1);
        const P = (la, lo) => [R * Math.cos(la) * Math.sin(lo), R * Math.sin(la)];
        let pts = [P(la0, lo0), P(la0, lo1), P(la1, lo1), P(la1, lo0)];
        const cx = pts.reduce((a, p) => a + p[0], 0) / 4, cy = pts.reduce((a, p) => a + p[1], 0) / 4;
        pts = pts.map(p => [cx + (p[0] - cx) * .86, cy + (p[1] - cy) * .86]);
        const N = [Math.cos(lac) * Math.sin(loc), Math.sin(lac), Math.cos(lac) * Math.cos(loc)];
        let b = Math.max(0, N[0] * L[0] + N[1] * L[1] + N[2] * L[2]);
        b = .18 + b * .7 + (rnd() - .5) * .3;
        const r = rnd();
        let fill;
        if (r < .035) fill = "#ffffff";
        else if (r < .17) fill = NEON[(rnd() * NEON.length) | 0];
        else { const v = Math.max(0, Math.min(1, b)); fill = `rgb(${f(40 + v * 200) | 0},${f(30 + v * 196) | 0},${f(78 + v * 177) | 0})`; }
        facets += `<path d="${poly(pts)}" fill="${fill}"${r < .17 && r >= .035 ? ` opacity="${f(.45 + b * .5)}"` : ""}/>`;
      }
    }
    const glint = (x, y, s, d) => `<path class="df-glint" style="--gd:${d}s" transform="translate(${x} ${y}) scale(${s})" d="M0-14C1-3 3-1 14 0C3 1 1 3 0 14C-1 3-3 1-14 0C-3-1-1-3 0-14Z" fill="#fff"/>`;
    return `<svg class="df-moon" viewBox="-160 -160 320 320" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="df-moon-halo"><stop offset=".35" stop-color="#d9c8ff" stop-opacity=".42"/><stop offset=".6" stop-color="#8a5bff" stop-opacity=".16"/><stop offset="1" stop-color="#8a5bff" stop-opacity="0"/></radialGradient>
        <radialGradient id="df-moon-shade" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".55" stop-color="#1a0a3a" stop-opacity="0"/><stop offset="1" stop-color="#0c0424" stop-opacity=".78"/></radialGradient>
        <clipPath id="df-moon-clip"><circle r="${R}"/></clipPath>
      </defs>
      <circle r="160" fill="url(#df-moon-halo)"/>
      <circle r="${R}" fill="#140a2c"/>
      <g clip-path="url(#df-moon-clip)"><g transform="rotate(-16)">${facets}</g></g>
      <circle r="${R}" fill="url(#df-moon-shade)"/>
      <circle r="${R - .5}" fill="none" stroke="#cdb8ff" stroke-opacity=".45" stroke-width="1.4"/>
      <g class="df-glints">${glint(-44, -48, 1.5, 0)}${glint(-8, -70, .8, 1.6)}${glint(-66, -6, .9, 3.1)}${glint(30, -30, .6, 2.2)}</g>
    </svg>`;
  }

  // ---------- the forest, built to the hero's real size ----------
  function buildForest(hero) {
    const W = Math.max(320, hero.clientWidth), H = Math.max(560, hero.clientHeight);
    const phone = W < 700;
    const R = rng(808);
    const vb = `0 0 ${W} ${H}`;
    const groundY = x => H * (phone ? .9 : .885) + Math.sin(x * .006 + 1.3) * H * .012 + Math.sin(x * .017) * H * .006;

    // stars: between the dusk band and the canopy
    let stars = "";
    const ns = phone ? 46 : 120;
    for (let i = 0; i < ns; i++) {
      const y = H * (.12 + Math.pow(R(), .8) * .55);
      stars += `<circle cx="${f(R() * W)}" cy="${f(y)}" r="${f(.5 + R() * 1.1)}" opacity="${f(Math.min(1, (y / H - .1) * 2.2) * (.35 + R() * .6))}"/>`;
    }

    // far layer: a dim violet treeline across the whole width, with its own ground
    const farBase = H * .8;
    let far = "";
    for (let x = -30; x < W + 30; x += (phone ? 22 : 34) + R() * (phone ? 26 : 46)) {
      const h = H * (.16 + R() * .24) * (phone ? .85 : 1);
      far += R() < .35 ? pine(R, x, farBase, h, H + 4) : tree(R, x, farBase, h, H + 4, true).d;
    }
    const farGround = `M-10 ${f(farBase)}Q${f(W * .3)} ${f(farBase - H * .02)} ${f(W * .55)} ${f(farBase + H * .005)}T${W + 10} ${f(farBase - H * .01)}L${W + 10} ${H + 10}L-10 ${H + 10}Z`;

    // mid layer: big trees framing a clearing, uplit from the forest floor
    const midBase = H * .87;
    const band = phone ? W * .2 : W * .27;
    const trees = [];
    const place = (x0, x1, edgeX) => {
      for (let x = x0; x < x1; x += (phone ? 38 : 70) + R() * (phone ? 34 : 70)) {
        const edge = 1 - Math.min(1, Math.abs(x - edgeX) / (band + 40));
        const h = H * (.36 + R() * .14 + edge * .22) * (phone ? .9 : 1);
        trees.push(tree(R, x, midBase, h, H + 4, phone));
      }
    };
    place(-40, band, -40);
    place(W - band, W + 40, W + 40);
    let mid = "", vines = "", spores = "", wraps = "";
    trees.forEach((t, i) => {
      mid += t.d;
      const nv = 1 + (R() * 3 | 0);
      for (let k = 0; k < nv; k++) {
        const b = t.blobs[(R() * t.blobs.length) | 0];
        const vx = b[0] + (R() - .5) * b[2], vy = b[1] + b[2] * .6, len = (phone ? 30 : 50) + R() * (phone ? 50 : 110);
        const col = NEON[(R() * NEON.length) | 0];
        vines += `<path d="M${f(vx)} ${f(vy)}q${f((R() - .5) * 14)} ${f(len * .5)} ${f((R() - .5) * 8)} ${f(len)}" stroke="${col}"/>`;
        for (let yy = 12; yy < len; yy += 13) spores += `<circle cx="${f(vx + (R() - .5) * 4)}" cy="${f(vy + yy)}" r="${f(1 + R() * 1.4)}" fill="${col}"/>`;
      }
      for (let k = 0; k < 5; k++) {
        const b = t.blobs[(R() * t.blobs.length) | 0], a = R() * Math.PI * 2;
        spores += `<circle cx="${f(b[0] + Math.cos(a) * b[2])}" cy="${f(b[1] + Math.sin(a) * b[2])}" r="${f(1.2 + R() * 1.8)}" fill="${NEON[(R() * NEON.length) | 0]}"/>`;
      }
      // fairy-light vine spiralling up some trunks
      if (i % 2 === 0) {
        const col = i % 4 ? C.mint : C.violet;
        let d = "", bulbs = "";
        const steps = 26;
        for (let s = 0; s <= steps; s++) {
          const u = s / steps, tx = t.x + (t.topX - t.x) * u, ty = t.base - (t.base - t.topY) * u * .85;
          const xx = tx + Math.sin(u * 13 + i) * t.tw * 1.2;
          d += (s ? "L" : "M") + f(xx) + " " + f(ty);
          if (s % 2 === 0 && Math.cos(u * 13 + i) > 0) bulbs += `<circle cx="${f(xx)}" cy="${f(ty)}" r="1.8" fill="${col}"/>`;
        }
        wraps += `<path d="${d}" stroke="${col}" opacity=".5"/>${bulbs}`;
      }
    });

    // front: forest floor with glowing mushrooms, ferns, and mehndi-traced leaves at the corners
    let ground = `M-10 ${f(groundY(0))}`;
    for (let x = 0; x <= W + 20; x += 20) ground += `L${f(x)} ${f(groundY(x))}`;
    ground += `L${W + 10} ${H + 10}L-10 ${H + 10}Z`;
    let rim = `M0 ${f(groundY(0))}`;
    for (let x = 20; x <= W; x += 20) rim += `L${f(x)} ${f(groundY(x))}`;
    let shrooms = "", ferns = "";
    const k = phone ? .62 : 1;
    const spots = phone
      ? [[.3, C.cyan], [.44, C.violet], [.58, C.lime], [.72, C.pink]]
      : [[.04, C.cyan], [.15, C.violet], [.27, C.lime], [.38, C.pink], [.62, C.cyan], [.73, C.violet], [.85, C.pink], [.96, C.lime]];
    const colKey = { [C.cyan]: "cyan", [C.violet]: "violet", [C.lime]: "lime", [C.pink]: "pink" };
    for (const [px, col] of spots) {
      const x = px * W;
      // ferns behind
      for (let j = 0; j < 4; j++) {
        const fx = x + (R() - .5) * 60 * k;
        ferns += `<path d="${frond(fx, groundY(fx) + 4, (j - 1.5) * .45 + (R() - .5) * .3, (50 + R() * 70) * k, (j < 2 ? -1 : 1) * .35)}"/>`;
      }
      const n = 2 + (R() * 3 | 0);
      for (let j = 0; j < n; j++) {
        const mx = x + (j - n / 2) * 18 * k + (R() - .5) * 10, s = (j === 1 ? 26 : 10 + R() * 14) * k;
        shrooms += mushroom(mx, groundY(mx) + 3, s, colKey[col], (R() - .5) * 1.2);
      }
    }
    const LL = phone ? Math.min(H * .26, 200) : Math.min(H * .42, 380);
    let leaves = mehndiLeaf(-LL * .05, H + 10, 38, LL, LL * .3, C.lime) +
      mehndiLeaf(LL * .12, H + 14, 68, LL * .78, LL * .26, C.mint) +
      mehndiLeaf(-LL * .1, H + 6, 8, LL * .7, LL * .24, C.cyan) +
      mehndiLeaf(W + LL * .05, H + 10, -38, LL, LL * .3, C.violet) +
      mehndiLeaf(W - LL * .12, H + 14, -68, LL * .78, LL * .26, C.pink) +
      mehndiLeaf(W + LL * .1, H + 6, -8, LL * .7, LL * .24, C.cyan);
    if (!phone) leaves += paisley(LL * .62, H - LL * .12, -28, LL / 260, C.gold) + paisley(W - LL * .62, H - LL * .12, 28, LL / 260, C.pink);

    const caps = ["cyan", "violet", "lime", "pink"].map(n => {
      const c = C[n];
      return `<radialGradient id="df-g-${n}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset=".35" stop-color="${c}" stop-opacity=".28"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>` +
        `<radialGradient id="df-cap-${n}" cx=".5" cy=".95" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".55"/></radialGradient>`;
    }).join("");

    return {
      far: `<g fill="#fff">${stars}</g><path d="${far}" fill="url(#df-far-fill)"/><path d="${farGround}" fill="#1c0c40"/>` +
        `<defs><linearGradient id="df-far-fill" gradientUnits="userSpaceOnUse" x1="0" y1="${f(farBase - H * .4)}" x2="0" y2="${f(farBase)}"><stop offset="0" stop-color="#2c1660"/><stop offset="1" stop-color="#1c0c40"/></linearGradient></defs>`,
      mid: `<defs><linearGradient id="df-uplight" gradientUnits="userSpaceOnUse" x1="0" y1="${f(midBase)}" x2="0" y2="${f(H * .2)}"><stop offset="0" stop-color="#3d1878"/><stop offset=".3" stop-color="#1a0b36"/><stop offset="1" stop-color="#0d0520"/></linearGradient></defs>` +
        `<path d="${mid}" fill="url(#df-uplight)"/>` +
        `<g class="df-vines" fill="none" stroke-width="1" opacity=".6">${vines}</g><g fill="none" stroke-width="1.1" class="df-wraps">${wraps}</g><g class="df-spores">${spores}</g>`,
      front: `<defs>${caps}<linearGradient id="df-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0418"/><stop offset="1" stop-color="#05020b"/></linearGradient></defs>` +
        `<path d="${ground}" fill="url(#df-ground)"/>` +
        `<path d="${rim}" fill="none" stroke="${C.mint}" stroke-opacity=".35" stroke-width="1.2" class="df-rim"/>` +
        `<g class="df-ferns" fill="none" stroke="${C.lime}" stroke-width="1.3" stroke-linecap="round" opacity=".8">${ferns}</g>` +
        `<g class="df-shrooms">${shrooms}</g><g class="df-leaves">${leaves}</g>`,
      vb, W, H
    };
  }

  // ---------- fireflies ----------
  function makeSprite(col) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(.1, col);
    gr.addColorStop(.32, hexA(col, .32));
    gr.addColorStop(1, hexA(col, 0));
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return c;
  }

  // ---------- markup ----------
  function lasersHTML() {
    const L = [
      ["l", -64, C.lime, 9], ["l", -46, C.cyan, 11], ["l", -30, C.violet, 8], ["l", -15, C.lime, 12], ["l", 4, C.pink, 10],
      ["r", 64, C.lime, 10], ["r", 46, C.cyan, 8], ["r", 30, C.violet, 12], ["r", 15, C.lime, 9], ["r", -4, C.pink, 11]
    ];
    return `<i class="df-beam df-beam-l"></i><i class="df-beam df-beam-r"></i>` +
      L.map(([side, r, c, d], i) => `<i class="df-laser df-laser-${side}" style="--r:${r}deg;--c:${c};--dur:${d}s;--del:${-i * 1.3}s"></i>`).join("");
  }

  function trioHTML() {
    const icons = {
      sip: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 10h28c0 9-6 15-14 15S10 19 10 10Z"/><path d="M24 25v13M16 40h16"/><path d="M13 15h22" opacity=".5"/><circle cx="33" cy="6" r="2.2"/></svg>`,
      dine: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="12" opacity=".45"/><circle cx="18" cy="20" r="3.6"/><circle cx="29" cy="18.5" r="3.2"/><circle cx="27" cy="29" r="4"/></svg>`,
      dance: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2v8"/><circle cx="24" cy="24" r="14"/><path d="M10 24h28M24 10c-6 8-6 20 0 28M24 10c6 8 6 20 0 28M13 16h22M13 32h22"/><path d="M41 8l1.2 2.8L45 12l-2.8 1.2L41 16l-1.2-2.8L37 12l2.8-1.2Z" class="df-ico-fill"/></svg>`
    };
    const items = [
      ["sip", "Sip", "Raise a glass as the forest begins to glow.", C.cyan],
      ["dine", "Dine", "Gather round and feast beneath the canopy.", C.pink],
      ["dance", "Dance", "Then the floor lights up, and we dance till midnight.", C.lime]
    ];
    return items.map(([k, t, line, c], i) => `
      <li class="df-card" data-reveal style="--d:${i * 140}ms;--c:${c}">
        <span class="df-card-num">0${i + 1}</span>
        <span class="df-card-ico">${icons[k]}</span>
        <h4 class="df-card-title">${t}</h4>
        <p class="df-card-line">${line}</p>
      </li>`).join("");
  }

  function floorHTML(phone) {
    const R = rng(2027), cols = 16, rows = 8, cs = [C.lime, C.cyan, C.violet, C.pink, C.mint];
    let t = "";
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const lit = R() < .42;
      t += lit ? `<i style="--c:${cs[(R() * cs.length) | 0]};--o:${f(.35 + R() * .6)};--dl:${f(-R() * 8)}s" class="df-lit"></i>` : "<i></i>";
    }
    return t;
  }

  const fact = (label, value) => `<div class="df-fact"><dt>${label}</dt><dd>${value}</dd></div>`;
  const chip = text => `<span class="tba df-tba">${esc(text)}</span>`;

  // ---------- state ----------
  let root, hero, layers = [], canvas, ctx, sprites, flies = [], raf = 0, active = false, t0 = 0, lastY = null;
  let size = { W: 0, H: 0 }, dpr = 1, ro, resizeTimer = 0, DMref;

  function layout() {
    if (!hero || !hero.clientWidth) return;
    const W = hero.clientWidth, H = hero.clientHeight;
    if (Math.abs(W - size.W) < 2 && Math.abs(H - size.H) < 60 && size.built) return;
    const art = buildForest(hero);
    for (const k of ["far", "mid", "front"]) {
      const s = root.querySelector(`.df-${k}`);
      s.setAttribute("viewBox", art.vb);
      s.innerHTML = art[k];
    }
    size = { W, H, built: true };
    // fireflies
    const phone = W < 700;
    dpr = Math.min(2, window.devicePixelRatio || 1, phone ? 1.5 : 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const R = rng(4242), n = phone ? 30 : 70;
    flies = [];
    for (let i = 0; i < n; i++) {
      flies.push({
        x: R() * W, y: H * (.22 + Math.pow(R(), .7) * .72), r: (phone ? 5 : 6) + R() * (phone ? 9 : 12),
        s: (R() * sprites.length) | 0, ph: R() * 6.28, w: .45 + R() * .9,
        vx: (R() - .5) * 10, ax: 10 + R() * 26, ay: 8 + R() * 22, fw: .12 + R() * .25, ph2: R() * 6.28
      });
    }
    draw(DMref && DMref.reducedMotion ? 2.2 : (performance.now() - t0) / 1000);
  }

  function draw(t) {
    if (!ctx) return;
    const { W, H } = size;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for (const p of flies) {
      let x = (p.x + p.vx * t + Math.sin(t * p.fw + p.ph) * p.ax) % (W + 40);
      if (x < -20) x += W + 40;
      const y = p.y + Math.sin(t * p.fw * 1.3 + p.ph2) * p.ay;
      const k = .5 + .5 * Math.sin(t * p.w + p.ph);
      ctx.globalAlpha = .22 + .78 * k * k;
      const s = p.r * (.85 + .3 * k);
      ctx.drawImage(sprites[p.s], x - s, y - s, s * 2, s * 2);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function parallax() {
    const r = hero.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const off = Math.max(-size.H * .6, Math.min(size.H, -r.top));
    for (const [el, d] of layers) el.style.transform = `translate3d(0,${f(off * d)}px,0)`;
  }

  function loop(now) {
    raf = 0;
    if (!active || document.hidden) return;
    draw((now - t0) / 1000);
    if (scrollY !== lastY) { lastY = scrollY; parallax(); }
    raf = requestAnimationFrame(loop);
  }
  function start() {
    if (raf || DMref.reducedMotion || document.hidden) return;
    raf = requestAnimationFrame(loop);
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

  DM.registerEvent(ID, {
    render(el, DM) {
      DMref = DM;
      const e = DM.data.eventById[ID];
      root = el;
      el.classList.add("df-world");
      const nameParts = e.name.split(":");
      const venue = isTBA(e.venue) ? chip("To be announced") : esc(e.venue);
      const dress = e.dressCode ? esc(e.dressCode) : chip("To be announced");
      el.innerHTML = `
        <div class="df-hero">
          <div class="df-sky" aria-hidden="true"></div>
          <svg class="df-art df-far" data-depth=".16" aria-hidden="true" focusable="false" preserveAspectRatio="none"></svg>
          <div class="df-moon-wrap" data-depth=".3" aria-hidden="true">${moonSVG()}</div>
          <div class="df-lasers" data-depth=".05" aria-hidden="true">${lasersHTML()}</div>
          <div class="df-fog" aria-hidden="true"><i></i><i></i><i></i></div>
          <svg class="df-art df-mid" data-depth=".05" aria-hidden="true" focusable="false" preserveAspectRatio="none"></svg>
          <div class="df-stage" aria-hidden="true"></div>
          <svg class="df-art df-front" aria-hidden="true" focusable="false" preserveAspectRatio="none"></svg>
          <canvas class="df-flies" aria-hidden="true"></canvas>

          <div class="df-copy">
            <p class="df-eyebrow" data-reveal="fade">The grand finale · ${esc(e.kind)}</p>
            <h2 class="df-title" aria-label="${esc(e.name)}">
              <span class="df-dm" data-reveal>${esc(nameParts[0]).replace("&amp;", '<span class="df-dm-amp">&amp;</span>')}<span class="df-colon">:</span></span>
              <span class="df-beats" aria-hidden="true">
                <span class="df-beat df-b1" data-reveal style="--d:150ms">Sip,</span>
                <span class="df-beat df-b2" data-reveal style="--d:330ms">Dine</span>
                <span class="df-beat df-b3" data-reveal style="--d:510ms"><span class="df-amp">&amp;</span> Dance</span>
              </span>
            </h2>
            <p class="df-when" data-reveal style="--d:650ms">
              <span class="df-when-day">${esc(e.day)}, ${esc(e.date)}</span>
              <span class="df-when-time">${esc(e.time)}</span>
            </p>
            <p class="df-mood" data-reveal style="--d:760ms">The sun sets, the forest wakes, and the dance floor is ours until midnight.</p>
            <div class="df-ctas" data-reveal style="--d:860ms">
              <button type="button" class="btn df-btn df-to-details">The night at a glance</button>
            </div>
          </div>
        </div>

        <section class="df-details" aria-label="${esc(e.short)}: details">
          <div class="df-details-in">
            <header class="df-dh" data-reveal>
              <p class="df-eyebrow">The night at a glance</p>
              <h3 class="df-dh-title">Four hours, one glowing forest, <em>every</em> move you’ve got.</h3>
            </header>
            <dl class="df-facts" data-reveal style="--d:120ms">
              ${fact("Occasion", esc(e.kind))}
              ${fact("Date", `${esc(e.day)}<br>${esc(e.date)}`)}
              ${fact("Time", esc(e.time).replace(" – ", "<span class='df-dash'> – </span>"))}
              ${fact("Venue", venue)}
              ${fact("Dress code", dress)}
            </dl>
            ${e.details ? `<p class="df-extra" data-reveal>${esc(e.details)}</p>` : ""}
            <ol class="df-trio">${trioHTML()}</ol>
            <p class="df-sign" data-reveal>See you on the dance floor</p>
          </div>
          <div class="df-floor" aria-hidden="true"><div class="df-floor-grid">${floorHTML()}</div></div>
        </section>`;

      hero = el.querySelector(".df-hero");
      canvas = el.querySelector(".df-flies");
      ctx = canvas.getContext("2d");
      sprites = [C.lime, C.gold, C.mint, C.cyan, C.lime, C.violet].map(makeSprite);
      layers = Array.from(el.querySelectorAll("[data-depth]")).map(n => [n, parseFloat(n.dataset.depth)]);
      t0 = performance.now();

      el.querySelector(".df-to-details").addEventListener("click", () =>
        el.querySelector(".df-details").scrollIntoView({ behavior: DM.reducedMotion ? "auto" : "smooth", block: "start" }));

      if ("ResizeObserver" in window) {
        ro = new ResizeObserver(() => { clearTimeout(resizeTimer); resizeTimer = setTimeout(layout, size.built ? 180 : 0); });
        ro.observe(hero);
      } else {
        addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(layout, 180); });
      }
      requestAnimationFrame(layout);

      document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else if (active) start(); });
    },
    enter(el) {
      active = true;
      el.classList.add("df-on");
      lastY = null;
      start();
    },
    leave(el) {
      active = false;
      el.classList.remove("df-on");
      stop();
    }
  });
})();
