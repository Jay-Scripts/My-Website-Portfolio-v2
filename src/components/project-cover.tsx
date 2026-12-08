"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import type { Cover, Module } from "@/content";

const ease = [0.65, 0, 0.35, 1] as const;

// Where each card sits in the deck: slot 0 is in front. `fan` is the hover spread.
const browserSlots = [
  { x: "0%", y: "0%", scale: 1, opacity: 1 },
  { x: "9%", y: "-15%", scale: 0.9, opacity: 0.9 },
  { x: "18%", y: "-30%", scale: 0.8, opacity: 0.7 },
];
const browserFan = [
  { x: "-2%", y: "2%", scale: 1.02, opacity: 1 },
  { x: "16%", y: "-20%", scale: 0.9, opacity: 0.95 },
  { x: "32%", y: "-40%", scale: 0.8, opacity: 0.85 },
];
const phoneSlots = [
  { x: "0%", y: "0%", scale: 1, opacity: 1 },
  { x: "105%", y: "8%", scale: 0.84, opacity: 0.85 },
  { x: "-105%", y: "8%", scale: 0.84, opacity: 0.85 },
];
const phoneFan = [
  { x: "0%", y: "-4%", scale: 1.04, opacity: 1 },
  { x: "122%", y: "6%", scale: 0.86, opacity: 1 },
  { x: "-122%", y: "6%", scale: 0.86, opacity: 1 },
];

/** Cycles the front card every few seconds while visible; rests under reduced motion. */
function useDeck(count: number, root: React.RefObject<HTMLElement | null>) {
  const still = useReducedMotion() ?? false;
  const visible = useInView(root, { amount: 0.4 });
  const [front, setFront] = useState(0);
  useEffect(() => {
    if (still || !visible || count < 2) return;
    const id = setInterval(() => setFront((f) => (f + 1) % count), 3200);
    return () => clearInterval(id);
  }, [still, visible, count]);
  return { front, still };
}

function BrowserCard({ src }: { src: string }) {
  return (
    <div className="overflow-hidden rounded-[6px] bg-white shadow-[0_24px_60px_-12px_rgb(0_0_0/0.55)] ring-1 ring-black/10">
      <div className="flex h-3.5 items-center gap-1 bg-neutral-100 px-2 sm:h-4">
        {[0, 1, 2].map((d) => (
          <span key={d} className="size-1.5 rounded-full bg-neutral-300" />
        ))}
      </div>
      <div className="relative aspect-[16/9]">
        <Image src={src} alt="" fill sizes="(min-width: 768px) 32vw, 80vw" className="object-cover object-top" />
      </div>
    </div>
  );
}

function PhoneCard({ src }: { src: string }) {
  return (
    <div className="rounded-[1.1rem] bg-neutral-950 p-[3px] shadow-[0_24px_50px_-12px_rgb(0_0_0/0.6)] ring-1 ring-white/10">
      <div className="relative aspect-[9/20] overflow-hidden rounded-[0.95rem] bg-white">
        <Image src={src} alt="" fill sizes="(min-width: 768px) 12vw, 30vw" className="object-cover object-top" />
      </div>
    </div>
  );
}

const deckFrames = (cover: Cover, gallery: Module[]) =>
  (cover.frames ?? [0, 1, 2]).map((i) => gallery[i]).filter(Boolean);

function Deck({
  frames,
  phone,
  front,
  still,
  hover,
}: {
  frames: Module[];
  phone: boolean;
  front: number;
  still: boolean;
  hover: boolean;
}) {
  const slots = hover ? (phone ? phoneFan : browserFan) : phone ? phoneSlots : browserSlots;

  return (
    <div
      className={
        phone
          ? "absolute top-[17%] left-1/2 w-[20%] -translate-x-1/2"
          : "absolute top-[27%] left-[7%] w-[62%]"
      }
    >
      {frames.map((m, i) => {
        const slot = (i - front + frames.length) % frames.length;
        return (
          <motion.div
            key={m.src}
            className={i === 0 ? "relative" : "absolute inset-x-0 top-0"}
            initial={false}
            animate={slots[slot]}
            style={{ zIndex: frames.length - slot }}
            transition={still ? { duration: 0 } : { duration: 0.9, ease }}
          >
            {phone ? <PhoneCard src={m.src} /> : <BrowserCard src={m.src} />}
          </motion.div>
        );
      })}
    </div>
  );
}

