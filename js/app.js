/* Devansh & Mrinalini: core.
 *
 * Plain scripts (no modules) so the site also works opened straight from disk (file://).
 * Every other script registers itself on window.DM; DM.start() runs on DOMContentLoaded.
 *
 *   DM.data                 the facts (names, dates, events); render from this, never hard-code
 *   DM.registerPage(id, m)  m.render(el, DM) once; optional m.enter(el, DM) / m.leave(el, DM)
 *   DM.registerEvent(id, m) same, for the three event worlds inside the Events page
 *   DM.registerIntro(m)     m.play(el, DM, done): opening sequence; must call done() when finished
 *   DM.reducedMotion        true when the guest asked for less motion; keep it calm then
 *   DM.reveal(root)         fades in [data-reveal] children as they scroll into view
 */
(function () {
  "use strict";

  const data = {
    bride: { first: "Mrinalini", last: "Nandakumar" },
    groom: { first: "Devansh", last: "Bhasin" },
    monogram: "D&M",
    hashtag: null,            // TODO: couple to provide, e.g. "#DevanshKiMrinalini"
    dates: "7 – 8 January 2027",
    city: "Indore",
    venue: {
      name: "Essentia Luxury Hotel",
      address: "Near World Cup Square, Pipliyahana, Indore, Madhya Pradesh 452016",
      mapUrl: "https://www.google.com/maps/search/?api=1&query=Essentia+Luxury+Hotel+World+Cup+Square+Pipliyahana+Indore"
    },
    // Celebration kicks off with the first event; used for the countdown.
    startsAt: "2027-01-07T20:00:00+05:30",   // Mehfil Night, 8 PM India time
    events: [
      {
        id: "mehfil",
        name: "D&M Mehfil Night",
        short: "Mehfil Night",
        kind: "Welcome Dinner",
        vibe: "Sufi night",
        day: "Thursday",
        date: "7 January 2027",
        dateShort: "7 Jan",
        time: "8:00 PM onwards",
        venue: "Essentia Luxury Hotel, Indore",
        dressCode: "Ethnic wear, no theme",
        details: null          // TODO
      },
      {
        id: "social",
        name: "D&M Social",
        short: "D&M Social",
        kind: "Welcome Lunch",
        vibe: "Day-trip rave",
        day: "Friday",
        date: "8 January 2027",
        dateShort: "8 Jan",
        time: "12:00 PM – 3:00 PM",
        venue: "Essentia Luxury Hotel, Indore",
        dressCode: "Warm, vibrant tones",
        details: null
      },
      {
        id: "dance",
        name: "D&M: Sip, Dine & Dance",
        short: "Sip, Dine & Dance",
        kind: "Sangeet & Reception",
        vibe: "Electric forest",
        day: "Friday",
        date: "8 January 2027",
        dateShort: "8 Jan",
        time: "8:00 PM – 12:00 AM",
        venue: "Essentia Luxury Hotel, Indore",
        dressCode: "Soft jewel tones",
        details: null
      }
    ]
  };
  data.eventById = Object.fromEntries(data.events.map(e => [e.id, e]));

  const pages = {}, events = {};
  let intro = null;
  const rendered = new Set();
  let current = null;

  const DM = {
    data,
    // ?shot = screenshot mode for headless checks: no intro, no motion, everything revealed
    shot: new URLSearchParams(location.search).has("shot"),
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches || new URLSearchParams(location.search).has("shot"),
    registerPage(id, m) { pages[id] = m; },
    registerEvent(id, m) { events[id] = m; },
    registerIntro(m) { intro = m; },
    go(hash) { location.hash = hash; },
    reveal,
    start
  };
  window.DM = DM;

  // ---------- helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  let revealObserver;
  function reveal(root = document) {
    const els = $$("[data-reveal]:not(.is-in)", root);
    if (DM.reducedMotion || !("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("is-in")); return; }
    revealObserver ||= new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add("is-in"); revealObserver.unobserve(en.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(e => revealObserver.observe(e));
  }

  function safe(fn, label) {
    try { return fn(); } catch (err) { console.error(`[DM] ${label} failed`, err); }
  }

  // ---------- routing: #/page or #/events/<eventId> ----------
  function parse() {
    const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    const page = $(`#page-${parts[0]}`) ? parts[0] : "home";
    return { page, sub: parts[1] || null };
  }

  function renderOnce(id, el, m) {
    if (!m || rendered.has(id)) return;
    rendered.add(id);
    safe(() => m.render(el, DM), `render ${id}`);
  }

  function route() {
    const { page, sub } = parse();
    const el = $(`#page-${page}`);

    if (page === "events") {
      for (const e of data.events) renderOnce(`event:${e.id}`, $(`#event-${e.id}`), events[e.id]);
    }
    renderOnce(`page:${page}`, el, pages[page]);

    const entering = current !== page;
    if (entering) {
      if (current) safe(() => pages[current]?.leave?.($(`#page-${current}`), DM), `leave ${current}`);
      // leaving Events: stop whichever world is live (its rAF would otherwise keep running unseen)
      if (current === "events") {
        const liveId = document.body.dataset.theme;
        if (events[liveId]) safe(() => events[liveId].leave?.($(`#event-${liveId}`), DM), `leave ${liveId}`);
        $$(".event-switcher a").forEach(a => a.classList.remove("is-active"));
      }
      $$("main > .page").forEach(p => { p.hidden = p !== el; });
      document.body.dataset.page = page;
      if (page !== "events") document.body.dataset.theme = page;
      $$(".tab").forEach(t => t.setAttribute("aria-current", t.dataset.tab === page ? "page" : "false"));
      safe(() => pages[page]?.enter?.(el, DM), `enter ${page}`);
      current = page;
      if (!sub) window.scrollTo({ top: 0, behavior: "instant" });
    }

    reveal(el);

    if (page === "events") {
      watchWorlds();
      if (sub && $(`#event-${sub}`)) {
        requestAnimationFrame(() => $(`#event-${sub}`).scrollIntoView({ behavior: DM.reducedMotion ? "auto" : "smooth", block: "start" }));
      } else if (entering) {
        // only on arrival; re-clicking the Events tab mid-page must not knock the live world's theme off
        document.body.dataset.theme = "events";
      }
    }
    document.title = page === "home" ? "Devansh weds Mrinalini · 7–8 January 2027"
      : `${$(`.tab[data-tab="${page}"] .tab-label`)?.textContent || ""} · Devansh & Mrinalini`;
  }

  // On the Events page, the whole site (nav, background) takes on the theme of the world in view.
  let worldObserver;
  function watchWorlds() {
    if (worldObserver) return;
    const worlds = $$(".event-world");
    const visible = new Map();
    worldObserver = new IntersectionObserver(entries => {
      for (const en of entries) visible.set(en.target.dataset.event, en.intersectionRatio);
      if (document.body.dataset.page !== "events") return;
      let best = null, ratio = 0.15;
      for (const [id, r] of visible) if (r > ratio) { best = id; ratio = r; }
      const theme = best || "events";
      if (document.body.dataset.theme !== theme) {
        const prev = document.body.dataset.theme;
        document.body.dataset.theme = theme;
        $$(".event-switcher a").forEach(a => a.classList.toggle("is-active", a.dataset.jump === best));
        for (const id of [prev, best]) {
          const m = events[id];
          if (!m) continue;
          safe(() => (id === best ? m.enter : m.leave)?.($(`#event-${id}`), DM), `${id === best ? "enter" : "leave"} ${id}`);
        }
      }
    }, { threshold: [0, 0.15, 0.3, 0.5, 0.7, 0.9] });
    worlds.forEach(w => worldObserver.observe(w));
  }

  // ---------- nav: shrink on scroll ----------
  function navScroll() {
    const nav = $("#site-nav");
    let ticking = false;
    addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { nav.classList.toggle("is-scrolled", scrollY > 24); ticking = false; });
    }, { passive: true });
  }

  // ---------- start ----------
  function start() {
    if (DM.shot) document.documentElement.classList.add("shot");
    navScroll();
    addEventListener("hashchange", route);

    const introEl = $("#intro");
    const seen = sessionStorage.getItem("dm-intro-seen") === "1";
    const wantsHome = parse().page === "home";
    const finish = () => {
      sessionStorage.setItem("dm-intro-seen", "1");
      document.body.classList.remove("intro-playing");
      document.body.classList.add("intro-done");
      introEl.remove();
      route();
    };

    if (intro && !seen && wantsHome && !DM.shot && !new URLSearchParams(location.search).has("nointro")) {
      document.body.classList.add("intro-playing");
      introEl.setAttribute("aria-hidden", "false");
      let done = false;
      const once = () => { if (!done) { done = true; finish(); } };
      setTimeout(once, 15000); // never trap anyone in the intro
      try { intro.play(introEl, DM, once); } catch (err) { console.error("[DM] intro failed", err); once(); }
    } else {
      finish();
    }
  }

  document.addEventListener("DOMContentLoaded", start);
})();
