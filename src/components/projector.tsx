"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useTheme } from "next-themes";
import { projects } from "@/content";
import { loadCover, loadTray } from "./load-tray";

// The projector in the hero, drawn on a 2D canvas: a round slide tray at the bottom of the room, its lamp, and the beam
// with dust in it. Raw colours are allowed here (scene exception).

type Point = [x: number, y: number];

const N = projects.length;
const SLOTS = Math.round(45 / N) * N; // whole sets of slides, so the tray never shows a seam
const STEP = (Math.PI * 2) / SLOTS;
const TURN = 0.42; // seconds per slot, the same as the shutter in hero.tsx
const TILT = 0.36; // how far we look down on the tray
const UP = Math.sqrt(1 - TILT * TILT);

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

export default function Projector({
  turn,
  lit,
  animate,
  still,
  picture,
  opening: cover,
  onLamp,
}: {
  /** How many slots the tray has turned since the page loaded. */
  turn: number;
  /** False while the shutter is closed. */
  lit: boolean;
  /** False off-screen or under reduced motion: then it is only drawn when something changes. */
  animate: boolean;
  still: boolean;
  /** The picture on the wall, which the beam reaches for. */
  picture: RefObject<HTMLElement | null>;
  /** The dark cover over the whole screen, which the opening plays on. */
  opening: RefObject<HTMLCanvasElement | null>;
  /** The opening switches the lamp off while it loads the tray, and on when it is done. Must be stable. */
  onLamp: (on: boolean) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const day = useTheme().resolvedTheme === "light";
  const scene = useRef<{ set: (p: { turn: number; lit: boolean; animate: boolean; still: boolean; day: boolean }) => void }>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const wall = picture.current!;
    const g = canvas.getContext("2d");
    if (!g) return;

    const dust = Array.from({ length: 70 }, () => ({
      u: Math.random(),
      v: Math.random(),
      r: 0.5 + Math.random() * 1.3,
      phase: Math.random() * 6,
      speed: 0.01 + Math.random() * 0.025,
    }));
    let now = { turn: 0, lit: true, animate: false, still: false, day: false };
    let [W, H] = [0, 0];
    let floor: [Point, Point] = [[0, 0], [0, 0]]; // the picture's bottom corners
    let angle = 0;
    let from = 0;
    let since = 9; // seconds since the tray started to turn
    let light = 0;
    let time = 0;
    let last = 0;
    let raf = 0;
    const opening = loadTray(cover.current!, canvas, onLamp);

    const slides = projects.map(({ slug }) => {
      const img = loadCover(slug, 256);
      img.onload = () => !raf && draw(0);
      return img;
    });

    const draw = (dt: number) => {
      if (!W) return;
      time += dt;
      since += dt;
      // One slot, with the click of a mechanism that overshoots and drops back.
      const q = now.still ? 1 : clamp(since / TURN);
      const goal = now.turn * STEP;
      angle = q < 1 ? mix(from, goal, inOut(q) + 0.12 * Math.sin(q * Math.PI) * q) : goal;
      light = now.still || !dt ? 1 : mix(light, now.lit ? 1 : 0.12, 1 - Math.exp(-dt * 25));

      g.clearRect(0, 0, W, H);
      const small = W < 768;
      const [left, right] = floor;
      const cx = small ? W / 2 : (left[0] + right[0]) / 2;
      const R = small ? W * 0.5 : Math.min((right[0] - left[0]) * 0.42, H * 0.36);
      const cy = H + R * (small ? 0.12 : 0.1);
      const lens: Point = [cx, cy - R * TILT - R * 0.24];

      // The beam and its dust.
      g.save();
      g.globalCompositeOperation = "lighter";
      const beam = g.createLinearGradient(...lens, lens[0], left[1]);
      // A white wall needs a whiter, stronger beam to show it.
      const [ray, near, mid, far] = now.day ? ["255,255,250", 0.95, 0.7, 0.45] : ["255,240,214", 0.42, 0.13, 0.05];
      beam.addColorStop(0, `rgba(${ray},${near * light})`);
      beam.addColorStop(0.25, `rgba(${ray},${mid * light})`);
      beam.addColorStop(1, `rgba(${ray},${far * light})`);
      g.fillStyle = beam;
      g.beginPath();
      g.moveTo(...lens);
      g.lineTo(...left);
      g.lineTo(...right);
      g.closePath();
      g.fill();
      g.clip();
      for (const d of dust) {
        const k = 0.12 + 0.86 * ((d.v + time * d.speed) % 1);
        const u = d.u + 0.03 * Math.sin(time * 0.4 + d.phase);
        g.fillStyle = `rgba(255,244,224,${(0.25 + 0.35 * Math.sin(time * 1.3 + d.phase)) * light * (1 - k * 0.6)})`;
        g.beginPath();
        g.arc(mix(lens[0], mix(left[0], right[0], u), k), mix(lens[1], left[1], k), d.r, 0, 7);
        g.fill();
      }
      g.restore();
      const halo = g.createRadialGradient(...lens, 0, ...lens, R * 0.55);
      halo.addColorStop(0, `rgba(255,248,232,${0.95 * light})`);
      halo.addColorStop(0.08, `rgba(255,236,200,${0.6 * light})`);
      halo.addColorStop(1, "rgba(255,220,170,0)");
      g.fillStyle = halo;
      g.fillRect(lens[0] - R, lens[1] - R, R * 2, R * 2);

      // A point of the tray: r from its axis, a round it, y above its floor.
      const at = (r: number, a: number, y: number): Point => {
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const f = (R * 7) / (R * 7 - z * UP - y * TILT);
        return [cx + x * f, cy + (z * TILT - y * UP) * f];
      };
      const arc = (r: number, y: number, a0 = 0, a1 = Math.PI * 2) => {
        for (let j = 0; j <= 60; j++) g.lineTo(...at(r, mix(a0, a1, j / 60), y));
      };
      const M = R * 0.265; // a mount's side
      const facing = (slot: number) => angle + (opening?.spin ?? 0) + slot * STEP - Math.PI / 2;

      // A card mount standing in its slot, with its slide in the window.
      const mount = (slot: number) => {
        const a = facing(slot);
        const [A, B, C, D] = [at(R - M, a, 0), at(R, a, 0), at(R, a, M), at(R - M, a, M)];
        const dusk = 0.3 + 0.5 * Math.abs(Math.cos(a)) + 0.2 * Math.max(0, -Math.sin(a));
        const shade = now.day ? mix(dusk, 1.06, 0.6) : dusk;
        g.beginPath();
        for (const p of [A, B, C, D]) g.lineTo(...p);
        g.closePath();
        g.fillStyle = `rgb(${232 * shade},${228 * shade},${220 * shade})`;
        g.fill();
        g.strokeStyle = "rgba(0,0,0,.35)";
        g.lineWidth = 0.6;
        g.stroke();
        const on = (u: number, v: number): Point => [
          mix(mix(A[0], B[0], u), mix(D[0], C[0], u), v),
          mix(mix(A[1], B[1], u), mix(D[1], C[1], u), v),
        ];
        // Seen from behind on the left half, so the slide is turned round to read the right way.
        const [near, far] = Math.cos(a) < 0 ? [0.86, 0.14] : [0.14, 0.86];
        const [o, across, down] = [on(near, 0.76), on(far, 0.76), on(near, 0.26)];
        const img = slides[(N * SLOTS - slot) % N];
        if (Math.abs(across[0] - o[0]) < 1.5 || !img.naturalWidth) return;
        const [w, h] = [img.naturalWidth, img.naturalHeight];
        g.save();
        g.transform((across[0] - o[0]) / w, (across[1] - o[1]) / w, (down[0] - o[0]) / h, (down[1] - o[1]) / h, ...o);
        g.drawImage(img, 0, 0);
        g.fillStyle = `rgba(0,0,0,${0.75 - 0.6 * shade})`;
        g.fillRect(0, 0, w, h);
        g.restore();
      };

      // The base, the far mounts, the hub, the near mounts, then the tray's outer wall in front of their feet.
      const order = Array.from({ length: SLOTS }, (_, i) => i).sort((a, b) => Math.sin(facing(a)) - Math.sin(facing(b)));
      g.beginPath();
      arc(R * 1.06, 0);
      g.fillStyle = "#08080a";
      g.fill();
      order.filter((i) => Math.sin(facing(i)) <= 0).forEach(mount);
      const hubR = R - M * 1.12;
      const hub = g.createLinearGradient(cx - hubR, 0, cx + hubR, 0);
      hub.addColorStop(0, "#1d1d21");
      hub.addColorStop(0.5, "#0e0e10");
      hub.addColorStop(1, "#232327");
      g.lineWidth = 1.2;
      for (const [r, fill, line] of [[hubR, hub, 0.14], [hubR * 0.34, "#060607", 0.2]] as const) {
        g.beginPath();
        arc(r, M * 0.5);
        g.fillStyle = fill;
        g.fill();
        g.strokeStyle = `rgba(255,255,255,${line})`;
        g.stroke();
      }
      order.filter((i) => Math.sin(facing(i)) > 0).forEach(mount);
      const side = g.createLinearGradient(cx - R, 0, cx + R, 0);
      side.addColorStop(0, "#2a2a2f");
      side.addColorStop(0.28, "#0c0c0e");
      side.addColorStop(0.75, "#101013");
      side.addColorStop(1, "#303036");
      g.beginPath();
      arc(R * 1.05, M * 0.3, 0, Math.PI);
      arc(R * 1.05, -M, Math.PI, 0);
      g.closePath();
      g.fillStyle = side;
      g.fill();
      g.beginPath();
      arc(R * 1.05, M * 0.3, 0, Math.PI);
      g.strokeStyle = "rgba(255,255,255,.26)";
      g.lineWidth = 1.3;
      g.stroke();

      if (dt && opening && !opening.done) opening.frame(dt, at(R - M / 2, 1.37, M / 2), M);
    };

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      draw(dt);
    };

    const fit = () => {
      const box = canvas.getBoundingClientRect();
      const wallBox = wall.getBoundingClientRect();
      [W, H] = [box.width, box.height];
      const x = wallBox.left - box.left;
      const y = wallBox.bottom - box.top;
      floor = [[x, y], [x + wallBox.width, y]];
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!raf) draw(0);
    };
    const resize = new ResizeObserver(fit);
    resize.observe(canvas);
    resize.observe(wall);

    scene.current = {
      set(next) {
        if (next.turn !== now.turn) {
          from = angle;
          since = 0;
        }
        now = next;
        cancelAnimationFrame(raf);
        raf = 0;
        if (next.animate) {
          last = performance.now();
          raf = requestAnimationFrame(loop);
        } else {
          if (next.still) opening?.end();
          draw(0);
        }
      },
    };
    return () => {
      cancelAnimationFrame(raf);
      opening?.leave();
      resize.disconnect();
      scene.current = null;
    };
  }, [picture, cover, onLamp]);

  useEffect(() => scene.current?.set({ turn, lit, animate, still, day }), [turn, lit, animate, still, day]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-1 size-full" />;
}
