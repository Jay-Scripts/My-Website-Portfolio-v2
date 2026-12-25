# Website Portfolio v3

The third version of my portfolio, built the way I build systems now: typed end to end,
component-driven, mobile first and statically rendered.

**Cornelio A. Gatbonton Jr** — Full-Stack Software Engineer, Manila.
Version 1: [My-Website-Portfolio](https://github.com/Jay-Scripts/My-Website-Portfolio).

## Stack

| Layer | Tools |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack, static prerender) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 with design tokens, light and dark themes |
| Components | shadcn/ui (Base UI) |
| Motion | Motion for React, View Transitions API |
| 3D | three.js with React Three Fiber and drei |
| SEO | Metadata API, schema.org `Person` JSON-LD, sitemap, robots, generated Open Graph image |

## What's inside

- **Slide show hero.** A slide projector in a room (a white wall in light mode, dark in dark mode) shows one project at a time: the tray turns,
  the picture lands out of focus and sharpens, and the room takes its colour. Click, tap or swipe for the next one. On load, all the covers fill the screen
  and fly into the tray (`load-tray.ts`); any click, scroll or key skips that.
- **Devtools inspector.** With a mouse, a crosshair shows coordinates and hovering a block
  outlines it with its tag and size.
- **Shockwave theme switch.** The new theme bursts out of the toggle with a glowing wavefront.
- **Project covers.** The hero and the climb show covers drawn from each system's real screens
  (`scripts/covers.mjs`); Work shows a live deck of the modules. Clicking a deck opens
  a gallery of every module (swipe, arrow keys, thumbnails) and a video walkthrough.
- **Journey.** A timeline from 95 public repositories.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build   # every route prerenders as static
```

## Structure

```
src/
  content.ts          all copy, projects, experience and certificates
  app/                layout (metadata, JSON-LD), page, sitemap, robots, OG image
  components/         hero, 3D graph, covers, gallery, header
public/
  projects/<slug>/    module screenshots (WebP)
  videos/             walkthroughs
  certificates/       certificate scans
```

Rules for every change (SEO, mobile first, motion, themes) are in [CLAUDE.md](CLAUDE.md).
