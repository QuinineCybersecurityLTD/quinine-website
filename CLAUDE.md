# Quinine Cybersecurity Website — Claude Code Guide

## Project Overview

Single-page marketing website for **Quinine Cybersecurity Ltd.** — an AI security firm based at Level39, Canary Wharf, London. The site showcases services, compliance frameworks, and captures leads via a contact form.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + Express 5 (`server.js`) |
| Frontend | Vanilla HTML/CSS/JS in `public/index.html` |
| CSS framework | Tailwind CSS **pre-compiled** to `public/styles.css` (config in `tailwind.config.js`) — self-hosted, no CDN |
| Animations | GSAP 3.12.2 + ScrollTrigger + Lenis 1.0.29 — **self-hosted** in `public/vendor/` (pinned) |
| Database | SQLite3 — stores contact form leads |
| Fonts | Plus Jakarta Sans + JetBrains Mono — **self-hosted** woff2 in `public/fonts/` (`public/fonts.css`); `font-syne` maps to Arial |

> **Why self-hosted, not CDN?** A previous CDN-based build broke for real visitors: ad-blockers, Brave Shields, and corporate security proxies blocked `cdn.tailwindcss.com` (→ page rendered as unstyled text) and `cdnjs`/`jsdelivr` (→ animations + custom cursor died). All third-party assets are now bundled and served same-origin so the site renders fully regardless of the visitor's browser/extensions/network. Do not reintroduce runtime CDNs.

## File Structure

```
Qunine Website/
├── server.js              # Express backend — serves static files + /api/contact
├── package.json           # runtime deps + tailwindcss (devDependency) + build scripts
├── tailwind.config.js     # Tailwind theme (colors/fonts) + content scan + safelist
├── build/
│   ├── tailwind.input.css # @tailwind directives — input for the CSS build
│   └── fetch-fonts.js     # downloads Google Fonts → public/fonts/ + public/fonts.css
├── database.sqlite        # Lead submissions (auto-created on first run)
├── CLAUDE.md              # This file
├── public/
│   ├── index.html         # PRIMARY website — edit this
│   ├── privacy.html       # Privacy policy page
│   ├── Website.html       # Older alternate design — do not modify
│   ├── styles.css         # COMPILED Tailwind (generated — do not hand-edit)
│   ├── fonts.css          # @font-face for self-hosted fonts (generated)
│   ├── fonts/             # self-hosted woff2 files (generated)
│   └── vendor/            # self-hosted GSAP, ScrollTrigger, Lenis (pinned)
```

## How to Run Locally

```bash
node server.js          # or: npm start  — serves public/ at http://localhost:3000
```

No build step is needed to **run** the server. A build is only needed to **regenerate**
the compiled assets after changing markup/classes, fonts, or the Tailwind theme:

```bash
npm run build:css       # recompile public/styles.css after editing classes in HTML
npm run build:fonts     # re-download self-hosted fonts (rarely needed)
npm run build           # both
```

**Important:** Tailwind classes only work if they were present in `index.html`/`privacy.html`
when `build:css` last ran (the output is purged). After adding new utility classes — or
classes added at runtime via JS — re-run `npm run build:css` (add JS-only classes to the
`safelist` in `tailwind.config.js`).

## Design System

### Colors (defined in `tailwind.config.js` → `theme.extend.colors`)

| Name | Hex | Usage |
|------|-----|-------|
| `navy` | `#0A2463` | Primary text, borders, backgrounds |
| `deepnavy` | `#061439` | Preloader bg, dark sections, mobile overlay |
| `electric` | `#2E6FF2` | Accent, CTA borders, highlights |
| `glow` | `#4A8BFF` | Secondary glow on orb |
| `offwhite` | `#F7F8FA` | Problem section background |
| `cream` | `#FAFBFE` | Card hover backgrounds |
| `slate` | `#202834` | Body text, nav links, card body copy |

### Typography (Tailwind font utilities)

| Class | Resolves to | Role |
|-------|-------------|------|
| `font-syne` | Arial | All headlines, logo, step numbers, preloader |
| `font-jakarta` | Plus Jakarta Sans | All body copy, nav links, card text |
| `font-mono` | JetBrains Mono | Section labels, badge text, stat counters |

### Key CSS Classes

- `font-extrabold` + `tracking-[-0.035em]` + `leading-[1.05]` — headline style
- `text-slate` — body copy color (`#202834`)
- `text-electric` — accent color
- `cta-pill` — pill-shaped button/link (navy border, hover fill)
- `cta-primary` — filled variant of `cta-pill`
- `service-card` — card with spotlight mouse-tracking effect
- `hoverable` — triggers custom cursor enlargement
- `data-magnetic` — enables magnetic hover drift on element

## Sections (with anchor IDs)

