/* Devansh & Mrinalini: opening sequence + home page.
 *
 * Intro timeline (seconds, all CSS animations keyed off --seek so any frame can be frozen):
 *   0.3  a single marigold spark      1.0  the mandala draws itself in neon strokes
 *   3.2  lasers sweep                 3.6  four visual "beats" (120 bpm)
 *   4.8  names write in               6.2  toran and jharokha gate appear on the doors
 *   7.2  everything rushes forward    7.6  hand-off: the gate doors open onto the home page
 * Debug: ?introframe=4.5 freezes the intro at 4.5 s (values > 7.6 freeze the doors mid-open).
 * No sound, ever.
 */
(function () {
  "use strict";

  const qs = new URLSearchParams(location.search);
  const HANDOFF = 7.6;          // s: doors start opening
  const DOORS = 1.4;            // s: door opening duration

  const r1 = n => Math.round(n * 10) / 10;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const polar = (r, deg) => { const a = deg * Math.PI / 180; return [r1(r * Math.sin(a)), r1(-r * Math.cos(a))]; };

  // ---------------------------------------------------------------- art: mandala
  function petal(a, b, w) {
    const h = b - a;
    return `M0 ${-a}C${w} ${r1(-(a + h * .3))} ${r1(w * .55)} ${r1(-(a + h * .82))} 0 ${-b}C${r1(-w * .55)} ${r1(-(a + h * .82))} ${-w} ${r1(-(a + h * .3))} 0 ${-a}Z`;
  }
  function ring(n, off, fn) { let s = ""; for (let i = 0; i < n; i++) s += fn(i * 360 / n + off, i); return s; }
  const P = (d, a) => `<path class="hm-s" pathLength="1" d="${d}" transform="rotate(${r1(a)})"/>`;
  const C = r => `<circle class="hm-s" pathLength="1" r="${r}" transform="rotate(-90)"/>`;

  function mandala() {
    const g = (n, d, body) => `<g class="hm-m hm-m${n}" style="--d:${d}s">${body}</g>`;
    const arch = a => {
      const [x1, y1] = polar(126, a - 15), [x2, y2] = polar(126, a + 15);
      const [c1x, c1y] = polar(160, a - 11), [c2x, c2y] = polar(160, a + 11);
      return `<path class="hm-s" pathLength="1" d="M${x1} ${y1}C${c1x} ${c1y} ${c2x} ${c2y} ${x2} ${y2}"/>`;
    };
    const ray = a => {
      const [x1, y1] = polar(160, a), [x2, y2] = polar(172, a);
      return `<path class="hm-s" pathLength="1" d="M${x1} ${y1}L${x2} ${y2}"/>`;
    };
    const dot = (r, rad) => a => { const [x, y] = polar(r, a); return `<circle class="hm-dot" cx="${x}" cy="${y}" r="${rad}"/>`; };
    return `<svg class="hm-mandala-svg" viewBox="-200 -200 400 400" aria-hidden="true" focusable="false">` +
      g(1, 1.0, C(12) + ring(8, 0, a => P(petal(16, 50, 17), a))) +
      g(2, 1.25, ring(8, 22.5, a => P(petal(18, 37, 8), a))) +
      g(3, 1.5, C(56) + C(60)) +
      g(4, 1.7, ring(24, 7.5, dot(65, 2.2))) +
      g(5, 1.9, ring(16, 0, a => P(petal(70, 116, 19), a))) +
      g(6, 2.1, ring(16, 11.25, a => P(petal(76, 101, 7), a))) +
      g(7, 2.35, C(122)) +
      g(8, 2.5, ring(12, 15, arch)) +
      g(9, 2.75, ring(24, 0, ray) + ring(24, 0, dot(177, 2.4)) + ring(12, 15, dot(150, 3))) +
      g(10, 3.0, C(184)) +
      g(11, 3.15, ring(48, 3.75, a => P(petal(186, 196, 4), a))) +
      `<circle class="hm-core" r="5"/></svg>`;
  }

  // ---------------------------------------------------------------- art: marigold toran
  function marigold(x, y, R, i) {
    const fill = i % 3 === 1 ? "#ff7a1a" : "#ffb400";
    return `<g transform="translate(${r1(x)} ${r1(y)})"><circle r="${R}" fill="${fill}"/>` +
      `<circle r="${r1(R * .64)}" fill="none" stroke="#b34a00" stroke-width="${r1(R * .16)}" stroke-dasharray="${r1(R * .3)} ${r1(R * .34)}" opacity=".55"/>` +
      `<circle cx="${r1(-R * .3)}" cy="${r1(-R * .32)}" r="${r1(R * .26)}" fill="#fff1b8" opacity=".55"/></g>`;
  }
  // garland swags hanging from y0 across [0, W], with strands at each joint
  function toran(W, y0, R, sag, strand) {
    const swags = Math.max(2, Math.round(W / (R * 50)));
    const sw = W / swags;
    let out = "", k = 0;
    for (let s = 0; s < swags; s++) {
      const x0 = s * sw, x1 = x0 + sw, cx = (x0 + x1) / 2, cy = y0 + sag * 2;
      const n = Math.max(4, Math.round(sw / (R * 1.55)));
      for (let j = 0; j <= n; j++) {
        const t = j / n, u = 1 - t;
        out += marigold(u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y0, R, k++);
      }
    }
    for (let s = 0; s <= swags; s++) {
      const x = s * sw;
      let st = `<path d="M${r1(x)} ${y0}V${r1(y0 + strand * R * 1.7 + R)}" stroke="#e9c46a" stroke-width="1" opacity=".6"/>`;
      for (let j = 1; j <= strand; j++) st += marigold(x, y0 + j * R * 1.7, R * .9, j + s);
      const ly = y0 + strand * R * 1.7 + R * .6;
      st += `<path d="M${r1(x)} ${r1(ly)}c${r1(R * .9)} ${r1(R * 1.2)} ${r1(R * .5)} ${r1(R * 2.6)} 0 ${r1(R * 3.4)}c${r1(-R * .5)} ${r1(-R * .8)} ${r1(-R * .9)} ${r1(-R * 2.2)} 0 ${r1(-R * 3.4)}z" fill="#2fbf71"/>`;
      out += `<g class="hm-sway" style="--sw:${(s % 3) * .7}s">${st}</g>`;
    }
    return out;
  }

  // ---------------------------------------------------------------- art: jharokha gate (two door halves)
  function gateArt(W, H) {
    const cx = W / 2, phone = W < 640;
    const aw = Math.min(W * .86, H * 1.05, 1100), top = H * (phone ? .16 : .17);
    const arch = (w, t) => {
      const l = cx - w / 2, r = cx + w / 2, sp = t + w * .62;
      return `M${r1(l)} ${H}V${r1(sp)}C${r1(l)} ${r1(sp - w * .4)} ${r1(cx - w * .13)} ${r1(t + w * .14)} ${r1(cx)} ${r1(t)}` +
        `C${r1(cx + w * .13)} ${r1(t + w * .14)} ${r1(r)} ${r1(sp - w * .4)} ${r1(r)} ${r1(sp)}V${H}`;
    };
    const l = cx - aw / 2, sp = top + aw * .62;
    const R = phone ? 7 : 9;
    return `<svg class="hm-door-art" viewBox="0 0 ${r1(W)} ${r1(H)}" preserveAspectRatio="none" aria-hidden="true" focusable="false">` +
      `<g class="hm-arch-g" fill="none" stroke="#e9c46a" stroke-linecap="round">` +
      `<path d="${arch(aw, top)}" stroke-width="2.2"/>` +
      `<path d="${arch(aw - 30, top + 22)}" stroke-width="1" opacity=".55"/>` +
      `<path d="${arch(aw + 26, top - 20)}" stroke-width="1" opacity=".35" stroke-dasharray="2 7"/>` +
      `<path d="M${r1(l - 18)} ${r1(sp)}H${r1(l + 18)}M${r1(cx + aw / 2 - 18)} ${r1(sp)}H${r1(cx + aw / 2 + 18)}" stroke-width="3"/>` +
      `<path d="M${r1(cx)} ${r1(top - 6)}V${r1(top - 30)}" stroke-width="1.6"/></g>` +
      `<circle class="hm-arch-g" cx="${r1(cx)}" cy="${r1(top - 38)}" r="6" fill="#ffb400"/>` +
      `<g class="hm-toran-g">${toran(W, -2, R, phone ? 16 : 24, phone ? 3 : 4)}</g></svg>`;
  }
  const doorsMarkup = (W, H) => {
    const art = gateArt(W, H);
    return `<div class="hm-door hm-door-l">${art}</div><div class="hm-door hm-door-r">${art}</div>` +
      `<div class="hm-gate-seam"></div><div class="hm-gate-flash"></div>`;
  };

  // ================================================================ INTRO
  DM.registerIntro({
    play(el, DM, done) {
      const d = DM.data;
      const W = innerWidth, H = innerHeight;
      const frame = qs.has("introframe") ? Math.max(0, parseFloat(qs.get("introframe")) || 0) : null;
      const calm = DM.reducedMotion && frame === null;

      el.innerHTML = `
        <div class="hm-intro${calm ? " hm-intro--calm" : ""}${frame !== null ? " is-frozen" : ""}" style="--seek:${Math.min(frame || 0, HANDOFF)}s">
          ${doorsMarkup(W, H)}
          <div class="hm-intro-lasers" aria-hidden="true">
            ${[0, 1, 2, 3, 4, 5].map(i => `<span class="hm-intro-beam hm-intro-beam${i}"></span>`).join("")}
          </div>
          <div class="hm-intro-pulses" aria-hidden="true">
            ${[0, 1, 2, 3].map(i => `<span class="hm-intro-pulse" style="--b:${3.6 + i * .5}s"></span>`).join("")}
          </div>
          <div class="hm-intro-mwrap" aria-hidden="true"><div class="hm-intro-mbeat"><div class="hm-intro-mandala">${mandala()}</div></div></div>
          <div class="hm-intro-dark" aria-hidden="true"></div>
          <div class="hm-intro-spark" aria-hidden="true"></div>
          <div class="hm-intro-names">
            <p class="hm-intro-eyebrow">${esc(d.dates)}</p>
            <h1 class="hm-intro-script"><span class="hm-intro-n">${esc(d.groom.first)}</span> <span class="hm-intro-amp">&amp;</span> <span class="hm-intro-n">${esc(d.bride.first)}</span></h1>
            <p class="hm-intro-sub">Let the celebrations begin</p>
          </div>
          <button type="button" class="hm-intro-skip">Skip intro <span aria-hidden="true">›</span></button>
        </div>`;

      const stage = el.firstElementChild;
      const skipBtn = stage.querySelector(".hm-intro-skip");
      let finished = false, timer = 0;

      function handoff(mode) {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        document.removeEventListener("keydown", onKey, true);
        const gate = document.createElement("div");
        gate.className = "hm-gate";
        gate.setAttribute("aria-hidden", "true");
        gate.innerHTML = mode === "doors" ? doorsMarkup(innerWidth, innerHeight) : `<div class="hm-gate-veil"></div>`;
        document.body.appendChild(gate);
        done();                                   // core removes #intro and renders home underneath the gate
        if (mode === "doors") {
          requestAnimationFrame(() => requestAnimationFrame(() => gate.classList.add("is-open")));
          setTimeout(() => gate.remove(), DOORS * 1000 + 500);
        } else {
          const a = gate.firstElementChild.animate([{ opacity: 1 }, { opacity: 0 }], { duration: calm ? 700 : 550, easing: "ease-out", fill: "forwards" });
          a.onfinish = () => gate.remove();
          setTimeout(() => gate.remove(), 1500);
        }
      }
      const onKey = e => { if (!["Shift", "Control", "Alt", "Meta"].includes(e.key)) { e.preventDefault(); handoff("fade"); } };

      // frozen debug frame: no timers; past the hand-off, show the doors mid-opening over the real home page
      if (frame !== null) {
        if (frame > HANDOFF) {
          finished = true;
          const gate = document.createElement("div");
          gate.className = "hm-gate is-frozen";
          gate.style.setProperty("--p", Math.min(1, (frame - HANDOFF) / DOORS).toFixed(3));
          gate.innerHTML = doorsMarkup(W, H);
          document.body.appendChild(gate);
          done();
        }
        return;
      }

      el.addEventListener("click", () => handoff("fade"));
      document.addEventListener("keydown", onKey, true);
      try { skipBtn.focus({ preventScroll: true }); } catch (_) { /* old browsers */ }

      if (calm) {
        stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: "ease-out", fill: "both" });
        timer = setTimeout(() => handoff("fade"), 1000);
      } else {
        timer = setTimeout(() => handoff("doors"), HANDOFF * 1000);
      }
    }
  });

  // ================================================================ HOME
  const WORLDS = {
    mehfil: { tag: "An intimate dinner, velvet indigo and a Sufi-night glow.", art: artMehfil },
    social: { tag: "The dhol, the baraat, the pheras and a long shaadi lunch.", art: artSocial },
    dance:  { tag: "A neon canopy, an electric forest, and the dance floor till late.", art: artDance }
  };

  function tbaOr(text, label) {
    if (text == null || /to be announced/i.test(text)) return `<span class="tba">${label} TBA</span>`;
    return esc(text);
  }
  function timeHTML(t) {
    if (!t) return `<span class="tba">Time TBA</span>`;
    if (/to be announced/i.test(t)) {
      const first = t.split("·")[0].trim();
      return `${first && !/to be announced/i.test(first) ? esc(first) + " " : ""}<span class="tba">Time TBA</span>`;
    }
    return esc(t);
  }

  function artMehfil() {
    const stars = [[30, 30, 1.2], [70, 64, .8], [118, 22, 1.4], [160, 52, .9], [250, 26, 1], [282, 92, .8], [360, 120, 1.2], [372, 30, .9], [24, 120, .9], [96, 108, 1.1], [214, 80, .7], [340, 190, .8], [44, 200, 1]];
    return `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="hm-mf-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0830"/><stop offset=".7" stop-color="#25135a"/><stop offset="1" stop-color="#3a1c5e"/></linearGradient>
        <radialGradient id="hm-mf-win" cx=".5" cy=".75" r=".7"><stop offset="0" stop-color="#ffcf6e" stop-opacity=".75"/><stop offset=".6" stop-color="#e9a43b" stop-opacity=".22"/><stop offset="1" stop-color="#e9a43b" stop-opacity="0"/></radialGradient>
        <pattern id="hm-mf-jaali" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M7 0L14 7L7 14L0 7Z" fill="none" stroke="#e9c46a" stroke-width=".8" opacity=".55"/><circle cx="7" cy="7" r="1.2" fill="#e9c46a" opacity=".6"/></pattern>
        <clipPath id="hm-mf-arch"><path d="M140 250V140C140 98 172 72 200 52C228 72 260 98 260 140V250Z"/></clipPath>
        <mask id="hm-mf-moon"><rect width="400" height="250" fill="#fff"/><circle cx="330" cy="54" r="24" fill="#000"/></mask>
        <filter id="hm-mf-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="400" height="250" fill="url(#hm-mf-bg)"/>
      ${stars.map(([x, y, r], i) => `<circle class="hm-twinkle" style="--tw:${(i % 5) * .6}s" cx="${x}" cy="${y}" r="${r}" fill="#f6e3ae"/>`).join("")}
      <circle cx="318" cy="62" r="28" fill="#f1d27a" mask="url(#hm-mf-moon)" filter="url(#hm-mf-glow)"/>
      <rect x="120" y="40" width="160" height="210" fill="url(#hm-mf-win)"/>
      <g clip-path="url(#hm-mf-arch)"><rect width="400" height="250" fill="url(#hm-mf-jaali)"/></g>
      <path d="M140 250V140C140 98 172 72 200 52C228 72 260 98 260 140V250" fill="none" stroke="#e9c46a" stroke-width="2.2" filter="url(#hm-mf-glow)"/>
      <path d="M126 250V136C126 90 166 60 200 36C234 60 274 90 274 136V250" fill="none" stroke="#e9c46a" stroke-width="1" opacity=".5"/>
      <circle cx="200" cy="28" r="4" fill="#e9c46a"/>
      ${[[60, 70], [92, 110], [312, 120]].map(([x, len], i) => `<g class="hm-sway" style="--sw:${i * .8}s"><path d="M${x} 0V${len}" stroke="#e9c46a" stroke-width=".8" opacity=".7"/>
        <circle cx="${x}" cy="${len + 14}" r="22" fill="#ffb400" opacity=".18"/>
        <path d="M${x - 8} ${len}h16l4 6v14l-4 8h-16l-4-8v-14z" fill="#ffb400" opacity=".9" filter="url(#hm-mf-glow)"/>
        <path d="M${x - 8} ${len + 6}h16M${x - 8} ${len + 22}h16" stroke="#7a3d00" stroke-width="1" opacity=".6"/></g>`).join("")}
      <path d="M0 250V232Q100 220 200 232T400 232V250Z" fill="#090520" opacity=".85"/>
    </svg>`;
  }

  // D&M Shaadi: a festive mandap with a marigold string, the sacred fire and drifting petals
  function artSocial() {
    let scal = "", petals = "", beads = "";
    const pal = ["#e0218a", "#ff9f1c", "#2e8b57", "#ffc93c"];
    for (let i = 0; i < 6; i++) scal += `<path d="M${70 + i * 43.3} 70 Q${91.6 + i * 43.3} 96 ${113.3 + i * 43.3} 70" fill="none" stroke="${pal[i % 4]}" stroke-width="7" stroke-linecap="round"/>`;
    for (let i = 0; i <= 22; i++) { const x = i * 400 / 22, y = 8 + Math.sin(i / 22 * Math.PI) * 26; beads += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${i % 2 ? 6.5 : 8}" fill="${i % 3 ? "#ff9f1c" : "#ffc93c"}" stroke="#d2600a" stroke-width="1.5"/>`; }
    [[40, 150, 20], [356, 120, -30], [300, 210, 50], [86, 222, 10], [348, 52, 70], [56, 96, -40]].forEach(([x, y, r], i) =>
      petals += `<ellipse cx="${x}" cy="${y}" rx="8" ry="4.5" transform="rotate(${r} ${x} ${y})" fill="${["#e0218a", "#ff9f1c", "#c8102e"][i % 3]}"/>`);
    const pillar = x => `<rect x="${x - 11}" y="70" width="22" height="160" rx="3" fill="#c8102e"/>${[0, 1, 2, 3, 4].map(k => `<rect x="${x - 11}" y="${86 + k * 30}" width="22" height="6" fill="#ffc93c"/>`).join("")}<rect x="${x - 16}" y="62" width="32" height="12" rx="3" fill="#ffc93c"/><rect x="${x - 17}" y="226" width="34" height="12" rx="3" fill="#ffc93c"/>`;
    return `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs><linearGradient id="hm-sd-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd3e4"/><stop offset=".55" stop-color="#fff0d9"/><stop offset="1" stop-color="#ffc98a"/></linearGradient></defs>
      <rect width="400" height="250" fill="url(#hm-sd-bg)"/>
      <path d="M58 70 Q200 10 342 70Z" fill="#c8102e"/><path d="M70 70 Q200 22 330 70" fill="none" stroke="#ffc93c" stroke-width="5"/>
      ${scal}${pillar(70)}${pillar(330)}
      <g transform="translate(200 186)">
        <path d="M0 -70 C20 -46 30 -30 22 -10 C16 4 -16 4 -22 -10 C-30 -30 -10 -42 0 -70Z" fill="#ff7a00"/>
        <path d="M1 -52 C13 -36 18 -24 12 -12 C8 -3 -9 -3 -12 -12 C-16 -24 -6 -33 1 -52Z" fill="#ffc93c"/>
        <path d="M-40 0 H40 L34 14 H-34Z" fill="#c8102e"/><path d="M-34 14 H34 L30 26 H-30Z" fill="#e0218a"/><path d="M-30 26 H30 L27 36 H-27Z" fill="#ffc93c"/>
        <ellipse cx="0" cy="16" rx="78" ry="30" fill="none" stroke="#e0218a" stroke-width="2.5" stroke-dasharray="3 6" stroke-linecap="round"/>
      </g>
      ${beads}${petals}
    </svg>`;
  }

  function artDance() {
    const tree = (x, h, w, col) => {
      let d = `M${x} 250V${250 - h * .25}`;
      for (let k = 0; k < 4; k++) {
        const y = 250 - h * (.25 + k * .2), ww = w * (1 - k * .2);
        d += `M${x - ww} ${r1(y)}L${x} ${r1(y - h * .3)}L${x + ww} ${r1(y)}Z`;
      }
      return `<path d="${d}" fill="#031008" stroke="${col}" stroke-width="1.6" stroke-linejoin="round"/>`;
    };
    const fern = (x, y, rot, s, col) => {
      let d = "M0 0C10 -40 10 -80 0 -120";
      for (let k = 1; k < 9; k++) { const yy = -k * 13, l = 28 - k * 2.5; d += `M${r1(k * .4)} ${yy}q${l * .6} -4 ${l} -14M${r1(k * .4)} ${yy}q${-l * .6} -4 ${-l} -14`; }
      return `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"/>`;
    };
    const flies = [[60, 90], [120, 140], [180, 70], [250, 120], [300, 60], [340, 150], [90, 190], [220, 180], [370, 100], [150, 40]];
    return `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="hm-da-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14062e"/><stop offset=".6" stop-color="#08201a"/><stop offset="1" stop-color="#03120b"/></linearGradient>
        <filter id="hm-da-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.6"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="400" height="250" fill="url(#hm-da-bg)"/>
      <g class="hm-laser-fan" stroke-width="1.4" opacity=".8">
        ${[-62, -40, -18, 6, 30, 54].map((a, i) => { const [x, y] = polar(320, a); return `<path d="M200 250L${r1(200 + x)} ${r1(250 + y)}" stroke="${i % 2 ? "#39ff88" : "#b26bff"}"/>`; }).join("")}
      </g>
      <g filter="url(#hm-da-glow)">
        ${tree(52, 190, 40, "#39ff88")}${tree(118, 140, 30, "#b26bff")}${tree(300, 170, 36, "#39ff88")}${tree(360, 210, 44, "#b26bff")}${tree(250, 110, 24, "#39ff88")}
        ${fern(10, 262, 28, 1.1, "#b26bff")}${fern(392, 262, -30, 1.2, "#39ff88")}
      </g>
      ${flies.map(([x, y], i) => `<circle class="hm-twinkle" style="--tw:${(i % 4) * .5}s" cx="${x}" cy="${y}" r="${i % 3 ? 1.6 : 2.4}" fill="#d9ff6b" filter="url(#hm-da-glow)"/>`).join("")}
    </svg>`;
  }

  function card(e, i) {
    const w = WORLDS[e.id] || { tag: "", art: () => "" };
    return `<a class="hm-card hm-card--${esc(e.id)}" href="#/events/${esc(e.id)}" data-reveal style="--d:${i * 120}ms">
      <div class="hm-card-art">${w.art()}</div>
      <div class="hm-card-body">
        <p class="hm-card-when">${esc(e.day)} · ${esc(e.date)}</p>
        <h3 class="hm-card-name">${esc(e.name)}</h3>
        <p class="hm-card-kind">${esc(e.kind)} <span aria-hidden="true">·</span> <em>${esc(e.vibe)}</em></p>
        <p class="hm-card-tag">${esc(w.tag)}</p>
        <dl class="hm-card-facts">
          <div><dt>Time</dt><dd>${timeHTML(e.time)}</dd></div>
          <div><dt>Venue</dt><dd>${tbaOr(e.venue, "Venue")}</dd></div>
        </dl>
        <span class="hm-card-go">Step inside <span aria-hidden="true">→</span></span>
      </div>
    </a>`;
  }

  // ---------------------------------------------------------------- falling marigold petals (canvas)
  function Petals(canvas, host) {
    const ctx = canvas.getContext("2d");
    const COLS = ["#ffb400", "#ff9a1a", "#ff7a1a", "#ffc93c", "#ff2e88"];
    let w = 0, h = 0, dpr = 1, ps = [], raf = 0, last = 0, running = false;
    const rand = (a, b) => a + Math.random() * (b - a);
    function make(p, top) {
      p.x = rand(0, w); p.y = top ? rand(-h * .2, -10) : rand(-h * .1, h);
      p.s = rand(5, 11) * (w < 640 ? .85 : 1); p.vy = rand(18, 42); p.sw = rand(10, 34);
      p.ph = rand(0, 6.28); p.fs = rand(.6, 1.6); p.rot = rand(0, 6.28); p.vr = rand(-1.2, 1.2);
      p.c = COLS[Math.random() < .12 ? 4 : (Math.random() * 4) | 0]; p.a = rand(.55, .95);
      return p;
    }
    function size() {
      const r = host.getBoundingClientRect();
      dpr = Math.min(2, devicePixelRatio || 1);
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      const n = Math.round(Math.min(38, Math.max(12, w * h / 38000)));
      while (ps.length < n) ps.push(make({}, false));
      ps.length = n;
      draw(0);
    }
    function draw(dt) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        if (dt) {
          p.y += p.vy * dt; p.ph += p.fs * dt; p.rot += p.vr * dt;
          if (p.y > h + 20) make(p, true);
        }
        const x = p.x + Math.sin(p.ph) * p.sw;
        ctx.save();
        ctx.translate(x, p.y); ctx.rotate(p.rot); ctx.scale(Math.cos(p.ph * 1.7) * .8 + .2, 1);
        ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.moveTo(0, -p.s);
        ctx.bezierCurveTo(p.s * .9, -p.s * .6, p.s * .7, p.s * .8, 0, p.s);
        ctx.bezierCurveTo(-p.s * .7, p.s * .8, -p.s * .9, -p.s * .6, 0, -p.s);
        ctx.fill();
        ctx.globalAlpha = p.a * .5; ctx.strokeStyle = "#a33a00"; ctx.lineWidth = .7;
        ctx.beginPath(); ctx.moveTo(0, -p.s * .7); ctx.lineTo(0, p.s * .7); ctx.stroke();
        ctx.restore();
      }
    }
    function tick(t) {
      const dt = last ? Math.min(.05, (t - last) / 1000) : 0;
      last = t; draw(dt);
      raf = requestAnimationFrame(tick);
    }
    return {
      size,
      start() { if (running || DM.reducedMotion) return; running = true; last = 0; raf = requestAnimationFrame(tick); },
      stop() { running = false; cancelAnimationFrame(raf); }
    };
  }

  // ---------------------------------------------------------------- countdown
  function countdown(root) {
    const target = new Date(DM.data.startsAt).getTime();
    const cells = { d: root.querySelector("[data-u=d]"), h: root.querySelector("[data-u=h]"), m: root.querySelector("[data-u=m]"), s: root.querySelector("[data-u=s]") };
    const sr = root.querySelector(".hm-sr");
    let lastMin = -1;
    function update() {
      let ms = target - Date.now();
      if (!isFinite(target)) return;
      if (ms <= 0) {
        root.classList.add("is-live");
        root.querySelector(".hm-count-live").hidden = false;
        root.querySelector(".hm-count-grid").hidden = true;
        return false;
      }
      const s = Math.floor(ms / 1000);
      const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
      for (const k in v) {
        const txt = k === "d" ? String(v[k]) : String(v[k]).padStart(2, "0");
        if (cells[k].textContent !== txt) cells[k].textContent = txt;
      }
      if (v.m !== lastMin) {
        lastMin = v.m;
        sr.textContent = `${v.d} days, ${v.h} hours and ${v.m} minutes to go.`;
      }
      return true;
    }
    let id = 0;
    return {
      start() { if (update() && !id) id = setInterval(update, 1000); },
      stop() { clearInterval(id); id = 0; },
      update
    };
  }

  let petals = null, clock = null, heroObs = null, heroVisible = true, active = false;
  function syncMotion() {
    if (!petals) return;
    if (active && heroVisible && !document.hidden) petals.start(); else petals.stop();
    if (clock) { if (active && !document.hidden) clock.start(); else clock.stop(); }
  }
  document.addEventListener("visibilitychange", syncMotion);

  DM.registerPage("home", {
    render(el, DM) {
      const d = DM.data;
      const B = esc(d.groom.first), G = esc(d.bride.first);
      el.innerHTML = `
      <div class="hm">
        <section class="hm-hero" aria-labelledby="hm-title">
          <div class="hm-hero-bg" aria-hidden="true">
            <div class="hm-hero-glow"></div>
            <div class="hm-hero-lasers"><span></span><span></span><span></span><span></span></div>
            <div class="hm-hero-mandala">${mandala()}</div>
            <canvas class="hm-petals"></canvas>
            <svg class="hm-toran" viewBox="0 0 1440 150" preserveAspectRatio="xMidYMin slice" focusable="false">${toran(1440, -4, 10, 22, 4)}</svg>
          </div>
          <div class="hm-hero-inner">
            <p class="hm-eyebrow"><span class="hm-mono">${esc(d.monogram)}</span> <span class="hm-sep" aria-hidden="true">·</span> ${esc(d.copy.acts)}</p>
            <h1 class="hm-names" id="hm-title"><span class="hm-n">${B}</span><span class="hm-amp">&amp;</span><span class="hm-n">${G}</span></h1>
            <p class="hm-weds"><span>${B} ${esc(d.groom.last)}</span> <em>weds</em> <span>${G} ${esc(d.bride.last)}</span></p>
            <p class="hm-dates"><span class="hm-dot-l"></span>${esc(d.dates)}<span class="hm-dot-r"></span></p>
            <div class="hm-count" role="timer" aria-label="Countdown to the celebrations">
              <p class="hm-sr"></p>
              <div class="hm-count-grid" aria-hidden="true">
                <div class="hm-cell"><b data-u="d">00</b><span>Days</span></div>
                <div class="hm-cell"><b data-u="h">00</b><span>Hours</span></div>
                <div class="hm-cell"><b data-u="m">00</b><span>Minutes</span></div>
                <div class="hm-cell"><b data-u="s">00</b><span>Seconds</span></div>
              </div>
              <p class="hm-count-live" hidden>The celebrations have begun</p>
            </div>
            <div class="hm-ctas">
              <a class="btn" href="#/invitation">Open the invitation</a>
              <a class="btn btn-ghost" href="#/events">See the events</a>
            </div>
          </div>
          <button type="button" class="hm-scroll" aria-label="${esc(d.copy.scrollLabel)}"><span></span></button>
        </section>

        <div class="hm-marquee" aria-hidden="true"><div class="hm-marquee-track">
          ${[0, 1].map(() => `<span>${d.events.map(e => `<i>${esc(e.short)}</i><b>✦</b><i class="hm-o">${esc(e.vibe)}</i><b>✦</b>`).join("")}</span>`).join("")}
        </div></div>

        <section class="hm-worlds" id="hm-worlds" aria-labelledby="hm-worlds-title">
          <div class="hm-head" data-reveal>
            <p class="eyebrow">${esc(d.copy.worldsEyebrow)}</p>
            <h2 class="hm-h2" id="hm-worlds-title">${d.copy.worldsTitle}</h2>
            <p class="hm-lede">${esc(d.copy.worldsLede)}</p>
          </div>
          <div class="hm-cards">${d.events.map(card).join("")}</div>
        </section>

        <section class="hm-invite" aria-labelledby="hm-invite-title">
          <div class="hm-arch" data-reveal="zoom">
            <div class="hm-arch-in">
              <div class="hm-seal" aria-hidden="true"><span>D<em>&amp;</em>M</span></div>
              <p class="eyebrow">With love</p>
              <h2 class="hm-h2" id="hm-invite-title">Your <em>invitation</em> awaits</h2>
              <p class="hm-lede">${B} and ${G} would love for you to be there. Open your invitation to see it all.</p>
              <a class="btn" href="#/invitation">Open the invitation</a>
            </div>
          </div>
          <nav class="hm-links" aria-label="More" data-reveal style="--d:150ms">
            <a href="#/story"><span aria-hidden="true">❦</span>Our Story</a>
            <a href="#/travel"><span aria-hidden="true">✈</span>Travel &amp; Stay</a>
            <a href="#/rsvp"><span aria-hidden="true">♡</span>RSVP</a>
          </nav>
        </section>
      </div>`;

      el.querySelector(".hm-scroll").addEventListener("click", () =>
        el.querySelector("#hm-worlds").scrollIntoView({ behavior: DM.reducedMotion ? "auto" : "smooth", block: "start" }));

      const hero = el.querySelector(".hm-hero");
      petals = Petals(el.querySelector(".hm-petals"), hero);
      clock = countdown(el.querySelector(".hm-count"));
      clock.update();
      requestAnimationFrame(() => petals && petals.size());
      let rt = 0;
      addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (active) petals.size(); }, 150); }, { passive: true });
      if ("IntersectionObserver" in window) {
        heroObs = new IntersectionObserver(en => { heroVisible = en[0].isIntersecting; syncMotion(); });
        heroObs.observe(hero);
      }
    },
    enter(el) {
      active = true;
      if (petals) requestAnimationFrame(() => { petals.size(); syncMotion(); });
    },
    leave() {
      active = false;
      syncMotion();
    }
  });
})();
