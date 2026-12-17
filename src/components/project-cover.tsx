"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import type { Cover, Module, Project } from "@/content";

const ease = [0.65, 0, 0.35, 1] as const;

// Where each card sits in the deck: slot 0 is in front. `fan` is the hover spread.
const browserSlots = [
  { x: "0%", y: "0%", scale: 1, opacity: 1, rotate: 0 },
  { x: "9%", y: "-15%", scale: 0.9, opacity: 0.9, rotate: 0 },
  { x: "18%", y: "-30%", scale: 0.8, opacity: 0.7, rotate: 0 },
];
const browserFan = [
  { x: "-2%", y: "2%", scale: 1.02, opacity: 1, rotate: 0 },
  { x: "16%", y: "-20%", scale: 0.9, opacity: 0.95, rotate: 0 },
  { x: "32%", y: "-40%", scale: 0.8, opacity: 0.85, rotate: 0 },
];
const phoneSlots = [
  { x: "0%", y: "0%", scale: 1, opacity: 1, rotate: 0 },
  { x: "105%", y: "8%", scale: 0.84, opacity: 0.85, rotate: 0 },
  { x: "-105%", y: "8%", scale: 0.84, opacity: 0.85, rotate: 0 },
];
const phoneFan = [
  { x: "0%", y: "-4%", scale: 1.04, opacity: 1, rotate: 0 },
  { x: "122%", y: "6%", scale: 0.86, opacity: 1, rotate: 0 },
  { x: "-122%", y: "6%", scale: 0.86, opacity: 1, rotate: 0 },
];
// Where each card waits off the cover before it scrolls in, like the hero's screens before they fly to the ring.
const browserScatter = [
  { x: "-35%", y: "90%", scale: 0.7, opacity: 0, rotate: -12 },
  { x: "70%", y: "-80%", scale: 0.6, opacity: 0, rotate: 9 },
  { x: "95%", y: "50%", scale: 0.5, opacity: 0, rotate: 16 },
];
const phoneScatter = [
  { x: "0%", y: "90%", scale: 0.6, opacity: 0, rotate: -8 },
  { x: "260%", y: "-40%", scale: 0.6, opacity: 0, rotate: 14 },
  { x: "-260%", y: "-40%", scale: 0.6, opacity: 0, rotate: -14 },
];
const fly = (i: number) => ({ type: "spring", bounce: 0.3, duration: 0.9, delay: 0.25 + i * 0.12 }) as const;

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
        <Image src={src} alt="" fill sizes="(min-width: 768px) 24vw, 58vw" className="object-cover object-top" />
      </div>
    </div>
  );
}

function PhoneCard({ src }: { src: string }) {
  return (
    <div className="rounded-[1.1rem] bg-neutral-950 p-[3px] shadow-[0_24px_50px_-12px_rgb(0_0_0/0.6)] ring-1 ring-white/10">
      <div className="relative aspect-[9/20] overflow-hidden rounded-[0.95rem] bg-white">
        <Image src={src} alt="" fill sizes="(min-width: 768px) 8vw, 20vw" className="object-cover object-top" />
      </div>
    </div>
  );
}

export const deckFrames = (cover: Cover, gallery: Module[]) =>
  (cover.frames ?? [0, 1, 2]).map((i) => gallery[i]).filter(Boolean);

/** The small label in a cover's top-left corner (also used by the hero reel). */
export const coverLabel = (p: Project) =>
  `${p.cover.label ?? (p.cover.device === "phone" ? "Mobile app" : "Web app")} · ${p.year}`;

