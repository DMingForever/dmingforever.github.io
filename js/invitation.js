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
    // shown in small italics under each name: one line on wider screens, split into these two parts on phones
    lineage: {
      groom: ["Grandson of Smt. Kamlesh Bhasin", "& Late Shri Badrinath Bhasin"],
      bride: ["Granddaughter of Late Smt. Sarada Menon", "& Late Shri Ramakrishnan Menon"]
    },
    compliments: "with best compliments from Sanjana &\u00a0Akash\u00a0Arora",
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
  const lineage = parts => [].concat(parts).map(p => `<span class="inv-lineage-part">${esc(p)}</span>`).join(" ");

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

  // Festive frame (original drawings): fabric canopy, marigold toran with bells,
  // marigold strings down the sides, paper fans and a bed of marigolds
  const fest = (() => {
    const uri = svg => `url('data:image/svg+xml,${encodeURIComponent(svg)}')`;
    const mg = (x, y, r, a, b) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${a}"/><circle r="${(r * .72).toFixed(2)}" fill="${b}" stroke="${a}" stroke-width="${(r * .28).toFixed(2)}" stroke-dasharray="1.1 .8"/><circle r="${(r * .34).toFixed(2)}" fill="${a}"/></g>`;
    const OR = "#ee7f1b", YE = "#ffc22e", DO = "#d9561a", LY = "#ffd970";
    const bell = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0 V6" stroke="#b8892b" stroke-width="1"/><path d="M-5 16 C-5 9 -3.5 6 0 6 C3.5 6 5 9 5 16 Z" fill="#d9a63a" stroke="#9c7022" stroke-width=".8"/><circle cy="17.5" r="1.8" fill="#9c7022"/></g>`;

    // bed of marigolds: layered ruffled petals, feathery leaves
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const PAL = {
      // [crevice, deep, mid, petal, light, tip]
      orange: ["#7a1e00", "#b83c02", "#e05a08", "#f47412", "#fd9228", "#ffb24e"],
      yellow: ["#6e4402", "#b87806", "#dc9a0c", "#f2b51a", "#fbcc3c", "#ffe68a"]
    };
    // ruffled petal: fan shape whose outer edge is a row of small uneven scallops
    const petal = (L, W, n) => {
      let d = `M0 0 C${(-W * .2).toFixed(2)} ${(-L * .2).toFixed(2)} ${(-W * .55).toFixed(2)} ${(-L * .55).toFixed(2)} ${(-W * .5).toFixed(2)} ${(-L * .82).toFixed(2)}`;
      for (let i = 0; i < n; i++) {
        const x0 = -W * .5 + W * i / n, x1 = -W * .5 + W * (i + 1) / n, t = (i + .5) / n;
        const arch = Math.sin(t * Math.PI) * L * .18, yb = -L * .82 - arch;
        const bump = L * (.07 + rnd() * .09);
        d += ` Q${((x0 + x1) / 2).toFixed(2)} ${(yb - bump * 2).toFixed(2)} ${x1.toFixed(2)} ${(-L * .82 - Math.sin(((i + 1) / n) * Math.PI) * L * .18 + (rnd() - .5) * L * .06).toFixed(2)}`;
      }
      return d + ` C${(W * .55).toFixed(2)} ${(-L * .55).toFixed(2)} ${(W * .2).toFixed(2)} ${(-L * .2).toFixed(2)} 0 0Z`;
    };
    const defs = pal => {
      const c = PAL[pal];
      const g = (k, a, b, d, e) => `<linearGradient id="pg-${pal}-${k}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c[a]}"/><stop offset=".5" stop-color="${c[b]}"/><stop offset=".86" stop-color="${c[d]}"/><stop offset="1" stop-color="${c[e]}"/></linearGradient>`;
      return g(0, 1, 3, 4, 5) + g(1, 1, 2, 3, 4) + g(2, 0, 1, 2, 3) +
        `<radialGradient id="sh-${pal}"><stop offset="0" stop-color="${c[0]}" stop-opacity=".45"/><stop offset=".5" stop-color="${c[0]}" stop-opacity=".12"/><stop offset="1" stop-color="${c[0]}" stop-opacity="0"/></radialGradient>`;
    };
    const D = (f, s) => `<defs>${defs("orange")}${defs("yellow")}${filt(f, s)}</defs>`;
    // crinkle filter, shared by all blooms in one SVG document
    const filt = (f, s) => `<filter id="crk" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="${s}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    // petals scattered over the head from the rim inwards; later (inner) ones overlap earlier ones
    const bloom = (x, y, R, pal, sd, n) => {
      if (sd) seed = sd;
      const c = PAL[pal], N = n || Math.round(Math.min(240, Math.max(110, R * 2.6)));
      let out = `<g transform="translate(${x} ${y})"><g filter="url(#crk)"><circle r="${(R * .86).toFixed(2)}" fill="${c[2]}"/>`;
      for (let k = 0; k < N; k++) {
        const t = k / N, r = R * (.74 * Math.pow(1 - t, .8) + .02) * (.9 + rnd() * .2);
        const a = rnd() * 360, ang = a + (rnd() - .5) * 70 * (1 - t * .3);
        const s = R * (R < 40 ? .36 - .12 * t : .3 - .1 * t) * (.8 + rnd() * .45), L = s, W = s * (1 + rnd() * .5);
        const p = petal(L, W, 3 + Math.floor(rnd() * 3));
        const tr = `translate(${(r * Math.sin(a * Math.PI / 180)).toFixed(2)} ${(-r * Math.cos(a * Math.PI / 180)).toFixed(2)}) rotate(${ang.toFixed(1)})`;
        // light from the top-left: petals facing it are lit, the far side falls into shade
        const face = Math.cos((a + 45) * Math.PI / 180) * (r / R) * 1.6 + (rnd() - .5) * .6, lv = face > .3 ? 0 : face > -.4 ? 1 : 2;
        if (k > N * .12) out += `<path d="${p}" transform="${tr} translate(0 ${(s * .08).toFixed(2)}) scale(1.08)" fill="${c[0]}" opacity=".55"/>`;
        out += `<path d="${p}" transform="${tr}" fill="url(#pg-${pal}-${lv})"/>`;
      }
      return out + `<circle r="${(R * .22).toFixed(2)}" fill="url(#sh-${pal})"/></g></g>`;
    };
    // fabric drapes: 4 colours, 2 layers
    const swag = (cx, w, col, dip, fold) => `<path d="M${cx - w} 0 H${cx + w} V6 Q${cx} ${dip * 2} ${cx - w} 6 Z" fill="${col}"/><path d="M${cx - w * .8} 4 Q${cx} ${dip * 1.5} ${cx + w * .8} 4" fill="none" stroke="${fold}" stroke-width="2.2" opacity=".55"/><path d="M${cx - w * .6} 3 Q${cx} ${dip * 1.05} ${cx + w * .6} 3" fill="none" stroke="${fold}" stroke-width="1.6" opacity=".4"/>`;
    const drape = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="120" viewBox="0 0 320 120">
      ${swag(80, 84, "#2f8f4e", 58, "#7cc58f")}${swag(240, 84, "#f2b52a", 58, "#ffe08a")}
      ${swag(0, 84, "#d63a3f", 48, "#ff8a7a")}${swag(320, 84, "#d63a3f", 48, "#ff8a7a")}${swag(160, 84, "#ef7a26", 48, "#ffc27a")}
    </svg>`;

    // marigold toran swag with a bell at each join
    let g = "";
    for (let i = 0; i <= 10; i++) { const t = i / 10; g += bloom(t * 90, 5 + 22 * 4 * t * (1 - t), 6, i % 2 ? "yellow" : "orange", i === 0 || i === 10 ? 31 : 0, 44); }
    const toran = `<svg xmlns="http://www.w3.org/2000/svg" width="90" height="56" viewBox="0 0 90 56">${D(.7, .35)}${bell(0, 8)}${bell(90, 8)}${g}</svg>`;

    // vertical marigold string
    const str = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="30" viewBox="0 0 16 30"><path d="M8 0 V30" stroke="#a36a1c" stroke-width=".8"/>${D(.7, .35)}${bloom(8, 7.5, 7.4, "yellow", 0, 48)}${bloom(8, 22.5, 7.4, "orange", 0, 48)}</svg>`;

    const fern = (x, y, rot, s) => {
      let f = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0 Q2 -20 0 -40" stroke="#2f6b2a" stroke-width="1.4" fill="none"/>`;
      for (let i = 1; i <= 7; i++) { const yy = -i * 5.2, l = 9 - i * .8; f += `<ellipse cx="${-l / 2 - 1}" cy="${yy}" rx="${l / 2}" ry="1.9" transform="rotate(-28 0 ${yy})" fill="#3d8a36"/><ellipse cx="${l / 2 + 1}" cy="${yy}" rx="${l / 2}" ry="1.9" transform="rotate(28 0 ${yy})" fill="#2f7a2c"/>`; }
      return f + `<ellipse cx="0" cy="-42" rx="1.8" ry="3.2" fill="#3d8a36"/></g>`;
    };
    const bed = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="100" viewBox="0 0 220 100">${D(.32, .8)}
      ${fern(10, 100, -40, 1.3)}${fern(44, 100, 18, 1.5)}${fern(86, 100, -12, 1.6)}${fern(124, 100, 30, 1.4)}${fern(164, 100, -24, 1.6)}${fern(204, 100, 14, 1.4)}
      ${bloom(26, 60, 17, "orange")}${bloom(68, 50, 18, "yellow")}${bloom(110, 62, 16, "orange")}${bloom(150, 48, 18, "orange")}${bloom(192, 60, 17, "yellow")}
      ${bloom(-4, 86, 15, "orange", 99)}${bloom(216, 86, 15, "orange", 99)}${bloom(46, 88, 16, "orange")}${bloom(88, 88, 17, "orange")}${bloom(130, 90, 15, "yellow")}${bloom(172, 88, 16, "orange")}
    </svg>`;

    // paper fan
    const fanCols = ["#d6336c", "#f08c2c", "#1f9e9a", "#f5c242"];
    let w = "";
    for (let i = 0; i < 24; i++) {
      const a0 = i / 24 * Math.PI * 2, a1 = (i + 1) / 24 * Math.PI * 2;
      w += `<path d="M50 50 L${(50 + 48 * Math.cos(a0)).toFixed(2)} ${(50 + 48 * Math.sin(a0)).toFixed(2)} A48 48 0 0 1 ${(50 + 48 * Math.cos(a1)).toFixed(2)} ${(50 + 48 * Math.sin(a1)).toFixed(2)} Z" fill="${fanCols[i % 4]}"/>`;
    }
    const fan = `<svg class="inv-fest-fan-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${w}
      <circle cx="50" cy="50" r="48" fill="none" stroke="#fff3d6" stroke-width="1.4" stroke-dasharray="2 2.4"/>
      <circle cx="50" cy="50" r="30" fill="none" stroke="#fff3d6" stroke-width=".8" opacity=".7"/>
      <circle cx="50" cy="50" r="12" fill="#f5c242" stroke="#d6336c" stroke-width="2.4"/><circle cx="50" cy="50" r="4" fill="#d6336c"/></svg>`;

    // shared with the D&M Shaadi world so its garlands match the invitation's marigolds
    window.DM.festArt = { drape: uri(drape), toran: uri(toran), str: uri(str), bed: uri(bed) };
    const bellEl = `<svg class="inv-fest-bell" viewBox="-7 0 14 20" aria-hidden="true" focusable="false">${bell(0, 0)}</svg>`;
    return `<div class="inv-fest" aria-hidden="true" style="--fx-drape:${uri(drape)};--fx-toran:${uri(toran)};--fx-str:${uri(str)};--fx-bed:${uri(bed)}">
      <div class="inv-fest-drape"></div><div class="inv-fest-toran"></div>
      ${["l1", "l2", "r1", "r2"].map(k => `<div class="inv-fest-str inv-fest-${k}">${bellEl}</div>`).join("")}
      <div class="inv-fest-fan inv-fest-fl">${fan}</div><div class="inv-fest-fan inv-fest-fr">${fan}</div>
      <div class="inv-fest-bed"></div>
    </div>`;
  })();

  const ICON = {
    mehfil: `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M20 5a11 11 0 1 0 7 19.6A12 12 0 0 1 20 5Z" fill="currentColor"/><path d="M24 7l.8 2.2L27 10l-2.2.8L24 13l-.8-2.2L21 10l2.2-.8Z" fill="currentColor"/></svg>`,
    social: `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 3c4 5 7 8 5.6 13.2C20.8 19 18.6 20 16 20s-4.8-1-5.6-3.8C9 11 12 9 16 3Z" fill="currentColor"/><path d="M16 10c1.8 2.4 2.8 3.8 2 5.8-.4 1.1-1.2 1.6-2 1.6s-1.6-.5-2-1.6c-.8-2 .2-3.4 2-5.8Z" fill="#fff" opacity=".6"/><path d="M7 22h18l-2 4H9Zm3 5h12l-1 2H11Z" fill="currentColor"/></svg>`,
    dance: `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 3c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10Z" fill="currentColor"/><path d="M26 21c.4 2.6 1.4 3.6 4 4-2.6.4-3.6 1.4-4 4-.4-2.6-1.4-3.6-4-4 2.6-.4 3.6-1.4 4-4Z" fill="currentColor"/></svg>`
  };

  // Ganpati in a filigree medallion (gold, from the couple's chosen design)
  const ganpati = `<img class="inv-ganpati" src="assets/ganpati.png" width="779" height="811" alt="Lord Ganesha" decoding="async">`;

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
    // one day (reception-only invite): simply "January 8 2027" on one line
    if (days.length === 1) return `<div class="inv-when" aria-label="${esc(d.dates)}">
      <span class="inv-when-row">
        <span class="inv-when-wd">${esc(first.month)}</span>
        <span class="inv-when-num">${esc(first.num)}</span>
        <span class="inv-when-wd">${esc(first.year)}</span>
      </span>
    </div>`;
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
    const venue = d.guest === "reception" ? `${d.venue.name},\n${d.venue.address}` : (INVITATION.venue || d.city);
    return `
    <article class="inv-card" id="inv-card" aria-labelledby="inv-names">
      ${fest}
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
            ${ganpati}
            <p class="inv-hosts">${INVITATION.hosts.map(esc).join(` <span class="inv-hosts-amp">&amp;</span><br>`)}</p>
            <p class="inv-invite">${lines(INVITATION.invite)}</p>
            <h2 class="inv-names" id="inv-names" tabindex="-1">
              <span class="inv-name">${esc(d.groom.first)}</span>
              ${INVITATION.lineage?.groom ? `<span class="inv-lineage">${lineage(INVITATION.lineage.groom)}</span>` : ""}
              <span class="inv-amp" aria-label="and">&amp;</span>
              <span class="inv-name">${esc(d.bride.first)}</span>
              ${INVITATION.lineage?.bride ? `<span class="inv-lineage">${lineage(INVITATION.lineage.bride)}</span>` : ""}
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
                  ${d.guest !== "reception" && e.venueInfo ? `<span class="inv-ev-sched">at ${esc(e.venueInfo.name)}</span>` : ""}
                  <span class="inv-ev-time">${splitTime(e.time)}</span>
                  ${(e.steps || []).filter(s => s.onCard !== false).map(s => `<span class="inv-ev-sched">${esc(s.name)} ${esc(/^\d/.test(s.time) ? "at " + s.time : s.time.charAt(0).toLowerCase() + s.time.slice(1))}</span>`).join("")}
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
