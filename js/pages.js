/* Devansh & Mrinalini: supporting pages (Our Story, Travel, RSVP).
 *
 * Renders into #page-story, #page-travel and #page-rsvp. Styles live in css/pages.css.
 * Event names, days, dates and times always come from DM.data.events (js/app.js).
 *
 * The RSVP form posts to a Google Sheet (see rsvp/SETUP.md) once CONTENT.rsvp.endpoint is set.
 * Until then it is a preview: submitting sends nothing and shows an "RSVPs open soon" message.
 */
(function () {
  "use strict";

  /* =====================================================================================
   * CONTENT FOR THE COUPLE TO FILL IN
   * -------------------------------------------------------------------------------------
   * Everything still unknown lives here. Any value left as null shows a "To be announced"
   * chip on the site. Replace null with a string (plain text) to publish it.
   * ===================================================================================== */
  const CONTENT = {
    story: {
      intro: "The chapters that led us here, as told by Mrinalini. Devansh disputes at least one of them.",
      // text: a string, or a list of strings (one per paragraph). when: null hides the date line.
      // photo: null for now. Later: a relative path such as "assets/pages/first-date.jpg"
      chapters: [
        { id: "date", title: "First date", when: "Nana’s Green Tea 🍵", photo: "assets/pages/first-date.jpg", caption: "The earliest photo we have from our dates", text: [
          "It started over matcha. Devansh arrived with three topics: big tech, AI and crypto. He covered all three. Thoroughly. Somewhere between the blockchain and the chatbots, he asked me a data engineering interview question. On a first date. I’m still not sure if I passed.",
          "I walked out fully convinced there would be no second date, and, being me, I told him why: “You talk a lot.” Most people would have sulked. Devansh just nodded and said, “A lot of people have told me that. Tell me next time I do.” Annoyingly mature. Points were awarded.",
          "Then we went for a walk with no destination, which worked out perfectly, because it turned out neither of us could have found one anyway. Two equally lost people, equally delighted about it. He’s been talking ever since, and I’ve loved listening… and yapping right back. Honestly, we’ve been yapping ever since."
        ] },
        { id: "love", title: "The first “I love you”", when: "A matter of some dispute", photo: "assets/pages/i-love-you.jpg", caption: "The Japanese-themed 28th", text: [
          "Officially, this case is still open.",
          "Exhibit A, my version: I helped Devansh throw a Japanese-themed 28th birthday. We put paper fans on every wall and Japanese art up, handed out fans as return gifts and enforced a strict kimono dress code. He loooved it. Shortly after, he said “I love you.” First. Case closed.",
          "Exhibit B, his version: I said it first, in April 2024.",
          "The court has reviewed both versions and ruled in my favour. Whatever. :p"
        ] },
        { id: "proposal", title: "The proposal", when: "17 October 2026 · Mount Rainier", photo: "assets/pages/proposal.jpg", caption: "Take two: the ring goes back on", text: [
          "The day before, Devansh was being very suspicious for a man planning a “chill staycation” at Rainier. Wear this. Don’t wear that. Actually, maybe the other thing.",
          "So naturally I suspected a proposal and started crimping my hair and doing my makeup. His response? “Why are you getting so dressed up just for a hike?” SIR. WHAT AM I SUPPOSED TO WEAR?! I ended up packing, for one single day, for a proposal, a hike, a staycation and, at this point, possibly an earthquake.",
          "On the day itself, Devansh, a man who has never once in his life worried about being on time, got into the car and immediately started watching the clock like a flight was leaving without him. Then, as we got close to the spot, we got into a huge fight, which stressed the poor thing out even more.",
          "Then came a short, very steep hike. In a dress. A DRESS. At the top, he knelt down to “tie his shoelace”. The oldest trick in the book. Gasp. Who could have seen it coming. And then he said some of the sweetest words he has ever said to me, and I wanted to hug him through every single one of them.",
          "Now, in my defence, I had done zero preparation. I said yes before he’d even asked the question. When he opened the box, I took the ring out and put it on myself; nobody told me that was his job. Then I dropped it. A ring I’d owned for about forty seconds, rolling toward a lake. Thankfully I spotted it just in time, and it went right back where it belongs.",
          "It was chaotic, it was unhinged, it was completely us, and I wouldn’t change a thing. Our best “funniest” friends were there to witness it all and laugh through every second of it with us. It was beautiful. I love him."
        ] },
        // The big day's date is a real fact, so it is filled from DM.data.dates
        { id: "day", title: "The big day", when: "__DATES__", photo: "assets/pages/big-day.jpg", caption: "See you on the dance floor",
          text: "No story yet. This chapter, we write together with all of you." }
      ]
    },

    travel: {
      intro: "Everything you need to get to Indore, settle in at Essentia, and make the most of a city that runs on poha, jalebi and late-night chaat.",
      // value: a string, or { text, href } for a link. Sources: hotel FAQ (essentiahotels.in), Airports Authority
      // of India, Uber's Indore pages, Wikipedia, Wikivoyage, MP Tourism, IMD climate normals, indianvisaonline.gov.in
      // (researched Dec 2026; flight and train schedules change, so guests should check before booking).
      sections: [
        { id: "there", title: "Getting there", icon: "plane", items: [
          { label: "By air", value: "Fly into Devi Ahilya Bai Holkar Airport (IDR), about 12 km and 30–45 minutes from Essentia. There are direct flights from Delhi, Mumbai, Bengaluru, Hyderabad, Chennai, Kolkata, Pune, Ahmedabad, Goa, Jaipur and more." },
          { label: "International travel", value: "Most international routes connect through Delhi (DEL) or Mumbai (BOM), both with frequent onward flights to Indore. Book one ticket through to IDR, and leave at least 3 hours for the connection if you change terminals." },
          { label: "By train", value: "Indore Junction (INDB) is the main station. Daily trains include the Indore–New Delhi Intercity (about 13½ hours) and the Avantika Express from Mumbai (about 12 hours). Check current times on IRCTC." },
          { label: "By road", value: "Ujjain is about 1 hour away, Bhopal about 3½–4 hours, Ahmedabad roughly 6–7 hours and Mumbai about 8–9 hours." }
        ] },
        { id: "stay", title: "Where to stay", icon: "stay", items: [
          { label: "Essentia Luxury Hotel", value: () => DM.data.copy.stay },
          { label: "Address", value: { text: "Near World Cup Square, Pipliyahana, Indore 452016 ↗", href: "https://www.google.com/maps/search/?api=1&query=Essentia+Luxury+Hotel+World+Cup+Square+Pipliyahana+Indore" } },
          { label: "Reservations", value: { text: "reservations.indore@essentiahotels.in", href: "mailto:reservations.indore@essentiahotels.in" } },
          { label: "Phone", value: { text: "+91 731 672 5777", href: "tel:+917316725777" } },
          { label: "At the hotel", value: "Outdoor pool, a 24-hour restaurant, a 24-hour travel desk, currency exchange and parking. Airport pick-up can be arranged on request." }
        ] },
        { id: "around", title: "Getting around", icon: "car", items: [
          { label: "Uber", value: "Runs 24/7 in Indore, including Uber Auto. From the airport to the city expect roughly ₹270 for an auto and ₹420–500 for a car. Install the app before you land." },
          { label: "At the airport", value: "No data? There’s a prepaid taxi booth in the Arrival Hall, plus Ola and Star Cabs desks." },
          { label: "Auto-rickshaws", value: "Everywhere, and the quickest way to hop around the old city. Agree on the fare before you set off." },
          { label: "Day trips", value: "The hotel’s travel desk can arrange a car for a day, which is the easiest way to do Ujjain or Maheshwar." }
        ] },
        { id: "know", title: "Good to know", icon: "star", items: [
          { label: "Weather", value: "Early January is lovely: sunny days around 26°C (79°F), cool nights around 10–13°C (50–55°F) and almost no rain." },
          { label: "What to pack", value: () => DM.data.copy.pack },
          { label: "Water", value: "Stick to sealed bottled water, and skip ice from street stalls." },
          { label: "Fun fact", value: "Indore has been ranked India’s cleanest city again and again. Try not to drop that jalebi wrapper." }
        ] }
      ],

      // Explore Indore: ranked by consensus across Wikipedia, Wikivoyage and MP Tourism (Google ratings were not accessible)
      explore: [
        { id: "eat", title: "Eat like a local", items: [
          { name: "Sarafa Bazaar", note: "A jewellery market by day that turns into Indore’s famous night food market from about 8 PM. Try bhutte ka kees, garadu (a winter special), khopra pattice, malpua with rabdi, and the dahi vada at Joshi Dahi Bade." },
          { name: "Chappan Dukan", note: "Fifty-six food shops on one strip in New Palasia. Go for a poha-jalebi breakfast and keep snacking." },
          { name: "Ravi’s Kachori", note: "Classic Indori kachori." },
          { name: "Nafees Cakes", note: "A long-running New Palasia bakery and restaurant." }
        ] },
        { id: "see", title: "See the city", items: [
          { name: "Rajwada", note: "The seven-storey Holkar palace in the heart of the old city, freshly restored. Pair it with Sarafa in the evening." },
          { name: "Lal Bagh Palace", note: "A grand Holkar palace from 1886–1921. Open 10 AM–5 PM, closed Mondays and public holidays." },
          { name: "Khajrana Ganesh", note: "The city’s best-loved Ganesh temple, and the closest big sight to Essentia." },
          { name: "Kanch Mandir", note: "A Jain temple covered entirely in glass and mirrors, near Rajwada." }
        ] },
        { id: "trips", title: "Day trips", items: [
          { name: "Ujjain · about 1 hour", note: "Home of Mahakaleshwar, one of the twelve Jyotirlingas. The early-morning Bhasma Aarti needs advance online booking." },
          { name: "Maheshwar · about 2–2½ hours", note: "Ahilya Fort and broad ghats on the Narmada, and the home of Maheshwari handloom. Buy sarees at the source from the Rehwa Society." },
          { name: "Omkareshwar · about 2–2½ hours", note: "A Jyotirlinga temple on an island shaped like ‘Om’ in the Narmada." },
          { name: "Mandu · about 2½–3 hours", note: "Romantic Afghan-era ruins: Jahaz Mahal, Hoshang Shah’s Tomb and Roopmati’s Pavilion. Best as a full day out." }
        ] },
        { id: "shop", title: "Shop", items: [
          { name: "Mrignayani emporium", note: "The MP government emporium, for genuine Maheshwari and Chanderi sarees." },
          { name: "Sitlamata Bazaar", note: "The city’s busy retail saree market. Note that most markets close on Sundays." },
          { name: "Indori namkeen", note: "Take some home. Indore is famous for it." }
        ] }
      ]
    },

    rsvp: {
      // Paste your Google Apps Script web app URL here (ends in /exec). See rsvp/SETUP.md.
      // While this is null the form is a preview and nothing is sent.
      endpoint: "https://script.google.com/macros/s/AKfycbwwK3LL5r_ed4H8VNpTiN5Gc34pz_jX5WNpNBb47QXtbTbaIioBatcfV8RxUxOBYUun/exec",
      opensOn: null,          // e.g. "1 October 2026"; shown in the banner when set
      respondBy: null,        // RSVP deadline
      contact: null,          // who to message with questions
      faq: []          // questions & answers: { q: "...", a: "..." } (section hidden while empty)
    }
  };
  /* ===================================================================================== */

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tba = (label = "To be announced") => `<span class="tba">${esc(label)}</span>`;
  const linkOrVal = v => (v && typeof v === "object")
    ? `<a href="${esc(v.href)}"${/^https?:/.test(v.href) ? ' target="_blank" rel="noopener"' : ""}>${esc(v.text)}</a>`
    : val(v);
  const val = (v, label) => (v == null || v === "" ? tba(label) : esc(v));

  /* ---------- shared art (original, decorative, aria-hidden) ---------- */

  // A small mandala built from rotated petals and dotted rings.
  function mandala(cls = "") {
    let petals = "", dots = "";
    for (let i = 0; i < 16; i++) petals += `<path d="M50 50 C46 38 46 26 50 14 C54 26 54 38 50 50Z" transform="rotate(${i * 22.5} 50 50)"/>`;
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; dots += `<circle cx="${(50 + Math.cos(a) * 44).toFixed(2)}" cy="${(50 + Math.sin(a) * 44).toFixed(2)}" r="1.1"/>`; }
    return `<svg class="pg-mandala ${cls}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" stroke-width=".6">${petals}<circle cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="10"/><circle cx="50" cy="50" r="5"/></g>
      <g fill="currentColor">${dots}<circle cx="50" cy="50" r="2"/></g></svg>`;
  }

  // A marigold garland swag across the top of the hero.
  function garland() {
    let beads = "";
    const n = 46;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = t * 1200;
      const y = 6 + Math.sin(t * Math.PI * 3) ** 2 * 46;
      const c = i % 3 === 0 ? "var(--rani)" : i % 3 === 1 ? "var(--marigold)" : "var(--saffron)";
      beads += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 3 === 0 ? 7 : 9}" fill="${c}"/>`;
    }
    return `<svg class="pg-garland" viewBox="-10 -10 1220 80" preserveAspectRatio="none" aria-hidden="true" focusable="false">${beads}</svg>`;
  }

  // Paisley used as a divider ornament.
  const paisley = `<svg class="pg-paisley" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M20 36c-9 0-14-6-14-13 0-8 7-13 14-13 5 0 8-3 8-7 6 4 8 10 8 15 0 10-7 18-16 18z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="18" cy="24" r="4" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="18" cy="24" r="1.4" fill="currentColor"/></svg>`;
  const divider = `<div class="pg-divider" aria-hidden="true"><span></span>${paisley}<span></span></div>`;

  // Jharokha (arched window) photo frame placeholder.
  function archFrame(id) {
    return `<svg class="pg-arch" viewBox="0 0 200 240" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="pg-ag-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c1648"/><stop offset="1" stop-color="#140a22"/></linearGradient>
        <clipPath id="pg-ac-${id}"><path d="M30 232V110C30 70 60 44 100 18c40 26 70 52 70 92v122z"/></clipPath>
      </defs>
      <path d="M18 238V108C18 62 54 34 100 6c46 28 82 56 82 102v130" fill="none" stroke="var(--gold)" stroke-width="1.5" opacity=".55"/>
      <path d="M30 232V110C30 70 60 44 100 18c40 26 70 52 70 92v122z" fill="url(#pg-ag-${id})" stroke="var(--gold)" stroke-width="1.2"/>
      <g clip-path="url(#pg-ac-${id})" fill="none" stroke="var(--accent)" stroke-width=".8" opacity=".35">
        <circle cx="100" cy="150" r="30"/><circle cx="100" cy="150" r="52"/><circle cx="100" cy="150" r="74"/>
      </g>
      <g fill="var(--gold)" opacity=".8"><circle cx="100" cy="6" r="3"/><circle cx="18" cy="238" r="2.5"/><circle cx="182" cy="238" r="2.5"/></g>
      <g transform="translate(100 150)" fill="none" stroke="var(--paper)" stroke-width="1.4" opacity=".55">
        <rect x="-18" y="-12" width="36" height="26" rx="4"/><circle cx="0" cy="1" r="7"/><path d="M-8 -12l3-5h10l3 5"/>
      </g>
    </svg>`;
  }

  const icons = {
    plane: `<path d="M3 14l7-2 4-8 2 1-2 7 6 1 2-2h2l-2 4 2 4h-2l-2-2-6 1 2 7-2 1-4-8-7-2z"/>`,
    stay:  `<path d="M4 22V10l8-6 8 6v12"/><path d="M9 22v-6h6v6"/><path d="M2 11l10-8 10 8"/>`,
    car:   `<path d="M3 16v-4l2-5h14l2 5v4z"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/><path d="M3 12h18"/>`,
    star:  `<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z"/>`
  };
  const icon = k => `<svg class="pg-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${icons[k]}</g></svg>`;

  function hero({ id, eyebrow, script, serif, sub }) {
    return `<header class="pg-hero">
      ${garland()}
      ${mandala("pg-hero-mandala")}
      <div class="wrap pg-hero-inner">
        <p class="eyebrow" data-reveal="fade">${eyebrow}</p>
        <h1 id="${id}" class="pg-title" data-reveal style="--d:80ms"><span class="pg-title-script">${script}</span><span class="pg-title-serif">${serif}</span></h1>
        <div class="pg-hero-sub" data-reveal style="--d:160ms">${sub}</div>
        ${divider}
      </div>
    </header>`;
  }

  /* =====================================================================================
   * OUR STORY
   * ===================================================================================== */
  DM.registerPage("story", {
    render(el, DM) {
      const d = DM.data, C = CONTENT.story;
      el.setAttribute("aria-labelledby", "pg-story-title");
      el.removeAttribute("aria-label");
      const chapters = C.chapters.map((c, i) => {
        const when = c.when === "__DATES__" ? d.dates : c.when;
        const isDay = c.id === "day";
        const photo = c.photo
          ? `<img class="pg-photo" src="${esc(c.photo)}" alt="${esc(c.alt || `Devansh and Mrinalini: ${c.title}`)}" loading="lazy">`
          : archFrame(c.id);
        return `<li class="pg-chapter ${i % 2 ? "is-right" : "is-left"} ${isDay ? "is-day" : ""}" data-reveal style="--d:${60 * (i % 2)}ms">
          <span class="pg-node" aria-hidden="true"><span></span></span>
          <article class="pg-card pg-chapter-card" aria-labelledby="pg-ch-${c.id}">
            <figure class="pg-photo-slot">${photo}${c.photo ? (c.caption ? `<figcaption class="pg-photo-cap pg-photo-cap-real">${esc(c.caption)}</figcaption>` : "") : `<figcaption class="pg-photo-cap">Photo coming soon</figcaption>`}</figure>
            <div class="pg-chapter-body">
              <p class="pg-chapter-num">Chapter ${["one", "two", "three", "four"][i] || i + 1}</p>
              <h2 id="pg-ch-${c.id}" class="pg-chapter-title">${esc(c.title)}</h2>
              ${when ? `<p class="pg-chapter-when">${esc(when)}</p>` : ""}
              ${c.text ? [].concat(c.text).map(t => `<p class="pg-chapter-text">${esc(t)}</p>`).join("") : `<p class="pg-chapter-text pg-soon">${tba("Story coming soon")}</p>`}
              ${isDay ? `<p class="pg-chapter-links"><a class="btn-ghost btn pg-btn-sm" href="#/events">See the events</a></p>` : ""}
            </div>
          </article>
        </li>`;
      }).join("");

      el.innerHTML = `
        ${hero({ id: "pg-story-title", eyebrow: `${esc(d.groom.first)} &amp; ${esc(d.bride.first)}`, script: "Our", serif: "Story",
                 sub: C.intro ? `<p>${esc(C.intro)}</p>` : `<p>The chapters that led us to ${esc(d.dates)}.</p><p class="pg-mt">${tba("Our words coming soon")}</p>` })}
        <div class="wrap pg-story">
          <ol class="pg-timeline">${chapters}</ol>
          <div class="pg-story-end" data-reveal>
            <p class="pg-end-script">see you in ${esc(d.city || "Indore")}</p>
          </div>
        </div>`;
    }
  });

  /* =====================================================================================
   * TRAVEL
   * ===================================================================================== */
  DM.registerPage("travel", {
    render(el, DM) {
      const d = DM.data, C = CONTENT.travel;
      el.setAttribute("aria-labelledby", "pg-travel-title");
      el.removeAttribute("aria-label");

      const glance = d.events.map((e, i) => `
        <li data-reveal style="--d:${i * 80}ms">
          <a class="pg-glance-item pg-ev-${esc(e.id)}" href="#/events/${esc(e.id)}">
            <span class="pg-glance-date"><span class="pg-glance-day">${esc(e.day)}</span><span class="pg-glance-num">${esc(e.dateShort)}</span></span>
            <span class="pg-glance-main">
              <span class="pg-glance-kind">${esc(e.kind)}</span>
              <span class="pg-glance-name">${esc(e.name)}</span>
              <span class="pg-glance-time">${esc(e.date)} · ${esc(e.time)}</span>
            </span>
            <span class="pg-glance-arrow" aria-hidden="true">→</span>
          </a>
        </li>`).join("");

      const cards = C.sections.map((s, i) => `
        <article class="pg-card pg-travel-card" data-reveal style="--d:${(i % 2) * 80}ms" aria-labelledby="pg-tr-${s.id}">
          <div class="pg-travel-head">
            <span class="pg-ico-wrap">${icon(s.icon)}</span>
            <h2 id="pg-tr-${s.id}" class="pg-card-title">${esc(s.title)}</h2>
          </div>
          <dl class="pg-facts">
            ${s.items.map(it => `<div class="pg-fact"><dt>${esc(it.label)}</dt><dd>${linkOrVal(typeof it.value === "function" ? it.value() : it.value)}</dd></div>`).join("")}
          </dl>
        </article>`).join("");

      el.innerHTML = `
        ${hero({ id: "pg-travel-title", eyebrow: "Plan your trip", script: "Travel", serif: "&amp; Stay",
                 sub: `<p>${C.intro ? esc(C.intro) : "Everything you need to get to us, and around once you’re here."}</p>
                       <p class="pg-mt pg-where"><span class="pg-where-lbl">City</span> ${val(d.city, "To be announced")}</p>
                       ${d.venue ? `<div class="pg-venue">
                         <span class="pg-where-lbl">${esc(d.copy.venueLabel)}</span>
                         <p class="pg-venue-name">${esc(d.venue.name)}</p>
                         <p class="pg-venue-addr">${esc(d.venue.address)}</p>
                         <a class="btn btn-ghost pg-venue-map" href="${esc(d.venue.mapUrl)}" target="_blank" rel="noopener">Open in Maps<span aria-hidden="true">↗</span></a>
                       </div>` : `<div class="pg-venue"><span class="pg-where-lbl">${esc(d.copy.venueLabel)}</span><p class="pg-venue-name">${tba()}</p></div>`}
                       ${d.guest !== "reception" ? d.events.filter(e => e.venueInfo).map(e => `<div class="pg-venue">
                         <span class="pg-where-lbl">Venue · ${esc(e.kind.toLowerCase())}</span>
                         <p class="pg-venue-name">${esc(e.venueInfo.name)}</p>
                         <p class="pg-venue-addr">${esc(e.venueInfo.address)}</p>
                         <a class="btn btn-ghost pg-venue-map" href="${esc(e.venueInfo.mapUrl)}" target="_blank" rel="noopener">Open in Maps<span aria-hidden="true">↗</span></a>
                       </div>`).join("") : ""}` })}
        <div class="wrap pg-travel">
          <section class="pg-glance" aria-labelledby="pg-glance-title">
            <h2 id="pg-glance-title" class="pg-section-title" data-reveal><span class="eyebrow">At a glance</span>${esc(d.dates)}</h2>
            <ol class="pg-glance-list">${glance}</ol>
          </section>
          <div class="pg-travel-grid">${cards}</div>
          ${C.explore ? `
          <section class="pg-explore" aria-labelledby="pg-explore-title">
            <h2 id="pg-explore-title" class="pg-section-title" data-reveal><span class="eyebrow">Free afternoon?</span>Explore Indore</h2>
            <div class="pg-explore-grid">
              ${C.explore.map((g, gi) => `
              <article class="pg-card pg-explore-card" data-reveal style="--d:${(gi % 2) * 80}ms" aria-labelledby="pg-ex-${g.id}">
                <h3 id="pg-ex-${g.id}" class="pg-card-title">${esc(g.title)}</h3>
                <ol class="pg-explore-list">
                  ${g.items.map(it => `<li><span class="pg-explore-name">${esc(it.name)}</span><span class="pg-explore-note">${esc(it.note)}</span></li>`).join("")}
                </ol>
              </article>`).join("")}
            </div>
          </section>` : ""}
          <p class="pg-note" data-reveal>Questions about getting here? Ask us anytime. We’re happy to help you plan.</p>
        </div>`;
    }
  });

  /* =====================================================================================
   * RSVP: posts to the Google Sheet at CONTENT.rsvp.endpoint (preview only while it is null)
   * ===================================================================================== */
  DM.registerPage("rsvp", {
    render(el, DM) {
      const d = DM.data, C = CONTENT.rsvp;
      el.setAttribute("aria-labelledby", "pg-rsvp-title");
      el.removeAttribute("aria-label");

      const evChecks = d.events.map(e => `
        <label class="pg-check pg-ev-${esc(e.id)}">
          <input type="checkbox" name="events" value="${esc(e.id)}"${d.events.length === 1 ? " checked" : ""}>
          <span class="pg-check-box" aria-hidden="true"></span>
          <span class="pg-check-text"><span class="pg-check-name">${esc(e.name)}</span><span class="pg-check-meta">${esc(e.kind)} · ${esc(e.day)} ${esc(e.dateShort)}</span></span>
        </label>`).join("");

      const faq = C.faq.map((f, i) => `
        <details class="pg-faq-item" data-reveal style="--d:${i * 50}ms">
          <summary><span>${esc(f.q)}</span><span class="pg-faq-plus" aria-hidden="true"></span></summary>
          <div class="pg-faq-a">${f.a ? `<p>${esc(f.a)}</p>` : `<p>${tba("Answer coming soon")}</p>`}</div>
        </details>`).join("");

      el.innerHTML = `
        ${hero({ id: "pg-rsvp-title", eyebrow: "Kindly reply", script: "Will you", serif: "join us?",
                 sub: `<p>Let us know if you can celebrate with us on ${esc(d.dates)}.</p>` })}
        <div class="wrap pg-rsvp">
          ${C.endpoint ? (C.respondBy ? `
          <div class="pg-banner pg-banner-live" role="note" data-reveal>
            <span class="pg-banner-dot" aria-hidden="true"></span>
            <div>
              <p class="pg-banner-title">Kindly reply by ${esc(C.respondBy)}</p>
              <p class="pg-banner-text">Plans changed? Just send the form again with the same email and we’ll update your reply.</p>
            </div>
          </div>` : "") : `
          <div class="pg-banner" role="note" data-reveal>
            <span class="pg-banner-dot" aria-hidden="true"></span>
            <div>
              <p class="pg-banner-title">RSVP opens soon</p>
              <p class="pg-banner-text">This form is a preview and can’t send replies yet. We’ll share the link when RSVPs open${C.opensOn ? ` on ${esc(C.opensOn)}` : ""}.
                <span class="pg-banner-meta">Reply by ${val(C.respondBy, "Date to come")}</span></p>
            </div>
          </div>`}

          <form class="pg-card pg-form" novalidate aria-describedby="pg-form-hint" data-reveal>
            <p id="pg-form-hint" class="pg-hint">Fields marked <span aria-hidden="true">*</span><span class="pg-sr">with an asterisk</span> are required.</p>

            <div class="pg-row">
              <div class="pg-field">
                <label for="pg-name">Full name <span class="pg-req" aria-hidden="true">*</span></label>
                <input id="pg-name" name="name" type="text" autocomplete="name" required aria-describedby="pg-name-err">
                <p class="pg-err" id="pg-name-err"></p>
              </div>
              <div class="pg-field">
                <label for="pg-email">Email <span class="pg-req" aria-hidden="true">*</span></label>
                <input id="pg-email" name="email" type="email" autocomplete="email" inputmode="email" required aria-describedby="pg-email-err">
                <p class="pg-err" id="pg-email-err"></p>
              </div>
            </div>

            <fieldset class="pg-field pg-fs" aria-describedby="pg-attend-err">
              <legend>Will you be attending? <span class="pg-req" aria-hidden="true">*</span></legend>
              <div class="pg-choice-row">
                <label class="pg-choice"><input type="radio" name="attending" value="yes" required><span>Joyfully, yes</span></label>
                <label class="pg-choice"><input type="radio" name="attending" value="no"><span>Sadly, no</span></label>
              </div>
              <p class="pg-err" id="pg-attend-err"></p>
            </fieldset>

            <div class="pg-if-yes">
              <fieldset class="pg-field pg-fs" aria-describedby="pg-events-err">
                <legend>Which celebrations will you join?</legend>
                <div class="pg-checks">${evChecks}</div>
                <p class="pg-err" id="pg-events-err"></p>
              </fieldset>

              <div class="pg-row">
                <div class="pg-field pg-field-guests">
                  <label for="pg-guests">Number of guests, including you</label>
                  <div class="pg-stepper">
                    <button type="button" class="pg-step" data-step="-1" aria-label="One fewer guest">−</button>
                    <input id="pg-guests" name="guests" type="number" inputmode="numeric" min="1" max="10" value="1" aria-describedby="pg-guests-err">
                    <button type="button" class="pg-step" data-step="1" aria-label="One more guest">+</button>
                  </div>
                  <p class="pg-field-hint">Bringing a plus-one? Absolutely. Just count them here.</p>
                  <p class="pg-err" id="pg-guests-err"></p>
                </div>
                <div class="pg-field">
                  <label for="pg-diet">Dietary needs <span class="pg-opt">optional</span></label>
                  <input id="pg-diet" name="diet" type="text" placeholder="e.g. vegetarian, Jain, nut allergy">
                </div>
              </div>
            </div>

            <div class="pg-field">
              <label for="pg-note">A note to the couple <span class="pg-opt">optional</span></label>
              <textarea id="pg-note" name="note" rows="4" placeholder="Wishes, song requests, anything at all"></textarea>
            </div>

            <!-- spam trap: hidden from people, irresistible to bots -->
            <div class="pg-hp" aria-hidden="true">
              <label for="pg-website">Leave this empty</label>
              <input id="pg-website" name="website" type="text" tabindex="-1" autocomplete="off">
            </div>

            <div class="pg-submit-row">
              <button type="submit" class="btn pg-submit">Send RSVP</button>
              <p class="pg-submit-note">${C.endpoint ? "Your reply goes straight to Devansh &amp; Mrinalini." : "Nothing is sent yet. Your answers stay on this page."}</p>
            </div>
            <div class="pg-status" role="status" aria-live="polite"></div>
          </form>

${C.faq.length ? `
          <section class="pg-faq" aria-labelledby="pg-faq-title">
            <h2 id="pg-faq-title" class="pg-section-title" data-reveal><span class="eyebrow">Questions</span>Good to know</h2>
            <div class="pg-faq-list">${faq}</div>
            <p class="pg-note" data-reveal>Something else? ${C.contact ? esc(C.contact) : `Contact details ${tba("Coming soon")}`}</p>
          </section>` : ""}
        </div>`;

      wireForm(el.querySelector(".pg-form"), C.endpoint, d);
    }
  });

  function wireForm(form, endpoint, d) {
    const $ = s => form.querySelector(s);
    const status = $(".pg-status");
    const ifYes = $(".pg-if-yes");
    const guests = $("#pg-guests");

    const setErr = (input, errEl, msg) => {
      errEl.textContent = msg || "";
      if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
      errEl.closest(".pg-field").classList.toggle("has-err", !!msg);
      return !msg;
    };

    const attending = () => (form.querySelector('input[name="attending"]:checked') || {}).value;

    const syncYes = () => {
      const no = attending() === "no";
      ifYes.classList.toggle("is-off", no);
      ifYes.querySelectorAll("input, button").forEach(i => { i.disabled = no; });
    };
    form.querySelectorAll('input[name="attending"]').forEach(r => r.addEventListener("change", () => { syncYes(); validate.attend(); }));

    form.querySelectorAll(".pg-step").forEach(b => b.addEventListener("click", () => {
      const n = Math.min(10, Math.max(1, (parseInt(guests.value, 10) || 1) + Number(b.dataset.step)));
      guests.value = n;
      validate.guests();
    }));

    const validate = {
      name: () => setErr($("#pg-name"), $("#pg-name-err"), $("#pg-name").value.trim() ? "" : "Please tell us your name."),
      email: () => {
        const v = $("#pg-email").value.trim();
        return setErr($("#pg-email"), $("#pg-email-err"),
          !v ? "Please add your email so we can reach you." : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "That email doesn’t look quite right.");
      },
      attend: () => setErr(null, $("#pg-attend-err"), attending() ? "" : "Please choose yes or no."),
      events: () => setErr(null, $("#pg-events-err"),
        attending() !== "yes" || form.querySelector('input[name="events"]:checked') ? "" : "Pick at least one celebration."),
      guests: () => {
        if (attending() === "no") return setErr(guests, $("#pg-guests-err"), "");
        const n = Number(guests.value);
        return setErr(guests, $("#pg-guests-err"), Number.isInteger(n) && n >= 1 && n <= 10 ? "" : "Please enter a number from 1 to 10.");
      }
    };

    $("#pg-name").addEventListener("blur", validate.name);
    $("#pg-email").addEventListener("blur", validate.email);
    guests.addEventListener("change", validate.guests);
    form.querySelectorAll('input[name="events"]').forEach(c => c.addEventListener("change", validate.events));

    let sending = false;
    form.addEventListener("submit", async ev => {
      ev.preventDefault();
      if (sending) return;
      const results = Object.keys(validate).map(k => [k, validate[k]()]);
      const firstBad = results.find(r => !r[1]);
      if (firstBad) {
        status.className = "pg-status is-err";
        status.textContent = "A couple of details need a look before you send.";
        const target = { name: "#pg-name", email: "#pg-email", attend: 'input[name="attending"]', events: 'input[name="events"]', guests: "#pg-guests" }[firstBad[0]];
        form.querySelector(target).focus();
        return;
      }
      if (!endpoint) {
        status.className = "pg-status is-soon";
        status.innerHTML = `<strong>RSVPs open soon. We’ll share the link with you.</strong> Nothing has been sent, and your answers are still here.`;
        return;
      }

      const yes = attending() === "yes";
      const body = new URLSearchParams({
        name: $("#pg-name").value.trim(),
        email: $("#pg-email").value.trim(),
        attending: attending(),
        events: yes ? [...form.querySelectorAll('input[name="events"]:checked')].map(c => c.value).join(",") : "",
        guests: yes ? guests.value : "0",
        diet: yes ? $("#pg-diet").value.trim() : "",
        note: $("#pg-note").value.trim(),
        website: $("#pg-website").value,
        invite: d.guest === "reception" ? "Reception only" : "Full"
      });

      const btn = $(".pg-submit");
      sending = true; btn.disabled = true; btn.textContent = "Sending…";
      status.className = "pg-status"; status.textContent = "";
      try {
        // form-encoded POST is a "simple" request: no CORS preflight, which Apps Script can't answer
        const res = await fetch(endpoint, { method: "POST", body });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || !out.ok) throw new Error(out.error || res.status);
        thankYou(form, body.get("name"), yes, out.updated);
      } catch (err) {
        console.error("[RSVP] send failed", err);
        status.className = "pg-status is-err";
        status.innerHTML = `<strong>We couldn’t send that just now.</strong> Please check your connection and try again. Your answers are still here.`;
        btn.disabled = false; btn.textContent = "Send RSVP";
      } finally {
        sending = false;
      }
    });
  }

  function thankYou(form, name, yes, updated) {
    const first = esc(name.split(/\s+/)[0]);
    const card = document.createElement("div");
    card.className = "pg-card pg-thanks";
    card.setAttribute("role", "status");
    card.setAttribute("tabindex", "-1");
    card.innerHTML = `
      <p class="eyebrow">${updated ? "Reply updated" : "RSVP received"}</p>
      <h2 class="pg-thanks-title"><span class="script">${yes ? "Thank you" : "We’ll miss you"}</span>, ${first}!</h2>
      <p class="pg-thanks-text">${yes
        ? "We can’t wait to celebrate with you in Indore. See you at the festivities!"
        : "Thank you for letting us know. You’ll be with us in spirit."}</p>
      <p class="pg-thanks-text pg-thanks-small">Need to change something? Send the form again with the same email and we’ll update your reply.</p>
      <div class="pg-thanks-actions">
        ${yes ? `<a class="btn" href="#/events">See the festivities</a>` : ""}
        <button type="button" class="btn btn-ghost pg-again">Edit my reply</button>
      </div>`;
    form.hidden = true;
    form.after(card);
    card.focus();
    card.querySelector(".pg-again").addEventListener("click", () => {
      card.remove();
      form.hidden = false;
      const btn = form.querySelector(".pg-submit");
      btn.disabled = false; btn.textContent = "Send RSVP";
      form.querySelector("#pg-name").focus();
    });
  }
})();
