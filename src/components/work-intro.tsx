"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useInFrame } from "@/components/responsive-playground";
import { projects } from "@/content";
import { edge, ez, inkFor, io, load } from "@/lib/reel";

// The hero's load intro, replayed once when the visitor reaches the work section: a chalk line draws across the screen and
// breaks into the outlines of a wall, every screen flips over inside it in a diagonal wave, then each project's screens
// spiral into its own cover in the list below, with sparks and a pop. The page underneath is never locked.

// Timeline, in seconds.
const FILL = 0.35;
const LAUNCH = 0.25;
const FLIGHT = 0.5;
const DEVELOP = 0.8;
const COLLAPSE = 1.9;
const BEAT = 0.16; // between two projects
const FLY = 0.6;
const LAND = (i: number) => COLLAPSE + i * BEAT + 0.25 + FLY; // a project's last screen is in its cover
const END = LAND(projects.length - 1) + 0.7;
const DUST = 2400;

export function WorkIntro() {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion() ?? false;
  const off = useInFrame() || still;
  const [phase, setPhase] = useState<"wait" | "play" | "done">("wait");

  // Starts once the section's heading is on screen and the page is not flying past it (a nav link to a later section).
  useEffect(() => {
    if (off || phase !== "wait") return;
    const title = ref.current!.closest("section")!.querySelector("h2")!;
    let last = window.scrollY;
    let id: ReturnType<typeof setInterval> | undefined;
    const seen = new IntersectionObserver(
      ([e]) => {
        clearInterval(id);
        if (!e.isIntersecting) return;
        last = window.scrollY;
        id = setInterval(() => {
          const moved = Math.abs(window.scrollY - last);
          last = window.scrollY;
          if (moved < window.innerHeight * 0.15) setPhase("play");
        }, 100);
      },
      { rootMargin: "0px 0px -35% 0px" }
    );
    seen.observe(title);
    return () => (seen.disconnect(), clearInterval(id));
  }, [off, phase]);

  useEffect(() => {
    if (phase !== "play") return;
    const canvas = ref.current!;
    const g = canvas.getContext("2d")!;
    const section = canvas.closest("section")!;
    const covers = [...section.querySelectorAll("[data-cover]")];
    const ink = inkFor(document.documentElement.classList.contains("dark"));

    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    const d = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * d;
    canvas.height = H * d;
    g.scale(d, d);

    // The same wall as the hero's: 3 columns on phones, up to 6 on wide screens.
    const small = W < 768;
    const cols = small ? 3 : W < 1280 ? 5 : 6;
    const gap = small ? 6 : 10;
    const tw = (W - gap * (cols + 1)) / cols;
    const th = tw * 0.62;
    const rows = Math.ceil(H / (th + gap));
    const oy = (H - rows * (th + gap) + gap) / 2;
    const left = projects.map(() => 0);
    const shots = projects
      .flatMap((p, card) => (p.gallery ?? []).map((m) => ({ card, src: m.src })))
      .sort(() => Math.random() - 0.5)
      .slice(0, cols * rows);
    const cells = shots.map(({ card, src }, m) => {
      const col = m % cols;
      const row = Math.floor(m / cols);
      return {
        card,
        img: load(src, 384), // already in the browser's cache from the hero's wall
        x: gap + col * (tw + gap) + tw / 2,
        y: oy + row * (th + gap) + th / 2,
        wave: (col / cols + (rows - 1 - row) / rows) / 2, // 0 at bottom-left, 1 at top-right
        t0: COLLAPSE + card * BEAT + (left[card]++ % 6) * 0.05, // when it leaves the wall
        spin: (Math.random() - 0.5) * 1.6,
      };
    });
    const dust = Array.from({ length: DUST }, (_, k) => ({
      f: k / DUST,
      cell: cells[Math.floor(Math.random() * cells.length)],
      u: Math.random(),
      jy: (Math.random() - 0.5) * 6,
      arc: (Math.random() - 0.5) * 0.5,
      size: 1 + Math.random() * 1.2,
      a: 0.3 + Math.random() * 0.7,
      hot: k % 7 === 0,
    }));

    /** `turn` runs 0 (the card's back) to 1 (its screen), flipping around the vertical axis. */
    const tile = (c: (typeof cells)[number], x: number, y: number, ang: number, s: number, turn: number, alpha: number) => {
      const flip = Math.cos((1 - turn) * Math.PI);
      const bmp = c.img.bmp;
      g.save();
      g.globalAlpha = alpha;
      g.translate(x, y);
      g.rotate(ang);
      g.scale(s * Math.abs(flip), s);
      g.beginPath();
      g.roundRect(-tw / 2, -th / 2, tw, th, 4);
      g.clip();
      g.fillStyle = projects[c.card].cover.ground;
      g.fillRect(-tw / 2, -th / 2, tw, th);
      if (bmp && flip > 0) {
        const sw = Math.min(bmp.width, bmp.height * (tw / th));
        g.drawImage(bmp, (bmp.width - sw) / 2, 0, sw, (sw * th) / tw, -tw / 2, -th / 2, tw, th);
      }
      g.restore();
    };

    const draw = (t: number) => {
      g.clearRect(0, 0, W, H);
      // The page dims out behind the wall and comes back as the screens leave it.
      g.fillStyle = `rgba(${ink.bg},${ez(t / 0.3) * (1 - io((t - COLLAPSE) / 0.8))})`;
      g.fillRect(0, 0, W, H);

      // Read every frame: the covers move with the page if the visitor keeps scrolling.
      const homes = covers.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
      });

      for (const c of cells) {
        const turn = io((t - DEVELOP - c.wave * 0.5) / 0.5);
        if (turn && t < c.t0) tile(c, c.x, c.y, 0, 1, turn, Math.min(1, turn * 4));
      }
      // Each screen spirals home with two echoes behind it.
      for (const c of cells) {
        const home = homes[c.card];
        for (const [lag, fade] of [[0.08, 0.15], [0.04, 0.3], [0, 1]]) {
          const p = io((t - c.t0 - lag) / FLY);
          if (t < c.t0 || p === 1 || (lag && !p)) continue;
          const a = c.spin * 2.5 * p;
          const vx = (c.x - home.x) * (1 - p);
          const vy = (c.y - home.y) * (1 - p);
          const x = home.x + vx * Math.cos(a) - vy * Math.sin(a);
          const y = home.y + vx * Math.sin(a) + vy * Math.cos(a);
          tile(c, x, y, c.spin * Math.sin(Math.PI * p), 1 - p * (1 - (home.w * 0.4) / tw), 1, fade * (1 - ez((p - 0.75) / 0.25)));
        }
      }
      // The landing: the cover's outline pops outward and throws sparks.
      homes.forEach((home, i) => {
        const age = (t - LAND(i) + 0.15) / 0.8;
        if (age <= 0 || age >= 1) return;
        const out = ez(age) * home.w * 0.08;
        g.globalAlpha = 1 - age;
        g.strokeStyle = `rgb(${ink.sig})`;
        g.lineWidth = 2;
        g.beginPath();
        g.roundRect(home.x - home.w / 2 - out, home.y - home.h / 2 - out, home.w + out * 2, home.h + out * 2, 4 + out / 2);
        g.stroke();
        for (let m = 0; m < 28; m++) {
          const dir = (m / 28) * Math.PI * 2 + age * 0.6;
          const r = (0.45 + ez(age) * 0.35 * (0.6 + (m % 4) * 0.15)) * home.w;
          g.fillStyle = `rgb(${m % 3 ? ink.fg : ink.sig})`;
          g.fillRect(home.x + Math.cos(dir) * r, home.y + Math.sin(dir) * r * 0.75, 2.5, 2.5);
        }
      });
      // The chalk: a dusty line across the screen that breaks up into the tiles' outlines.
      for (const s of t < COLLAPSE ? dust : []) {
        const fade = 1 - ez((t - DEVELOP - 0.3 - s.cell.wave * 0.5) / 0.4);
        if (s.f > t / FILL || fade <= 0) continue;
        const p = io((t - FILL - s.f * LAUNCH) / FLIGHT);
        const [ex, ey] = edge(s.cell.x - tw / 2, s.cell.y - th / 2, tw, th, s.u);
        const bx = s.f * W;
        const by = H / 2 + s.jy;
        g.globalAlpha = s.a * fade;
        g.fillStyle = `rgb(${s.hot ? ink.sig : ink.fg})`;
        g.fillRect(bx + (ex - bx) * p, by + (ey - by) * p - Math.sin(Math.PI * p) * s.arc * H * 0.3, s.size, s.size);
      }
      g.globalAlpha = 1;
    };

    const start = performance.now();
    let raf = requestAnimationFrame(function loop(now) {
      const t = (now - start) / 1000;
      const box = section.getBoundingClientRect();
      // Over, or the visitor has left the section: never cover another one.
      if (t > END || box.top > H * 0.9 || box.bottom < H * 0.1) return setPhase("done");
      draw(Math.max(0, t));
      raf = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  if (phase === "done") return null;
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-15 size-full motion-reduce:hidden" />;
}
