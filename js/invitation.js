/* Invitation tab: a sealed envelope that opens into the invitation card.
 *
 * Renders into #page-invitation. Facts (names, dates, the three events) come from DM.data;
 * everything the couple still has to write lives in INVITATION below.
 *
 * Debug / screenshot flags (query string):
 *   ?invclosed   start with the envelope sealed, even in ?shot mode
 *   ?invauto     open the envelope by itself shortly after load (to watch / capture the animation)
 */
(function () {
  "use strict";

  /* =====================================================================================
   *  THE COUPLE'S WORDING: edit this object, nothing else.
   *
   *  Each field: a string (shown as written) or null (a light placeholder is shown instead,
   *  so guests can see what is still to come). Use "\n" for a line break inside a field.
   * ===================================================================================== */
  const INVITATION = {
    // The hosts, shown at the top in formal italics: Devansh's parents first, then Mrinalini's.
    hosts: ["Vandana and Pradeep Bhasin", "Suvarna and Nandakumar Perimpilavil"],
    invite: "cordially invite you with your family\nto join the wedding celebrations of",
    compliments: "with best compliments from Sanjana & Akash Arora",
    venue: "Essentia Luxury Hotel, Near World Cup Square,\nPipliyahana, Indore – 452016, India",
    rsvp: null,      // optional line at the foot of the card, e.g. "Kindly reply by 15 December"
    closing: null,   // optional last warm line at the foot of the card

    // The portrait on the card, shown inside a gold arch with marigold strings.
    // photo: true frames a photograph; set it to false for artwork that brings its own frame (e.g. assets/couple.svg).
    portrait: {
      src: "assets/couple.jpg",
      alt: "Illustrated portrait of Devansh in an ivory sherwani and Mrinalini in a red and gold lehenga, holding hands beneath jasmine garlands and brass bells",
      photo: true,
      focus: "50% 30%"      // which part of the photo stays in view when cropped (x y)
    }
  };

  // A hanging string of marigolds (with a mango-leaf tassel), drawn down the side of the portrait arch.
  function garland(cls) {
    const blooms = Array.from({ length: 13 }, (_, i) => {
      const y = 8 + i * 15, c = ["#ffb400", "#ff7a1a", "#ffc93c"][i % 3];
      return `<circle cx="10" cy="${y}" r="6.4" fill="${c}"/><circle cx="10" cy="${y}" r="2.6" fill="#e8590c" opacity=".55"/>`;
    }).join("");
    return `<svg class="${cls}" viewBox="0 0 20 228" aria-hidden="true" focusable="false">
      <path d="M10 0V200" stroke="#b8892b" stroke-width="1"/>${blooms}
      <circle cx="10" cy="203" r="3" fill="#d9557e"/><path d="M10 205 C4 212 5 222 10 228 C15 222 16 212 10 205Z" fill="#3f8f4a"/>
    </svg>`;
  }

  const PLACEHOLDER = { venue: "Venue to be announced" };

  /* ===================================================================================== */

  const KEY = "dm-inv-opened";
  const q = new URLSearchParams(location.search);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lines = s => esc(s).replace(/\n/g, "<br>");
  const ph = text => `<span class="inv-ph">${esc(text)}</span>`;
  const tba = text => `<span class="tba inv-tba">${esc(text)}</span>`;


  /* ---------- little inline drawings (gold linework, original) ---------- */
  const corner = `<svg class="inv-corner" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
      <path d="M6 114 V30 Q6 6 30 6 H114"/>
      <path d="M14 114 V36 Q14 14 36 14 H114" stroke-width=".8"/>
      <path d="M22 70 C26 48 40 34 62 30"/>
      <path d="M36 44 C30 40 30 32 36 28 C40 34 40 40 36 44 Z" fill="currentColor" fill-opacity=".18"/>
      <path d="M50 34 C46 28 50 22 56 22 C56 28 54 32 50 34 Z" fill="currentColor" fill-opacity=".18"/>
      <path d="M26 58 C20 56 18 48 22 44 C26 48 28 54 26 58 Z" fill="currentColor" fill-opacity=".18"/>
      <path d="M62 30 C70 30 76 24 76 16"/>
      <path d="M22 70 C14 74 12 84 14 92"/>
    </g>
    <g fill="currentColor"><circle cx="30" cy="30" r="3.2"/><circle cx="76" cy="14" r="2"/><circle cx="14" cy="94" r="2"/><circle cx="88" cy="14" r="1.4"/><circle cx="14" cy="106" r="1.4"/></g>
  </svg>`;

  const ICON = {
    mehfil: `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M20 5a11 11 0 1 0 7 19.6A12 12 0 0 1 20 5Z" fill="currentColor"/><path d="M24 7l.8 2.2L27 10l-2.2.8L24 13l-.8-2.2L21 10l2.2-.8Z" fill="currentColor"/></svg>`,
    social: `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><circle cx="16" cy="16" r="6" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8"/></g></svg>`,
    dance: `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 3c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10Z" fill="currentColor"/><path d="M26 21c.4 2.6 1.4 3.6 4 4-2.6.4-3.6 1.4-4 4-.4-2.6-1.4-3.6-4-4 2.6-.4 3.6-1.4 4-4Z" fill="currentColor"/></svg>`
  };

  // A small kolam: loops drawn around a grid of dots, as on a threshold at dawn
  const kolam = (() => {
    const dots = [], loops = [];
    for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) if (Math.abs(r) + Math.abs(c) <= 2) dots.push([60 + c * 14, 60 + r * 14]);
    for (const [x, y] of dots) loops.push(`<path d="M${x} ${y - 9} C${x + 9} ${y - 9} ${x + 9} ${y + 9} ${x} ${y + 9} C${x - 9} ${y + 9} ${x - 9} ${y - 9} ${x} ${y - 9}Z" transform="rotate(45 ${x} ${y})"/>`);
    return `<svg class="inv-kolam" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" stroke-width="1.3">${loops.join("")}
        <path d="M60 16 L104 60 L60 104 L16 60Z" stroke-width=".9"/></g>
      <g fill="currentColor">${dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7"/>`).join("")}
        <circle cx="60" cy="8" r="2.2"/><circle cx="60" cy="112" r="2.2"/><circle cx="8" cy="60" r="2.2"/><circle cx="112" cy="60" r="2.2"/></g>
    </svg>`;
  })();

  const divider = `<svg class="inv-divider" viewBox="0 0 240 20" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M4 10 H96"/><path d="M144 10 H236"/>
    <path d="M100 10 C106 2 114 2 120 10 C126 2 134 2 140 10 C134 18 126 18 120 10 C114 18 106 18 100 10 Z"/></g>
    <circle cx="120" cy="10" r="2.6" fill="currentColor"/></svg>`;

  // Wax seal: two halves so it can crack apart
  const sealHalf = side => `<svg class="inv-seal-half inv-seal-${side}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="inv-wax-${side}" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#e8386e"/><stop offset=".55" stop-color="#a5103f"/><stop offset="1" stop-color="#6a0628"/></radialGradient>
      <clipPath id="inv-clip-${side}"><path d="${side === "l"
        ? "M0 0 H62 L54 26 L66 44 L52 64 L64 84 L56 120 H0 Z"
        : "M62 0 H120 V120 H56 L64 84 L52 64 L66 44 L54 26 Z"}"/></clipPath>
    </defs>
    <g clip-path="url(#inv-clip-${side})">
      <path d="M60 4 C72 3 80 10 90 12 C100 16 104 26 110 34 C116 44 113 54 116 64 C118 76 110 84 106 94 C100 104 90 106 80 112 C70 117 58 115 48 116 C36 116 28 108 20 102 C10 94 8 84 5 72 C2 60 6 50 6 40 C8 28 18 22 26 14 C36 6 48 5 60 4 Z" fill="url(#inv-wax-${side})"/>
      <circle cx="60" cy="60" r="38" fill="none" stroke="#5c0322" stroke-opacity=".55" stroke-width="3"/>
      <circle cx="60" cy="60" r="34" fill="none" stroke="#f3d98a" stroke-width="1.6" stroke-dasharray="1 4.2" stroke-linecap="round"/>
      <text x="60" y="71" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-size="30" font-weight="600" fill="#f6dc8e" letter-spacing="1">D<tspan font-family="Great Vibes, cursive" font-size="34" font-weight="400" dx="1" dy="2">&amp;</tspan><tspan dx="1" dy="-2">M</tspan></text>
      <path d="M30 34 C38 24 50 20 60 20" fill="none" stroke="#ff9fbe" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
    </g>
  </svg>`;

  // Envelope pieces share one 600x400 coordinate space
  const envFront = `<svg class="inv-env-svg" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="inv-env-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f0f4f"/><stop offset="1" stop-color="#b3155f"/></linearGradient>
      <linearGradient id="inv-env-bot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c41a68"/><stop offset="1" stop-color="#8a0c4a"/></linearGradient>
      <linearGradient id="inv-foil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".4" stop-color="#e9c46a"/><stop offset=".7" stop-color="#b8892b"/><stop offset="1" stop-color="#f3d98a"/></linearGradient>
    </defs>
    <path d="M0 6 L282 214 Q300 226 318 214 L600 6 V400 H0 Z" fill="url(#inv-env-side)"/>
    <path d="M0 400 L262 196 Q300 170 338 196 L600 400 Z" fill="url(#inv-env-bot)"/>
    <path d="M0 400 L262 196 Q300 170 338 196 L600 400" fill="none" stroke="url(#inv-foil)" stroke-width="2.5"/>
    <path d="M18 386 L266 210 Q300 188 334 210 L582 386" fill="none" stroke="#f3d98a" stroke-opacity=".7" stroke-width="1.2" stroke-dasharray="1 6" stroke-linecap="round"/>
    <text x="300" y="352" text-anchor="middle" font-family="Great Vibes, cursive" font-size="34" fill="#f6dc8e">${esc(DM.data.groom.first)} &amp; ${esc(DM.data.bride.first)}</text>
    <g fill="#f3d98a" fill-opacity=".75"><circle cx="190" cy="342" r="2"/><circle cx="410" cy="342" r="2"/><circle cx="174" cy="342" r="1.3"/><circle cx="426" cy="342" r="1.3"/></g>
  </svg>`;
  const envFlap = `<svg class="inv-env-svg" viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs><linearGradient id="inv-env-flap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9165f"/><stop offset="1" stop-color="#d42274"/></linearGradient></defs>
    <path d="M0 0 H600 L322 244 Q300 262 278 244 Z" fill="url(#inv-env-flap)"/>
    <path d="M0 0 L278 244 Q300 262 322 244 L600 0" fill="none" stroke="url(#inv-foil)" stroke-width="3"/>
    <path d="M30 8 L284 230 Q300 244 316 230 L570 8" fill="none" stroke="#f3d98a" stroke-opacity=".75" stroke-width="1.2" stroke-dasharray="1 6" stroke-linecap="round"/>
  </svg>`;
  const envLiner = `<svg class="inv-env-svg" viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs><pattern id="inv-jaal" width="40" height="40" patternUnits="userSpaceOnUse">
      <rect width="40" height="40" fill="#2a1550"/>
      <path d="M20 4 C26 12 26 16 20 20 C14 16 14 12 20 4 Z M20 36 C14 28 14 24 20 20 C26 24 26 28 20 36 Z M4 20 C12 14 16 14 20 20 C16 26 12 26 4 20 Z M36 20 C28 26 24 26 20 20 C24 14 28 14 36 20 Z" fill="none" stroke="#e9c46a" stroke-opacity=".7" stroke-width="1"/>
      <circle cx="0" cy="0" r="2" fill="#e9c46a"/><circle cx="40" cy="0" r="2" fill="#e9c46a"/><circle cx="0" cy="40" r="2" fill="#e9c46a"/><circle cx="40" cy="40" r="2" fill="#e9c46a"/>
    </pattern></defs>
    <path d="M0 0 H600 L322 244 Q300 262 278 244 Z" fill="url(#inv-jaal)"/>
    <path d="M0 0 L278 244 Q300 262 322 244 L600 0" fill="none" stroke="#e9c46a" stroke-width="3"/>
  </svg>`;

  /* ---------- helpers that read DM.data ---------- */
  function splitTime(t) {
    if (!t) return tba("Time to be announced");
    if (/to be announced/i.test(t)) {
      const part = t.split("·")[0].trim();
      return `${part && !/to be announced/i.test(part) ? `<span>${esc(part)}</span> ` : ""}${tba("Time TBA")}`;
    }
    return esc(t);
  }

  function dateBlock(d) {
    const seen = new Map();
    for (const e of d.events) if (!seen.has(e.date)) seen.set(e.date, e);
    const days = [...seen.values()].map(e => {
      const [num, month, year] = e.date.split(" ");
      return { day: e.day, num, month, year };
    });
    const first = days[0], last = days[days.length - 1];
    const nums = days.length > 1 ? `${first.num} – ${last.num}` : first.num;
    return `<div class="inv-when" aria-label="${esc(d.dates)}">
      <span class="inv-when-month">${esc(first.month)}</span>
      <span class="inv-when-row">
        <span class="inv-when-wd">${esc(first.day)}</span><span class="inv-when-bar" aria-hidden="true"></span>
        <span class="inv-when-num">${esc(nums)}</span>
        ${days.length > 1 ? `<span class="inv-when-bar" aria-hidden="true"></span><span class="inv-when-wd">${esc(last.day)}</span>` : ""}
      </span>
      <span class="inv-when-year">${esc(first.year)}</span>
    </div>`;
  }

  function cardHtml(d) {
    const venue = INVITATION.venue || d.city;
    return `
    <article class="inv-card" id="inv-card" aria-labelledby="inv-names">
      <div class="inv-card-inner">
        ${corner.replace('class="inv-corner"', 'class="inv-corner inv-c-tl"')}
        ${corner.replace('class="inv-corner"', 'class="inv-corner inv-c-tr"')}
        ${corner.replace('class="inv-corner"', 'class="inv-corner inv-c-bl"')}
        ${corner.replace('class="inv-corner"', 'class="inv-corner inv-c-br"')}

        <div class="inv-grid">
          ${INVITATION.portrait.photo ? `
          <figure class="inv-portrait is-photo">
            <!-- The couple's photo (INVITATION.portrait at the top of this file), framed as a jharokha arch. -->
            ${garland("inv-garland inv-garland-l")}${garland("inv-garland inv-garland-r")}
            <span class="inv-finial" aria-hidden="true"></span>
            <div class="inv-arch"><div class="inv-arch-in">
              <img src="${esc(INVITATION.portrait.src)}" alt="${esc(INVITATION.portrait.alt)}" width="900" height="1125" decoding="async"
                   style="object-position:${esc(INVITATION.portrait.focus || "50% 40%")}">
            </div></div>
          </figure>` : `
          <figure class="inv-portrait">
            <img src="${esc(INVITATION.portrait.src)}" alt="${esc(INVITATION.portrait.alt)}" width="800" height="1000" decoding="async">
          </figure>`}

          <div class="inv-text">
            ${kolam}
            <p class="inv-hosts">${INVITATION.hosts.map(esc).join(` <span class="inv-hosts-amp">&amp;</span><br>`)}</p>
            <p class="inv-invite">${lines(INVITATION.invite)}</p>
            <h2 class="inv-names" id="inv-names" tabindex="-1">
              <span class="inv-name">${esc(d.groom.first)}</span>
              <span class="inv-amp" aria-label="and">&amp;</span>
              <span class="inv-name">${esc(d.bride.first)}</span>
            </h2>
            ${dateBlock(d)}
            ${INVITATION.compliments ? `<p class="inv-compliments">${lines(INVITATION.compliments)}</p>` : ""}
            <p class="inv-rule" aria-hidden="true"><span>✦</span></p>
            <p class="inv-where">${venue ? lines(venue) : tba(PLACEHOLDER.venue)}</p>
          </div>
        </div>

        <section class="inv-itin" aria-labelledby="inv-itin-title">
          <h3 class="inv-itin-title" id="inv-itin-title"><span>The Celebrations</span></h3>
          <ol class="inv-itin-list">
            ${d.events.map(e => `
            <li>
              <a class="inv-ev inv-ev-${esc(e.id)}" href="#/events/${esc(e.id)}">
                <span class="inv-ev-ico">${ICON[e.id] || ICON.dance}</span>
                <span class="inv-ev-main">
                  <span class="inv-ev-kind">${esc(e.kind || "")}</span>
                  <span class="inv-ev-name">${esc(e.name)}</span>
                </span>
                <span class="inv-ev-when">
                  <span class="inv-ev-date">${esc(e.day)} · ${esc(e.date)}</span>
                  <span class="inv-ev-time">${splitTime(e.time)}</span>
                </span>
                <span class="inv-ev-go" aria-hidden="true">→</span>
              </a>
            </li>`).join("")}
          </ol>
        </section>

        <footer class="inv-foot">
          ${INVITATION.rsvp ? `<p class="inv-rsvp">${lines(INVITATION.rsvp)}</p>` : ""}
          ${INVITATION.closing ? `<p class="inv-closing">${lines(INVITATION.closing)}</p>` : ""}
        </footer>
      </div>
    </article>`;
  }

  function envelopeHtml(d) {
    return `
    <div class="inv-scene" aria-hidden="false">
      <button class="inv-env" type="button" aria-controls="inv-card" aria-expanded="false"
        aria-label="Open the invitation from ${esc(d.groom.first)} and ${esc(d.bride.first)}">
        <span class="inv-env-back"></span>
        <span class="inv-env-letter">
          <span class="inv-letter-eyebrow">You are invited</span>
          <span class="inv-letter-names">${esc(d.groom.first)} <span>&amp;</span> ${esc(d.bride.first)}</span>
          <span class="inv-letter-date">${esc(d.dates)}</span>
        </span>
        <span class="inv-env-front">${envFront}</span>
        <span class="inv-env-flap">
          <span class="inv-flap-face inv-flap-out">${envFlap}</span>
          <span class="inv-flap-face inv-flap-in">${envLiner}</span>
        </span>
        <span class="inv-seal">${sealHalf("l")}${sealHalf("r")}</span>
      </button>
      <p class="inv-hint"><span class="inv-hint-tap">Tap the seal to open</span><span class="inv-hint-key">or press Enter</span></p>
    </div>`;
  }

  /* ---------- page ---------- */
  let root, timers = [];
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function setState(state) {
    root.dataset.state = state;
    const env = root.querySelector(".inv-env");
    env.setAttribute("aria-expanded", state === "closed" ? "false" : "true");
    root.querySelector(".inv-scene").hidden = state === "open";
    root.querySelector(".inv-card").hidden = state !== "open";
    root.querySelector(".inv-actions").hidden = state !== "open";
  }

  function open(DM) {
    if (root.dataset.state !== "closed") return;
    clearTimers();
    try { sessionStorage.setItem(KEY, "1"); } catch (e) { /* private mode */ }
    const done = () => {
      setState("open");
      root.querySelector("#inv-names").focus({ preventScroll: true });
    };
    if (DM.reducedMotion) { done(); return; }
    root.dataset.state = "opening";
    root.querySelector(".inv-env").setAttribute("aria-expanded", "true");
    timers.push(setTimeout(done, 1250));
  }

  function replay() {
    clearTimers();
    try { sessionStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    setState("closed");
    const env = root.querySelector(".inv-env");
    env.scrollIntoView({ block: "center", behavior: "instant" });
    env.focus({ preventScroll: true });
  }

  DM.registerPage("invitation", {
    render(el, DM) {
      root = el;
      const d = DM.data;
      el.innerHTML = `
        <div class="inv-sky" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
        <div class="inv-wrap">
          <header class="inv-head">
            <p class="eyebrow inv-eyebrow">${esc(d.dates)}</p>
            <h1 class="inv-title">The <em>Invitation</em></h1>
          </header>
          ${envelopeHtml(d)}
          ${cardHtml(d)}
          <div class="inv-actions">
            <button class="btn btn-ghost inv-replay" type="button"><span aria-hidden="true">↺</span> Seal it again</button>
            <a class="btn inv-rsvp-btn" href="#/rsvp">RSVP</a>
          </div>
        </div>`;

      el.querySelector(".inv-env").addEventListener("click", () => open(DM));
      el.querySelector(".inv-replay").addEventListener("click", replay);

      let opened = false;
      try { opened = sessionStorage.getItem(KEY) === "1"; } catch (e) { /* ignore */ }
      const startClosed = q.has("invclosed") || (!opened && !DM.reducedMotion);
      setState(startClosed ? "closed" : "open");
      if (startClosed && q.has("invauto")) timers.push(setTimeout(() => open(DM), 400));
    },
    leave() {
      // finish any half-played opening so the card is waiting when the guest comes back
      if (root && root.dataset.state === "opening") { clearTimers(); setState("open"); }
    }
  });
})();
