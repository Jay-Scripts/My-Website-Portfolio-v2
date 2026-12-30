"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type PointerEvent } from "react";
import { ArrowRight } from "lucide-react";
import { coverSrc, projects, site } from "@/content";
import { useStill } from "@/lib/use-still";
import { cn } from "@/lib/utils";
import type { Stage } from "./crew";

// The projector only loads in the browser, after the text is on screen.
const Projector = dynamic(() => import("./projector"), { ssr: false });

const EVERY = 3500; // a new project this often, in ms, the shutter included
const TURN = 420; // how long the shutter is closed while the tray turns one slot
const slideAt = (turn: number) => ((turn % projects.length) + projects.length) % projects.length;

/**
 * A slide projector in a room: a white wall by day, dark at night. The tray turns one slot, the shutter blinks, the next project
 * lands out of focus and sharpens, and the room takes its colour. On load a crew of agents builds it (crew.ts).
 */
export function Hero() {
  const still = useStill();
  const section = useRef<HTMLElement>(null);
  const picture = useRef<HTMLButtonElement>(null);
  const opening = useRef<HTMLCanvasElement>(null);
  // The crew builds the hero in the dark, the lamp comes on, and once they are gone the show starts.
  const [stage, setStage] = useState<Stage>("show");
  // `turn` is where the tray is heading, `landed` the slide on the wall. The shutter is closed while they differ.
  const [{ turn, landed }, setTray] = useState({ turn: 0, landed: 0 });
  const [held, setHeld] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const press = useRef({ x: 0, swiped: false });
  const turning = turn !== landed;
  const lit = stage !== "dark" && !turning;
  const project = projects[slideAt(landed)];

  const advance = (by: number) =>
    setTray((t) => (t.turn !== t.landed ? t : { turn: t.turn + by, landed: still ? t.turn + by : t.landed }));

  // Pointing at the picture or the project's link, or tabbing to it, holds the slide.
  const hold = {
    onPointerEnter: (e: PointerEvent) => e.pointerType === "mouse" && setHeld(true),
    onPointerLeave: () => setHeld(false),
    onFocus: (e: FocusEvent) => e.currentTarget.matches(":focus-visible") && setHeld(true),
    onBlur: () => setHeld(false),
  };

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(section.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (turning) {
      const land = setTimeout(() => setTray((t) => ({ ...t, landed: t.turn })), TURN);
      return () => clearTimeout(land);
    }
    if (stage !== "show" || still || held || !onScreen) return;
    const next = setTimeout(() => setTray((t) => ({ ...t, turn: t.turn + 1 })), EVERY - TURN);
    return () => clearTimeout(next);
  }, [turning, stage, landed, still, held, onScreen]);

  return (
    <>
      <section
        ref={section}
        id="top"
        aria-labelledby="hero-title"
        className="room @container relative isolate overflow-hidden bg-background text-foreground"
      >
        <div className="show" style={{ "--cast": project.cover.glow } as CSSProperties}>
          <div aria-hidden className={cn("show-glow transition-opacity duration-250", !lit && "opacity-10")} />

          <button
            ref={picture}
            type="button"
            aria-label={`${project.title}. Show the next project`}
            className="show-picture"
            {...hold}
            onPointerDown={(e) => (press.current = { x: e.clientX, swiped: false })}
            onPointerUp={(e) => {
              const dx = e.clientX - press.current.x;
              if (Math.abs(dx) < 40) return;
              press.current.swiped = true;
              advance(dx < 0 ? 1 : -1);
            }}
            onClick={() => !press.current.swiped && advance(1)}
          >
            {/* The slide on the wall, and the next one already loading behind the shutter. */}
            {[...new Set([landed, turn, landed + 1])].map((n) => {
              const { slug, title } = projects[slideAt(n)];
              const image = { src: coverSrc(slug), fill: true, sizes: "(min-width: 768px) 51vw, 92vw", draggable: false } as const;
              return (
                <span
                  key={n}
                  className={cn("show-slide", !(lit && n === landed) && "invisible")}
                >
                  <Image {...image} alt={`${title} cover`} preload={n === 0} loading={n === 0 ? undefined : "eager"} />
                  {/* The same picture out of focus, fading away as the lens finds it. The first one the crew brings in, sharp. */}
                  {lit && n === landed && n !== 0 && <Image {...image} alt="" loading="eager" className="show-blur" />}
                </span>
              );
            })}
          </button>

          <Projector
            turn={turn}
            lit={lit}
            animate={!still && onScreen}
            still={still}
            picture={picture}
            opening={opening}
            onStage={setStage}
          />

          <h1 id="hero-title" className="show-name">
            {site.nameLines.map((line) => (
              <span key={line} className="block">
                {line}{" "}
              </span>
            ))}
          </h1>

          <div className="show-copy">
            <p className="text-balance">
              <strong className="block font-semibold">{site.pitch.role}</strong>
              {site.pitch.text}
            </p>
            {/* Names the slide on the wall and leads to it in Work. */}
            <a
              href={`#${project.slug}`}
              className="group flex min-h-16 items-center justify-between gap-4 border-y text-xl leading-tight font-semibold tracking-tight md:min-h-14 md:text-2xl md:tall:min-h-20 xl:text-3xl"
              {...hold}
            >
              <span className={cn("text-balance transition-opacity duration-150", turning && "opacity-0")}>{project.title}</span>
              <ArrowRight aria-hidden className="size-[1em] shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1.5" />
            </a>
            <p className="flex flex-wrap items-center gap-x-6 font-semibold underline underline-offset-4">
              <a href="#work" className="flex min-h-12 items-center">
                All projects
              </a>
              <a href={site.resume} className="flex min-h-12 items-center">
                Résumé
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* Outside the section, so it stands over the header too. */}
      <canvas ref={opening} aria-hidden className="opening" />
    </>
  );
}
