import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import type { Module } from "@/content";

// One beat of the hero's intro, played on a project's own cover as it appears: its screens spiral in one by one, sparking
// as they land, while the cover prints in from its middle; then it pops with a glow, a shockwave and a ring of sparks.
// Distances are in cqw: shares of the cover's width.

/** Seconds from the first screen to the pop. */
export const POP = 0.95;
const FLY = 0.55;
const STEPS = 12;
const STRIPS = 16;
const io = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const out = "cubic-bezier(0.2, 0.7, 0.2, 1)";
const cq = (n: number) => `${n.toFixed(2)}cqw`;

/** A span that plays once `go` is set and is unseen before and after. Dozens per cover: far lighter than motion components. */
function Play({
  frames,
  duration,
  delay,
  easing = "linear",
  go = true,
  stay,
  ...span
}: {
  frames: PropertyIndexedKeyframes;
  duration: number;
  delay: number;
  easing?: string;
  go?: boolean;
  /** Keeps its last frame. */
  stay?: boolean;
  className: string;
  style?: React.CSSProperties;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!go) return;
    const a = ref.current!.animate(frames, { duration: duration * 1000, delay: delay * 1000, easing, fill: stay ? "both" : "backwards" });
    return () => a.cancel();
    // Plays once per mount: its frames never change after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [go]);
  return <span ref={ref} {...span} style={{ opacity: 0, ...span.style }} />;
}

/** The cover's ground, unfolding strip by strip from the middle, each with a bright print edge. */
export function PrintIn({ ground }: { ground: string }) {
  return Array.from({ length: STRIPS }, (_, i) => {
    const delay = 0.25 + Math.abs((i + 0.5) / STRIPS - 0.5) * 0.7;
    return (
      <Play
        key={i}
        stay
        className="absolute inset-y-0"
        style={{ left: `${(i / STRIPS) * 100}%`, width: `calc(${100 / STRIPS}% + 1px)`, background: ground }}
        frames={{ transform: ["scaleY(0.4)", "none"], opacity: [0, 1] }}
        duration={0.35}
        easing={out}
        delay={delay}
      >
        <Play className="absolute inset-0 border-y-2 border-signal" frames={{ opacity: [1, 0] }} duration={0.3} delay={delay + 0.2} />
      </Play>
    );
  });
}

function Sparks({ n, reach, delay }: { n: number; reach: number; delay: number }) {
  return Array.from({ length: n }, (_, m) => {
    const dir = (m / n) * Math.PI * 2 + delay * 9;
    const d = reach * (0.6 + (m % 4) * 0.15);
    return (
      <Play
        key={m}
        className={`absolute top-1/2 left-1/2 size-1 ${m % 3 ? "bg-foreground" : "bg-signal"}`}
        frames={{ transform: ["none", `translate(${cq(Math.cos(dir) * d)}, ${cq(Math.sin(dir) * d * 0.7)})`], opacity: [0, 1, 0.6, 0.3, 0] }}
        duration={0.7}
        easing={out}
        delay={delay}
      />
    );
  });
}

/** Behind the cover: the glow and the shockwave of its pop. */
export function PopGlow() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      <Play
        className="absolute -inset-1/4 bg-[radial-gradient(closest-side,var(--signal),transparent)]"
        frames={{ transform: ["scale(0.7)", "scale(1.1)"], opacity: [0, 0.45, 0] }}
        duration={0.9}
        delay={POP - 0.1}
      />
      <Play
        className="absolute inset-x-0 top-1/2 h-2/3 rounded-[50%] border-2 border-signal"
        frames={{ transform: ["scale(0.6)", "scale(1.6)"], opacity: [0, 0.8, 0] }}
        duration={1.1}
        easing="ease-out"
        delay={POP}
      />
    </span>
  );
}

/** In front of the cover: the screens in flight and the sparks. Mounted, unseen, before `go`, so its pictures are loaded by then. */
export function Arrival({ screens, phone, ground, go }: { screens: Module[]; phone: boolean; ground: string; go: boolean }) {
  const gap = (POP - FLY) / Math.max(1, screens.length - 1);
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 z-10">
      {screens.map((m, i) => {
        const from = (i / screens.length) * Math.PI * 2 + 2.6;
        const far = 72 + (i % 3) * 16;
        const spin = i % 2 ? 0.9 : -0.9;
        // The hero's spiral: the offset from the cover turns as it shrinks.
        const path = Array.from({ length: STEPS + 1 }, (_, k) => {
          const p = io(k / STEPS);
          const a = from + spin * 2.5 * p;
          const x = cq(Math.cos(a) * far * (1 - p));
          const y = cq(Math.sin(a) * far * 0.75 * (1 - p));
          return `translate(${x}, ${y}) rotate(${((spin * p * 180) / Math.PI).toFixed(1)}deg) scale(${(1 - 0.6 * p).toFixed(3)})`;
        });
        return (
          <Play
            key={m.src}
            go={go}
            className={`absolute top-1/2 left-1/2 -translate-1/2 overflow-hidden rounded-[4px] shadow-[0_18px_40px_-12px_rgb(0_0_0/0.5)] ring-1 ring-foreground/10 ${i < 4 ? "" : "max-md:hidden"} ${phone ? "aspect-[9/19] w-[15%]" : "aspect-[16/10] w-[36%]"}`}
            style={{ background: ground }}
            frames={{ transform: path, opacity: path.map((_, k) => (k === 0 || k === STEPS ? 0 : 1)) }}
            duration={FLY}
            delay={i * gap}
          >
            <Image src={m.src} alt="" fill loading="eager" sizes="(min-width: 768px) 280px, 180px" className="object-cover object-top" />
          </Play>
        );
      })}
      {go && screens.map((m, i) => (
        // Phones get four screens, not seven: enough for the effect, light enough to scroll through.
        <span key={m.src} className={i < 4 ? undefined : "max-md:hidden"}>
          <Sparks n={5} reach={26} delay={i * gap + FLY - 0.05} />
        </span>
      ))}
      {go && <Sparks n={28} reach={62} delay={POP} />}
    </span>
  );
}
