RISHANA & HADI — WEDDING INVITATION (static site, no build step)

Deploy: drag this folder into Vercel (Framework: Other, no build command, output = root).
Preview locally:  python3 -m http.server 8000   then open http://localhost:8000

Files
  index.html            page, metadata, all copy
  css/style.css         design system + sections
  js/script.js          opening gate, music, petals, scratch card, countdown, nav, GSAP
  js/gsap.min.js, js/ScrollTrigger.min.js   (reused from the reference project)
  assets/fonts          Allura (script names), Marcellus SC (capital names), Great Vibes (headings), Cinzel (fallback), Cormorant Garamond (+ Latin-Extended slice for ā/ī), Amiri (Arabic)
  assets/audio          invitation-song-v2.mp3 (the invitation music; renamed on each change so phones do not replay a cached copy)
  assets/images         bg-burgundy.webp, bg-beige.webp, rose cut-outs, paper grain, og-invitation.jpg, icons
  assets/rishana-hadi-wedding.ics   calendar event (15 Jan 2027, 6-9 PM IST, Keyath Garden)

Things to edit later
  * Countdown target ........ js/script.js  ->  const WEDDING = Date.parse('2027-01-15T18:00:00+05:30')
  * Thank-you switch time ... js/script.js  ->  const WEDDING_END (9:00 PM IST; after this the countdown shows the thank-you line)
  * Countdown wording ....... index.html (#countBridge "Until we celebrate together"); js/script.js TEXT_DAY / TEXT_AFTER
  * Section fades ........... css/style.css, SEAMS block (--ft / --fb = neighbour colour, --fth / --fbh = fade height)
  * Calendar times/venue .... assets/rishana-hadi-wedding.ics (DTSTART/DTEND are UTC: 18:00 IST = 12:30Z)
  * Social preview .......... og:image, og:url and canonical point to https://rishana-hadi.vercel.app/ (change in index.html if the domain changes).
