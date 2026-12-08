/* D&M Shaadi: baraat, pheras and lunch. A festive, colourful North Indian wedding day.
 * Sindoor red, rani pink, marigold and haldi on ivory: a phoolon-wala mandap with a marigold
 * toran (the same blooms as the invitation), kalash at its feet, then the day in three stops
 * (dhol for the baraat, the sacred fire for the pheras, a thali for lunch), a shaadi-card
 * of details, and a sunset that hands over to the evening's electric forest.
 * Rose and marigold petals drift down on a canvas, animated only while this world is in view
 * and the tab is visible. All original drawings. No sound.
 */
(function () {
  "use strict";

  const ID = "social";
  const PETALS = ["#e0218a", "#c8102e", "#ff5c8a", "#ff9f1c", "#ffc93c", "#ff7a00", "#ff9f1c"];

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isTBA = v => !v || /to be announced|\btba\b|\btbc\b/i.test(String(v));
  const chip = label => `<span class="tba sd-tba">${esc(label)}</span>`;
  const r1 = n => Math.round(n * 10) / 10;

  // ---------- art (original, decorative, aria-hidden) ----------

  // The mandap: two striped pillars, a scalloped canopy with a kalash finial, swags of fabric.
  function mandapSVG(phoneCanopy) {
    const pillar = x => `
      <g transform="translate(${x} 0)">
        <rect x="-26" y="150" width="52" height="520" rx="6" fill="#c8102e"/>
        ${Array.from({ length: 9 }, (_, i) => `<rect x="-26" y="${180 + i * 56}" width="52" height="12" fill="#ffc93c"/><rect x="-26" y="${192 + i * 56}" width="52" height="5" fill="#e0218a"/>`).join("")}
        <rect x="-36" y="134" width="72" height="22" rx="5" fill="#ffc93c" stroke="#a8071a" stroke-width="3"/>
        <rect x="-40" y="652" width="80" height="26" rx="5" fill="#ffc93c" stroke="#a8071a" stroke-width="3"/>
        <path d="M-20 134 Q0 104 20 134Z" fill="#ff9f1c" stroke="#a8071a" stroke-width="3"/>
      </g>`;
    let scallops = "";
    for (let i = 0; i < 10; i++) {
      const x0 = 70 + i * 86, x1 = x0 + 86;
      scallops += `<path d="M${x0} 150 Q${x0 + 43} 206 ${x1} 150" fill="none" stroke="${["#e0218a", "#ff9f1c", "#2e8b57", "#ffc93c"][i % 4]}" stroke-width="12" stroke-linecap="round"/>`;
    }
    // phones: just the canopy, pinned to the top (the pillars are drawn in CSS down the sides)
    const open = phoneCanopy
      ? `<svg class="sd-canopy" viewBox="30 -16 940 236" preserveAspectRatio="xMidYMin meet" aria-hidden="true" focusable="false">`
      : `<svg class="sd-mandap" viewBox="0 0 1000 690" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">`;
    return `${open}
      <path d="M40 150 Q500 -30 960 150 Z" fill="#c8102e"/>
      <path d="M70 150 Q500 0 930 150" fill="none" stroke="#ffc93c" stroke-width="10"/>
      <path d="M110 150 Q500 30 890 150" fill="none" stroke="#e0218a" stroke-width="6" stroke-dasharray="2 14" stroke-linecap="round"/>
      <g transform="translate(500 42)">
        <path d="M-26 0 Q-30 -34 0 -38 Q30 -34 26 0 Q0 12 -26 0Z" fill="#ffc93c" stroke="#a8071a" stroke-width="3"/>
        <path d="M-14 -36 Q-30 -60 -6 -54 M14 -36 Q30 -60 6 -54" stroke="#2e8b57" stroke-width="7" stroke-linecap="round" fill="none"/>
        <circle cy="-44" r="10" fill="#8a4b14"/>
      </g>
      ${scallops}
      ${phoneCanopy ? "" : pillar(70) + pillar(930)}
    </svg>`;
  }

  // A kalash with mango leaves and a coconut.
  function kalashSVG(cls) {
    return `<svg class="${cls}" viewBox="-60 -120 120 170" aria-hidden="true" focusable="false">
      <path d="M-16 -62 Q-40 -96 -6 -86 M16 -62 Q40 -96 6 -86 M-8 -64 Q-26 -108 0 -98 M8 -64 Q26 -108 0 -98" stroke="#2e8b57" stroke-width="9" stroke-linecap="round" fill="none"/>
      <ellipse cy="-74" rx="20" ry="17" fill="#8a4b14"/><path d="M-10 -84 q10 -6 20 0" stroke="#5c300b" stroke-width="3" fill="none"/>
      <path d="M-26 -58 H26 L20 -48 H-20Z" fill="#ffc93c" stroke="#a8071a" stroke-width="3"/>
      <path d="M-20 -48 C-58 -36 -58 34 -14 42 H14 C58 34 58 -36 20 -48Z" fill="#e0218a" stroke="#a8071a" stroke-width="3"/>
      <path d="M-44 -10 Q0 8 44 -10" stroke="#ffc93c" stroke-width="7" fill="none"/>
      <path d="M-46 8 Q0 24 46 8" stroke="#ff9f1c" stroke-width="4" fill="none" stroke-dasharray="3 6" stroke-linecap="round"/>
      <circle cx="0" cy="-22" r="9" fill="#ffc93c" stroke="#a8071a" stroke-width="2.5"/>
    </svg>`;
  }

  // The baraat: a festive dhol with its rope lacing and sticks, under a gota umbrella.
  function dholSVG() {
    let lace = "";
    for (let i = 0; i < 9; i++) { const x = -66 + i * 16.5; lace += `<path d="M${r1(x)} -30 L${r1(x + 8)} 30 L${r1(x + 16.5)} -30" fill="none" stroke="#ffc93c" stroke-width="3"/>`; }
    return `<svg viewBox="-110 -110 220 200" aria-hidden="true" focusable="false">
      <g transform="translate(0 -62)">
        <path d="M-70 0 Q0 -50 70 0 Z" fill="#e0218a" stroke="#a8071a" stroke-width="3"/>
        <path d="M-70 0 Q-52 10 -35 0 Q-17 10 0 0 Q17 10 35 0 Q52 10 70 0" fill="#ffc93c" stroke="#a8071a" stroke-width="2.5"/>
        <path d="M0 -24 V-40" stroke="#a8071a" stroke-width="4"/><circle cy="-42" r="5" fill="#ffc93c" stroke="#a8071a" stroke-width="2"/>
        <path d="M0 0 V40" stroke="#8a4b14" stroke-width="4"/>
      </g>
      <g transform="translate(0 34)">
        <ellipse cx="-70" cy="0" rx="14" ry="34" fill="#ffefc7" stroke="#a8071a" stroke-width="3"/>
        <path d="M-70 -34 H70 V34 H-70Z" fill="#c8102e"/>
        ${lace}
        <path d="M-70 -34 H70 M-70 34 H70" stroke="#a8071a" stroke-width="3"/>
        <ellipse cx="70" cy="0" rx="14" ry="34" fill="#ffefc7" stroke="#a8071a" stroke-width="3"/>
        <path d="M-40 -60 L-88 -22 M48 -64 Q86 -74 96 -36" stroke="#8a4b14" stroke-width="5" stroke-linecap="round" fill="none"/>
        <circle cx="96" cy="-34" r="5" fill="#8a4b14"/>
      </g>
      <g fill="#ff9f1c"><circle cx="-92" cy="-80" r="5"/><circle cx="92" cy="-86" r="4"/><circle cx="-100" cy="10" r="3.5"/><circle cx="100" cy="60" r="4"/></g>
    </svg>`;
  }

  // The pheras: the sacred fire in a stepped kund, circled by a ring of marigold beads.
  function agniSVG() {
    let steps = "";
    for (let i = 0; i < 16; i++) {
      const a = i * (Math.PI * 2 / 16), x = Math.cos(a) * 92, y = 22 + Math.sin(a) * 40;
      steps += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${i % 2 ? 3.6 : 5}" fill="${["#e0218a", "#ff9f1c", "#ffc93c"][i % 3]}"/>`;
    }
    return `<svg viewBox="-110 -110 220 200" aria-hidden="true" focusable="false">
      <ellipse cx="0" cy="22" rx="92" ry="40" fill="none" stroke="#ff9f1c" stroke-width="3" stroke-dasharray="4 7" stroke-linecap="round"/>
      <g class="sd-flame">
        <path d="M0 -92 C26 -60 40 -40 30 -14 C22 4 -22 4 -30 -14 C-40 -40 -14 -54 0 -92Z" fill="#ff7a00"/>
        <path d="M2 -70 C18 -48 24 -32 16 -16 C10 -4 -12 -4 -16 -16 C-22 -32 -8 -44 2 -70Z" fill="#ffc93c"/>
        <path d="M0 -44 C8 -32 10 -24 6 -16 C3 -10 -5 -10 -7 -16 C-9 -24 -4 -30 0 -44Z" fill="#fff3c4"/>
      </g>
      <path d="M-54 0 H54 L46 18 H-46Z" fill="#c8102e" stroke="#a8071a" stroke-width="3"/>
      <path d="M-46 18 H46 L40 36 H-40Z" fill="#e0218a" stroke="#a8071a" stroke-width="3"/>
      <path d="M-40 36 H40 L36 50 H-36Z" fill="#ffc93c" stroke="#a8071a" stroke-width="3"/>
      ${steps}
    </svg>`;
  }

  // Lunch: a festive thali with katoris, puri and a sweet.
  function thaliSVG() {
    const katori = (x, y, c) => `<g transform="translate(${x} ${y})"><circle r="21" fill="#ffd772" stroke="#a87412" stroke-width="2.5"/><circle r="15" fill="${c}"/><ellipse cx="-5" cy="-5" rx="5" ry="3" fill="#fff" opacity=".35"/></g>`;
    return `<svg viewBox="-110 -110 220 200" aria-hidden="true" focusable="false">
      <ellipse cx="0" cy="4" rx="92" ry="80" fill="#e8b23a"/>
      <ellipse cx="0" cy="0" rx="92" ry="80" fill="#ffd772" stroke="#a87412" stroke-width="3"/>
      <ellipse cx="0" cy="0" rx="76" ry="65" fill="#ffe7a1" stroke="#e0a72a" stroke-width="2" stroke-dasharray="3 5"/>
      ${katori(-38, -30, "#e0611a")}${katori(10, -44, "#2e8b57")}${katori(50, -12, "#f2c230")}${katori(36, 32, "#c8102e")}
      <circle cx="-28" cy="22" r="30" fill="#f1c27a" stroke="#c98b37" stroke-width="2.5"/><circle cx="-34" cy="14" r="6" fill="#e2a957" opacity=".7"/><circle cx="-18" cy="30" r="5" fill="#e2a957" opacity=".7"/>
      <circle cx="2" cy="44" r="10" fill="#ff9f1c" stroke="#c8611a" stroke-width="2"/><circle cx="2" cy="44" r="4" fill="#fff3c4"/>
      <g fill="#e0218a"><circle cx="-80" cy="-74" r="5"/><circle cx="84" cy="-70" r="4"/><circle cx="90" cy="64" r="5"/></g>
    </svg>`;
  }
  const STEP_ART = { baraat: dholSVG, pheras: agniSVG, lunch: thaliSVG };

  function hillsSVG() {
    return `<svg class="sd-hills" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M0 150 C160 90 260 120 380 140 C520 165 600 80 760 92 C900 104 980 160 1120 140 C1240 122 1330 96 1440 118 V260 H0Z" fill="#4a1d5e"/>
      <path d="M0 190 C140 160 300 150 440 176 C600 206 700 150 860 160 C1020 170 1120 214 1260 196 C1350 184 1400 176 1440 180 V260 H0Z" fill="#241034"/>
      <path d="M0 226 C220 208 420 214 720 224 C1000 234 1240 214 1440 222 V260 H0Z" fill="#170b19"/>
    </svg>`;
  }

  // ---------- render ----------
  function render(el, DM) {
    const e = DM.data.eventById[ID];
    const prev = DM.data.eventById.mehfil, next = DM.data.eventById.dance;
    const mono = DM.data.monogram || "D&M";
    const art = DM.festArt || {};
    el.classList.add("sd-world");
    el.style.setProperty("--sd-toran", art.toran || "none");
    el.style.setProperty("--sd-drape", art.drape || "none");
    el.style.setProperty("--sd-str", art.str || "none");
    el.style.setProperty("--sd-bed", art.bed || "none");

    const val = v => `<span class="sd-val">${esc(v)}</span>`;
    const timeHTML = isTBA(e.time) ? chip("Time TBA") : val(e.time);
    const venueHTML = isTBA(e.venue) ? chip("Venue TBA") : val(e.venue);
    const dressHTML = isTBA(e.dressCode) ? chip("Dress code TBA") : val(e.dressCode);
    const nextStart = String(next && next.time || "").split(/[–-]/)[0].replace(/onwards/i, "").trim();
    const nextTime = isTBA(nextStart) ? "" : nextStart;
    const steps = e.steps || [];
    const [m1, m2] = mono.split("&");

    el.innerHTML = `
<div class="sd-scene">
  <section class="sd-hero" aria-labelledby="sd-title">
    <canvas class="sd-petals" aria-hidden="true"></canvas>
    <div class="sd-drape" aria-hidden="true"></div>
    <div class="sd-toran" aria-hidden="true"></div>
    <div class="sd-str sd-str-l" aria-hidden="true"></div><div class="sd-str sd-str-r" aria-hidden="true"></div>
    ${mandapSVG()}${mandapSVG(true)}
    <div class="sd-pillar sd-pillar-l" aria-hidden="true"></div><div class="sd-pillar sd-pillar-r" aria-hidden="true"></div>
    <header class="sd-head">
      <p class="sd-kicker" data-reveal><span>${esc(e.kind)}</span></p>
      <h2 class="sd-title" id="sd-title" data-reveal="zoom" style="--d:80ms">
        <span class="sd-mono" aria-hidden="true">${esc(m1 || "D")}<em>&amp;</em>${esc(m2 || "M")}</span>
        <span class="sd-word" aria-hidden="true">Shaadi</span>
        <span class="sd-sr">${esc(e.name)}</span>
      </h2>
      <p class="sd-when" data-reveal style="--d:160ms">
        <span>${esc(e.day)}</span><i aria-hidden="true"></i><span>${esc(e.date)}</span>${!isTBA(e.time) ? `<i aria-hidden="true"></i><span>${esc(e.time)}</span>` : ""}
      </p>
      <p class="sd-mood" data-reveal style="--d:240ms">The dhol plays, the baraat dances in, we take our pheras, and then we feast.</p>
    </header>
    ${kalashSVG("sd-kalash sd-kalash-l")}${kalashSVG("sd-kalash sd-kalash-r")}
    <div class="sd-bed" aria-hidden="true"></div>
  </section>

  ${steps.length ? `
  <section class="sd-day" aria-labelledby="sd-day-title">
    <p class="sd-eyebrow" data-reveal>${esc(e.day)} · ${esc(e.date)}</p>
    <h3 class="sd-h3" id="sd-day-title" data-reveal style="--d:80ms">The <em>day</em></h3>
    <ol class="sd-steps">
      ${steps.map((s, i) => `
      <li class="sd-step sd-step-${esc(s.id)}" data-reveal style="--d:${i * 120}ms">
        <div class="sd-step-art">${(STEP_ART[s.id] || agniSVG)()}</div>
        <p class="sd-step-n" aria-hidden="true">${i + 1}</p>
        <h4 class="sd-step-name">${esc(s.name)}</h4>
        <p class="sd-step-time">${isTBA(s.time) ? chip("Time TBA") : esc(s.time)}</p>
        ${s.note ? `<p class="sd-step-note">${esc(s.note)}</p>` : ""}
      </li>`).join("")}
    </ol>
  </section>` : ""}

  <section class="sd-details" aria-label="${esc(e.name)} details">
    ${prev ? `<a class="sd-sign sd-sign-back" href="#/events/${esc(prev.id)}" data-reveal>
      <small>The night before</small><strong>${esc(prev.short)}</strong><span>${esc(prev.day)} · ${esc(prev.dateShort)}</span>
    </a>` : ""}
    <div class="sd-card" data-reveal="zoom" role="group" aria-label="${esc(e.name)}">
      <div class="sd-card-in">
        <p class="sd-card-shubh" aria-hidden="true">✦ Shubh Vivaah ✦</p>
        <p class="sd-card-kind">${esc(e.kind)}</p>
        <p class="sd-card-name">${esc(e.name)}</p>
        <dl class="sd-card-grid">
          <div><dt>Day</dt><dd>${val(e.day)}</dd></div>
          <div><dt>Date</dt><dd>${val(e.date)}</dd></div>
          <div><dt>Time</dt><dd>${timeHTML}</dd></div>
          <div><dt>Venue</dt><dd>${venueHTML}</dd></div>
          <div class="sd-wide"><dt>Dress code</dt><dd>${dressHTML}</dd></div>
        </dl>
      </div>
    </div>
    ${next ? `<a class="sd-sign sd-sign-next" href="#/events/${esc(next.id)}" data-reveal>
      <small>That evening</small><strong>${esc(next.short)}</strong><span>${esc(next.day)} · ${esc(next.dateShort)}${nextTime ? " · " + esc(nextTime) : ""}</span>
    </a>` : ""}
  </section>

  <section class="sd-sunset" aria-label="Sunset">
    <div class="sd-setting-sun" aria-hidden="true"></div>
    ${hillsSVG()}
    <div class="sd-sunset-text">
      <p class="sd-phir" data-reveal>Phir milenge</p>
      <p class="sd-sunset-sub" data-reveal style="--d:120ms">The sun sets, and the forest lights up${nextTime ? ` at ${esc(nextTime)}` : ""}.</p>
    </div>
  </section>
</div>`;

    el._sd = { canvas: el.querySelector(".sd-petals"), hero: el.querySelector(".sd-hero") };
    if (DM.reducedMotion) requestAnimationFrame(() => drawStatic(el));
  }

  // ---------- canvas: drifting rose and marigold petals ----------
  let raf = 0, live = false, parts = [], lastT = 0, ctx = null, W = 0, H = 0, host = null;
  const phone = () => matchMedia("(max-width: 640px)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a);

  function size(el) {
    const c = el._sd.canvas, r = el._sd.hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function petal(y) {
    return { x: rnd(0, W), y: y == null ? rnd(-H, 0) : y, vx: rnd(-.3, .3), vy: rnd(.5, 1.3), r: rnd(0, 6.28), vr: rnd(-.04, .04),
      w: rnd(6, 11), h: rnd(4, 7), ph: rnd(0, 6.28), c: PETALS[(Math.random() * PETALS.length) | 0] };
  }
  function drawPetal(p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, .55 + .45 * Math.abs(Math.cos(p.ph)));
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.moveTo(-p.w, 0);
    ctx.quadraticCurveTo(-p.w * .2, -p.h * 1.3, p.w, -p.h * .15);
    ctx.quadraticCurveTo(p.w * .55, 0, p.w, p.h * .15);
    ctx.quadraticCurveTo(-p.w * .2, p.h * 1.3, -p.w, 0);
    ctx.fill();
    ctx.globalAlpha = .25; ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.ellipse(-p.w * .2, -p.h * .2, p.w * .35, p.h * .22, 0, 0, 6.28); ctx.fill();
    ctx.restore();
  }
  function frame(t) {
    raf = 0;
    if (!live) return;
    const dt = Math.min(3, lastT ? (t - lastT) / 16.7 : 1); lastT = t;
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.ph += .05 * dt; p.r += p.vr * dt;
      p.x += (p.vx + Math.sin(p.ph) * .45) * dt; p.y += p.vy * dt;
      if (p.y > H + 12) Object.assign(p, petal(-12));
      drawPetal(p);
    }
    raf = requestAnimationFrame(frame);
  }
  function drawStatic(el) {
    if (!el._sd) return;
    size(el);
    parts = Array.from({ length: phone() ? 22 : 46 }, () => petal(rnd(0, H)));
    ctx.clearRect(0, 0, W, H);
    parts.forEach(drawPetal);
  }
  function onResize() { if (host && host._sd) { size(host); if (!live) drawStatic(host); } }
  function onVis() { if (!host) return; if (document.hidden) stop(); else start(); }
  function start() {
    if (live || !host) return;
    live = true;
    host.classList.add("sd-live");
    if (!ctx || !parts.length) { size(host); parts = Array.from({ length: phone() ? 30 : 64 }, () => petal()); }
    lastT = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    live = false;
    if (host) host.classList.remove("sd-live");
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  DM.registerEvent(ID, {
    render,
    enter(el, DM) {
      host = el;
      addEventListener("resize", onResize, { passive: true });
      if (DM.reducedMotion) { drawStatic(el); return; }
      document.addEventListener("visibilitychange", onVis);
      if (!document.hidden) start();
    },
    leave() {
      stop();
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      host = null;
    }
  });
})();
