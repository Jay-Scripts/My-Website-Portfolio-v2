"use client";

import { useEffect, useRef, type RefObject } from "react";
import { coverLabel, deckFrames } from "@/components/project-cover";
import { projects, type Cover } from "@/content";

// The hero scene: every project cover (same composition as ProjectCover) on a 3D ring, drawn on a 2D canvas.
// On load it plays a full-screen intro: a chalk line draws across the screen and breaks into the outlines of a wall,
// every real project screen develops inside it in a diagonal wave, then the wall empties one project per beat: the ring
// turns that project's cover to the front, its screens spiral in one by one with sparks, the cover prints in, pops with a
// glow and a floor shockwave, and the caption counts its screens. Then the ring rests on each cover and turns to the next;
// a drag or swipe on the ring turns it by hand and it snaps so a cover faces front.
// Raw colours are allowed here (scene exception).

const CW = 880; // one cover, 16:11, drawn offscreen and wrapped onto the ring in strips
const CH = 605;
const R = 0.95; // ring radius, in cover widths
const F = 4; // camera distance
const CARD_H = CH / CW;
const TILT = 0.12;
const STRIPS = 64;
const HEADER = 64; // the site header's height
const CAPTION = 56; // what the caption needs under the ring on a phone

const ez = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - (1 - x) ** 3);
const io = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

// Intro timeline, in seconds. The chalk line draws for FILL, its left end launches first and the right end LAUNCH later,
// each grain flies FLIGHT to a tile's outline. Screens develop from DEVELOP; from COLLAPSE each project gets one BEAT
// (its screens fly FLY each, then its cover pops); the ring is whole at LAND. Hero's INTRO repeats COLLAPSE, BEAT and the 5 s cap: change it with them.
const DUST = 3000;
const FILL = 0.4;
const LAUNCH = 0.25;
const FLIGHT = 0.6;
const DEVELOP = 1;
const COLLAPSE = 2.1;
const BEAT = 0.85;
const FLY = 0.35;
const LAND = COLLAPSE + BEAT * projects.length;
// However many projects, the intro plays in at most 5 s of real time; after LAND the clock runs at normal speed.
const SPEED = Math.max(1, LAND / 5);

// A point at u (0..1) around a rectangle's edge, clockwise from the top-left corner.
const edge = (x: number, y: number, w: number, h: number, u: number) => {
  let s = u * 2 * (w + h);
  if (s < w) return [x + s, y];
  if ((s -= w) < h) return [x + w, y + s];
  if ((s -= h) < w) return [x + w - s, y + h];
  return [x, y + h - (s - w)];
};

// A screen: its bitmap once fetched and decoded.
type Pic = { bmp?: ImageBitmap };
type Reel = { cover: Cover; title: string; label: string; frames: { img: Pic; title: string }[] };

// Screens go through the Next image optimizer, so the canvas loads ~800 px WebP, not the 1600 px originals.
// createImageBitmap decodes off the main thread; drawing a plain <img> the first time decodes it in a long task.
const load = (src: string, w = 828, onReady?: () => void) => {
  const pic: Pic = {};
  fetch(`/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`)
    .then((r) => r.blob())
    .then((b) => createImageBitmap(b))
    .then(
      (bmp) => ((pic.bmp = bmp), onReady?.()),
      () => {} // a screen that fails to load keeps its cover's ground colour
    );
  return pic;
};

