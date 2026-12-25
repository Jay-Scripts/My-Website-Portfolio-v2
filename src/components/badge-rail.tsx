"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { about, type Job } from "@/content";
import { useStill } from "@/lib/use-still";
import { cn } from "@/lib/utils";

const sand = "bg-[color-mix(in_srgb,var(--foreground)_13%,var(--background))]";
const blush = "bg-[color-mix(in_srgb,var(--signal)_40%,var(--background))]";
const ink = "bg-foreground text-background";
// Card and strap of each badge, in the order of the jobs. The last one also carries the photo.
const looks = [
  [sand, "bg-foreground"],
  [blush, "bg-signal"],
  [ink, "bg-muted-foreground"],
  [sand, "bg-signal"],
  [ink, "bg-foreground"],
  [blush, "bg-signal"],
  ["bg-primary text-primary-foreground", "bg-signal"],
];

const month = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
const When = ({ at }: { at: string }) => <time dateTime={at}>{month.format(new Date(at))}</time>;

/**
 * Every job as the badge worn there, hung on one rail in order. The strap is as long as the job lasted. Each badge drops
 * in and swings once, when it reaches the middle of the screen. One under the other below xl, side by side from there.
 */
export function BadgeRail({ jobs }: { jobs: Job[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const still = useStill();

  useEffect(() => {
    if (still) return;
    const root = ref.current!;
    root.setAttribute("data-armed", "");
    const seen = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          seen.unobserve(target);
          target.setAttribute("data-in", "");
        }
      },
      { rootMargin: "0px 0px -50% 0px" }
    );
    root.querySelectorAll("[data-badge]").forEach((badge) => seen.observe(badge));
    return () => {
      seen.disconnect();
      root.removeAttribute("data-armed");
    };
  }, [still]);

  return (
    <>
      <div aria-hidden className="relative z-20 h-3.5 rounded-full bg-linear-to-b from-muted-foreground via-foreground via-40% to-muted-foreground" />
      <ol ref={ref} className="xl:grid xl:grid-cols-[1fr_1fr_1fr_1.1fr_1.3fr_1.25fr_1.45fr] xl:gap-x-4">
        {jobs.map((job, i) => {
          const last = i === jobs.length - 1;
          const [card, strap] = looks[i];
          return (
            <li
              key={job.from + job.company}
              data-badge
              style={{ "--i": i, "--months": job.months, zIndex: jobs.length - i } as CSSProperties}
              className="badge relative min-w-0"
            >
              <article className="grid grid-cols-[8.75rem_minmax(0,1fr)] gap-x-5 xl:block">
                <div aria-hidden className="hang flex origin-top flex-col items-center">
                  <span className={cn("strap", strap)} />
                  <span className="clip" />
                  <div className={cn("badge-card", card, i > 3 && "py-10 xl:py-[clamp(1.6rem,6svh-0.9rem,3rem)]", last && "pt-6.5 pb-3.5 xl:pt-6.5 xl:pb-3")}>
                    {last && (
                      <span className="relative mb-2.5 block h-32 overflow-hidden rounded-sm xl:mx-auto xl:aspect-[1/1.05] xl:h-[clamp(6.5rem,60svh-15.3rem,22rem)] xl:max-w-full">
                        <Image src={about.portrait} alt="" fill sizes="360px" className="origin-[50%_27%] scale-150 object-cover object-top" />
                      </span>
                    )}
                    <span className={cn("block font-serif text-[1.65rem] leading-none italic", i > 3 && "text-3xl")}>Cornelio</span>
                    <span className="mt-1.5 block text-sm leading-tight">{job.role}</span>
                  </div>
                </div>
                <div className="self-end pt-5 xl:pt-[clamp(0.5rem,3svh-0.6rem,1.4rem)]">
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
