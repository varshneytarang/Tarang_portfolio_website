# The Engineer's Chronicle

A static, bot-readable Astro + TypeScript portfolio with a scroll-driven 2D pixel-art timeline spanning seven historical eras—from the Bronze Age (`c. 2500 BCE`) to the Turning Point (`1947–present`).

## Stack
- **Astro** (`output: 'static'`) + **TypeScript**
- **GSAP ScrollTrigger** for scrubbed era choreography & stepped panel entrances
- **Integer-grid 2D Pixel Art** (`image-rendering: pixelated`) with animated sprite sheets
- **Self-hosted fonts**: `Cinzel` and `IBM Plex Sans` via `@fontsource`

## Development
```bash
npm install
npm run dev
npm run build
npm run preview
```

## Content & SEO
All portfolio content lives in `src/data/profile.json` and powers:
- Semantic HTML sections (`#intro`, `#skills`, `#about`, `#projects`, `#experience`, `#achievements`, `#contact`)
- JSON-LD (`ProfilePage` + `Person`) and Open Graph tags (`public/og-image.png`)
- `public/robots.txt`, `/sitemap.xml`, `/llms.txt`, and text-based `public/resume.pdf`

## Remaining TODOs Before Production
- Update `SITE_URL` in `astro.config.mjs` (and `public/robots.txt`) with your production domain.
- Fill in `hardestDecision`, `liveUrl`, and MailWise's direct `codeUrl` in `src/data/profile.json`.
