"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { sendAgents } from "@/components/agent-swarm";
import { prepareThemeWave } from "@/components/theme-wave";
import { type Job } from "@/content";
import { useStill } from "@/lib/use-still";
import { cn } from "@/lib/utils";

const sand = "bg-[color-mix(in_srgb,var(--foreground)_13%,var(--background))]";
const blush = "bg-[color-mix(in_srgb,var(--signal)_40%,var(--background))]";
const ink = "bg-foreground text-background";
// Card and strap of each badge, in the order of the jobs.
const looks = [
  [sand, "bg-foreground"],
  [blush, "bg-signal"],
  [ink, "bg-muted-foreground"],
  [sand, "bg-signal"],
  [ink, "bg-foreground"],
  [sand, "bg-muted-foreground"],
  [blush, "bg-signal"],
  ["bg-primary text-primary-foreground", "bg-signal"],
];

const month = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
const When = ({ at }: { at: string }) => <time dateTime={at}>{month.format(new Date(at))}</time>;

const part = (badge: Element, name: string) => badge.querySelector<HTMLElement>(name)!;
const wide = () => matchMedia("(min-width: 64rem)").matches; // Tailwind's lg: the badges hang side by side

/** The badge has landed at `delay`: it swings out, each time less, then answers the pointer. */
function sway(badge: HTMLElement, deg: number, delay: number) {
  part(badge, ".hang").animate(
    [0, 1, -0.62, 0.38, -0.24, 0.15, -0.09, 0].map((k) => ({ transform: `rotate(${deg * k}deg)`, easing: "ease-in-out" })),
    { duration: 1700, delay }
  ).onfinish = () => badge.setAttribute("data-set", "");
}

/**
 * One card in the middle turns over from the first role to the latest one. At every new role the badge before it flies up
 * to its place on the rail; the last one is larger and held a little longer.
 * Returns the ms until that one lands.
 */
