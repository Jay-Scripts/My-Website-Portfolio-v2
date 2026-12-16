"use client";

import { useEffect, useRef } from "react";
import { coverLabel, deckFrames } from "@/components/project-cover";
import { projects, type Cover } from "@/content";

// The hero scene: every project cover (same composition as ProjectCover) on a 3D ring, drawn on a 2D canvas.
// On load the covers fall in flipping and bend onto the ring, and a shockwave runs across the floor;
// then the ring rests on each cover and turns to the next. Raw colours are allowed here (scene exception).

const CW = 880; // one cover, 16:11, drawn offscreen and wrapped onto the ring in strips
const CH = 605;
const R = 0.95; // ring radius, in cover widths
const F = 4; // camera distance
const CARD_H = CH / CW;
const TILT = 0.12;
const STRIPS = 64;

const ez = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - (1 - x) ** 3);
const io = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const back = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.6 * (x - 1) ** 3 + 1.6 * (x - 1) ** 2);
const pad = (n: number) => String(n).padStart(2, "0");

type Reel = { cover: Cover; title: string; label: string; frames: { img: HTMLImageElement; title: string }[] };

// Screens go through the Next image optimizer, so the canvas loads ~800 px WebP, not the 1600 px originals.
const load = (src: string) => Object.assign(new Image(), { src: `/_next/image?url=${encodeURIComponent(src)}&w=828&q=75` });

const ready = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;

