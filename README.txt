RISHANA & HADI — WEDDING INVITATION (static site, no build step)

Deploy: drag this folder into Vercel (Framework: Other, no build command, output = root).
Preview locally:  python3 -m http.server 8000   then open http://localhost:8000

Files
  index.html            page, metadata, all copy
  css/style.css         design system + sections
  js/script.js          opening gate, music, petals, scratch card, countdown, nav, GSAP
  js/gsap.min.js, js/ScrollTrigger.min.js   (reused from the reference project)
  assets/fonts          Great Vibes, Cormorant Garamond (+ Latin-Extended slice for ā/ī), Amiri (Arabic)
  assets/audio          invitation-song.mp3 (reused from the reference project)
  assets/images         bg-burgundy.webp, bg-beige.webp, rose cut-outs, paper grain, og-invitation.jpg, icons
  assets/rishana-hadi-wedding.ics   calendar event (15 Jan 2027, 6-9 PM IST, Keyath Garden)

Things to edit later
  * Countdown target ........ js/script.js  ->  const WEDDING = Date.parse('2027-01-15T18:00:00+05:30')
  * Calendar times/venue .... assets/rishana-hadi-wedding.ics (DTSTART/DTEND are UTC: 18:00 IST = 12:30Z)
  * Social preview .......... og:image / twitter:image in index.html are RELATIVE because no domain was
    supplied. Once you have the real address, change them to
    https://YOUR-DOMAIN/assets/images/og-invitation.jpg (WhatsApp, Facebook and X need an absolute URL).
