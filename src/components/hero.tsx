"use client";

import dynamic from "next/dynamic";
import { Fragment, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useStill } from "@/lib/use-still";
import { useTheme } from "next-themes";
import { ArrowDownRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { projects, site } from "@/content";
import { useInFrame } from "@/components/responsive-playground";

// The cover reel only loads in the browser, after the text is on screen.
const CoverReel = dynamic(() => import("./cover-reel"), { ssr: false });

const ease = [0.2, 0.7, 0.2, 1] as const;

// The reel plays its full-screen intro first; the text starts as the last project lands,
// 0.9 s before LAND = COLLAPSE (2.1) + BEAT (0.85) × projects in cover-reel.tsx, so it grows with each new project.
const INTRO = Math.min(2.1 + 0.85 * projects.length, 5) - 0.9;

// Then the text builds: the name decodes letter by letter, then the tagline, actions and facts follow.
const T = {
  glyph: INTRO + 0.55, // first letter starts scrambling
  stagger: 0.035, // between letters
  flicker: 0.35, // how long a letter scrambles before it lands
  copy: INTRO + 1.5, // tagline, then buttons and facts
};
const GLYPHS = "{}<>/=;#$%&*?01ABXZ";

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

/** The name, decoded: each letter scrambles through random characters in its own place, then lands and pops. */
function Name({ still }: { still: boolean }) {
  const letters = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const els = letters.current.filter((el): el is HTMLSpanElement => el !== null);
    // A letter is hidden (wait), shows a random character in its own text (scramble), then its real letter (done).
    // While scrambling, a slot keeps its letter's width (measured as it starts, once the web font is in) so the line never jumps.
    const set = (el: HTMLSpanElement, s: string, text: string) => {
      if (s === "scramble" && !el.style.width) el.style.width = `${el.getBoundingClientRect().width}px`;
      if (s === "done") el.style.width = "";
      el.dataset.s = s;
      el.firstChild!.nodeValue = text;
    };
    if (still) return void els.forEach((el) => set(el, "done", el.dataset.ch!));
    const start = performance.now();
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      if (now - last > 55) {
        last = now;
        els.forEach((el, k) => {
          const from = T.glyph + k * T.stagger;
          if (t < from || el.dataset.s === "done") return;
          if (t < from + T.flicker) set(el, "scramble", GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
          else set(el, "done", el.dataset.ch!);
        });
      }
      if (els.some((el) => el.dataset.s !== "done")) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still]);

  let k = 0;
  return site.nameLines.map((line, i) => (
    <span
      key={i}
      aria-hidden
      className="block pb-[0.06em] text-[14.5vw] sm:text-[clamp(2.75rem,12.5vw,8.5rem)] leading-[0.88] font-semibold tracking-[-0.05em]"
    >
      {line.split(" ").map((word, w) => (
        <Fragment key={w}>
          {w > 0 && " "}
          <span className="inline-block whitespace-nowrap">
            {[...word].map((ch, c) => {
              const n = k++;
              return (
                <span
                  key={c}
                  ref={(el) => {
                    letters.current[n] = el;
                  }}
                  data-s="wait"
                  data-ch={ch}
                  className="inline-block text-center motion-safe:data-[s=wait]:opacity-0 data-[s=scramble]:text-signal motion-safe:data-[s=done]:animate-pop"
                >
                  {ch}
                </span>
              );
            })}
          </span>
        </Fragment>
      ))}
    </span>
  ));
}

/** Starts over without its intro as soon as reduced motion is known, so nothing waits hidden for it. */
export function Hero() {
  const still = useStill();
  return <Scene key={String(still)} still={still} />;
}

function Scene({ still }: { still: boolean }) {
  const { resolvedTheme } = useTheme();
  const inFrame = useInFrame();
  const ref = useRef<HTMLElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  // One clock for the reel's intro and the text below, set on load.
  const born = useRef(0);
  useEffect(() => {
    born.current = performance.now();
  }, []);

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
      className="relative flex min-h-svh touch-pan-y touch-pinch-zoom flex-col justify-end overflow-hidden pt-[calc(4rem+min(60vw,34svh))] pb-8 sm:pb-16 md:pt-24"
    >
      <div className="absolute inset-0">
        {/* Inside the playground frame the reel is skipped: one animated scene per screen is enough. */}
        {!inFrame && <CoverReel animate={!still && onScreen} dark={resolvedTheme !== "light"} since={born} surface={ref} />}
      </div>
      {/* From tablets up the reel can reach behind the text: fade it out there, but only once the full-screen intro has
          handed over. On phones it has the space above the name to itself (the top padding keeps it free). */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden bg-linear-to-r from-background from-10% to-transparent to-55% md:block"
        {...(still ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.6, delay: INTRO + 0.4 } })}
      />

      <div className="wrap relative">
        <h1 id="hero-title" className="flex w-fit flex-col">
          <span className="sr-only">{site.name} — </span>
          <Name still={still} />
          <motion.span
            {...(still ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.5, delay: T.glyph } })}
            className="order-first mb-3 font-mono text-xs tracking-[0.04em] sm:mb-5 sm:tracking-[0.2em] text-muted-foreground uppercase"
          >
            {site.role} — {site.location}
          </motion.span>
        </h1>

        <motion.p
          {...show(T.copy)}
          className="mt-5 max-w-xl text-lg leading-snug text-foreground/90 sm:mt-8 sm:text-xl md:text-2xl"
        >
          <Tagline text={site.tagline} />
        </motion.p>

        <motion.div
          {...show(T.copy + 0.15)}
          className="mt-6 flex gap-3 sm:mt-10 sm:w-fit"
        >
          <a href="#work" className={cn(buttonVariants({ size: "lg" }), "h-12 flex-1 px-6 text-sm sm:flex-none")}>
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
            {/* One child, so the button's icon gap doesn't split the words. */}
            <span>
              <span className="max-sm:sr-only">Download </span>
              <span className="inline-block max-sm:first-letter:uppercase">résumé</span>
            </span>
          </a>
        </motion.div>

        <motion.ul
          {...show(T.copy + 0.3)}
          aria-label="Highlights"
          className="mt-10 hidden flex-wrap gap-x-8 gap-y-2 border-t pt-5 font-mono sm:flex text-xs tracking-[0.15em] text-muted-foreground uppercase sm:mt-14"
        >
          {site.facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </motion.ul>
      </div>

    </section>
  );
}