function promote(badges: HTMLElement[]) {
  const stage = badges[0].parentElement!.getBoundingClientRect();
  // Measured before anything moves.
  const cards = badges.map((badge) => part(badge, ".badge-card").getBoundingClientRect());
  const landings = badges.map((badge, i) => {
    const last = i === badges.length - 1;
    const { left, top, width, height } = cards[i];
    const x = stage.left + stage.width / 2 - left - width / 2;
    const y = stage.top + Math.min(stage.height, innerHeight * 0.7) / 2 + 20 - top - height / 2;
    const middle = `perspective(1100px) translate(${x}px, ${y}px) scale(${(last ? 330 : 260) / width})`;
    const [turn, hold, fly] = last ? [260, 900, 850] : [260, 150, 620];
    const duration = turn + hold + fly;
    const delay = i * 560;
    const landed = delay + duration;
    const card = part(badge, ".badge-card");

    // The newest card is on top, and in front of the rail.
    badge.animate({ zIndex: [30 + i, 30 + i] }, { duration: landed, fill: "backwards" });
    card.animate({ opacity: [0, 0] }, { duration: delay });
    card.animate(
      [
        { transform: `${middle} rotateX(${i ? -90 : 0}deg)`, opacity: i ? 1 : 0, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
        { transform: `${middle} rotateX(0deg)`, opacity: 1, offset: turn / duration },
        { transform: `${middle} rotateX(0deg)`, offset: (turn + hold) / duration, easing: "cubic-bezier(0.6, 0, 0.2, 1)" },
        { transform: "perspective(1100px) translate(0px, 0px) scale(1) rotateX(0deg)" },
      ],
      { duration, delay }
    );
    part(badge, ".strap").animate(
      { transform: ["scaleY(0)", "none"] },
      { duration: 380, delay: landed - 380, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" }
    );
    part(badge, ".clip").animate({ opacity: [0, 1] }, { duration: 120, delay: landed - 120, fill: "backwards" });
    part(badge, ".badge-text").animate({ opacity: [0, 1] }, { duration: 350, delay: landed - 150, fill: "backwards" });
    sway(badge, i % 2 ? -7 : 7, landed);
    return landed;
  });
  return landings.at(-1)!;
}

/** Stacked (phones), each badge turns over in its own place as the reader gets to it. Returns the ms until it lands. */
function turnOver(badge: HTMLElement) {
  part(badge, ".badge-card").animate(
    [
      { transform: "perspective(800px) scale(1.1) rotateX(-90deg)", easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      { transform: "perspective(800px) scale(1.1) rotateX(0deg)", offset: 0.55, easing: "cubic-bezier(0.6, 0, 0.2, 1)" },
      { transform: "perspective(800px) scale(1) rotateX(0deg)" },
    ],
    900
  );
  sway(badge, 6, 850);
  return 850;
}

/**
 * Every job as the badge worn there, hung on one rail in order. The strap is as long as the job lasted. They are given out
 * once, when they reach the middle of the screen; the last one lands with a swarm of agents (agent-swarm.ts). One under the
 * other below xl, side by side from there.
 */
export function BadgeRail({ jobs }: { jobs: Job[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const still = useStill();

  useEffect(() => {
    if (still) return;
    const root = ref.current!;
    const badges = [...root.querySelectorAll<HTMLElement>("[data-badge]")];
    root.setAttribute("data-armed", "");
    const last = badges.at(-1)!;
    const sendAfter = (landing: number) => {
      prepareThemeWave();
      const [home, ...cards] = [last, ...badges.slice(0, -1)].map((badge) => part(badge, ".badge-card"));
      const texts = root.closest("section")!.querySelectorAll("h2, h3, .badge-text > :last-child");
      // A little early: the last pixels of the flight are slow. An animation, not a timer: it starts late when the flight does.
      last.animate(null, landing - 110).onfinish = () => sendAgents(home, cards, [...texts], (i) => sway(badges[i], i % 2 ? -11 : 11, 0));
    };
    const seen = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          const badge = target as HTMLElement;
          if (!isIntersecting || badge.hasAttribute("data-in")) continue;
          if (wide()) {
            // The ones a narrower window has already shown stay where they are.
            const waiting = badges.filter((b) => !b.hasAttribute("data-in"));
            waiting.forEach((b) => b.setAttribute("data-in", ""));
            const landing = promote(waiting);
            if (waiting.includes(last)) sendAfter(landing);
          } else {
            badge.setAttribute("data-in", "");
            const landing = turnOver(badge);
            if (badge === last) sendAfter(landing);
          }
        }
      },
      { rootMargin: "0px 0px -50% 0px" }
    );
    badges.forEach((badge) => seen.observe(badge));
    return () => {
      seen.disconnect();
      root.removeAttribute("data-armed");
      root.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      badges.forEach((badge) => badge.removeAttribute("data-in"));
    };
  }, [still]);

  return (
    <>
      <div aria-hidden className="relative z-20 h-3.5 rounded-full bg-linear-to-b from-muted-foreground via-foreground via-40% to-muted-foreground" />
      <ol ref={ref} className="lg:grid lg:grid-cols-[1fr_1fr_1fr_1.1fr_1.3fr_1.2fr_1.25fr_1.45fr] lg:gap-x-2.5 xl:gap-x-4">
        {jobs.map((job, i) => {
          const last = i === jobs.length - 1;
          const [card, strap] = looks[i];
          return (
            <li
              key={job.from + job.company}
              data-badge
              style={{ "--months": job.months, zIndex: jobs.length - i } as CSSProperties}
              className="badge relative min-w-0"
            >
              <article className="grid grid-cols-[8.75rem_minmax(0,1fr)] gap-x-5 lg:block">
                <div aria-hidden className="hang flex origin-top flex-col items-center">
                  <span className={cn("strap origin-top", strap)} />
                  <span className="clip" />
                  <div className={cn("badge-card px-2.5 lg:max-xl:px-1.5 pt-6.5 pb-3.5", card, i > 3 && "py-10 lg:py-[clamp(1.6rem,6svh-0.9rem,3rem)]", last && "py-14 lg:py-[clamp(2.75rem,16svh-3rem,7rem)]")}>
                    <span className={cn("block font-serif text-[1.65rem] leading-none italic", i > 3 && "text-3xl", i <= 3 && "lg:max-xl:text-[1.35rem]", last && "lg:text-[2rem] xl:text-[2.75rem]")}>Cornelio</span>
                    <span className={cn("mt-1.5 block text-sm leading-tight", last && "lg:mt-3 lg:text-lg")}>{job.role}</span>
                  </div>
                </div>
                <div className="badge-text self-end pt-5 lg:pt-[clamp(0.5rem,3svh-0.6rem,1.4rem)]">
                  <h3 className="text-lg leading-tight font-semibold tracking-[-0.01em]">
                    <span className="sr-only">{job.role}, </span>
                    {job.company}
                  </h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    <When at={job.from} /> to {job.to ? <When at={job.to} /> : "present"}
                  </p>
                  <p className="mt-1.5 leading-snug text-pretty">{job.text}</p>
                  <p className="mt-1.5 font-serif text-lg leading-tight text-signal italic">{job.better}</p>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </>
  );
}
