/* D&M Mehfil Night: "Sufi night" world.
 * A candlelit mehfil seen through a carved jharokha: starfield sky, hanging lanterns,
 * an abstract whirling form, a low dinner table ringed with floor cushions, rising embers and drifting rose petals.
 * Two canvases (stars behind the arch, motes in front); everything else is SVG + CSS.
 * Motion runs only between enter() and leave(), and only while the tab is visible.
 */
(function () {
  "use strict";

  const ID = "mehfil";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const isTBA = s => !s || /to be announced|tba/i.test(s);

  // deterministic PRNG so the reduced-motion / screenshot frame is always the same
  function rng(seed) {
    let t = seed >>> 0;
    return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
  }

  // ---------- art ----------
  let uid = 0;
  function lantern(kind) {
    const i = ++uid;
    // kind 0: tall Mughal lantern; kind 1: round Moroccan lantern
    const body = kind === 0
      ? `<path d="M30 40 L50 34 L70 40 L76 92 L50 104 L24 92 Z" fill="url(#mhLg${i})"/>
         <path d="M30 40 L50 34 L70 40 L76 92 L50 104 L24 92 Z" fill="none" stroke="#e7b75a" stroke-width="1.6"/>
         <path d="M50 34 V104 M37 38 L34 97 M63 38 L66 97" stroke="#7a4a18" stroke-width="1.6" opacity=".9"/>
         <g fill="#2a1430" opacity=".55">
           <path d="M42 50 q8 -9 16 0 v12 h-16z"/><path d="M42 72 q8 -9 16 0 v12 h-16z"/>
         </g>`
      : `<ellipse cx="50" cy="70" rx="27" ry="31" fill="url(#mhLg${i})"/>
         <ellipse cx="50" cy="70" rx="27" ry="31" fill="none" stroke="#e7b75a" stroke-width="1.6"/>
         <g fill="none" stroke="#6b3d16" stroke-width="1.5" opacity=".85">
           <ellipse cx="50" cy="70" rx="13" ry="31"/><path d="M23 70 H77 M27 55 H73 M27 85 H73"/>
         </g>
         <g fill="#2a1430" opacity=".45"><circle cx="50" cy="62" r="3"/><circle cx="38" cy="70" r="2.4"/><circle cx="62" cy="70" r="2.4"/><circle cx="50" cy="78" r="3"/></g>`;
    return `<svg viewBox="0 0 100 140" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="mhLg${i}" cx="50%" cy="55%" r="60%">
          <stop offset="0" stop-color="#fff2c4"/><stop offset=".35" stop-color="#ffc35a"/>
          <stop offset=".75" stop-color="#d9731f"/><stop offset="1" stop-color="#7c3410"/>
        </radialGradient>
      </defs>
      <circle cx="50" cy="70" r="48" fill="url(#mhGlow)" opacity=".9"/>
      <path d="M50 0 V18" stroke="#c99a45" stroke-width="1.4"/>
      <circle cx="50" cy="20" r="3" fill="none" stroke="#e7b75a" stroke-width="1.4"/>
      <path d="M36 ${kind ? 42 : 40} Q50 18 64 ${kind ? 42 : 40} Z" fill="#b8842f" stroke="#f0c975" stroke-width="1.2"/>
      <path d="M50 23 v4" stroke="#f0c975" stroke-width="2"/>
      ${body}
      <path d="M38 ${kind ? 99 : 102} Q50 ${kind ? 110 : 114} 62 ${kind ? 99 : 102} Z" fill="#b8842f" stroke="#f0c975" stroke-width="1.2"/>
      <path d="M50 ${kind ? 108 : 112} V126" stroke="#c99a45" stroke-width="1.4"/>
      <path d="M46 126 L50 138 L54 126 Z" fill="#c2416b"/>
    </svg>`;
  }

  // A low dinner table (chowki) on a dhurrie, ringed with floor cushions: an intimate baithak dinner.
  // Drawn on a 1000x200 stage; the SVG slices from the centre so phones keep the table and crop the sides.
  function dinnerTable() {
    const cushion = (x, y, w, h, fill, trim) => `
      <g transform="translate(${x} ${y})">
        <ellipse cx="0" cy="${h * .52}" rx="${w * .56}" ry="${h * .16}" fill="#0c0412" opacity=".55"/>
        <path d="M${-w / 2} ${-h * .3} Q0 ${-h * .52} ${w / 2} ${-h * .3} Q${w * .56} ${h * .1} ${w / 2} ${h * .42} Q0 ${h * .58} ${-w / 2} ${h * .42} Q${-w * .56} ${h * .1} ${-w / 2} ${-h * .3}Z" fill="${fill}"/>
        <path d="M${-w / 2} ${-h * .3} Q0 ${-h * .52} ${w / 2} ${-h * .3} Q0 ${-h * .1} ${-w / 2} ${-h * .3}Z" fill="#fff" opacity=".14"/>
        <path d="M${-w * .36} ${h * .06} Q0 ${-h * .04} ${w * .36} ${h * .06}" stroke="${trim}" stroke-width="2.2" fill="none" stroke-dasharray="1 5" stroke-linecap="round"/>
        <rect x="${-w * .12}" y="${-h * .02}" width="${w * .24}" height="${h * .18}" rx="3" fill="none" stroke="${trim}" stroke-width="1.4" opacity=".8"/>
        ${[[-1, -.3], [1, -.3], [-1, .42], [1, .42]].map(([sx, sy]) => `<g transform="translate(${sx * w / 2} ${sy * h})"><circle r="3" fill="${trim}"/><path d="M0 2 l${sx * 3} 9 l${-sx * 4} 0z" fill="${trim}"/></g>`).join("")}
      </g>`;
    const bolster = (x, y, len, fill, trim) => `
      <g transform="translate(${x} ${y})">
        <ellipse cx="0" cy="${len * .2}" rx="${len * .55}" ry="5" fill="#0c0412" opacity=".5"/>
        <rect x="${-len / 2}" y="-11" width="${len}" height="24" rx="12" fill="${fill}"/>
        <rect x="${-len / 2}" y="-11" width="${len}" height="8" rx="4" fill="#fff" opacity=".12"/>
        ${[-.3, 0, .3].map(f => `<rect x="${f * len - 2}" y="-11" width="4" height="24" fill="${trim}" opacity=".85"/>`).join("")}
        <ellipse cx="${-len / 2 + 3}" cy="1" rx="5" ry="12" fill="${trim}"/><ellipse cx="${len / 2 - 3}" cy="1" rx="5" ry="12" fill="${trim}"/>
      </g>`;
    const thali = (x, y, r) => `
      <g transform="translate(${x} ${y})">
        <ellipse rx="${r}" ry="${r * .22}" fill="url(#mhBrass)"/>
        <ellipse rx="${r * .8}" ry="${r * .17}" fill="none" stroke="#fff1c8" stroke-width=".8" opacity=".55"/>
        <ellipse cx="${-r * .38}" cy="${-r * .04}" rx="${r * .2}" ry="${r * .07}" fill="#c98a2c"/><ellipse cx="${-r * .38}" cy="${-r * .07}" rx="${r * .15}" ry="${r * .045}" fill="#e8742c"/>
        <ellipse cx="${r * .05}" cy="${-r * .05}" rx="${r * .2}" ry="${r * .07}" fill="#c98a2c"/><ellipse cx="${r * .05}" cy="${-r * .08}" rx="${r * .15}" ry="${r * .045}" fill="#f5d27a"/>
        <ellipse cx="${r * .46}" cy="${r * .02}" rx="${r * .16}" ry="${r * .05}" fill="#8a3b1a" opacity=".55"/>
      </g>`;
    const glass = x => `<g transform="translate(${x} 106)"><path d="M-4 -14 L4 -14 L3 0 L-3 0Z" fill="#ffe7b8" opacity=".35"/><path d="M-4 -14 L4 -14" stroke="#fff1c8" stroke-width=".8" opacity=".7"/><ellipse cy="0" rx="3.4" ry="1" fill="#f1c56d" opacity=".6"/></g>`;
    const marigolds = [[-11, -30], [0, -36], [11, -30], [-6, -42], [6, -42], [-16, -38], [16, -38], [0, -48]]
      .map(([dx, dy], i) => `<circle cx="${dx}" cy="${dy}" r="${6 - (i % 3)}" fill="${["#ffb400", "#ff7a1a", "#ffc93c"][i % 3]}"/>`).join("");
    const rugStripes = [0, 1, 2, 3].map(i => {
      const y = 152 + i * 12, inset = 100 - i * 22;
      return `<path d="M${inset} ${y} L${1000 - inset} ${y}" stroke="${i % 2 ? "#d9557e" : "#f1c56d"}" stroke-width="${i % 2 ? 1.2 : 2}" opacity=".5" stroke-dasharray="${i % 2 ? "2 6" : "14 6"}"/>`;
    }).join("");
    return `<svg class="mh-table" viewBox="0 0 1000 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="mhBrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c8"/><stop offset=".45" stop-color="#e9b24f"/><stop offset="1" stop-color="#9a6420"/></linearGradient>
        <linearGradient id="mhWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a3a1e"/><stop offset="1" stop-color="#3a160e"/></linearGradient>
        <linearGradient id="mhRug" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1640"/><stop offset="1" stop-color="#22092a"/></linearGradient>
        <radialGradient id="mhTableGlow"><stop offset="0" stop-color="#ffc061" stop-opacity=".45"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="500" cy="108" rx="380" ry="70" fill="url(#mhTableGlow)"/>
      <path d="M150 140 L850 140 L1000 200 L0 200Z" fill="url(#mhRug)"/>
      <path d="M150 140 L850 140" stroke="#f1c56d" stroke-width="1.5" opacity=".6"/>
      ${rugStripes}
      <!-- back row: cushions peeking from behind the table -->
      ${cushion(300, 100, 70, 34, "#5b2a6e", "#f1c56d")}${cushion(420, 96, 64, 30, "#0f7f7a", "#f1c56d")}${cushion(580, 96, 64, 30, "#c2185b", "#f1c56d")}${cushion(700, 100, 70, 34, "#d9a43a", "#7a2a10")}
      <!-- the table -->
      <path d="M232 108 L768 108 L800 124 L200 124Z" fill="#8c4524"/>
      <path d="M232 108 L768 108 L772 110 L228 110Z" fill="#c27a45" opacity=".7"/>
      <path d="M200 124 L800 124 L800 138 L200 138Z" fill="url(#mhWood)"/>
      <path d="M208 131 L792 131" stroke="#f1c56d" stroke-width="1" opacity=".55" stroke-dasharray="6 4"/>
      ${[212, 372, 628, 788].map(x => `<path d="M${x - 7} 138 L${x + 7} 138 L${x + 5} 152 L${x - 5} 152Z" fill="#3a160e"/>`).join("")}
      <!-- runner, draping over the front -->
      <path d="M380 108 L620 108 L630 124 L370 124Z" fill="#c2185b"/>
      <path d="M440 124 L560 124 L560 146 L500 154 L440 146Z" fill="#a3124c"/>
      <path d="M440 146 L500 154 L560 146" stroke="#f1c56d" stroke-width="1.6" fill="none"/>
      ${[452, 476, 500, 524, 548].map((x, i) => `<path d="M${x} ${147 + (i === 2 ? 6 : Math.abs(i - 2) * 1.6)} l0 8" stroke="#f1c56d" stroke-width="1.6" stroke-linecap="round"/>`).join("")}
      <path d="M380 108 L620 108 M370 124 L630 124" stroke="#f1c56d" stroke-width="1.2"/>
      <!-- place settings -->
      ${thali(285, 116, 34)}${thali(395, 115, 30)}${thali(605, 115, 30)}${thali(715, 116, 34)}
      ${glass(340)}${glass(452)}${glass(548)}${glass(660)}
      <!-- brass lota with marigolds, centre -->
      <g transform="translate(500 112)">
        <ellipse cy="2" rx="22" ry="4" fill="#0c0412" opacity=".35"/>
        <path d="M-10 -24 Q-20 -14 -16 -4 Q-12 3 0 3 Q12 3 16 -4 Q20 -14 10 -24Z" fill="url(#mhBrass)"/>
        <path d="M-9 -24 L9 -24 L7 -28 L-7 -28Z" fill="#c98a2c"/>
        ${marigolds}
        <path d="M-4 -40 q-10 -6 -16 0 M4 -40 q10 -6 16 0" stroke="#3f8f4a" stroke-width="2" fill="none"/>
      </g>
      <!-- front row: floor cushions and bolsters -->
      ${bolster(70, 168, 90, "#5b2a6e", "#f1c56d")}${cushion(190, 168, 104, 44, "#c2185b", "#f1c56d")}${cushion(330, 176, 96, 40, "#0f7f7a", "#f1c56d")}
      ${cushion(670, 176, 96, 40, "#d9a43a", "#7a2a10")}${cushion(810, 168, 104, 44, "#5b2a6e", "#f1c56d")}${bolster(930, 168, 90, "#c2185b", "#f1c56d")}
    </svg>`;
  }

  // calligraphic flourish (one side); the right side is a mirrored copy
  const flourish = `<svg class="mh-flourish" viewBox="0 0 160 30" aria-hidden="true" focusable="false">
      <path d="M158 15 C130 15 118 4 100 6 C84 8 86 24 98 22 C108 20 104 10 94 12 C70 16 52 26 30 20 C18 17 10 12 2 15" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
      <circle cx="2" cy="15" r="1.8" fill="currentColor"/>
    </svg>`;

  function whirlTier(petals, seed) {
    let g = "";
    for (let k = 0; k < petals; k++) {
      const a = (360 / petals) * k;
      const fill = k % 3 === 0 ? "url(#mhGoreR)" : "url(#mhGoreG)";
      g += `<path transform="rotate(${a.toFixed(2)})" d="M0 0 C 22 -18 40 -58 26 -98 Q 12 -92 2 -99 C 10 -60 6 -24 0 0 Z" fill="${fill}"/>`;
    }
    return `<svg viewBox="-100 -100 200 200" aria-hidden="true" focusable="false"><g style="--s:${seed}">${g}</g>
      <circle r="98" fill="none" stroke="#f1c56d" stroke-width=".7" opacity=".6"/></svg>`;
  }

  // ---------- jharokha arch, built for the scene's real pixel size ----------
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
            u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]];
  }
  // pointed (slightly ogee) arch outline: points from left springing, over the apex, to right springing
  function archPts(cx, a, spring, apex, n) {
    const h = spring - apex;
    const L = [[cx - a, spring], [cx - a, spring - h * .62], [cx - a * .30, apex + h * .26], [cx, apex]];
    const pts = [];
    for (let k = 0; k <= n; k++) pts.push(bez(L[0], L[1], L[2], L[3], k / n));
    for (let k = n - 1; k >= 0; k--) { const p = pts[k]; pts.push([2 * cx - p[0], p[1]]); }
    return pts;
  }
  function archPath(W, H, inset, cusped) {
    const phone = W < 700;
    const cx = W / 2;
    const a = (phone ? W * .44 : Math.min(W * .37, 560)) - inset;
    const apex = (phone ? 74 : 86) + inset * 1.1;
    const spring = apex + Math.min(a * (phone ? 1.0 : .66), H * .34) - inset * .2;
    const n = cusped ? (phone ? 4 : 5) : 24;
    const pts = archPts(cx, a, spring, apex, n);
    let d = `M${cx - a} ${H + 20} L${pts[0][0]} ${pts[0][1]}`;
    for (let k = 1; k < pts.length; k++) {
      const p = pts[k], q = pts[k - 1];
      if (cusped) {
        const r = Math.hypot(p[0] - q[0], p[1] - q[1]) * .56;
        d += ` A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
      } else d += ` L${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    }
    d += ` L${cx + a} ${H + 20} Z`;
    return { d, a, apex, spring, cx };
  }

  function buildWall(svg, W, H) {
    const hole = archPath(W, H, 0, true);
    const mould = archPath(W, H, -14, true);
    const inner = archPath(W, H, 9, true);
    const big = `M-4000 -4000 H${W + 4000} V${H + 4000} H-4000 Z`;
    const capY = hole.spring;
    const capL = hole.cx - hole.a, capR = hole.cx + hole.a;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = `
      <defs>
        <pattern id="mhJali" width="44" height="44" patternUnits="userSpaceOnUse">
          <path d="M22 4 L27 17 L40 22 L27 27 L22 40 L17 27 L4 22 L17 17 Z" fill="none" stroke="#e7b75a" stroke-width="1"/>
          <circle cx="22" cy="22" r="3.2" fill="none" stroke="#e7b75a" stroke-width=".8"/>
          <path d="M0 0 L6 6 M44 0 L38 6 M0 44 L6 38 M44 44 L38 38" stroke="#e7b75a" stroke-width=".8"/>
        </pattern>
        <linearGradient id="mhWallG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#140a22"/><stop offset=".55" stop-color="#1d0d2a"/><stop offset="1" stop-color="#2a1028"/>
        </linearGradient>
        <radialGradient id="mhWallWarm" cx="50%" cy="100%" r="70%">
          <stop offset="0" stop-color="#ff9a3c" stop-opacity=".22"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/>
        </radialGradient>
        <filter id="mhSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
      </defs>
      <path d="${big} ${hole.d}" fill="url(#mhWallG)" fill-rule="evenodd"/>
      <path d="${big} ${hole.d}" fill="url(#mhJali)" fill-rule="evenodd" opacity=".13"/>
      <path d="${big} ${hole.d}" fill="url(#mhWallWarm)" fill-rule="evenodd"/>
      <path d="${hole.d}" fill="none" stroke="#ffb54a" stroke-width="14" opacity=".22" filter="url(#mhSoft)"/>
      <path d="${mould.d}" fill="none" stroke="#b8892b" stroke-width="1.2" opacity=".7"/>
      <path d="${hole.d}" fill="none" stroke="#f1c56d" stroke-width="2.2"/>
      <path d="${inner.d}" fill="none" stroke="#e9c46a" stroke-width=".9" stroke-dasharray="2 5" opacity=".75"/>
      <g fill="#f1c56d">
        <rect x="${capL - 22}" y="${capY}" width="30" height="5" rx="2"/>
        <rect x="${capR - 8}" y="${capY}" width="30" height="5" rx="2"/>
        <path d="M${hole.cx} ${hole.apex - 26} l6 12 l-6 12 l-6 -12z"/>
      </g>`;
    return hole;
  }

  // ---------- render ----------
  function render(el, DM) {
    const e = DM.data.eventById[ID];
    const words = e.short.split(" ");            // ["Mehfil", "Night"]
    const lead = e.name.replace(e.short, "").trim(); // "D&M"
    const [timeLead, timeRest] = String(e.time || "").split(" · ");
    const timeHTML = isTBA(e.time) && !timeRest
      ? `<span class="tba">Time to be announced</span>`
      : `${esc(timeLead)}${timeRest ? ` <span class="tba">${isTBA(timeRest) ? "Time TBA" : esc(timeRest)}</span>` : ""}`;
    const venueHTML = isTBA(e.venue) ? `<span class="tba">Venue to be announced</span>` : esc(e.venue);
    const dressHTML = isTBA(e.dressCode) ? `<span class="tba">To be announced</span>` : esc(e.dressCode);

    const L = [
      { x: 9, len: 150, s: 1.05, k: 1, d: 0, cls: "mh-near" },
      { x: 24, len: 70, s: .62, k: 0, d: 1.4, cls: "mh-far" },
      { x: 37, len: 30, s: .44, k: 1, d: .6, cls: "mh-far mh-desk" },
      { x: 63, len: 40, s: .46, k: 0, d: 2.1, cls: "mh-far mh-desk" },
      { x: 77, len: 92, s: .66, k: 1, d: .9, cls: "mh-far" },
      { x: 91, len: 190, s: 1.1, k: 0, d: 1.8, cls: "mh-near" }
    ];

    el.innerHTML = `
      <svg class="mh-defs" aria-hidden="true" focusable="false" width="0" height="0">
        <defs>
          <radialGradient id="mhGlow"><stop offset="0" stop-color="#ffc061" stop-opacity=".75"/><stop offset=".45" stop-color="#ff8a2a" stop-opacity=".22"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient>
          <linearGradient id="mhFlame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7a1a"/><stop offset=".6" stop-color="#ffc35a"/><stop offset="1" stop-color="#fff2c4" stop-opacity=".6"/></linearGradient>
          <radialGradient id="mhGoreG" cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse"><stop offset=".15" stop-color="#e9c46a" stop-opacity="0"/><stop offset=".8" stop-color="#e9c46a" stop-opacity=".42"/><stop offset="1" stop-color="#fff0c2" stop-opacity=".8"/></radialGradient>
          <radialGradient id="mhGoreR" cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse"><stop offset=".15" stop-color="#c2416b" stop-opacity="0"/><stop offset=".8" stop-color="#d9557e" stop-opacity=".45"/><stop offset="1" stop-color="#ffb3c4" stop-opacity=".8"/></radialGradient>
        </defs>
      </svg>

      <div class="mh-scene">
        <div class="mh-sky mh-par" style="--k:.32"><canvas class="mh-stars"></canvas></div>
        <div class="mh-whirl mh-par" style="--k:.12" aria-hidden="true">
          <div class="mh-column"></div>
          <div class="mh-tier mh-t3">${whirlTier(16, 3)}</div>
          <div class="mh-tier mh-t2">${whirlTier(20, 2)}</div>
          <div class="mh-tier mh-t1">${whirlTier(26, 1)}</div>
          <div class="mh-whirl-glow"></div>
        </div>
        <svg class="mh-wall" aria-hidden="true" focusable="false" preserveAspectRatio="none"></svg>
        <div class="mh-lanterns mh-par" style="--k:-.06" aria-hidden="true">
          ${L.map(l => `<div class="mh-lantern ${l.cls}" style="--x:${l.x}%;--len:${l.len}px;--s:${l.s};--delay:-${l.d}s"><i class="mh-chain"></i>${lantern(l.k)}</div>`).join("")}
        </div>
        <canvas class="mh-motes" aria-hidden="true"></canvas>
        <div class="mh-floor" aria-hidden="true">
          ${dinnerTable()}
        </div>

        <header class="mh-hero">
          <p class="mh-kicker" data-reveal="fade"><span>${esc(e.kind)}</span><i aria-hidden="true">◆</i><span>${esc(e.day)} Night</span></p>
          <div class="mh-urdu" data-reveal="fade" style="--d:120ms">
            ${flourish}<span lang="sa" title="atithi devo bhava: the guest is akin to God (Taittiriya Upanishad)">अतिथिदेवो भव</span>${flourish.replace('class="mh-flourish"', 'class="mh-flourish mh-flip"')}
          </div>
          <p class="mh-gloss" data-reveal="fade" style="--d:160ms"><i>atithi devo bhava</i> · the guest is divine</p>
          <h2 class="mh-title" data-reveal style="--d:200ms">
            ${lead ? `<span class="mh-t-lead">${esc(lead)}</span>` : ""}
            <span class="mh-t-main"><span class="mh-t-script">${esc(words[0])}</span> <span class="mh-t-serif">${esc(words.slice(1).join(" "))}</span></span>
          </h2>
          <p class="mh-mood" data-reveal style="--d:320ms">An intimate evening of good food, close company &amp; perhaps a song or two.</p>
          <ul class="mh-strip" data-reveal style="--d:420ms" aria-label="At a glance">
            <li><span class="mh-lbl">When</span><span class="mh-val">${esc(e.day)}, ${esc(e.date)}</span></li>
            <li><span class="mh-lbl">Time</span><span class="mh-val">${timeHTML}</span></li>
            <li><span class="mh-lbl">Where</span><span class="mh-val">${venueHTML}</span></li>
          </ul>
          <a class="mh-more" href="#mh-details" data-reveal="fade" style="--d:520ms"><span>The evening</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 8 L10 13 L15 8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></a>
        </header>
      </div>

      <section class="mh-details" id="mh-details" aria-labelledby="mh-details-title">
        <div class="mh-details-in">
          <p class="eyebrow mh-eyebrow" data-reveal>${esc(e.kind)}</p>
          <h3 id="mh-details-title" class="mh-dtitle" data-reveal style="--d:80ms">Gather round the <em>table</em></h3>
          <p class="mh-dlede" data-reveal style="--d:140ms">The celebrations begin with an intimate welcome dinner: good food, old friends and new, and maybe a song or two.</p>
          <ul class="mh-cards">
            <li class="mh-card" data-reveal style="--d:0ms"><span class="mh-card-ico" aria-hidden="true">${icon("moon")}</span><span class="mh-lbl">Day &amp; date</span><span class="mh-card-val">${esc(e.day)}<br>${esc(e.date)}</span></li>
            <li class="mh-card" data-reveal style="--d:90ms"><span class="mh-card-ico" aria-hidden="true">${icon("moon")}</span><span class="mh-lbl">Time</span><span class="mh-card-val">${timeHTML}</span></li>
            <li class="mh-card" data-reveal style="--d:180ms"><span class="mh-card-ico" aria-hidden="true">${icon("arch")}</span><span class="mh-lbl">Venue</span><span class="mh-card-val">${venueHTML}</span></li>
            <li class="mh-card" data-reveal style="--d:270ms"><span class="mh-card-ico" aria-hidden="true">${icon("petal")}</span><span class="mh-lbl">Dress code</span><span class="mh-card-val">${dressHTML}</span></li>
          </ul>
          ${e.details ? `<p class="mh-extra" data-reveal>${esc(e.details)}</p>` : ""}
          <p class="mh-sign" data-reveal>where the night is long &amp; the hearts are full</p>
        </div>
      </section>`;

    const st = el._mh = {
      el, DM,
      scene: el.querySelector(".mh-scene"),
      wall: el.querySelector(".mh-wall"),
      stars: el.querySelector(".mh-stars"),
      motes: el.querySelector(".mh-motes"),
      pars: Array.from(el.querySelectorAll(".mh-par")),
      live: false, raf: 0, W: 0, H: 0, t0: 0
    };
    el.querySelector(".mh-more").addEventListener("click", ev => {
      ev.preventDefault();
      el.querySelector("#mh-details").scrollIntoView({ behavior: DM.reducedMotion ? "auto" : "smooth", block: "start" });
    });

    const ro = "ResizeObserver" in window ? new ResizeObserver(() => layout(st)) : null;
    if (ro) ro.observe(st.scene); else addEventListener("resize", () => layout(st));
    document.addEventListener("visibilitychange", () => { if (st.live) document.hidden ? stop(st) : run(st); });
    requestAnimationFrame(() => layout(st));
  }

  function icon(n) {
    const s = 'fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"';
    const p = {
      moon: `<path d="M16 4l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" ${s}/><circle cx="25" cy="7" r="1.2" fill="currentColor"/><circle cx="7" cy="25" r="1" fill="currentColor"/>`,
      diya: `<path d="M16 5c3 5 3 8 0 10-3-2-3-5 0-10z" ${s}/><path d="M5 18q11-1.5 22 0-3 8-11 8T5 18z" ${s}/>`,
      arch: `<path d="M7 28V15q0-6 9-10 9 4 9 10v13" ${s}/><path d="M11 28V16q0-4 5-7 5 3 5 7v12" ${s}/>`,
      petal: `<path d="M16 27C8 21 8 12 16 5c8 7 8 16 0 22z" ${s}/><path d="M16 27V12" ${s}/>`
    }[n];
    return `<svg viewBox="0 0 32 32">${p}</svg>`;
  }

  // ---------- layout + particles ----------
  function layout(st) {
    const r = st.scene.getBoundingClientRect();
    const W = Math.round(r.width), H = Math.round(r.height);
    if (!W || !H || (W === st.W && H === st.H)) return;
    st.W = W; st.H = H;
    st.phone = W < 700;
    st.arch = buildWall(st.wall, W, H);
    st.dpr = Math.min(window.devicePixelRatio || 1, st.phone ? 1.5 : 2);
    for (const c of [st.stars, st.motes]) {
      c.width = Math.round(W * st.dpr); c.height = Math.round(H * st.dpr);
      c.style.width = W + "px"; c.style.height = H + "px";
    }
    seed(st);
    draw(st, 0);
  }

  function seed(st) {
    const R = rng(7011927), { W, H, phone } = st;
    const area = W * H / (1440 * 900);
    const nStars = Math.round(Math.min(phone ? 170 : 340, 300 * area + 80));
    st.starList = Array.from({ length: nStars }, () => {
      // denser along a soft diagonal band, like a faint galaxy
      let x = R() * W, y = R() * H * .78;
      if (R() < .45) { const t = R(); x = t * W; y = (H * .08 + t * H * .32) + (R() - .5) * H * .18; }
      return { x, y, r: R() < .06 ? 1.5 + R() : .4 + R() * .9, a: .35 + R() * .6, f: .4 + R() * 1.6, p: R() * 6.28, warm: R() < .25 };
    });
    // warm motes rise from the table glow; petals fall from the sky
    st.embers = Array.from({ length: phone ? 26 : 56 }, () => ({
      x: R() * W, y: H * (.25 + R() * .75), v: 8 + R() * 18, r: 1 + R() * 2.4, w: R() * 6.28, a: .4 + R() * .6
    }));
    st.petals = Array.from({ length: phone ? 9 : 18 }, () => ({
      x: R() * W, y: R() * H, v: 10 + R() * 14, s: 5 + R() * 6, rot: R() * 6.28, vr: (R() - .5) * 1.2, w: R() * 6.28, hue: R()
    }));
    // pre-render an ember glow sprite
    const g = document.createElement("canvas"); g.width = g.height = 64;
    const gc = g.getContext("2d"), rg = gc.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, "rgba(255,240,200,1)"); rg.addColorStop(.18, "rgba(255,190,90,.9)");
    rg.addColorStop(.5, "rgba(255,130,40,.25)"); rg.addColorStop(1, "rgba(255,120,40,0)");
    gc.fillStyle = rg; gc.fillRect(0, 0, 64, 64);
    st.sprite = g;
  }

  function draw(st, t) {
    const { W, H, dpr } = st;
    if (!W) return;
    const s = st.stars.getContext("2d");
    s.setTransform(dpr, 0, 0, dpr, 0, 0);
    s.clearRect(0, 0, W, H);
    for (const p of st.starList) {
      const tw = t ? .55 + .45 * Math.sin(p.p + t * p.f) : .8 + .2 * Math.sin(p.p);
      s.globalAlpha = p.a * tw;
      s.fillStyle = p.warm ? "#ffd9a0" : "#f4eeff";
      s.beginPath(); s.arc(p.x, p.y, p.r, 0, 6.283); s.fill();
      if (p.r > 1.5) {
        s.globalAlpha = p.a * tw * .35;
        s.fillRect(p.x - p.r * 3, p.y - .35, p.r * 6, .7); s.fillRect(p.x - .35, p.y - p.r * 3, .7, p.r * 6);
      }
    }
    s.globalAlpha = 1;

    const m = st.motes.getContext("2d");
    m.setTransform(dpr, 0, 0, dpr, 0, 0);
    m.clearRect(0, 0, W, H);
    m.globalCompositeOperation = "lighter";
    for (const p of st.embers) {
      const life = (p.y / H);                        // fade as they rise
      const fl = .75 + .25 * Math.sin(t * 6 + p.w * 3);
      m.globalAlpha = Math.max(0, Math.min(1, (life - .15) * 1.6)) * p.a * fl;
      const d = p.r * 9;
      m.drawImage(st.sprite, p.x + Math.sin(t * .8 + p.w) * 10 - d / 2, p.y - d / 2, d, d);
    }
    m.globalCompositeOperation = "source-over";
    for (const p of st.petals) {
      m.save();
      m.translate(p.x + Math.sin(t * .5 + p.w) * 24, p.y);
      m.rotate(p.rot + t * p.vr);
      m.scale(1, .55 + .45 * Math.abs(Math.sin(t * .9 + p.w)));
      m.globalAlpha = .85;
      m.fillStyle = p.hue < .55 ? "#c8325e" : p.hue < .85 ? "#e2577f" : "#8e1f45";
      m.beginPath();
      m.moveTo(0, -p.s);
      m.bezierCurveTo(p.s * .95, -p.s * .6, p.s * .7, p.s * .7, 0, p.s);
      m.bezierCurveTo(-p.s * .7, p.s * .7, -p.s * .95, -p.s * .6, 0, -p.s);
      m.fill();
      m.globalAlpha = .35; m.fillStyle = "#ffd0dc";
      m.beginPath(); m.ellipse(-p.s * .2, -p.s * .25, p.s * .22, p.s * .45, .4, 0, 6.283); m.fill();
      m.restore();
    }
    m.globalAlpha = 1;
  }

  function step(st, dt) {
    const { W, H } = st;
    for (const p of st.embers) {
      p.y -= p.v * dt;
      if (p.y < H * .1) { p.y = H * (.86 + Math.random() * .12); p.x = Math.random() * W; }
    }
    for (const p of st.petals) {
      p.y += p.v * dt;
      if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
    }
  }

  function parallax(st) {
    const top = st.scene.getBoundingClientRect().top;
    const y = Math.max(-400, Math.min(900, -top));
    st.el.style.setProperty("--mh-y", y.toFixed(1) + "px");
  }

  function run(st) {
    if (st.raf || st.DM.reducedMotion || document.hidden) return;
    let last = performance.now();
    const loop = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      st.t = (st.t || 0) + dt;
      step(st, dt);
      draw(st, st.t);
      parallax(st);
      st.raf = requestAnimationFrame(loop);
    };
    st.raf = requestAnimationFrame(loop);
  }
  function stop(st) { cancelAnimationFrame(st.raf); st.raf = 0; }

  DM.registerEvent(ID, {
    render,
    enter(el) {
      const st = el._mh; if (!st) return;
      st.live = true;
      layout(st);
      if (!st.DM.reducedMotion) el.classList.add("mh-live");
      run(st);
    },
    leave(el) {
      const st = el._mh; if (!st) return;
      st.live = false;
      el.classList.remove("mh-live");
      stop(st);
    }
  });
})();