export default function CoverReel({ animate, dark, run = 0 }: { animate: boolean; dark: boolean; run?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ animate, dark, dirty: true });

  useEffect(() => {
    live.current = { animate, dark, dirty: true };
  }, [animate, dark]);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const css = getComputedStyle(document.documentElement);
    const sans = css.getPropertyValue("--font-geist-sans").trim() || "sans-serif";
    const mono = css.getPropertyValue("--font-geist-mono").trim() || "monospace";

    const reels: Reel[] = projects.map((p) => ({
      cover: p.cover,
      title: p.title,
      label: coverLabel(p),
      frames: deckFrames(p.cover, p.gallery ?? []).map((m) => ({ img: load(m.src), title: m.title })),
    }));
    // A paused reel redraws once each screen arrives.
    reels.forEach((r) => r.frames.forEach((f) => f.img.addEventListener("load", () => (live.current.dirty = true))));
    const sheet = () => Object.assign(document.createElement("canvas"), { width: CW, height: CH });
    const covers = reels.map(sheet);

    // The static layer of a cover: ground, dot grid, big index, label.
    const paintBase = (r: Reel, i: number) => {
      const c = sheet();
      const b = c.getContext("2d")!;
      const k = CW / 560;
      b.fillStyle = r.cover.ground;
      b.fillRect(0, 0, CW, CH);
      b.fillStyle = r.cover.accent;
      b.globalAlpha = 0.14;
      for (let y = 8 * k; y < CH; y += 16 * k) for (let x = 8 * k; x < CW; x += 16 * k) b.fillRect(x - k, y - k, 2 * k, 2 * k);
      b.globalAlpha = 0.13;
      b.font = `600 ${192 * k}px ${sans}`;
      b.letterSpacing = `${-13 * k}px`;
      b.textAlign = "right";
      b.fillText(pad(i + 1), CW + 12 * k, CH - 4 * k);
      b.globalAlpha = 0.8;
      b.textAlign = "left";
      b.font = `${10 * k}px ${mono}`;
      b.letterSpacing = `${2 * k}px`;
      b.fillText(r.label.toUpperCase(), 16 * k, 25 * k);
      return c;
    };
    let bases = reels.map(paintBase);
    document.fonts?.ready.then(() => {
      bases = reels.map(paintBase);
      live.current.dirty = true;
    });

    // The moving layer: the deck shuffles every 3.2 s like ProjectCover.
    const compose = (i: number, t: number) => {
      const r = reels[i];
      const c = covers[i].getContext("2d")!;
      const k = CW / 560;
      c.clearRect(0, 0, CW, CH);
      c.drawImage(bases[i], 0, 0);
      c.fillStyle = r.cover.accent;
      const phone = r.cover.device === "phone";
      const n = r.frames.length;
      if (!n) return; // a project without screens shows its bare cover
      const s = Math.max(0, t - 2);
      const step = Math.floor(s / 3.2);
      const front = step % n;
      const prev = (front - 1 + n) % n;
      const p = step ? io((s - step * 3.2) / 0.9) : 1;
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
          if (ready(f.img)) c.drawImage(f.img, 3 * k, 3 * k, cw - 6 * k, chh - 6 * k);
        } else {
          c.fillStyle = "#f5f5f5";
          c.fillRect(0, 0, cw, 16 * k);
          c.fillStyle = "#d4d4d4";
          for (let d = 0; d < 3; d++) {
            c.beginPath();
            c.arc(11 * k + d * 10 * k, 8 * k, 3 * k, 0, 7);
            c.fill();
          }
          if (ready(f.img)) {
            const sh = Math.min(f.img.naturalHeight, (f.img.naturalWidth * 9) / 16);
            c.drawImage(f.img, 0, 0, f.img.naturalWidth, sh, 0, 16 * k, cw, (cw * 9) / 16);
          }
        }
        c.restore();
      }
      c.fillStyle = r.cover.accent;
      c.textAlign = "right";
      c.font = `${10 * k}px ${mono}`;
      c.letterSpacing = `${2 * k}px`;
      c.fillText(`${pad(front + 1)} / ${pad(n)} · ${r.frames[front].title}`.toUpperCase(), CW - 16 * k, 25 * k);
      c.textAlign = "left";
      c.letterSpacing = "0px";
    };

    let W = 0;
    let H = 0;
    const fit = () => {
      const box = canvas.getBoundingClientRect();
      const d = Math.min(window.devicePixelRatio || 1, 2);
      W = box.width;
      H = box.height;
      canvas.width = W * d;
      canvas.height = H * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      live.current.dirty = true;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);

    // The ring leans toward the pointer (mouse or finger) while it is over the hero.
    let px = 0;
    let lean = 0;
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      px = e.clientY >= box.top && e.clientY <= box.bottom ? ((e.clientX - box.left) / box.width) * 2 - 1 : 0;
    };
    window.addEventListener("pointermove", move, { passive: true });

    const draw = (t: number) => {
      const ink = live.current.dark
        ? { bg: "14,14,12", fg: "236,232,223", sig: "255,91,31" }
        : { bg: "244,241,234", fg: "20,20,18", sig: "173,58,10" };
      reels.forEach((_, i) => compose(i, t));
      g.clearRect(0, 0, W, H);
      const small = W < 768;
      // On phones the ring sits small in the space above the name.
      const S = small ? Math.min(W * 0.36, H * 0.17) : Math.min(H * 0.4, W * 0.25);
      const cx = small ? W * 0.5 : W * 0.75;
      const cy = small ? H * 0.2 : H * 0.3;
      const cT = Math.cos(TILT);
      const sT = Math.sin(TILT);
      lean += (px * 0.8 - lean) * 0.04;
      const ph = Math.max(0, t - 2.4) / 4;
      const step = Math.floor(ph);
      const rot = -(step + ez((ph - step - 0.7) / 0.3)) * (Math.PI / 2) - lean;
      const proj = ([x, y, z]: number[]) => {
        const f = F / (F - z);
        return [cx + x * S * f, cy + (y * cT + z * sT) * S * f, f, z];
      };

      // Each card: where it lands on the ring, and where it falls from (flat, far above, spinning).
      const cards = reels.map((_, i) => {
        const a = (i * Math.PI) / 2 + rot;
        const u = (t - 0.15 - i * 0.17) / 1.35;
        return { i, a, p: back(u), phi: a + 4 * Math.PI * (1 - ez(u)), fx: (i - 1.5) * 0.3, fy: -3.2 - i * 0.35, fz: -4.5, z: 0 };
      });
      type Card = (typeof cards)[number];
      const pose = (c: Card, x: number) => {
        const ring = [Math.sin(c.a + x / R) * R, 0, Math.cos(c.a + x / R) * R];
        if (c.p === 1) return ring;
        const flat = [c.fx + Math.cos(c.phi) * x, c.fy, c.fz - Math.sin(c.phi) * x];
        return ring.map((v, m) => flat[m] + (v - flat[m]) * c.p);
      };
      cards.forEach((c) => (c.z = pose(c, 0)[2]));
      cards.sort((a, b) => a.z - b.z);

      // Floor: the track under the ring, and two shockwaves as the covers land.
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
      floor(R * 1.04, `rgba(${ink.fg},${0.14 * ez((t - 1.2) / 0.8)})`, 1);
      [1.45, 1.7].forEach((t0, w) => {
        const e = (t - t0) / 1.3;
        if (e > 0 && e < 1) floor(R * (1.04 + ez(e) * 1.4), `rgba(${ink.sig},${(1 - e) * (w ? 0.5 : 0.9)})`, 2.5 - w);
      });

      for (const c of cards) {
        const src = covers[c.i];
        g.globalAlpha = Math.min(1, Math.max(0, (t - 0.15 - c.i * 0.17) * 4));
        for (let j = 0; j < STRIPS; j++) {
          const A = proj(pose(c, j / STRIPS - 0.5));
          const B = proj(pose(c, (j + 1) / STRIPS - 0.5));
          const f = (A[2] + B[2]) / 2;
          const z = (A[3] + B[3]) / 2;
          const y = cy + (pose(c, (j + 0.5) / STRIPS - 0.5)[1] * cT + z * sT) * S * f;
          const hh = (CARD_H / 2) * S * f;
          // Whole-pixel edges: neighbouring strips meet exactly, so the dimming layer never doubles up at a seam.
          const left = Math.round(Math.min(A[0], B[0]));
          const w = Math.round(Math.max(A[0], B[0])) - left;
          if (!w) continue;
          // A strip whose ends have swapped is the card's back.
          if (B[0] <= A[0]) {
            g.fillStyle = reels[c.i].cover.ground;
            g.fillRect(left, y - hh, w, hh * 2);
          } else g.drawImage(src, (j / STRIPS) * CW, 0, CW / STRIPS, CH, A[0], y - hh, w, hh * 2);
          // Cards turning away fade toward the background.
          g.fillStyle = `rgba(${ink.bg},${Math.min(0.85, Math.max(0, (1 - (z / R + 1) / 2) * 0.75))})`;
          g.fillRect(left, y - hh, w, hh * 2);
        }
      }

      g.globalAlpha = 1;
      if (small) return; // each cover already carries its label; the caption would crowd the name
      const front = cards[cards.length - 1];
      const fz = F / (F - R);
      const ly = cy + ((CARD_H / 2) * cT + R * sT) * S * fz + 34;
      g.globalAlpha = ez((t - 1.6) / 0.6);
      g.font = `11px ${mono}`;
      g.textAlign = "center";
      g.fillStyle = `rgb(${ink.sig})`;
      g.fillText(`${pad(front.i + 1)} / ${pad(reels.length)}`, cx, ly);
      g.fillStyle = `rgba(${ink.fg},.85)`;
      g.fillText(`${reels[front.i].title} · ${reels[front.i].label}`.toUpperCase(), cx, ly + 20);
      g.textAlign = "left";
      g.globalAlpha = 1;
    };

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      // Paused (off-screen or reduced motion): draw once, then only again after a resize or theme change.
      if (!W || (!live.current.animate && !live.current.dirty)) return;
      live.current.dirty = false;
      draw(still ? 30 : (now - start) / 1000);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, [run]);

  return <canvas ref={ref} aria-hidden className="block size-full" />;
}