// LAF has no screenshots yet: a typographic cover that "rewrites" the stack.
function TypeCover() {
  const still = useReducedMotion() ?? false;
  const loop = still ? { duration: 0 } : { duration: 0.7, ease, repeat: Infinity, repeatDelay: 3.3 };
  return (
    <div className="absolute inset-0 flex flex-col justify-center px-[9%] font-semibold tracking-[-0.04em]">
      <span className="relative w-fit text-[clamp(1.75rem,5vw,3.25rem)] leading-none opacity-50">
        WordPress
        <motion.span
          aria-hidden
          className="absolute top-1/2 left-0 h-[3px] w-full origin-left bg-current"
          initial={{ scaleX: still ? 1 : 0 }}
          animate={{ scaleX: 1 }}
          transition={{ ...loop, delay: still ? 0 : 0.6 }}
        />
      </span>
      <span className="mt-3 block overflow-hidden text-[clamp(2.5rem,8vw,5.25rem)] leading-[0.95]">
        <motion.span
          className="block"
          initial={{ y: still ? 0 : "105%" }}
          animate={{ y: 0 }}
          transition={{ ...loop, delay: still ? 0 : 1.2 }}
        >
          Next.js
        </motion.span>
      </span>
      <span className="mt-4 font-mono text-[10px] font-normal tracking-[0.2em] uppercase opacity-70">
        TypeScript · Tailwind · Accessible
      </span>
    </div>
  );
}

export function ProjectCover({
  cover,
  gallery,
  index,
  label,
  title,
  onOpen,
}: {
  cover: Cover;
  gallery?: Module[];
  index: string;
  label: string;
  title: string;
  onOpen?: () => void;
}) {
  const [hover, setHover] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const frames = gallery && cover.device !== "type" ? deckFrames(cover, gallery) : [];
  const { front, still } = useDeck(frames.length, ref);
  const body = (
    <>
      {/* Fine dot grid, like a cutting mat. */}
      <span
        aria-hidden
        className="absolute inset-0 opacity-[0.14] [background-image:radial-gradient(currentColor_1px,transparent_1.2px)] [background-size:16px_16px]"
      />
      <span
        aria-hidden
        className="absolute -right-[0.06em] -bottom-[0.2em] text-[clamp(7rem,16vw,12rem)] leading-none font-semibold tracking-[-0.07em] opacity-[0.13]"
      >
        {index}
      </span>
      <span aria-hidden className="absolute top-4 left-4 font-mono text-[10px] tracking-[0.2em] uppercase opacity-80">
        {label}
      </span>

      {frames.length ? (
        <>
          <Deck frames={frames} phone={cover.device === "phone"} front={front} still={still} hover={hover} />
          {/* The module in front, ticking with the deck. */}
          <span aria-hidden className="absolute top-4 right-4 overflow-hidden text-right font-mono text-[10px] tracking-[0.2em] uppercase">
            <motion.span
              key={front}
              className="block"
              initial={still ? false : { y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5, ease }}
            >
              {String(front + 1).padStart(2, "0")} / {String(frames.length).padStart(2, "0")}
              <span className="hidden sm:inline"> · {frames[front].title}</span>
            </motion.span>
          </span>
        </>
      ) : (
        <TypeCover />
      )}

      {onOpen && gallery && (
        <span
          aria-hidden
          className="absolute bottom-4 left-4 z-10 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-3 py-1.5 font-mono text-[10px] tracking-[0.15em] text-[var(--ground)] uppercase transition-all duration-300 md:translate-y-2 md:opacity-0 md:group-hover/cover:translate-y-0 md:group-hover/cover:opacity-100"
        >
          {gallery.length} modules{" "}
          <span className="transition-transform group-hover/cover:translate-x-0.5">→</span>
        </span>
      )}
    </>
  );

  const style = {
    background: cover.ground,
    color: cover.accent,
    "--ground": cover.ground,
    "--accent": cover.accent,
  } as React.CSSProperties;
  const className =
    "group/cover relative block aspect-[16/11] w-full overflow-hidden rounded-md text-left outline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--accent)]";

  if (!onOpen) {
    return (
      <div ref={ref} className={className} style={style} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
        {body}
      </div>
    );
  }
  return (
    <div ref={ref}>
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      className={className}
      style={style}
      aria-label={`Open ${title}: ${gallery?.length ?? 0} modules and walkthrough`}
    >
      {body}
    </button>
    </div>
  );
}