| Section | ID | Notes |
|---------|----|-------|
| Hero | `#hero` | Animated orb, headline, subtext, CTAs, trust badges |
| Credibility Marquee | (no id) | Scrolling compliance frameworks, dark bg |
| Problem | `#problem` | Split-column layout |
| Services | `#services` | 3-col grid, 6 cards (card 1 spans 2 cols) |
| Approach | `#approach` | 3-step timeline with animated SVG line |
| Frameworks | `#frameworks` | Accordion list of 7 compliance frameworks |
| Trust/Stats | `#trust` | Statistics row |
| CTA + Footer | `#cta-section` / `#contact` | Contact form, footer |

## Animation Architecture

### GSAP ScrollTrigger
- All scroll-driven animations use `ScrollTrigger.batch()` or individual `ScrollTrigger` instances
- Default scrub: `scrub: 0.5`; default trigger: `"top 80%"`
- The approach timeline SVG uses `pathLength` with `scrub: 1`
- Stats counter runs once when `#trust` enters viewport

### Lenis Smooth Scroll
- Initialised at bottom of `<script>` block
- Paused during preloader; resumed in preloader completion callback
- RAF loop: `gsap.ticker.add((time) => lenis.raf(time * 1000))`

### Preloader
- Counter animates 0→100 with GSAP, then fades out
- `#preloader-text` and `#preloader-counter` are the two elements
- After completion: hero badge, headline words, subtext, CTAs fade/slide in

## Backend API

### POST `/api/contact`
**Request body:** `{ email: string, concern: string }`
**Validation:**
- Regex email format check
- Blocks free email providers: gmail, yahoo, hotmail, outlook, aol, icloud, mail, protonmail, zoho
**Response:** `201 { message: "..." }` on success, `400` on validation error, `500` on DB error
**Database:** Inserts into `leads` table — `(id, email, concern, timestamp)`

## Rules — Do Not Break

1. **No version bumps for vendored libs** — GSAP 3.12.2 and Lenis 1.0.29 are pinned in `public/vendor/`; bumping can break animations. Re-download the same version with `build/` if a file is ever lost.
2. **Self-host everything — no runtime CDNs** — Tailwind is pre-compiled to `public/styles.css`; GSAP/Lenis live in `public/vendor/`; fonts in `public/fonts/`. Do **not** reintroduce `cdn.tailwindcss.com`, `cdnjs`, `jsdelivr`, or Google Fonts `<link>`s — they get blocked by ad-blockers/Brave/corporate proxies and break the site. (A build step exists, but only to regenerate these static files — never at server runtime; do not add Vite/webpack.)
3. **Keep all GSAP animations** — they are core to the brand; do not strip or simplify. But keep them progressively enhanced: content must stay visible if GSAP fails (see `revealStatic()` + the library guard in `index.html`).
4. **Keep corporate email validation** — the backend intentionally rejects free email providers
5. **Tailwind theme lives in `tailwind.config.js`** — add custom colors/fonts there, then run `npm run build:css`. Classes added at runtime via JS must go in the config `safelist` or they get purged.
6. **New CSS goes in the `<style>` block** of `index.html` — do not hand-edit the generated `public/styles.css` (it is overwritten by the build); do not create new separate CSS files.
7. **Keep the CSP locked to `'self'`** — `server.js` allows no external origins and no `'unsafe-eval'`. If you add an asset, self-host it rather than widening the policy.
8. **Custom cursor must never leave the visitor without a cursor** — the native cursor is only hidden via `html.cursor-active`, which JS adds only after the dot is confirmed working.

## Publishing Checklist

Before deploying to production:

- [x] `"start": "node server.js"` script — done
- [ ] Set `PORT` environment variable (default is 3000)
- [x] CORS restricted to the production domain in `server.js` — done (`allowedOrigins`)
- [ ] Replace SQLite with PostgreSQL or managed DB for production scale
- [x] Rate limiting on `/api/contact` — done (`express-rate-limit`, 5 / 15 min)
- [x] Security headers (`helmet`) + CSP locked to `'self'` — done
- [x] Gzip compression — done (`compression`)
- [x] **Run `npm run build:css` before deploying** so `public/styles.css` reflects the latest markup, and commit `public/styles.css`, `public/fonts/`, `public/fonts.css`, `public/vendor/`
- [ ] Verify the **self-hosted** fonts load offline (no Google Fonts request should appear in DevTools → Network)
- [ ] Sanity-check in Brave with Shields UP and an ad-blocker (uBlock) enabled — the site must render fully styled
- [ ] Test form submission end-to-end with a corporate email
- [ ] Test on mobile viewport (375px) — hamburger menu, stacked grid, reduced orb sizes
- [ ] Test with `prefers-reduced-motion` — animations disabled **and all content still visible**
- [ ] Back up `database.sqlite` before deploying
