# CONTENT_GUIDE.md

All editable portfolio content lives in **`src/content/`**. You do **not** need to modify any 3D scene or UI component to update text, projects, skills, socials, or timeline milestones.

> **Privacy Reminder:** Never add a phone number to any content file, comment, metadata field, or public asset.

## Files to Edit

1. **`src/content/profile.ts`** — Name, hero lines, About narrative, layer definitions (`CLIENT / API / SERVICES / DATA`), spec table (`ROLE`, `EDUCATION`, `INSTITUTION`, `GRADUATION`, `FOCUS`, `BASE`), email, `photoPath`, and `resumePath`.
2. **`src/content/skills.ts`** — Skills grouped across the 4 orbital shells (`languages`, `backend`, `fundamentals`, `cloud`) with proficiency level (`learning` / `comfortable` / `strong`), one-line notes, and related project slugs.
3. **`src/content/projects.ts`** — Featured project modules in **The Hangar**. Each entry automatically renders:
   - a 3D procedural sculpture (`slabs`, `tree`, `gateway`, or `custom`),
   - a hangar overlay card,
   - a full-screen case-study overlay, and
   - a static SSR route at `/projects/[slug]`.
   Set `placeholder: false` once you replace a placeholder entry.
4. **`src/content/timeline.ts`** — Chronological waypoints in the **Journey Corridor**. Keep `kind: 'future'` on the final dashed waypoint for expected graduation.
5. **`src/content/socials.ts`** — GitHub, LinkedIn, and Email links rendered in **Contact**.
6. **`src/content/site.ts`** — Site title, SEO description, keywords, copyright holder, and chapter ranges/labels.

## Replacing Assets

- **Resume PDF:** Overwrite `public/resume.pdf` with your final PDF (mask your phone number if preferred before committing to a public repository).
- **Profile Photo:** Replace `public/profile.jpg` (recommended square 720×720) or set `photoPath: undefined` in `src/content/profile.ts` to hide it.

## Validating Your Edits

Run the Zod schema validator before committing:

```bash
npm run validate:content
```

The build fails with a clear error message if any required content field is missing or malformed.