export default function CoverReel({
  animate,
  dark,
  since,
  surface,
}: {
  animate: boolean;
  dark: boolean;
  /** When the hero mounted (performance.now()), so the intro runs on the same clock as the hero text even if this loads late. */
  since?: RefObject<number>;
  /** The element that hears drags and swipes (the hero section): only those that start on the ring turn it. */
  surface: RefObject<HTMLElement | null>;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ animate, dark, dirty: true });

  useEffect(() => {
    live.current = { animate, dark, dirty: true };
  }, [animate, dark]);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    const area = surface.current;
    if (!canvas || !g || !area) return;
    const css = getComputedStyle(document.documentElement);
    const mono = css.getPropertyValue("--font-geist-mono").trim() || "monospace";
    const sans = css.getPropertyValue("--font-geist-sans").trim() || "sans-serif";
    const serif = css.getPropertyValue("--font-newsreader").trim() || "serif";

    // A paused reel redraws once each screen arrives.
    const arrived = () => (live.current.dirty = true);
    const reels: Reel[] = projects.map((p) => ({
      cover: p.cover,
      title: p.title,
      label: coverLabel(p),
      frames: deckFrames(p.cover, p.gallery ?? []).map((m) => ({ img: load(m.src, 828, arrived), title: m.title })),
    }));
    const sheet = () => Object.assign(document.createElement("canvas"), { width: CW, height: CH });
    const covers = reels.map(sheet);

    // The static layer of a cover: ground, dot grid, label.
    const paintBase = (r: Reel) => {
      const c = sheet();
      const b = c.getContext("2d")!;
      const k = CW / 560;
      b.fillStyle = r.cover.ground;
      b.fillRect(0, 0, CW, CH);
      b.fillStyle = r.cover.accent;
      b.globalAlpha = 0.14;
      for (let y = 8 * k; y < CH; y += 16 * k) for (let x = 8 * k; x < CW; x += 16 * k) b.fillRect(x - k, y - k, 2 * k, 2 * k);
      b.globalAlpha = 0.8;
      b.font = `${10 * k}px ${mono}`;
      b.letterSpacing = `${2 * k}px`;
      r.label.split("\n").forEach((line, m) => b.fillText(line.toUpperCase(), 16 * k, (25 + m * 14) * k));
      return c;
    };
    let bases = reels.map(paintBase);
    // What each cover was last composed from; compose skips a cover whose key has not changed (most frames).
    const drawn = reels.map(() => "");
    document.fonts?.ready.then(() => {
      bases = reels.map(paintBase);
      drawn.fill("");
      fit(); // the name has its real width now
    });

    // The moving layer: a deck shuffles like ProjectCover, but only the front cover's and only while the ring rests.
    // Its blurred shadows are the costliest thing here: every deck at once, or one during a turn, drops frames.
    const steps = reels.map(() => 0);
    const shuffle = { i: -1, from: 0, stop: -1 }; // the cover shuffling, since when, and at which stop of the ring
    const compose = (i: number, t: number) => {
      const r = reels[i];
      const n = r.frames.length;
      const step = steps[i];
      const p = shuffle.i === i ? io((t - shuffle.from) / 0.9) : 1;
      const key = `${step}:${p < 1 ? p : 1}:${r.frames.filter((f) => f.img.bmp).length}`;
      if (drawn[i] === key) return;
      drawn[i] = key;
      const c = covers[i].getContext("2d")!;
      const k = CW / 560;
      c.clearRect(0, 0, CW, CH);
      c.drawImage(bases[i], 0, 0);
      c.fillStyle = r.cover.accent;
      const phone = r.cover.device === "phone";
      if (!n) return; // a project without screens shows its bare cover
      const front = step % n;
      const prev = (front - 1 + n) % n;
      // [x, y, scale, opacity] per deck slot, as browserSlots / phoneSlots in project-cover.tsx.
      const slots = phone
        ? [[0, 0, 1, 1], [1.05, 0.08, 0.84, 0.85], [-1.05, 0.08, 0.84, 0.85]]
        : [[0, 0, 1, 1], [0.09, -0.15, 0.9, 0.9], [0.18, -0.3, 0.8, 0.7]];
      const cw = phone ? 0.2 * CW : 0.62 * CW;
      const chh = phone ? ((cw - 6 * k) * 20) / 9 + 6 * k : 16 * k + (cw * 9) / 16;
      const ox = phone ? (CW - cw) / 2 : 0.07 * CW;
      const oy = phone ? 0.17 * CH : 0.27 * CH;
      const order = r.frames
        .map((f, j) => ({ f, now: (j - front + n) % n, was: (j - prev + n) % n }))
        .sort((a, b) => b.now - a.now);
      for (const { f, now, was } of order) {
        const L = (m: number) => slots[was][m] + (slots[now][m] - slots[was][m]) * p;
        c.save();
        c.globalAlpha = L(3);
        c.translate(ox + cw / 2 + L(0) * cw, oy + chh / 2 + L(1) * chh);
        c.scale(L(2), L(2));
        c.translate(-cw / 2, -chh / 2);
        c.shadowColor = "rgba(0,0,0,.55)";
        c.shadowBlur = 40 * k;
        c.shadowOffsetY = 20 * k;
        c.fillStyle = phone ? "#0a0a0a" : "#ffffff";
        c.beginPath();
        c.roundRect(0, 0, cw, chh, phone ? 17.6 * k : 6 * k);
        c.fill();
        c.shadowColor = "transparent";
        c.clip();
        if (phone) {
          c.beginPath();
          c.roundRect(3 * k, 3 * k, cw - 6 * k, chh - 6 * k, 15.2 * k);
          c.clip();
          if (f.img.bmp) c.drawImage(f.img.bmp, 3 * k, 3 * k, cw - 6 * k, chh - 6 * k);
        } else {
          c.fillStyle = "#f5f5f5";
          c.fillRect(0, 0, cw, 16 * k);
          c.fillStyle = "#d4d4d4";
          for (let d = 0; d < 3; d++) {
            c.beginPath();
            c.arc(11 * k + d * 10 * k, 8 * k, 3 * k, 0, 7);
            c.fill();
          }
          const bmp = f.img.bmp;
          if (bmp) {
            const sh = Math.min(bmp.height, (bmp.width * 9) / 16);
            c.drawImage(bmp, 0, 0, bmp.width, sh, 0, 16 * k, cw, (cw * 9) / 16);
          }
        }
        c.restore();
      }
      c.fillStyle = r.cover.accent;
      c.textAlign = "right";
      c.font = `${10 * k}px ${mono}`;
      c.letterSpacing = `${2 * k}px`;
      c.fillText(r.frames[front].title.toUpperCase(), CW - 16 * k, 25 * k);
      c.textAlign = "left";
      c.letterSpacing = "0px";
    };

    // The wall: every gallery screen, shuffled so projects mix, as small 384 px thumbnails.
    const shots = projects
      .flatMap((p, card) => (p.gallery ?? []).map((m) => ({ card, img: load(m.src, 384), spin: (Math.random() - 0.5) * 1.2 })))
      .sort(() => Math.random() - 0.5);
    const dust = Array.from({ length: DUST }, (_, k) => ({
      f: k / DUST,
      cell: Math.random(),
      u: Math.random(),
      jy: (Math.random() - 0.5) * 6,
      arc: (Math.random() - 0.5) * 0.5,
      size: 1 + Math.random() * 1.2,
      a: 0.3 + Math.random() * 0.7,
      hot: k % 7 === 0,
    }));

    let W = 0;
    let H = 0;
    let px = 1; // canvas pixels per CSS pixel
    let textTop = 0; // where the hero text starts: on phones the ring has everything above it
    let nameLine = { top: 0, right: 0, bottom: 0 }; // the last line of the hero name, on the canvas
    const fit = () => {
      const box = canvas.getBoundingClientRect();
      const d = Math.min(window.devicePixelRatio || 1, 2);
      W = box.width;
      H = box.height;
      canvas.width = Math.round(W * d);
      canvas.height = Math.round(H * d);
      px = W ? canvas.width / W : d;
      g.setTransform(px, 0, 0, H ? canvas.height / H : d, 0, 0);
      const line = [...area.querySelectorAll("h1 > [aria-hidden]")].at(-1)?.getBoundingClientRect();
      textTop = (area.querySelector("h1")?.getBoundingClientRect().top ?? box.top) - box.top;
      if (line) nameLine = { top: line.top - box.top, right: line.right - box.left, bottom: line.bottom - box.top };
      live.current.dirty = true;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);

    // After the intro the ring sits at `pos` (in quarter turns) and eases to `goal`, a whole number, so a cover faces front.
    // It turns on its own every 4 s of idle; a drag or swipe on the ring turns it by hand.
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pos = 0;
    let goal = 0;
    let idle = LAND;
    let clock = 0;
    let drag: { x: number; from: number } | null = null;
    const ring = { x: 0, y: 0, s: 1 };
    // On the ring: its covers, side cards and floor track, but not a link or button that happens to sit over it.
    const free = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return (
        clock > LAND &&
        Math.abs(e.clientX - box.left - ring.x) < ring.s * 1.25 &&
        Math.abs(e.clientY - box.top - ring.y) < ring.s * 0.8 &&
        !(e.target as Element).closest("a,button,input,textarea,select,label")
      );
    };
    // A grab hand over the ring; everywhere else the normal cursor stays.
    const aim = (e: PointerEvent) => (area.style.cursor = drag ? "grabbing" : free(e) ? "grab" : "");
    const down = (e: PointerEvent) => {
      if (!free(e) || e.button > 0) return;
      if (e.pointerType === "mouse") e.preventDefault(); // no text selection while dragging
      drag = { x: e.clientX, from: pos };
      area.setPointerCapture(e.pointerId);
      area.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      aim(e);
      if (!drag) return;
      pos = drag.from - (e.clientX - drag.x) / (ring.s * 1.5);
      live.current.dirty = true;
    };
    // A short drag is enough to bring the next cover round; a cancelled touch (the page scrolled instead) keeps the goal.
    const up = (e: PointerEvent) => {
      if (!drag) return;
      if (e.type === "pointerup") goal = Math.round(pos + 0.4 * Math.sign(pos - drag.from));
      if (still) pos = goal;
      drag = null;
      idle = clock;
      aim(e);
      live.current.dirty = true;
    };
    area.addEventListener("pointerdown", down);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerup", up);
    area.addEventListener("pointercancel", up);

    const n = reels.length;
    const beat = (i: number) => COLLAPSE + i * BEAT;

    const draw = (t: number) => {
      const ink = live.current.dark
        ? { bg: "14,14,12", fg: "236,232,223", sig: "255,91,31" }
        : { bg: "244,241,234", fg: "20,20,18", sig: "173,58,10" };
      g.clearRect(0, 0, W, H);
      const small = W < 768;
      // The whole ring pops once more as the intro ends.
      const pop = 1 + 0.04 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - LAND) / 0.4)));
      // On phones the ring fills the space between the header and the name, its side covers running off the screen.
      // It reaches 0.37 S above its middle and 0.65 S below.
      const room = textTop - HEADER;
      const base = small ? Math.min(W * 0.66, room / 1.12) : Math.min(H * 0.4, W * 0.25);
      const S = base * pop;
      const captioned = !small || room - base * 1.12 > CAPTION; // short phones have no space left for it
      const cx = small ? W * 0.5 : W * 0.75;
      const cy = small ? HEADER + (room - base * 1.02 - (captioned ? CAPTION : 0)) / 2 + base * 0.37 : H * 0.3;
      Object.assign(ring, { x: cx, y: cy, s: S });
      const cT = Math.cos(TILT);
      const sT = Math.sin(TILT);
      // Intro: one beat per project with its cover in front; at the end of each beat the ring turns to the next.
      const b = Math.max(0, t - COLLAPSE) / BEAT;
      const k = Math.floor(b);
      const intro = Math.min(n, k + ez((b - k - 0.8) / 0.2));
      const dt = Math.min(0.1, Math.max(0, t - clock));
      clock = t;
      if (!still && !drag && t - idle > 4) {
        goal = Math.round(goal) + 1;
        idle = t;
      }
      if (!drag) pos += (goal - pos) * (1 - Math.exp(-dt * 5));
      // Halfway between two turns, so the shuffle is over before the next one.
      if (!still && !drag && t - idle > 2 && shuffle.stop !== idle) {
        const i = ((Math.round(goal) % n) + n) % n;
        steps[i]++;
        Object.assign(shuffle, { i, from: t, stop: idle });
      }
      reels.forEach((_, i) => compose(i, t));
      // The ring has four places. Each project's distance from the front runs from -2 to 2, both at the back, where the
      // next project in line takes over: two covers never share a place, whatever the number of projects.
      const turns = Math.max(n, 4);
      const place = (i: number) => ((((i - intro - pos + 2) % turns) + turns) % turns) - 2;
      const proj = ([x, y, z]: number[]) => {
        const f = F / (F - z);
        return [cx + x * S * f, cy + (y * cT + z * sT) * S * f, f, z];
      };
      const centre = (i: number) => {
        const a = (place(i) * Math.PI) / 2;
        return proj([Math.sin(a) * R, 0, Math.cos(a) * R]);
      };
      // A cover pops toward the viewer once its last screen has landed.
      const bump = (i: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (t - beat(i) - 0.6) / 0.35)));

      const cards = reels
        .map((_, i) => ({ i, a: (place(i) * Math.PI) / 2, z: 0, r: R * (1 + 0.15 * bump(i)) }))
        .filter((c) => c.a < Math.PI);
      type Card = (typeof cards)[number];
      const pose = (c: Card, x: number) => [Math.sin(c.a + x / R) * c.r, 0, Math.cos(c.a + x / R) * c.r];
      cards.forEach((c) => (c.z = pose(c, 0)[2]));
      cards.sort((a, b) => a.z - b.z);

      // The wall fills the whole hero: 3 columns on phones, up to 6 on wide screens, rows to the bottom edge.
      const cols = small ? 3 : W < 1280 ? 5 : 6;
      const gap = small ? 6 : 10;
      const tw = (W - gap * (cols + 1)) / cols;
      const th = tw * 0.62;
      const rows = Math.ceil(H / (th + gap));
      const oy = (H - rows * (th + gap) + gap) / 2;
      const cells =
        t < LAND + 0.6 && shots.length
          ? Array.from({ length: cols * rows }, (_, m) => {
              const col = m % cols;
              const row = Math.floor(m / cols);
              const x = gap + col * (tw + gap);
              const y = oy + row * (th + gap);
              return {
                x,
                y,
                shot: shots[m % shots.length],
                wave: (col / cols + (rows - 1 - row) / rows) / 2, // 0 at bottom-left, 1 at top-right
                dd: Math.hypot(x + tw / 2 - cx, y + th / 2 - cy), // nearest the ring leaves first
                t0: 0, // when it leaves the wall
              };
            })
          : [];
      // Each project's screens leave during the first part of its beat, so every screen visibly lands in its own cover.
      const count = reels.map(() => 0);
      const seen = reels.map(() => 0);
      cells.forEach((c) => count[c.shot.card]++);
      for (const c of [...cells].sort((a, b) => a.dd - b.dd)) {
        c.t0 = beat(c.shot.card) + (seen[c.shot.card]++ / count[c.shot.card]) * 0.3;
      }
      const tile = (shot: (typeof shots)[number], x: number, y: number, ang: number, s: number, alpha: number) => {
        const img = shot.img.bmp;
        g.save();
        g.globalAlpha = alpha;
        g.translate(x, y);
        g.rotate(ang);
        g.scale(s, s);
        g.beginPath();
        g.roundRect(-tw / 2, -th / 2, tw, th, 4);
        g.clip();
        g.fillStyle = reels[shot.card].cover.ground;
        g.fillRect(-tw / 2, -th / 2, tw, th);
        if (img) {
          // Cover-crop from the top, where a screen's header and main content sit.
          const sw = Math.min(img.width, img.height * (tw / th));
          g.drawImage(img, (img.width - sw) / 2, 0, sw, (sw * th) / tw, -tw / 2, -th / 2, tw, th);
        }
        g.restore();
      };
      const burst = (x: number, y: number, age: number, sparks: number, reach: number, size: number) => {
        if (age <= 0 || age >= 1) return;
        g.globalAlpha = 1 - age;
        for (let m = 0; m < sparks; m++) {
          const dir = (m / sparks) * Math.PI * 2 + age * 0.6;
          const r = ez(age) * reach * (0.6 + (m % 4) * 0.15);
          g.fillStyle = `rgb(${m % 3 ? ink.fg : ink.sig})`;
          g.fillRect(x + Math.cos(dir) * r, y + Math.sin(dir) * r * 0.6, size, size);
        }
        g.globalAlpha = 1;
      };

      // Screens still waiting on the wall sit behind the ring, dimmed so the project in play stands out.
      for (const c of cells) {
        const dv = ez((t - DEVELOP - c.wave * 0.5) / 0.45);
        if (dv && t < c.t0) tile(c.shot, c.x + tw / 2, c.y + th / 2, 0, 0.94 + 0.06 * dv, dv * (1 - 0.35 * ez((t - COLLAPSE + 0.3) / 0.4)));
      }

      // Each cover's landing: a glow behind it.
      for (let i = 0; i < n; i++) {
        const fl = (t - beat(i) - 0.55) / 0.6;
        if (fl <= 0 || fl >= 1) continue;
        const [gx, gy] = centre(i);
        const rad = S * 1.2;
        const glow = g.createRadialGradient(gx, gy, 0, gx, gy, rad);
        glow.addColorStop(0, `rgba(${ink.sig},${0.35 * (1 - ez(fl))})`);
        glow.addColorStop(1, `rgba(${ink.sig},0)`);
        g.fillStyle = glow;
        g.fillRect(gx - rad, gy - rad, rad * 2, rad * 2);
      }

      // Floor: the track under the ring, a shockwave per landing cover and a wider one as the intro ends.
      const floor = (r: number, color: string, width: number) => {
        g.strokeStyle = color;
        g.lineWidth = width;
        g.beginPath();
        for (let j = 0; j <= 72; j++) {
          const a = (j / 72) * Math.PI * 2;
          const [x, y] = proj([Math.sin(a) * r, CARD_H / 2 + 0.08, Math.cos(a) * r]);
          if (j) g.lineTo(x, y);
          else g.moveTo(x, y);
        }
        g.stroke();
      };
      floor(R * 1.04, `rgba(${ink.fg},${0.14 * ez((t - COLLAPSE) / 0.6)})`, 1);
      for (let i = 0; i < n; i++) {
        const e = (t - beat(i) - 0.6) / 1.1;
        if (e > 0 && e < 1) floor(R * (1.04 + ez(e) * 1.2), `rgba(${ink.sig},${(1 - e) * 0.8})`, 2);
      }
      const end = (t - LAND) / 1.4;
      if (end > 0 && end < 1) floor(R * (1.04 + ez(end) * 1.8), `rgba(${ink.sig},${(1 - end) * 0.5})`, 1.5);

      for (const c of cards) {
        const src = covers[c.i];
        const grow = 1 + 0.1 * bump(c.i);
        for (let j = 0; j < STRIPS; j++) {
          // A cover prints in as its screens arrive, middle strip first: strips unfold from half height and fade up.
          const q = ez((t - beat(c.i) - 0.3 - Math.abs(j / STRIPS - 0.5) * 0.25) / 0.3);
          if (!q) continue;
          g.globalAlpha = q;
          const A = proj(pose(c, j / STRIPS - 0.5));
          const B = proj(pose(c, (j + 1) / STRIPS - 0.5));
          const f = (A[2] + B[2]) / 2;
          const z = (A[3] + B[3]) / 2;
          const y = cy + (pose(c, (j + 0.5) / STRIPS - 0.5)[1] * cT + z * sT) * S * f;
          const hh = (CARD_H / 2) * S * f * (0.5 + 0.5 * q) * grow;
          // Edges on whole canvas pixels (not CSS pixels: on a 2x screen those fall mid-pixel), and the image drawn on
          // the same edges as the dimming layer: neighbouring strips meet exactly, with no gap line and no double dimming.
          const snap = (x: number) => Math.round(x * px) / px;
          const left = snap(Math.min(A[0], B[0]));
          const w = snap(Math.max(A[0], B[0])) - left;
          if (!w) continue;
          // A strip whose ends have swapped is the card's back.
          if (B[0] <= A[0]) {
            g.fillStyle = reels[c.i].cover.ground;
            g.fillRect(left, y - hh, w, hh * 2);
          } else g.drawImage(src, (j / STRIPS) * CW, 0, CW / STRIPS, CH, left, y - hh, w, hh * 2);
          // Cards turning away fade toward the background.
          g.fillStyle = `rgba(${ink.bg},${Math.min(0.85, Math.max(0, (1 - (z / R + 1) / 2) * 0.75))})`;
          g.fillRect(left, y - hh, w, hh * 2);
          if (q < 1) {
            // The print head: a bright edge on the unfolding strip.
            g.fillStyle = `rgba(${ink.sig},${1 - q})`;
            g.fillRect(left, y - hh - 1, w, 2);
            g.fillRect(left, y + hh - 1, w, 2);
          }
        }
      }
      g.globalAlpha = 1;

      // Screens in flight: each lights up as it leaves the wall and spirals into its project's cover,
      // with two echoes a beat behind it, and sparks where it lands.
      for (const c of cells) {
        if (t < c.t0) continue;
        const [qx, qy, f] = centre(c.shot.card);
        const vx = c.x + tw / 2 - qx;
        const vy = c.y + th / 2 - qy;
        const { spin } = c.shot;
        for (const [lag, fade] of [[0.08, 0.15], [0.04, 0.3], [0, 1]]) {
          const cp = io((t - c.t0 - lag) / FLY);
          if (cp === 1 || (lag && !cp)) continue;
          // Spiral: the offset from the cover turns as it shrinks, so screens sweep around it.
          const turn = spin * 2.5 * cp;
          const r = 1 - cp;
          const x = qx + (vx * Math.cos(turn) - vy * Math.sin(turn)) * r;
          const y = qy + (vx * Math.sin(turn) + vy * Math.cos(turn)) * r;
          tile(c.shot, x, y, spin * cp, 1 - cp * (1 - (S * 0.3 * f) / tw), fade * (1 - ez((cp - 0.7) / 0.3)));
        }
        burst(qx, qy, (t - c.t0 - FLY) / 0.5, 9, S * 0.45, 2);
      }
      // The cover's pop: a wide ring of sparks around it.
      for (let i = 0; i < n; i++) {
        const [gx, gy] = centre(i);
        burst(gx, gy, (t - beat(i) - 0.6) / 0.7, 28, S * 0.95, 2.5);
      }

      // The chalk: a dusty line draws across the screen, breaks up into the tile outlines, and fades as each screen develops.
      const fill = Math.min(t / FILL, 1);
      for (const d of t < COLLAPSE ? dust : []) {
        if (d.f > fill || !cells.length) continue;
        const c = cells[Math.floor(d.cell * cells.length)];
        const fade = 1 - ez((t - DEVELOP - 0.3 - c.wave * 0.5) / 0.4);
        if (fade <= 0) continue;
        const bx = d.f * W;
        const by = H / 2 + d.jy;
        const p = io((t - FILL - d.f * LAUNCH) / FLIGHT);
        const [ex, ey] = edge(c.x, c.y, tw, th, d.u);
        g.globalAlpha = d.a * fade;
        g.fillStyle = `rgb(${d.hot ? ink.sig : ink.fg})`;
        g.fillRect(bx + (ex - bx) * p, by + (ey - by) * p - Math.sin(Math.PI * p) * d.arc * H * 0.3, d.size, d.size);
      }

      // Caption under the ring, set like a museum label: the system's name in italics with its year, then what it is.
      // It hangs from the front cover's right edge, slides along as the ring turns, and is gone where covers change over.
      // Where there is no space for it (short phones) it shows only during the intro.
      const tally = 1 - ez((t - LAND) / 0.4);
      const front = cards[cards.length - 1];
      const off = place(front.i);
      const shown = ez((t - COLLAPSE) / 0.4) * (captioned ? 1 : tally) * (1 - io(Math.abs(off) / 0.45));
      if (!shown) return;
      const { title, label } = reels[front.i];
      const [type, year] = label.split("\n");
      const size = Math.min(26, Math.max(16, S * 0.085));
      const name = `italic 500 ${size}px ${serif}`;
      const plain = `${size * 0.8}px ${sans}`;
      g.font = plain;
      const yearW = g.measureText(`, ${year}`).width;
      g.font = name;
      const nameW = g.measureText(title).width;
      const w = nameW + yearW;
      const right = proj([Math.sin(0.5 / R) * R, 0, Math.cos(0.5 / R) * R])[0];
      const under = cy + ((CARD_H / 2) * cT + R * sT) * S * (F / (F - R)) + size * 1.5;
      // Where the ring sits behind the hero name (small laptops), the caption goes below the name instead of through it,
      // and stays right of the tagline.
      const behind = 2 * cx - right < nameLine.right && under > nameLine.top;
      const x = (behind ? Math.max(right - w, W * 0.62) : right - w) + off * S * 0.6;
      const y = behind ? Math.max(under, nameLine.bottom + size * 1.1) : under;
      g.globalAlpha = shown;
      // A backing plate so the caption stays readable over the wall.
      g.fillStyle = `rgba(${ink.bg},${0.85 * tally})`;
      g.fillRect(x - 12, y - size * 1.1, w + 24, size * 2.6);
      g.fillStyle = `rgb(${ink.fg})`;
      g.fillText(title, x, y);
      g.font = plain;
      g.fillStyle = `rgba(${ink.fg},.7)`;
      g.fillText(`, ${year}`, x + nameW, y);
      g.fillText(type, x, y + size * 1.1);
      g.globalAlpha = 1;
    };

    const start = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      // Paused (off-screen or reduced motion): draw once, then only again after a resize or theme change.
      if (!W || (!live.current.animate && !live.current.dirty)) return;
      live.current.dirty = false;
      const real = (now - (since?.current || start)) / 1000;
      draw(still ? 30 : Math.min(real * SPEED, real + LAND - LAND / SPEED));
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      area.removeEventListener("pointerdown", down);
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerup", up);
      area.removeEventListener("pointercancel", up);
      area.style.cursor = "";
    };
  }, [since, surface]);

  return <canvas ref={ref} aria-hidden className="block size-full" />;
}
