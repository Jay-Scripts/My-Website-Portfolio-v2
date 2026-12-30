"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { useStill } from "@/lib/use-still";
import { cn } from "@/lib/utils";
import { Arrival, POP, PopGlow } from "@/components/cover-arrival";
import { openWithWave, RELEASE } from "@/components/theme-wave";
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
// Where each card waits before the cover pops: folded up in its middle. Then they spring out into the deck.
const folded = (i: number) => ({ x: "20%", y: "30%", scale: 0.15, opacity: 0, rotate: [-25, 20, 35][i % 3] });
const fly = (i: number) => ({ type: "spring", bounce: 0.45, duration: 0.8, delay: i * 0.1 }) as const;
// Springing out, trading places once `settled`, or folding away as the screens leave for the gallery.
const moving = (i: number, { still, away, settled }: { still: boolean; away: boolean; settled: boolean }) =>
  still ? { duration: 0 } : away ? { duration: 0.2 } : settled ? { duration: 0.9, ease } : fly(i);

/** Cycles the front card every few seconds while visible; rests while the screens are out and under reduced motion. */
function useDeck(count: number, root: React.RefObject<HTMLElement | null>, away: boolean) {
  const still = useStill();
  const visible = useInView(root, { amount: 0.4 });
  const [front, setFront] = useState(0);
  useEffect(() => {
    if (still || !visible || away || count < 2) return;
    const id = setInterval(() => setFront((f) => (f + 1) % count), 3200);
    return () => clearInterval(id);
  }, [still, visible, away, count]);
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

/** The small label in a cover's top-left corner, type over year. */
export const coverLabel = (p: Project) =>
  `${p.cover.label ?? (p.cover.device === "phone" ? "Mobile app" : "Web app")}\n${p.year}`;

function Deck({
  frames,
  phone,
  front,
  still,
  hover,
  entered,
  away,
  settled,
}: {
  frames: Module[];
  phone: boolean;
  front: number;
  still: boolean;
  hover: boolean;
  entered: boolean;
  away: boolean;
  settled: boolean;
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
            initial={still ? false : folded(i)}
            animate={entered && !away ? slots[slot] : folded(i)}
            style={{ zIndex: frames.length - slot }}
            transition={moving(i, { still, away, settled })}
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
  label,
  title,
  away,
  onOpen,
}: {
  cover: Cover;
  gallery?: Module[];
  label: string;
  title: string;
  /** The screens are out in the gallery: the cover is an empty ground without hover effects. */
  away: boolean;
  /** Gets where the cover sits on screen, so the gallery can grow out of it. */
  onOpen?: (card: HTMLElement) => void;
}) {
  const [pointed, setHover] = useState(false);
  const hover = pointed && !away;
  const ref = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLElement>(null);
  const frames = gallery ? deckFrames(cover, gallery) : [];
  const { front, still } = useDeck(frames.length, ref, away);
  // Plays once: when the work section has set this project's text (WorkReveal's "reveal") and the cover itself has reached the
  // middle of the screen (on phones it sits well below the text).
  const near = useInView(ref, { once: true, margin: "100% 0px" });
  const inView = useInView(ref, { once: true, margin: "0px 0px -50% 0px" });
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    const row = ref.current!.closest("[data-reveal]")!;
    const reveal = () => setRevealed(true);
    row.addEventListener("reveal", reveal, { once: true });
    return () => row.removeEventListener("reveal", reveal);
  }, []);
  const arriving = inView && revealed && !still;
  // The screens are in and the cover pops: its ground opens from the middle and its cards spring out.
  const [ground, setGround] = useState(false);
  const [popped, setPopped] = useState(false);
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    if (!arriving) return;
    const wave = setTimeout(() => {
      openWithWave(card.current!);
      setGround(true);
    }, POP * 1000 - RELEASE);
    const pop = setTimeout(() => setPopped(true), POP * 1000);
    const land = setTimeout(() => setLanded(true), POP * 1000 + 1300);
    return () => (clearTimeout(wave), clearTimeout(pop), clearTimeout(land));
  }, [arriving]);
  const entered = popped || still;
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!entered || away) return;
    const t = setTimeout(() => setSettled(true), 1300);
    return () => (clearTimeout(t), setSettled(false));
  }, [entered, away]);
  const body = (
    <>
      {/* Fine dot grid, like a cutting mat. */}
      <span
        aria-hidden
        className="absolute inset-0 opacity-[0.14] transition-opacity duration-500 group-data-wait/cover:opacity-0 [background-image:radial-gradient(currentColor_1px,transparent_1.2px)] [background-size:16px_16px]"
      />
      <span aria-hidden className="absolute top-4 left-4 font-mono text-[10px] leading-[1.4] tracking-[0.2em] whitespace-pre uppercase opacity-80 transition-opacity duration-500 group-data-wait/cover:opacity-0">
        {label}
      </span>

      {!frames.length && (
        <span className="absolute inset-0 grid place-items-center px-6 text-center text-2xl font-semibold tracking-[-0.02em] transition-opacity duration-500 group-data-wait/cover:opacity-0">
          Preview coming soon
        </span>
      )}
      {frames.length > 0 && (
        <>
          <Deck frames={frames} phone={cover.device === "phone"} front={front} still={still} hover={hover} entered={entered} away={away} settled={settled} />
          {/* Web apps with phone captures: the front screen's phone view stands in front of the deck. */}
          {cover.device === "browser" && frames.some((m) => m.mobile) && (
            <div className="absolute right-[9%] bottom-[9%] z-10 w-[15%]">
              {frames.map((m, i) =>
                m.mobile ? (
                  <motion.div
                    key={m.mobile}
                    className={i === frames.findIndex((f) => f.mobile) ? "relative" : "absolute inset-0"}
                    initial={still ? false : { opacity: 0, y: "60%" }}
                    animate={{ opacity: entered && !away && i === front ? 1 : 0, y: !entered || away ? "60%" : hover ? "-4%" : "0%" }}
                    transition={moving(3, { still, away, settled })}
                  >
                    <PhoneCard src={m.mobile} />
                  </motion.div>
                ) : null
              )}
            </div>
          )}
          {/* The module in front, ticking with the deck. */}
          <span aria-hidden className={cn("absolute top-4 right-4 hidden overflow-hidden text-right font-mono text-[10px] tracking-[0.2em] uppercase transition-opacity duration-500 group-data-wait/cover:opacity-0 sm:block", away && "opacity-0")}>
            <motion.span
              key={front}
              className="block"
              initial={still ? false : { y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5, ease }}
            >
              {frames[front].title}
            </motion.span>
          </span>
        </>
      )}

      {onOpen && gallery && !away && (
        <span
          aria-hidden
          className="absolute bottom-4 left-4 z-10 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-3 py-1.5 font-mono text-[10px] tracking-[0.15em] text-[var(--ground)] uppercase transition-all duration-300 group-data-wait/cover:opacity-0 md:translate-y-2 md:opacity-0 md:group-hover/cover:translate-y-0 md:group-hover/cover:opacity-100"
        >
          {gallery.length} modules{" "}
          <span className="transition-transform group-hover/cover:translate-x-0.5">→</span>
        </span>
      )}
    </>
  );

  const style = {
    // The screens gather on the bare page; the ground comes with the pop.
    background: ground || still ? cover.ground : "transparent",
    color: cover.accent,
    "--ground": cover.ground,
    "--accent": cover.accent,
  } as React.CSSProperties;
  const className =
    "group/cover relative block aspect-[16/11] w-full overflow-hidden rounded-md text-left outline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--accent)]";

  const shared = {
    ref: (el: HTMLElement | null) => void (card.current = el),
    className,
    style,
    "data-wait": entered ? undefined : "",
    "data-plain": away ? "" : undefined,
    onPointerEnter: () => setHover(true),
    onPointerLeave: () => setHover(false),
  };

  return (
    <motion.div
      ref={ref}
      className="@container relative"
      animate={popped ? { scale: [1, 1.08, 1] } : undefined}
      transition={{ duration: 0.45, ease: "easeInOut" }}
    >
      {arriving && !landed && <PopGlow />}
      {onOpen ? (
        <button
          type="button"
          onClick={(e) => onOpen(e.currentTarget)}
          // Keyboard only: a mouse click's focus comes back when the gallery closes and would leave the deck fanned out.
          onFocus={(e) => setHover(e.currentTarget.matches(":focus-visible"))}
          onBlur={() => setHover(false)}
          {...shared}
        >
          <span className="sr-only">{`Open ${title}: ${gallery?.length ?? 0} modules`}</span>
          {body}
        </button>
      ) : (
        <div {...shared}>{body}</div>
      )}
      {near && !still && !landed && gallery && (
        <Arrival go={arriving} screens={gallery.slice(0, 7)} phone={cover.device === "phone"} ground={cover.ground} />
      )}
    </motion.div>
  );
}
