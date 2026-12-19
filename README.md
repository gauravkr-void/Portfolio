# Gaurav Kumar — "THE SYSTEM" 3D Developer Portfolio

A cinematic, scroll-driven 3D personal portfolio built with **Next.js (App Router)**, **TypeScript (strict)**, **Three.js / React Three Fiber**, **GSAP + Lenis**, **Framer Motion**, **Tailwind CSS**, **Zustand**, **Zod**, and **Resend**.

One persistent WebGL canvas. One camera on a `CatmullRomCurve3` rail. Full semantic DOM layered on top so content is never blocked behind WebGL.

## Chapters (00 – 06)

- **00 Boot** — Horizontal signal line, real loading progress (`SYSTEM INIT 00 → 100%`), vertical shutter reveal, Skip intro & reduced-motion auto-skip.
- **01 Core** — Instanced anodised metallic icosahedral lattice shell, 3 counter-rotating rings, glowing signal nucleus, dust particles, pointer parallax, and 8s idle pulse.
- **02 About ("Observation Chamber")** — Iris-opening lattice, reflective chamber floor, interactive 4-layer stack (`CLIENT / API / SERVICES / DATA`), portrait photo, first-person narrative, and monospace spec table.
- **03 Skills ("Orbital Shells")** — Four translucent orbital wireframe shells with interactive faceted nodes, hover/tap inspector card, category filters, and accessible `View as list` toggle.
- **04 Projects ("The Hangar")** — Procedural sculptures (`slabs`, `tree`, `gateway`), lateral scroll-driven camera dolly, full-screen focus-trapped case study overlay, and SSR routes at `/projects/[slug]`.
- **05 Journey ("Waypoint Corridor")** — Receding metallic rings with central signal line, dashed future waypoint, and expandable honest timeline.
- **06 Contact ("Signal Array")** — Procedural parabolic dish (`LatheGeometry`), mast cluster, expanding 3s ring pulses, resume download, and Zod-validated `/api/contact` route handler (Resend or safe local mode).

## Commands

```bash
# Install dependencies
npm install --legacy-peer-deps

# Start local dev server
npm run dev

# Validate Zod content schemas
npm run validate:content

# Type-check, lint, unit test, and build
npm run typecheck
npm run lint
npm run test
npm run build
npm run start
```

## Editing Content

Edit only the files inside `src/content/` — see [CONTENT_GUIDE.md](CONTENT_GUIDE.md).

## Assets & Licences

See [ASSETS.md](ASSETS.md).

## Performance & Quality Tiers

See [PERFORMANCE.md](PERFORMANCE.md).

## Deploying to Vercel

1. Push this repository to GitHub (`https://github.com/gauravkr-void/<repo>`).
2. Import the repository at [vercel.com](https://vercel.com/).
3. Vercel automatically detects **Next.js**.
4. Optional environment variables (see `.env.example`):
   - `NEXT_PUBLIC_SITE_URL` — your live Vercel URL
   - `RESEND_API_KEY` — enables real email delivery from `/api/contact` (safe local log mode if omitted)
   - `CONTACT_FROM_EMAIL` — verified Resend sender address
   - `CONTACT_TO_EMAIL` — recipient inbox (`raj852834@gmail.com`)
5. Click **Deploy**. Every push to `main` redeploys automatically.

## Placeholders to Replace

- `public/resume.pdf` — currently a minimal valid PDF placeholder (mask phone number if preferred before publishing).
- `src/content/projects.ts` — replace `[NAIVE_GITHUB_URL]`, `[NAIVE_LIVE_DEMO_URL]`, `[EDUCONNECT_GITHUB_URL]`, and the `gateway-template` (`PROJECT SLOT 03`) placeholder object.
