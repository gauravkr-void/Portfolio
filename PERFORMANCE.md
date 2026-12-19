# PERFORMANCE.md

## Performance Architecture

- **Procedural-First 3D:** Every sculpture, ring, chamber floor, hangar module, corridor ring, and antenna dish is generated procedurally (`InstancedMesh`, `LatheGeometry`, `TorusGeometry`, `RoundedBox`) — zero required GLB or HDRI downloads.
- **Lazy Canvas Hydration:** Semantic HTML renders and paints immediately. The Three.js / React Three Fiber bundle loads via `next/dynamic(..., { ssr: false })` inside `requestIdleCallback` after first paint.
- **Adaptive Quality Tiers:** Detected via `detect-gpu` + WebGL2 + `prefers-reduced-motion` + `Save-Data`, persisted in `localStorage` when overridden in **MENU**:

| Setting | LITE | LOW | MEDIUM | HIGH |
| --- | --- | --- | --- | --- |
| DPR cap | 1.0 | 1.0 | 1.5 | 2.0 |
| Particles | 0 (SVG poster) | 120 | 350 | 700 |
| Post-processing | none (CSS vignette) | none | Bloom + Vignette | Bloom, Vignette, Grain, ChromaticAberration, SMAA |
| Reflections | CSS | standard material | Reflector (256) | Reflector (512) |
| Shadows | none | none | 1024 map | 2048 map |
| Glass | n/a | metallic fallback | metallic fallback | `MeshPhysicalMaterial` transmission |

- **Runtime FPS Governor:** Implemented in `src/components/canvas/Experience.tsx` using pure tested logic in `src/lib/quality.ts`. Steps down one tier after sustained average frame time > 20 ms for ≥ 2 s; steps back up only after ≥ 6 s of < 13.5 ms headroom and ≥ 10 s cooldown.
- **Background-Tab Pause:** `frameloop` switches to `"demand"` when `document.hidden` is true.
- **Zero React Renders in `useFrame`:** Scroll progress, pointer coordinates, and velocity live inside the mutable `liveMotion` ref bag; React HUD state syncs throttled (~10 Hz).

## How to Profile

1. Run `npm run build && npm run start`.
2. Open Chrome DevTools → **Performance** tab, throttle CPU 4×, and record a scroll pass from Chapter 01 to 06.
3. Inspect the live FPS & tier readout in the bottom-left corner HUD, or press **`Shift + D`** to toggle the rail debug overlay.
4. To test **Lite Mode**, open **MENU → RENDER QUALITY → Lite** or disable WebGL in browser flags/DevTools — all semantic HTML content, case studies, skills list, timeline, and contact form remain intact.

## Measured Bundle Numbers (`next build`, Next.js 14.2.21)

| Route | Route JS | First Load JS | Mode |
| --- | --- | --- | --- |
| `/` | 68.8 kB | 220 kB (3D canvas lazy-loaded post-paint) | Static (SSG) |
| `/projects/naive` | 175 B | 152 kB | Static (SSG) |
| `/projects/educonnect` | 175 B | 152 kB | Static (SSG) |
| `/projects/gateway-template` | 175 B | 152 kB | Static (SSG) |
| `/api/contact` | 0 B | 0 B | Dynamic API |
| `/_not-found` | 873 B | 88.2 kB | Static |
| `/robots.txt`, `/sitemap.xml` | 0 B | 0 B | Static |
| Shared chunks | — | 87.3 kB | — |

Verification checks passed:
- `npm run validate:content`: PASSED (20 skills, 3 projects, 6 timeline entries, 7 chapters)
- `npm run typecheck`: 0 errors (`strict: true`, `noUncheckedIndexedAccess: true`)
- `npm run lint`: 0 warnings, 0 errors
- `npm run test`: 8/8 unit tests passed (`tests/unit/system.test.ts`)
- Privacy audit: 0 phone-number patterns across 72 text files
