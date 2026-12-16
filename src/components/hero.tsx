"use client";

import dynamic from "next/dynamic";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { ArrowDownRight, RotateCcw } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { projects, site } from "@/content";
import { useInFrame } from "@/components/responsive-playground";

// The cover reel only loads in the browser, after the text is on screen.
const CoverReel = dynamic(() => import("./cover-reel"), { ssr: false });

const ease = [0.2, 0.7, 0.2, 1] as const;

// The intro is a build: wireframe boxes draw, the name compiles letter by letter,
// then the content renders and the wireframe hands over to the live page.
const T = {
  box: 0.15, // first wireframe box starts drawing
  glyph: 0.55, // first letter starts compiling
  stagger: 0.022, // between letters
  flicker: 0.3, // how long a letter shows code glyphs
  copy: 1.25, // tagline, then buttons and facts
  fade: 2.05, // wireframe hands over
};
const GLYPHS = "{}<>/=;:_#01";

// "*word*" in the tagline becomes the serif accent.
function Tagline({ text }: { text: string }) {
  return text.split("*").map((part, i) =>
    i % 2 ? (
      <em key={i} className="font-serif text-signal">
        {part}
      </em>
    ) : (
      part
    )
  );
}

/** The name, compiled: each letter flickers through code glyphs, then rises into place. */
function Name({ still }: { still: boolean }) {
  const glyphs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (still) return;
    const start = performance.now();
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      if (now - last > 55) {
        last = now;
        glyphs.current.forEach((el, k) => {
          const from = T.glyph + k * T.stagger;
          if (el) el.textContent = t >= from && t < from + T.flicker ? GLYPHS[Math.floor(Math.random() * GLYPHS.length)] : "";
        });
      }
      if (t < T.glyph + glyphs.current.length * T.stagger + T.flicker) raf = requestAnimationFrame(tick);
      else glyphs.current.forEach((el) => el && (el.textContent = ""));
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still]);

  let k = 0;
  return site.nameLines.map((line, i) => (
    <span
      key={i}
      aria-hidden
      className="block overflow-hidden pb-[0.06em] text-[clamp(2.75rem,12.5vw,8.5rem)] leading-[0.88] font-semibold tracking-[-0.05em]"
    >
      {line.split(" ").map((word, w) => (
        <Fragment key={w}>
          {w > 0 && " "}
          <span className="inline-block whitespace-nowrap">
            {[...word].map((ch, c) => {
              const n = k++;
              return (
                <span key={c} className="relative inline-block">
                  <motion.span
                    className="inline-block"
                    initial={still ? false : { y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.6, ease, delay: T.glyph + n * T.stagger + T.flicker - 0.1 }}
                  >
                    {ch}
                  </motion.span>
                  <span
                    ref={(el) => {
                      glyphs.current[n] = el;
                    }}
                    className="absolute inset-0 grid place-items-center font-mono text-[0.42em] font-normal tracking-normal text-signal"
                  />
                </span>
              );
            })}
          </span>
        </Fragment>
      ))}
    </span>
  ));
}

type Box = { x: number; y: number; w: number; h: number; tag: string };

// Offsets ignore transforms, so the boxes match where the content lands, not where it is mid-animation.
function place(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let n: HTMLElement | null = el; n && n !== root; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function useBoxes(root: RefObject<HTMLElement | null>, targets: [RefObject<HTMLElement | null>, string][]) {
  const [boxes, setBoxes] = useState<Box[]>([]);
  const list = useRef(targets);
  useLayoutEffect(() => {
    const section = root.current!;
    const measure = () =>
      setBoxes(
        list.current.flatMap(([ref, tag]) => {
          const el = ref.current;
          if (!el) return [];
          const b = place(el, section);
          // Full-bleed layers (the 3D on phones) would only outline the screen edge.
          return b.w >= section.offsetWidth - 1 ? [] : [{ ...b, tag }];
        })
      );
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(section);
    return () => ro.disconnect();
  }, [root]);
  return boxes;
}

function Label({ box }: { box: Box }) {
  return (
    <span
      // A box that starts under the fixed header gets its tag inside, below the header.
      className={cn("absolute flex font-mono text-[11px] leading-none whitespace-nowrap", box.y >= 80 && "-translate-y-full")}
      style={{ left: box.x, top: box.y < 80 ? box.y + 80 : box.y - 4 }}
    >
      <span className="bg-signal px-1.5 py-1 text-background">{box.tag}</span>
      <span className="bg-background/80 px-1.5 py-1 text-muted-foreground">
        {box.w} × {box.h}
      </span>
    </span>
  );
}

/** Wireframe of the hero's own layout: boxes draw in, labelled like a devtools inspector, then hand over. */
function Blueprint({ boxes }: { boxes: Box[] }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10">
      <svg className="absolute inset-0 size-full overflow-visible">
        {boxes.map((b, i) => (
          <motion.rect
            key={b.tag}
            x={b.x + 0.5}
            y={b.y + 0.5}
            width={b.w - 1}
            height={b.h - 1}
            fill="none"
            strokeWidth={1}
            className="stroke-signal"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={{ pathLength: 1, opacity: 0 }}
            transition={{
              pathLength: { duration: 0.7, delay: T.box + i * 0.1, ease },
              opacity: { duration: 0.5, delay: T.fade + i * 0.05 },
            }}
          />
        ))}
      </svg>
      {boxes.map((b, i) => (
        <motion.div
          key={b.tag}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: T.fade + 0.4 - T.box - i * 0.1, times: [0, 0.08, 0.85, 1], delay: T.box + 0.2 + i * 0.1 }}
        >
          <Label box={b} />
        </motion.div>
      ))}
    </div>
  );
}

