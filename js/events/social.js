/* D&M Social: the welcome lunch. "Day-trip rave".
 * A sun-drenched middle act between two night worlds: dawn at the top, a sunglasses sun,
 * truck-art lettering and bunting, a marquee, a winding road with a boarding pass, and a
 * sunset that hands over to the electric forest. Confetti + gulal bursts on a canvas,
 * animated only while this world is in view and the tab is visible. No sound.
 */
(function () {
  "use strict";

  const COLORS = ["#ffd60a", "#ff2e88", "#ff7a1a", "#14c8c0", "#7b2ff7", "#ffffff"];

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isTBA = v => !v || /to be announced|\btba\b|\btbc\b/i.test(String(v));
  const chip = label => `<span class="tba so-tba">${esc(label)}</span>`;

  // ---------- art ----------
  function sunSVG() {
    let rays = "";
    for (let i = 0; i < 16; i++) {
      const a = i * 22.5;
      const long = i % 2 === 0;
      rays += long
        ? `<path d="M-10 -60 Q0 -104 10 -60 Z" fill="${i % 4 === 0 ? "#ff2e88" : "#ff7a1a"}" stroke="#2a0f3a" stroke-width="2.5" stroke-linejoin="round" transform="rotate(${a})"/>`
        : `<path d="M-7 -60 Q0 -86 7 -60 Z" fill="#ffd60a" stroke="#2a0f3a" stroke-width="2.5" stroke-linejoin="round" transform="rotate(${a})"/>`;
    }
    return `
<svg class="so-sun" viewBox="-110 -110 220 220" aria-hidden="true">
  <defs>
    <radialGradient id="so-sun-g" cx="40%" cy="35%" r="70%">
      <stop offset="0" stop-color="#fff9b0"/><stop offset=".55" stop-color="#ffd60a"/><stop offset="1" stop-color="#ffab00"/>
    </radialGradient>
    <linearGradient id="so-lens-g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff2e88"/><stop offset=".5" stop-color="#7b2ff7"/><stop offset="1" stop-color="#14c8c0"/>
    </linearGradient>
  </defs>
  <g class="so-rays">${rays}</g>
  <circle r="62" fill="#ff2e88" stroke="#2a0f3a" stroke-width="3"/>
  <circle r="62" fill="none" stroke="#ffd60a" stroke-width="4" stroke-linecap="round" stroke-dasharray="0 10.5"/>
  <circle r="53" fill="url(#so-sun-g)" stroke="#2a0f3a" stroke-width="3"/>
  <circle cx="-31" cy="14" r="8" fill="#ff6fa8" opacity=".75"/>
  <circle cx="31" cy="14" r="8" fill="#ff6fa8" opacity=".75"/>
  <path d="M-17 15 Q0 38 17 15 Z" fill="#2a0f3a"/>
  <path d="M-8 25 Q0 31 8 25 Q4 21 0 23 Q-4 21 -8 25Z" fill="#ff5c9d"/>
  <g class="so-shades">
    <path d="M-50 -14 L-40 -15 M50 -14 L40 -15" stroke="#2a0f3a" stroke-width="4" stroke-linecap="round"/>
    <path d="M-7 -12 Q0 -17 7 -12" fill="none" stroke="#2a0f3a" stroke-width="4" stroke-linecap="round"/>
    <path d="M-42 -19 H-6 Q-5 3 -22 5 Q-41 5 -42 -19Z" fill="url(#so-lens-g)" stroke="#2a0f3a" stroke-width="4" stroke-linejoin="round"/>
    <path d="M42 -19 H6 Q5 3 22 5 Q41 5 42 -19Z" fill="url(#so-lens-g)" stroke="#2a0f3a" stroke-width="4" stroke-linejoin="round"/>
    <path class="so-glint" d="M-34 -14 L-26 -14 M-36 -8 L-30 -8 M14 -14 L22 -14 M12 -8 L18 -8" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>
  </g>
</svg>`;
  }

  // bunting strung across the top of the hero, like a roadside dhaba on festival day
  function buntingSVG() {
    const W = 1440, sw = [[-40, 300, 640], [600, 380, 1480]]; // x0, sag-ish, x1
    let out = "";
    const pal = ["#ff2e88", "#ffd60a", "#14c8c0", "#ff7a1a", "#7b2ff7"];
    let k = 0;
    for (const [x0, , x1] of sw) {
      const cx = (x0 + x1) / 2, y0 = 14, yc = 112;
      out += `<path d="M${x0} ${y0} Q${cx} ${yc} ${x1} ${y0}" fill="none" stroke="#2a0f3a" stroke-width="2.5"/>`;
      const n = Math.round((x1 - x0) / 46);
      for (let i = 1; i < n; i++) {
        const t = i / n, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
        const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * yc + t * t * y0;
        const ang = Math.atan2(2 * (1 - t) * (yc - y0) + 2 * t * (y0 - yc), 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx)) * 180 / Math.PI;
        const c = pal[k++ % pal.length];
        out += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})"><path d="M-15 0 H15 L0 34Z" fill="${c}" stroke="#2a0f3a" stroke-width="2" stroke-linejoin="round"/><path d="M-8 5 H8 L0 22Z" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="2 3" opacity=".8"/><circle cy="38" r="3.4" fill="${pal[(k + 2) % pal.length]}" stroke="#2a0f3a" stroke-width="1.5"/></g>`;
      }
    }
    return `<svg class="so-bunting" viewBox="0 0 ${W} 160" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${out}</svg>`;
  }

  const shadesIcon = `<svg viewBox="0 0 64 26" aria-hidden="true"><path d="M2 6 H62" stroke="#2a0f3a" stroke-width="3" stroke-linecap="round"/><path d="M5 5 H28 Q28 22 16 22 Q5 22 5 5Z M36 5 H59 Q59 22 48 22 Q36 22 36 5Z" fill="#2a0f3a"/><path d="M10 9 H16 M41 9 H47" stroke="#14c8c0" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  const starIcon = `<svg class="so-star" viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0-10 2.4-5.8 7.1-7.1 5.8-2.4 10 0 5.8 2.4 7.1 7.1 2.4 5.8 0 10-2.4 5.8-7.1 7.1-5.8 2.4-10 0-5.8-2.4-7.1-7.1-2.4-5.8Z"/></svg>`;

  function roadSVG() {
    const d = "M22 0 C22 22 50 18 50 50 S78 80 78 100";
    return `<svg class="so-road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path class="so-road-edge" d="${d}" vector-effect="non-scaling-stroke"/>
      <path class="so-road-tar" d="${d}" vector-effect="non-scaling-stroke"/>
      <path class="so-road-line" d="${d}" vector-effect="non-scaling-stroke"/>
    </svg>`;
  }

  function hillsSVG() {
    return `<svg class="so-hills" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 150 C160 90 260 120 380 140 C520 165 600 80 760 92 C900 104 980 160 1120 140 C1240 122 1330 96 1440 118 V260 H0Z" fill="#4a1d5e"/>
      <path d="M0 190 C140 160 300 150 440 176 C600 206 700 150 860 160 C1020 170 1120 214 1260 196 C1350 184 1400 176 1440 180 V260 H0Z" fill="#241034"/>
      <path d="M0 226 C220 208 420 214 720 224 C1000 234 1240 214 1440 222 V260 H0Z" fill="#170b19"/>
    </svg>`;
  }

  // ---------- render ----------
  function render(el, DM) {
    const e = DM.data.eventById.social;
    const prev = DM.data.eventById.mehfil;
    const next = DM.data.eventById.dance;
    const mono = DM.data.monogram || "D&M";

    const timeParts = String(e.time || "").split("·").map(s => s.trim()).filter(Boolean);
    const timeKnown = timeParts.filter(p => !isTBA(p));
    const timeTBA = !e.time || timeParts.some(isTBA);
    const timeHTML = (timeKnown.length ? `<span class="so-val">${esc(timeKnown.join(" · "))}</span>` : "") + (timeTBA ? chip(timeKnown.length ? "Exact time TBA" : "Time TBA") : "");
    const venueHTML = isTBA(e.venue) ? chip("Venue TBA") : `<span class="so-val">${esc(e.venue)}</span>`;
    const dressHTML = isTBA(e.dressCode) ? chip("Dress code TBA") : `<span class="so-val">${esc(e.dressCode)}</span>`;
    const whenShort = timeKnown[0] || "";
    const nextStart = String(next && next.time || "").split(/[–-]/)[0].trim();
    const nextTime = isTBA(nextStart) ? "" : nextStart;

    const ticker = [e.name, e.kind, `${e.day} ${e.dateShort} 2027`, "Sun's out", "Shades on", "Horn OK please", e.vibe, whenShort && `${whenShort} plans`]
      .filter(Boolean).map(t => `<span>${esc(t)}</span>${starIcon}`).join("");

    const [m1, m2] = mono.split("&");

    el.innerHTML = `
<div class="so-scene">
  <div class="so-burst so-par" style="--k:.18" aria-hidden="true"><div class="so-burst-in"></div></div>
  <div class="so-dawn" aria-hidden="true"></div>
  <canvas class="so-confetti" aria-hidden="true"></canvas>

  <section class="so-hero" aria-labelledby="so-title">
    ${buntingSVG()}
    <div class="so-sun-wrap so-par" style="--k:.32">${sunSVG()}</div>

    <header class="so-head">
      <p class="so-kicker" data-reveal><span>${esc(e.kind)}</span></p>
      <h2 class="so-title" id="so-title" data-reveal="zoom" style="--d:80ms">
        <span class="so-mono" aria-hidden="true">${esc(m1 || "D")}<em>&amp;</em>${esc(m2 || "M")}</span>
        <span class="so-word" aria-hidden="true">Social</span>
        <span class="so-sr">${esc(e.name)}</span>
      </h2>
      <p class="so-when" data-reveal style="--d:160ms">
        <span>${esc(e.day)}</span><i aria-hidden="true"></i><span>${esc(e.date)}</span>${whenShort ? `<i aria-hidden="true"></i><span>${esc(whenShort)}</span>` : ""}
      </p>
      <p class="so-mood" data-reveal style="--d:240ms">A sunny day-trip rave between two starry nights.</p>
    </header>

    <div class="so-sticker so-st-horn so-par" style="--k:-.12" aria-hidden="true"><span>Horn</span><b>OK</b><span>Please</span></div>
    <div class="so-sticker so-st-shades so-par" style="--k:.08" aria-hidden="true">${shadesIcon}<span>Shades on</span></div>
    <div class="so-sticker so-st-rave so-par" style="--k:-.2" aria-hidden="true"><span>Day&#8209;trip<br>rave</span></div>
    <div class="so-sticker so-st-sun so-par" style="--k:.14" aria-hidden="true"><span>Sun's<br>out</span></div>
  </section>

  <div class="so-marquee" aria-hidden="true">
    <div class="so-tape so-tape-a"><div class="so-track">${ticker}${ticker}</div></div>
    <div class="so-tape so-tape-b"><div class="so-track">${ticker}${ticker}</div></div>
  </div>

  <section class="so-trip" aria-label="${esc(e.name)} details">
    <div class="so-gulal" aria-hidden="true"></div>
    ${roadSVG()}
    <div class="so-trip-in">
      ${prev ? `<a class="so-sign so-sign-back" href="#/events/${esc(prev.id)}" data-reveal>
        <small>In the rear-view</small><strong>${esc(prev.short)}</strong><span>${esc(prev.day)} · ${esc(prev.dateShort)}</span>
      </a>` : ""}

      <div class="so-ticket" data-reveal="zoom" role="group" aria-label="Boarding pass: ${esc(e.name)}"><div class="so-tk-card">
        <div class="so-tk-main">
          <div class="so-tk-band">
            <span class="so-tk-admit">Admit all</span>
            <span class="so-tk-dot" aria-hidden="true">·</span>
            <span class="so-tk-name">${esc(e.name)}</span>
          </div>
          <div class="so-fringe" aria-hidden="true"></div>
          <div class="so-tk-body">
            <p class="so-tk-kind">${esc(e.kind)}</p>
            <dl class="so-tk-grid">
              <div><dt>Day</dt><dd><span class="so-val">${esc(e.day)}</span></dd></div>
              <div><dt>Date</dt><dd><span class="so-val">${esc(e.date)}</span></dd></div>
              <div><dt>Time</dt><dd>${timeHTML}</dd></div>
              ${e.schedule ? `<div><dt>Schedule</dt><dd>${[].concat(e.schedule).map(s => `<span class="so-val" style="display:block">${esc(s)}</span>`).join("")}</dd></div>` : ""}
              <div><dt>Venue</dt><dd>${venueHTML}</dd></div>
              <div class="so-wide"><dt>Dress code</dt><dd>${dressHTML}</dd></div>
            </dl>
            ${prev && next ? `<div class="so-tk-route" aria-label="Route">
              <span><small>From</small>${esc(prev.short)}</span>
              <i aria-hidden="true"><b></b></i>
              <span class="so-to"><small>To</small>${esc(next.short)}</span>
            </div>` : ""}
          </div>
        </div>
        <div class="so-tk-stub">
          <p class="so-tk-mono">${esc(mono)}</p>
          <p class="so-tk-date"><b>${esc(e.dateShort)}</b><span>${esc(e.day)}</span></p>
          <p class="so-tk-class">Class: <b>Sunshine</b></p>
          <div class="so-barcode" aria-hidden="true"></div>
        </div>
      </div></div>


      ${next ? `<a class="so-sign so-sign-next" href="#/events/${esc(next.id)}" data-reveal>
        <small>Next stop</small><strong>${esc(next.short)}</strong><span>${esc(next.day)} · ${esc(next.dateShort)}${nextTime ? " · " + esc(nextTime) : ""}</span>
      </a>` : ""}
    </div>
  </section>

  <section class="so-sunset" aria-label="Sunset">
    <div class="so-setting-sun" aria-hidden="true"></div>
    ${hillsSVG()}
    <div class="so-sunset-text">
      <p class="so-phir" data-reveal>Phir milenge</p>
      <p class="so-sunset-sub" data-reveal style="--d:120ms">The sun clocks out, the forest lights up${nextTime ? ` at ${esc(nextTime)}` : ""}.</p>
    </div>
  </section>
</div>`;

    el._so = { canvas: el.querySelector(".so-confetti"), hero: el.querySelector(".so-hero") };
    if (DM.reducedMotion) requestAnimationFrame(() => drawStatic(el));
  }

  // ---------- canvas: confetti + gulal bursts ----------
  let raf = 0, live = false, parts = [], bursts = [], lastBurst = 0, lastT = 0, ctx = null, W = 0, H = 0, host = null;
  const phone = () => matchMedia("(max-width: 640px)").matches;

  function size(el) {
    const c = el._so.canvas, r = el._so.hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    c.style.height = H + "px";
    ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function piece(y) {
    return { x: rnd(0, W), y: y == null ? rnd(-H, 0) : y, vx: rnd(-.25, .25), vy: rnd(.35, 1.1), r: rnd(0, 6.28), vr: rnd(-.05, .05),
      w: rnd(5, 11), h: rnd(3, 6), s: Math.random() < .3 ? 1 : 0, c: COLORS[(Math.random() * COLORS.length) | 0], ph: rnd(0, 6.28) };
  }
  function burst(x, y) {
    const c = COLORS[(Math.random() * 5) | 0], sparks = [];
    for (let i = 0; i < (phone() ? 12 : 22); i++) {
      const a = rnd(0, 6.28), v = rnd(1.2, 4.2);
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, r: rnd(1.5, 3.6), c: Math.random() < .6 ? c : COLORS[(Math.random() * 5) | 0] });
    }
    return { x, y, c, t: 0, R: rnd(70, 140), sparks };
  }

  function drawPiece(p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
    if (p.s) { ctx.beginPath(); ctx.arc(0, 0, p.h * .7, 0, 6.28); ctx.fill(); }
    else { ctx.scale(1, Math.cos(p.ph)); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
    ctx.restore();
  }
  function drawBurst(b) {
    const k = Math.min(1, b.t / 90), rad = b.R * (0.35 + 0.65 * Math.sqrt(k)), a = 0.38 * (1 - k);
    if (a > 0.01) {
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, rad);
      g.addColorStop(0, hexA(b.c, a)); g.addColorStop(.6, hexA(b.c, a * .5)); g.addColorStop(1, hexA(b.c, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, rad, 0, 6.28); ctx.fill();
    }
    for (const s of b.sparks) {
      ctx.globalAlpha = Math.max(0, 1 - b.t / 110); ctx.fillStyle = s.c;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
  }

  function frame(t) {
    raf = 0;
    if (!live) return;
    const dt = Math.min(3, lastT ? (t - lastT) / 16.7 : 1); lastT = t;
    ctx.clearRect(0, 0, W, H);
    if (t - lastBurst > 2200) { lastBurst = t; bursts.push(burst(rnd(W * .08, W * .92), rnd(H * .12, H * .7))); }
    bursts = bursts.filter(b => b.t < 120);
    for (const b of bursts) {
      b.t += dt;
      for (const s of b.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += .06 * dt; s.vx *= .985; }
      drawBurst(b);
    }
    for (const p of parts) {
      p.ph += .08 * dt; p.r += p.vr * dt;
      p.x += (p.vx + Math.sin(p.ph * .5) * .35) * dt; p.y += p.vy * dt;
      if (p.y > H + 12) { Object.assign(p, piece(-12)); }
      drawPiece(p);
    }
    raf = requestAnimationFrame(frame);
  }

  function drawStatic(el) {
    if (!el._so) return;
    size(el);
    const n = phone() ? 26 : 60;
    parts = Array.from({ length: n }, () => piece(rnd(0, H)));
    ctx.clearRect(0, 0, W, H);
    const spots = [[.12, .28], [.88, .22], [.8, .72], [.18, .78]];
    for (const [x, y] of spots) { const b = burst(W * x, H * y); b.t = 26; for (const s of b.sparks) { s.x += s.vx * 22; s.y += s.vy * 22 + 10; } drawBurst(b); }
    parts.forEach(drawPiece);
  }

  // ---------- parallax ----------
  let scrollTick = false;
  function onScroll() {
    if (scrollTick || !host) return;
    scrollTick = true;
    requestAnimationFrame(() => {
      scrollTick = false;
      if (!host) return;
      const top = host.getBoundingClientRect().top;
      host.style.setProperty("--so-y", Math.max(-1600, Math.min(1600, -top)).toFixed(1));
    });
  }
  function onResize() { if (host && host._so) { size(host); if (!live) drawStatic(host); } }
  function onVis() {
    if (!host) return;
    if (document.hidden) stop(); else start();
  }

  function start() {
    if (live || !host) return;
    live = true;
    host.classList.add("so-live");
    if (!ctx || !parts.length) {
      size(host);
      parts = Array.from({ length: phone() ? 34 : 80 }, () => piece());
    }
    lastT = 0; lastBurst = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    live = false;
    if (host) host.classList.remove("so-live");
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  DM.registerEvent("social", {
    render,
    enter(el, DM) {
      host = el;
      addEventListener("resize", onResize, { passive: true });
      if (DM.reducedMotion) { drawStatic(el); return; }
      addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("visibilitychange", onVis);
      onScroll();
      if (!document.hidden) start();
    },
    leave(el) {
      stop();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      host = null;
    }
  });
})();
