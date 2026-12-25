"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLenis } from "lenis/react";
import { motion, useAnimationFrame } from "motion/react";
import { playShockwave, RELEASE } from "@/components/theme-wave";
import type { Module } from "@/content";

// The hero intro in reverse: the hero spirals a wall of screens into each cover; opening a cover
// spirals its screens back out into a wall, merges them into one stack in the centre, and the stack
// bursts (shockwave + sparks) as the gallery pops up. Closing plays the hero's own direction: the screens
// stack where the gallery was and spiral back into the cover, sparking as they land, and the last one home warps the page.

const io = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const STAGGER = 0.035;
const FLY = 0.55;
const STEPS = 14;
const HOLD = 0.15; // the wall rests this long
const MERGE = 0.4; // the screens fly into one stack
const BOOM = 0.45; // the stack bursts; the gallery pops at its start

export function GalleryLaunch({
  card,
  modules,
  phone,
  closing,
  onLanded,
  onDone,
}: {
  /** The cover in the page: followed live, so scrolling mid-flight never leaves it behind. */
  card: HTMLElement;
  modules: Module[];
  phone: boolean;
  /** Play the way home: from a stack in the centre back into the cover. */
  closing?: boolean;
  /** The stack bursts: time to pop the gallery open. When closing: the last screen is home in the cover. */
  onLanded?: () => void;
  /** The screens have handed over to the gallery: unmount. */
  onDone: () => void;
}) {
  const shots = modules.slice(0, 12);
  const [phase, setPhase] = useState<"fly" | "merge" | "boom">("fly");
  const mergeAt = (shots.length - 1) * STAGGER + FLY + HOLD;
  const homeAt = (shots.length - 1) * STAGGER + FLY;
  const [from] = useState(() => card.getBoundingClientRect());
  const screens = useRef<(HTMLDivElement | null)[]>([]);
  const sparks = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  // The paths below are drawn from where the card was at the start; this adds how far it has scrolled since,
  // in full at the card and fading to nothing at the middle of the screen.
  useAnimationFrame((ms) => {
    const now = card.getBoundingClientRect();
    const dx = now.left + now.width / 2 - from.left - from.width / 2;
    const dy = now.top + now.height / 2 - from.top - from.height / 2;
    const shift = (el: HTMLElement | null, by: number) => el && (el.style.translate = `${dx * by}px ${dy * by}px`);
    shift(sparks.current, 1);
    screens.current.forEach((el, i) => {
      const e = io(Math.min(1, Math.max(0, (ms / 1000 - i * STAGGER) / FLY)));
      shift(el, closing ? e : 1 - e);
    });
  });

  // Closing with the card scrolled out of sight: glide back to it while the screens fly home.
  useEffect(() => {
    if (!closing) return;
    const { top, height } = card.getBoundingClientRect();
    const middle = top + height / 2;
    if (middle < 0 || middle > window.innerHeight) lenis?.scrollTo(card, { offset: (height - window.innerHeight) / 2, duration: FLY });
  }, [card, closing, lenis]);

  useEffect(() => {
    if (closing) {
      const t = [
        // The page is squeezed in while the last screens arrive, and let go as they land.
        setTimeout(() => playShockwave(card, 0.4, false), homeAt * 1000 - RELEASE),
        setTimeout(() => onLanded?.(), homeAt * 1000),
        setTimeout(onDone, (homeAt + 0.35) * 1000),
      ];
      return () => t.forEach(clearTimeout);
    }
    const t = [
      setTimeout(() => setPhase("merge"), mergeAt * 1000),
      setTimeout(() => (setPhase("boom"), onLanded?.()), (mergeAt + MERGE) * 1000),
      setTimeout(onDone, (mergeAt + MERGE + BOOM) * 1000),
    ];
    return () => t.forEach(clearTimeout);
  }, [card, closing, homeAt, mergeAt, onLanded, onDone]);

  // The wall: centred on screen, 3 columns on phones, 4 on wider screens.
  const W = window.innerWidth;
  const H = window.innerHeight;
  const cols = W < 640 ? 3 : 4;
  const rows = Math.ceil(shots.length / cols);
  const gap = W < 640 ? 8 : 14;
  const ratio = phone ? 844 / 390 : 10 / 16;
  const tw = Math.min((W * 0.86 - gap * (cols - 1)) / cols, ((H * 0.8 - gap * (rows - 1)) / rows) / ratio, 280);
  const th = tw * ratio;
  const ox = (W - cols * tw - (cols - 1) * gap) / 2;
  const oy = (H - rows * th - (rows - 1) * gap) / 2;
  const sx = from.left + from.width / 2;
  const sy = from.top + from.height / 2;
  const small = (from.width * 0.35) / tw;
  // The merged stack: one big screen in the centre.
  const big = Math.min((W * (phone ? 0.4 : 0.6)) / tw, (H * 0.55) / th);
  const boom = phase === "boom";
  // The hero's spiral: from a far point (fx, fy) into the cover, the offset turning as it shrinks.
  // cp is 0 at the far point and 1 at the cover; `out` plays it backwards, out of the cover.
  const spiral = (fx: number, fy: number, spin: number, far: number, out: boolean) =>
    Array.from({ length: STEPS + 1 }, (_, k) => {
      const e = io(k / STEPS);
      const cp = out ? 1 - e : e;
      const turn = spin * 2.5 * cp;
      const vx = fx - sx;
      const vy = fy - sy;
      return [
        sx + (vx * Math.cos(turn) - vy * Math.sin(turn)) * (1 - cp) - tw / 2,
        sy + (vx * Math.sin(turn) + vy * Math.cos(turn)) * (1 - cp) - th / 2,
        (spin * cp * 180) / Math.PI,
        far + (small - far) * cp,
      ];
    });
  const burst = (x: number, y: number, n: number, reach: number, k: string, delay = 0) =>
    Array.from({ length: n }, (_, m) => {
      const dir = (m / n) * Math.PI * 2;
      const d = reach * (0.6 + (m % 4) * 0.15);
      return (
        <motion.span
          key={`${k}${m}`}
          className={`absolute size-1.5 ${m % 3 ? "bg-foreground" : "bg-signal"}`}
          style={{ left: x, top: y }}
          initial={{ x: 0, y: 0, opacity: 0 }}
          animate={{ x: Math.cos(dir) * d, y: Math.sin(dir) * d * 0.6, opacity: [1, 0] }}
          transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1], delay }}
        />
      );
    });

  return createPortal(
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40">
      <motion.div
        className="absolute inset-0 bg-background/75"
        initial={{ opacity: closing ? 1 : 0 }}
        animate={{ opacity: boom || closing ? 0 : 1 }}
        transition={closing ? { duration: 0.3, delay: homeAt - RELEASE / 1000 } : { duration: boom ? 0.3 : 0.4 }}
      />

      {/* Sparks where the cover breaks open, or where the screens land back in it. */}
      <div ref={sparks} className="absolute inset-0">
        {closing ? burst(sx, sy, 28, from.width * 0.7, "h", FLY) : burst(sx, sy, 24, from.width * 0.6, "s")}
      </div>

      {/* The boom: a shockwave and a wide ring of sparks where the stack bursts. */}
      {boom && (
        <>
          <motion.span
            className="absolute rounded-full border-2 border-signal"
            style={{ left: W / 2 - 150, top: H / 2 - 150, width: 300, height: 300 }}
            initial={{ scale: 0.3, opacity: 0.9 }}
            animate={{ scale: Math.max(W, H) / 220, opacity: 0 }}
            transition={{ duration: BOOM, ease: "easeOut" }}
          />
          {burst(W / 2, H / 2, 40, Math.min(W, H) * 0.55, "b")}
        </>
      )}

      {shots.map((m, i) => {
        const tx = ox + (i % cols) * (tw + gap) + tw / 2;
        const ty = oy + Math.floor(i / cols) * (th + gap) + th / 2;
        const spin = i % 2 ? 0.9 : -0.9;
        const delay = i * STAGGER;
        if (closing) {
          // Peels off the top of the stack, one by one, home into the cover.
          const path = spiral(W / 2, H / 2, spin, big, false);
          return (
            <motion.div
              key={m.src}
              ref={(el) => void (screens.current[i] = el)}
              className="absolute top-0 left-0 overflow-hidden rounded-[4px] bg-card shadow-[0_18px_40px_-12px_rgb(0_0_0/0.5)] ring-1 ring-foreground/10"
              style={{ width: tw, height: th, zIndex: shots.length - i }}
              initial={{ x: path[0][0], y: path[0][1], rotate: i ? ((i % 3) - 1) * 4 : 0, scale: big, opacity: 1 }}
              animate={{ x: path.map((p) => p[0]), y: path.map((p) => p[1]), rotate: path.map((p) => p[2]), scale: path.map((p) => p[3]), opacity: 0 }}
              transition={{ default: { duration: FLY, ease: "linear", delay }, opacity: { duration: 0.12, delay: delay + FLY - 0.12 } }}
            >
              <Image src={m.src} alt="" fill sizes="280px" className="object-cover object-top" />
            </motion.div>
          );
        }
        // Out of the cover, onto the wall.
        const path = spiral(tx, ty, spin, 1, true);
        return (
          <motion.div
            key={m.src}
            ref={(el) => void (screens.current[i] = el)}
            className="absolute top-0 left-0 overflow-hidden rounded-[4px] bg-card shadow-[0_18px_40px_-12px_rgb(0_0_0/0.5)] ring-1 ring-foreground/10"
            initial={{ x: path[0][0], y: path[0][1], rotate: path[0][2], scale: small, opacity: 0 }}
            // The first screen ends on top of the stack: it is the one the gallery opens on.
            style={{ width: tw, height: th, zIndex: phase === "fly" ? undefined : shots.length - i }}
            animate={
              phase === "fly"
                ? { x: path.map((p) => p[0]), y: path.map((p) => p[1]), rotate: path.map((p) => p[2]), scale: path.map((p) => p[3]), opacity: 1 }
                : {
                    x: W / 2 - tw / 2,
                    y: H / 2 - th / 2,
                    rotate: i ? ((i % 3) - 1) * 4 : 0,
                    scale: boom ? big * 1.3 : big,
                    opacity: boom ? 0 : 1,
                  }
            }
            transition={
              phase === "fly"
                ? { default: { duration: FLY, ease: "linear", delay }, opacity: { duration: 0.15, delay } }
                : boom
                  ? { duration: 0.22, ease: "easeOut" }
                  : { duration: MERGE, ease: [0.65, 0, 0.35, 1], delay: (shots.length - 1 - i) * 0.015 }
            }
          >
            <Image src={m.src} alt="" fill sizes="280px" className="object-cover object-top" />
          </motion.div>
        );
      })}
    </div>,
    document.body
  );
}
