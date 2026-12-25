"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { animate, cubicBezier, type AnimationPlaybackControls } from "motion/react";
import { Logo } from "@/components/logo";
import { useStill } from "@/lib/use-still";

type Point = [x: number, y: number];
/** A brush stroke: which way its middle line heads at each step, how far it goes, and how far the paint reaches to one side. */
type Stroke = { heading: number[]; step: number[]; reach: Point[]; centre: Point };

const POINTS = 72;
const LAP = 2.03 * Math.PI;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut = cubicBezier(0.65, 0, 0.35, 1);
const out = cubicBezier(0.33, 1, 0.68, 1);
/** How far t is from a to b, 0 to 1. */
const part = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const average = (points: Point[]): Point => [0, 1].map((k) => points.reduce((sum, p) => sum + p[k], 0) / POINTS) as Point;

/** The logo's outer and inner edge (logo.tsx), both from the head of the stroke to its tip. */
const edges = [
  "M51 20.5C56 16.5 55 9.5 50.5 6.5C39 0 22 1.5 11.5 12.5C-1 25.5 .5 45 13 55.5C25.5 65.5 45 64 61 49.5",
  "M51 20.5C42 14.5 31 14 23.5 21C16 28 16.5 40.5 25.5 48.5C34 56 48 55.5 61 49.5",
];
function readLogo(): Stroke {
  const [outer, inner] = edges.map((d) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    const length = path.getTotalLength();
    return Array.from({ length: POINTS }, (_, i): Point => {
      const { x, y } = path.getPointAtLength((length * i) / (POINTS - 1));
      return [x, y];
    });
  });
  const middle = outer.map(([x, y], i): Point => [(x + inner[i][0]) / 2, (y + inner[i][1]) / 2]);
  const steps = middle.slice(1).map(([x, y], i): Point => [x - middle[i][0], y - middle[i][1]]);
  const heading = steps.map(([x, y]) => Math.atan2(y, x));
  // Keep turning the same way instead of jumping a whole turn.
  for (let i = 1; i < heading.length; i++) heading[i] -= Math.round((heading[i] - heading[i - 1]) / (2 * Math.PI)) * 2 * Math.PI;
  const reach = outer.map(([x, y], i): Point => {
    const a = heading[Math.min(i, POINTS - 2)];
    const [dx, dy] = [(x - inner[i][0]) / 2, (y - inner[i][1]) / 2];
    return [dx * Math.cos(a) + dy * Math.sin(a), dy * Math.cos(a) - dx * Math.sin(a)];
  });
  return { heading, step: steps.map(([x, y]) => Math.hypot(x, y)), reach, centre: average(middle) };
}

/** The ring the click sends out, drawn the way the C is: from the upper right, over the top and round, a little past its start so no seam shows. */
const ring: Stroke = {
  heading: Array.from({ length: POINTS - 1 }, (_, i) => -2.52 - (LAP * (i + 0.5)) / (POINTS - 1)),
  step: Array(POINTS - 1).fill(50 * Math.sin(LAP / 2 / (POINTS - 1))),
  reach: Array(POINTS).fill([0, 6]),
  centre: [32, 32],
};

/** The outline part of the way from one stroke to the other. It bends there, where moving the points straight would crumple it. */
function between(a: Stroke, b: Stroke, t: number) {
  const heading = a.heading.map((h, i) => lerp(h, b.heading[i], t));
  const middle: Point[] = [[0, 0]];
  heading.forEach((h, i) => {
    const step = lerp(a.step[i], b.step[i], t);
    middle.push([middle[i][0] + step * Math.cos(h), middle[i][1] + step * Math.sin(h)]);
  });
  const centre = average(middle);
  const side = (sign: number) =>
    middle.map(([x, y], i) => {
      const h = heading[Math.min(i, POINTS - 2)];
      const u = lerp(a.reach[i][0], b.reach[i][0], t) * sign;
      const v = lerp(a.reach[i][1], b.reach[i][1], t) * sign;
      const left = x - centre[0] + lerp(a.centre[0], b.centre[0], t) + u * Math.cos(h) - v * Math.sin(h);
      const top = y - centre[1] + lerp(a.centre[1], b.centre[1], t) + u * Math.sin(h) + v * Math.cos(h);
      return `${left.toFixed(2)} ${top.toFixed(2)}`;
    });
  return `M${[...side(1), ...side(-1).reverse()].join("L")}Z`;
}

/**
 * The logo and the owner's name, back to the top. Once after loading, and when pointed at, the C shrinks into a cursor arrow,
 * the arrow clicks, and the ring it sends out opens into the C again.
 */
export function HomeLink({ children }: { children: ReactNode }) {
  const mark = useRef<HTMLSpanElement>(null);
  const playing = useRef<AnimationPlaybackControls>(null);
  const still = useStill();

  const play = () => {
    if (still || playing.current) return;
    const [logo, moving] = mark.current!.children as unknown as SVGSVGElement[];
    const [paint, arrow] = moving.children;
    const c = readLogo();
    const draw = (t: number) => {
      const shrink = inOut(part(t, 0, 0.14));
      const press = Math.sin(Math.PI * part(t, 0.25, 0.41));
      const spread = out(part(t, 0.35, 0.64));
      const size = shrink < 1 ? 1 - shrink : spread && 0.12 + 0.88 * spread;
      const turn = shrink < 1 ? 0 : -200 * (1 - spread);
      const arrowSize = shrink * (1 - 0.2 * press) * (1 - inOut(part(t, 0.41, 0.58)));
      paint.setAttribute("d", between(ring, c, shrink < 1 ? 1 : inOut(part(t, 0.57, 0.95))));
      paint.setAttribute("transform", `translate(32 32) rotate(${turn}) scale(${size}) translate(-32 -32)`);
      arrow.setAttribute("transform", `translate(30 30) scale(${arrowSize}) translate(-14 -6)`);
      // Under the finished C, so the gaps the dry brush leaves come through as it fades.
      logo.style.opacity = t < 0.95 ? "0" : "1";
      moving.style.opacity = `${1 - part(t, 0.95, 1)}`;
    };
    playing.current = animate(0, 1, {
      duration: 1.8,
      ease: "linear",
      onUpdate: draw,
      onComplete: () => (playing.current = null),
    });
  };

  useEffect(() => {
    if (still) return;
    // Once the hero has settled, so the two don't compete.
    const start = setTimeout(play, 1900);
    return () => clearTimeout(start);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per load, not whenever play is made anew
  }, [still]);

  return (
    <a
      href="#top"
      onPointerEnter={play}
      onFocus={play}
      className="link-draw flex min-h-11 items-center gap-2 max-sm:tracking-[0.08em]"
    >
      <span ref={mark} className="relative size-6.5 shrink-0 text-signal">
        <Logo className="size-full" />
        <svg viewBox="0 0 64 64" aria-hidden className="absolute inset-0 size-full overflow-visible fill-current opacity-0">
          <path />
          <path className="fill-foreground" d="M14 6L15 50L25.5 39L44 37.5Z" />
        </svg>
      </span>
      {children}
    </a>
  );
}