function Deck({
  frames,
  phone,
  front,
  still,
  hover,
  entered,
  landed,
}: {
  frames: Module[];
  phone: boolean;
  front: number;
  still: boolean;
  hover: boolean;
  entered: boolean;
  landed: boolean;
}) {
  const slots = hover ? (phone ? phoneFan : browserFan) : phone ? phoneSlots : browserSlots;
  const scatter = phone ? phoneScatter : browserScatter;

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
            initial={still ? false : scatter[i % 3]}
            animate={entered ? slots[slot] : scatter[i % 3]}
            style={{ zIndex: frames.length - slot }}
            transition={still ? { duration: 0 } : landed ? { duration: 0.9, ease } : fly(i)}
          >
            {phone ? <PhoneCard src={m.src} /> : <BrowserCard src={m.src} />}
          </motion.div>
        );
      })}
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
  /** Gets where the cover sits on screen, so the gallery can grow out of it. */
  onOpen?: (from: DOMRect) => void;
}) {
  const [hover, setHover] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const frames = gallery ? deckFrames(cover, gallery) : [];
  const { front, still } = useDeck(frames.length, ref);
  // Plays once, the first time the cover scrolls into view; under reduced motion it is simply there.
  const entered = useInView(ref, { once: true, amount: 0.3 }) || still;
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    if (!entered) return;
    const id = setTimeout(() => setLanded(true), 1400);
    return () => clearTimeout(id);
  }, [entered]);
  const body = (
    <>
      {/* Fine dot grid, like a cutting mat. */}
      <span
        aria-hidden
        className="absolute inset-0 opacity-[0.14] [background-image:radial-gradient(currentColor_1px,transparent_1.2px)] [background-size:16px_16px]"
      />
      <motion.span
        aria-hidden
        className="absolute -right-[0.06em] -bottom-[0.2em] text-[clamp(7rem,16vw,12rem)] leading-none font-semibold tracking-[-0.07em]"
        initial={still ? false : { y: "70%", opacity: 0 }}
        animate={entered ? { y: 0, opacity: 0.13 } : undefined}
        transition={{ duration: 0.9, ease, delay: 0.1 }}
      >
        {index}
      </motion.span>
      {/* The landing: one shockwave as the deck settles, like a cover landing on the hero ring. */}
      {!still && entered && (
        <motion.span
          aria-hidden
          className="absolute top-1/2 left-1/2 aspect-square w-3/5 -translate-1/2 rounded-full border-2 border-current"
          initial={{ scale: 0.2, opacity: 0 }}
          animate={{ scale: [0.2, 1.7], opacity: [0, 0.5, 0] }}
          transition={{ duration: 0.9, ease: "easeOut", delay: 0.65 }}
        />
      )}
      <span aria-hidden className="absolute top-4 left-4 font-mono text-[10px] tracking-[0.2em] uppercase opacity-80">
        {label}
      </span>

      {frames.length > 0 && (
        <>
          <Deck frames={frames} phone={cover.device === "phone"} front={front} still={still} hover={hover} entered={entered} landed={landed} />
          {/* Web apps with phone captures: the front screen's phone view stands in front of the deck. */}
          {cover.device === "browser" && frames.some((m) => m.mobile) && (
            <div className="absolute right-[9%] bottom-[9%] z-10 w-[15%]">
              {frames.map((m, i) =>
                m.mobile ? (
                  <motion.div
                    key={m.mobile}
                    className={i === frames.findIndex((f) => f.mobile) ? "relative" : "absolute inset-0"}
                    initial={still ? false : { opacity: 0, y: "60%" }}
                    animate={{ opacity: entered && i === front ? 1 : 0, y: !entered ? "60%" : hover ? "-4%" : "0%" }}
                    transition={still ? { duration: 0 } : landed ? { duration: 0.9, ease } : fly(3)}
                  >
                    <PhoneCard src={m.mobile} />
                  </motion.div>
                ) : null
              )}
            </div>
          )}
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

  // The cover itself springs up as its cards fly in.
  const rise = {
    ref,
    initial: still ? false : { opacity: 0, y: 40, scale: 0.94 },
    animate: entered ? { opacity: 1, y: 0, scale: 1 } : undefined,
    transition: { type: "spring", bounce: 0.25, duration: 0.8 },
  } as const;

  if (!onOpen) {
    return (
      <motion.div {...rise} className={className} style={style} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
        {body}
      </motion.div>
    );
  }
  return (
    <motion.div {...rise}>
    <button
      type="button"
      onClick={(e) => onOpen(e.currentTarget.getBoundingClientRect())}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      className={className}
      style={style}
    >
      <span className="sr-only">{`Open ${title}: ${gallery?.length ?? 0} modules and walkthrough`}</span>
      {body}
    </button>
    </motion.div>
  );
}