export function Hero() {
  const still = useReducedMotion() ?? false;
  const { resolvedTheme } = useTheme();
  const inFrame = useInFrame();
  const ref = useRef<HTMLElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  const [run, setRun] = useState(0);

  const h1 = useRef<HTMLHeadingElement>(null);
  const copy = useRef<HTMLParagraphElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  const facts = useRef<HTMLUListElement>(null);
  const boxes = useBoxes(ref, [
    [h1, "<h1>"],
    [copy, "<p>"],
    [actions, "<a> × 2"],
    [facts, "<ul>"],
  ]);

  // Stop rendering the reel when the hero is scrolled away: saves battery on phones.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  const show = (delay: number) =>
    still
      ? {}
      : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, ease, delay } };

  return (
    <section
      ref={ref}
      id="top"
      aria-labelledby="hero-title"
      className="relative flex min-h-svh flex-col justify-end overflow-hidden pt-24 pb-10 sm:pb-16"
    >
      <div className="absolute inset-0">
        {/* Inside the playground frame the reel is skipped: one animated scene per screen is enough. */}
        {!inFrame && <CoverReel animate={!still && onScreen} dark={resolvedTheme !== "light"} run={run} />}
      </div>
      {/* The reel sits behind the text on phones and short screens: fade it out where the text is. */}
      <div aria-hidden className="absolute inset-0 bg-linear-to-t from-background via-background/80 via-45% to-transparent md:hidden" />
      <div aria-hidden className="absolute inset-0 hidden bg-linear-to-r from-background from-10% to-transparent to-55% md:block" />

      {/* Under the ring, clear of the highlights row (which only leaves room for this from xl up). */}
      <div key={`cap-${run}`} className="wrap pointer-events-none absolute inset-x-0 bottom-16 z-20 hidden justify-end xl:flex">
        <motion.div
          {...show(T.fade)}
          className="pointer-events-auto flex flex-col items-end font-mono text-[11px] leading-5 text-muted-foreground"
        >
          <span>the work, before you even scroll</span>
          <span>{projects.length} shipped projects · move to turn the ring</span>
          {!still && (
            <button
              type="button"
              onClick={() => setRun((r) => r + 1)}
              className="link-draw inline-flex h-11 items-center gap-2 tracking-[0.15em] uppercase hover:text-foreground"
            >
              <RotateCcw aria-hidden className="size-3" />
              Replay intro
            </button>
          )}
        </motion.div>
      </div>

      <div key={run} className="wrap relative">
        <h1 ref={h1} id="hero-title" className="flex w-fit flex-col">
          <span className="sr-only">{site.name} — </span>
          <Name still={still} />
          <motion.span
            {...(still ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.5, delay: T.glyph } })}
            className="order-first mb-5 font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase"
          >
            {site.role} — {site.location}
          </motion.span>
        </h1>

        <motion.p
          ref={copy}
          {...show(T.copy)}
          className="mt-6 max-w-xl text-lg leading-snug text-foreground/90 sm:mt-8 sm:text-xl md:text-2xl"
        >
          <Tagline text={site.tagline} />
        </motion.p>

        <motion.div
          ref={actions}
          {...show(T.copy + 0.15)}
          className="mt-8 flex flex-col gap-3 sm:mt-10 sm:w-fit sm:flex-row"
        >
          <a href="#work" className={cn(buttonVariants({ size: "lg" }), "h-12 px-6 text-sm")}>
            View selected work
            <ArrowDownRight
              aria-hidden
              className="transition-transform group-hover/button:translate-x-0.5 group-hover/button:translate-y-0.5"
            />
          </a>
          <a
            href={site.resume}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12 px-6 text-sm")}
          >
            Download résumé
          </a>
        </motion.div>

        <motion.ul
          ref={facts}
          {...show(T.copy + 0.3)}
          aria-label="Highlights"
          className="mt-10 flex flex-wrap gap-x-8 gap-y-2 border-t pt-5 font-mono text-xs tracking-[0.15em] text-muted-foreground uppercase sm:mt-14"
        >
          {site.facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </motion.ul>
      </div>

      {!still && <Blueprint key={`bp-${run}`} boxes={boxes} />}
    </section>
  );
}
