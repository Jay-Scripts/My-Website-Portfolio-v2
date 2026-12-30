# Portfolio — rules for every change

Goal of this site: land a **full-stack software engineer** role. Every change must make the owner
easier to find (SEO), faster to judge (a recruiter gives it ~30 s) or nicer to use on a phone.

Stack: Next.js (App Router) + TypeScript, Tailwind v4, shadcn/ui (base-ui), next-themes,
motion, and one 2D-canvas scene in the hero (`projector.tsx`, the slide projector that shows the project covers). All copy lives in `src/content.ts`.

## SEO (always)

- Semantic HTML only: `header`, `nav` (with `aria-label`), `main#main`, `section` with
  `aria-labelledby` pointing at its `h2`, `article` for each project / job, `footer`, `address`
  for contact, `time` for dates, lists for lists. No `div` where a semantic tag fits.
- Exactly one `h1` (the owner's name). Headings never skip a level.
- Metadata comes from `src/content.ts` via `layout.tsx`. A new page exports its own `metadata`
  (title + description) and is added to `src/app/sitemap.ts`.
- Keep the schema.org `Person` JSON-LD in `layout.tsx` in sync with `content.ts`.
- Every image uses `next/image` with real `alt` text (empty `alt=""` only when decorative).
- Real links (`<a href>`), never click handlers on divs. External links get `rel="noreferrer"`;
  the owner's own profiles get `rel="me noreferrer"`.
- Pages stay statically rendered (`○` in `npm run build`). No request-time data on the home page.

## Mobile first (always)

- Write base classes for a 375 px phone, then add `sm:` / `md:` / `lg:` for bigger screens.
- Check every change at 375, 768 and 1440 px, in both light and dark theme.
- Tap targets at least 44 × 44 px (`size-11`, or `py-3` on text links).
- No horizontal scroll at any width. Long words (emails, URLs) get `break-all` or `break-words`.
- Body text at least 16 px; inputs at least 16 px so iOS does not zoom.
- Use `min-h-svh`, not `h-screen`, for full-height sections.
- Hover effects are extras; nothing may depend on hover to be usable.

## Smooth and fast

- Animate only `transform` and `opacity`. Never animate layout (width, height, top, margin).
- Respect `prefers-reduced-motion`: `useReducedMotion()` in motion, `motion-safe:` in Tailwind.
- The animated canvas stays in the hero only (one exception, chosen by the owner: `agent-swarm.ts`, under 6 s when the
  Software Engineer badge lands, then removed), loaded with `next/dynamic` (`ssr: false`), paused
  off-screen, drawn once under reduced motion. The page's opening (`crew.ts`, 3 s: agents build the hero from its pieces) runs on the projector's clock
  and always plays to its end (the owner's choice): no click, scroll or key may cancel it. No new 3D scene or WebGL without asking.
  The email, GitHub, LinkedIn and résumé links leave through a 3 s full-screen flight (`link-flight.tsx`, `tunnel.ts`, the owner's choice):
  one listener finds them by `href`, so a new one anywhere on the site gets it by itself.
- No scroll-triggered fade-in on every block (it reads as a template and delays content).
- A new dependency needs a reason a few lines of code can't cover.

## Project covers and galleries

- The hero's slide show, the climb and the stack's notes show `public/projects/<slug>/cover.webp`, one brochure-style cover per project.
  `scripts/covers.mjs` draws them from the system's real screens (brochure, booklet, devices): run it, never
  edit the WebP. No illustrations, no AI-generated art, no plain screenshot.
- Work does not use those covers: `src/components/project-cover.tsx` shows a live deck of the real modules
  on a flat ground (`cover` in `content.ts`).
- New project: add its cover to `scripts/covers.mjs`, put screenshots in `public/projects/<slug>/<slug>-01.webp` (WebP, max 1600 px),
  give its `cover` a `glow` (the light it throws in the hero), add `gallery` entries with role, title and one sentence on what the module does.
- Videos in `public/videos` stay `preload="none"` and should be under ~15 MB (720p H.264).

## Theme

- Two themes, one set of tokens in `src/app/globals.css` (`:root` = light, `.dark` = dark).
  Use token classes (`bg-background`, `text-muted-foreground`, `text-signal`), never raw hex in
  components (the hero's projector and OG image are the only exceptions).
  The hero is a room, a white wall in light and dark in dark: `.room` holds its colours, and the header wears it while over the hero.
- Text contrast at least 4.5:1 in both themes. Check new colours before using them.
- No purple/violet gradients, glassmorphism or emoji bullets.

## Git

- Commit straight on `main` (no branches, no PRs), conventional messages with a scope
  (`feat(work)`, `fix(hero)`). No Claude / Co-Authored-By attribution.
- **Never push until the owner has previewed the change and says "push".** Commit, then stop and
  say it is ready to preview (`npm run dev`), listing what is unpushed (`git log origin/main..main`).

## Before calling a change done

1. `npm run lint` and `npm run build` pass.
2. Looked at it at 375 px and 1440 px, light and dark.
3. Heading order and landmarks still make sense (one `h1`, `h2` per section).
