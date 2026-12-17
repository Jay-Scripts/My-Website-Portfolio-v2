"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import type { Module } from "@/content";

// The hero intro in reverse: the hero spirals a wall of screens into each cover; opening a cover
// spirals its screens back out into a wall, then they gather to the centre as the gallery opens.

const io = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const STAGGER = 0.035;
const FLY = 0.55;
const STEPS = 14;

export function GalleryLaunch({
  from,
  modules,
  phone,
  onLanded,
  onDone,
}: {
  from: DOMRect;
  modules: Module[];
  phone: boolean;
  /** All screens are on the wall: time to open the gallery. */
  onLanded: () => void;
  /** The screens have handed over to the gallery: unmount. */
  onDone: () => void;
}) {
  const shots = modules.slice(0, 12);
  const [gather, setGather] = useState(false);
  const landAt = (shots.length - 1) * STAGGER + FLY;

  useEffect(() => {
    const a = setTimeout(() => (setGather(true), onLanded()), landAt * 1000 + 120);
    const b = setTimeout(onDone, landAt * 1000 + 520);
    return () => (clearTimeout(a), clearTimeout(b));
  }, [landAt, onLanded, onDone]);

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

  return createPortal(
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40">
      <motion.div
        className="absolute inset-0 bg-background/75"
        initial={{ opacity: 0 }}
        animate={{ opacity: gather ? 0 : 1 }}
        transition={{ duration: gather ? 0.3 : 0.4 }}
      />

      {/* Sparks where the cover breaks open. */}
      {Array.from({ length: 24 }, (_, m) => {
        const dir = (m / 24) * Math.PI * 2;
        const reach = from.width * (0.45 + (m % 4) * 0.12);
        return (
          <motion.span
            key={`s${m}`}
            className={`absolute size-1.5 ${m % 3 ? "bg-foreground" : "bg-signal"}`}
            style={{ left: sx, top: sy }}
            initial={{ x: 0, y: 0, opacity: 1 }}
            animate={{ x: Math.cos(dir) * reach, y: Math.sin(dir) * reach * 0.6, opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
          />
        );
      })}

      {shots.map((m, i) => {
        const tx = ox + (i % cols) * (tw + gap) + tw / 2;
        const ty = oy + Math.floor(i / cols) * (th + gap) + th / 2;
        const spin = i % 2 ? 0.9 : -0.9;
        // The hero's spiral (offset from the cover turns as it shrinks), played backwards: out of the cover, onto the wall.
        const vx = tx - sx;
        const vy = ty - sy;
        const path = Array.from({ length: STEPS + 1 }, (_, k) => {
          const cp = 1 - io(k / STEPS);
          const turn = spin * 2.5 * cp;
          return [
            sx + (vx * Math.cos(turn) - vy * Math.sin(turn)) * (1 - cp) - tw / 2,
            sy + (vx * Math.sin(turn) + vy * Math.cos(turn)) * (1 - cp) - th / 2,
            (spin * cp * 180) / Math.PI,
            small + (1 - small) * (1 - cp),
          ];
        });
        const delay = i * STAGGER;
        return (
          <motion.div
            key={m.src}
            className="absolute top-0 left-0 overflow-hidden rounded-[4px] bg-card shadow-[0_18px_40px_-12px_rgb(0_0_0/0.5)] ring-1 ring-foreground/10"
            style={{ width: tw, height: th }}
            initial={{ x: path[0][0], y: path[0][1], rotate: path[0][2], scale: small, opacity: 0 }}
            animate={
              gather
                ? { x: W / 2 - tw / 2, y: H / 2 - th / 2, rotate: 0, scale: 1.6, opacity: 0 }
                : { x: path.map((p) => p[0]), y: path.map((p) => p[1]), rotate: path.map((p) => p[2]), scale: path.map((p) => p[3]), opacity: 1 }
            }
            transition={
              gather
                ? { duration: 0.35, ease: [0.65, 0, 0.35, 1], delay: (shots.length - 1 - i) * 0.012 }
                : { default: { duration: FLY, ease: "linear", delay }, opacity: { duration: 0.15, delay } }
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
