"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import { breakGlass } from "@/components/glass-break";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogDescription, DialogPortal, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { type Certificate } from "@/content";
import { useStill } from "@/lib/use-still";

// How they hang on desktop, column by column: the column's width (the wall is 150 wide with its gaps) and its frames from
// the top. They take the certificates in order, so a new certificate needs a place here.
const columns: [number, ...string[]][] = [
  [18, "jet", "wood", "gold"],
  [24, "wood", "gold"],
  [25, "gold", "jet"],
  [21, "wood", "gold", "jet"],
  [24, "wood", "gold"],
  [23, "jet", "wood"],
];
const tilts = [-1.4, 0.9, -0.6, 1.6, -1, 0.5, 1.2];
// The agents that hang them, one for each.
const names = ["Plan", "Design", "Build", "Test", "Review", "Ship", "Debug", "Docs", "API", "Auth", "Lint", "Deploy", "Search", "Types"];

/**
 * One certificate behind glass. A click breaks the glass and the scan comes out over the whole screen, as large as the
 * window allows; any click there, or Escape, puts it back (glass-break.ts). Under reduced motion it is simply there.
 */
function Framed({ cert, frame }: { cert: Certificate; frame: string }) {
  const [open, setOpen] = useState(false);
  const still = useStill();
  const button = useRef<HTMLButtonElement>(null);
  const hit = useRef<[number, number] | null>(null);
  const glass = useRef<ReturnType<typeof breakGlass> | null>(null);

  const shown = useCallback(
    (popup: HTMLDivElement | null) => {
      if (!popup || still) return;
      const broken = breakGlass(button.current!, popup, hit.current);
      glass.current = broken;
      return () => {
        broken.stop();
        glass.current = null;
      };
    },
    [still]
  );
  const close = () => (glass.current ? glass.current.mend(() => setOpen(false)) : setOpen(false));

  return (
    <Dialog
      open={open}
      onOpenChange={(next, { event }) => {
        if (!next) return close();
        // A click from the keyboard has no place on the screen.
        hit.current = event instanceof MouseEvent && event.detail ? [event.clientX, event.clientY] : null;
        setOpen(true);
      }}
    >
      <DialogTrigger ref={button} className="block w-full">
        <span className="frame" data-frame={frame}>
          <span className="mat">
            <Image
              src={cert.file}
              alt={`Certificate: ${cert.title}, ${cert.issuer}, ${cert.date}`}
              width={cert.width}
              height={cert.height}
              sizes="(min-width: 64rem) 17vw, 45vw"
              className="h-auto w-full"
            />
          </span>
        </span>
        <span className="mt-2.5 block text-center font-serif text-[0.95rem] leading-[1.15] text-balance italic lg:mt-1.5">
          {cert.label}
        </span>
      </DialogTrigger>
      <DialogPortal>
        {/* Night in both themes: the glass only shows on a dark ground. */}
        <DialogPrimitive.Popup
          ref={shown}
          data-lenis-prevent
          onClick={close}
          style={{ "--ratio": cert.width / cert.height } as CSSProperties}
          className="dark fixed inset-0 z-50 flex overflow-x-clip overflow-y-auto p-4 text-foreground outline-none"
        >
          <div
            data-glass="ground"
            className="fixed inset-0 bg-[radial-gradient(ellipse_at_50%_42%,var(--accent),var(--background)_72%)]"
          />
          <div className="m-auto flex w-[min(100%,max(18rem,(100svh-14rem)*var(--ratio)),70rem)] flex-col items-center gap-5 md:w-[min(100%-8rem,max(18rem,(100svh-12rem)*var(--ratio)),70rem)]">
            <div data-glass="scan" className="relative w-full">
              <Image
                src={cert.file}
                alt={`Scan of the certificate: ${cert.title}`}
                width={cert.width}
                height={cert.height}
                sizes="(min-width: 80rem) 70rem, 100vw"
                loading="eager"
                className="h-auto w-full"
              />
            </div>
            <div aria-hidden data-glass="shards" className="pointer-events-none fixed inset-0 overflow-hidden perspective-[1900px]" />
            <div data-glass="words" className="text-center">
              <DialogTitle className="relative font-serif text-[clamp(1.35rem,2.4vw,2rem)] leading-tight font-normal text-balance italic">
                {cert.title}
              </DialogTitle>
              <DialogDescription className="relative mt-1 text-base text-balance text-foreground">
                {cert.issuer}, {cert.date}
              </DialogDescription>
              <DialogClose render={<Button variant="ghost" size="icon" className="fixed top-2 right-2 size-11 bg-foreground/15" />}>
                <XIcon aria-hidden />
                <span className="sr-only">Close</span>
              </DialogClose>
            </div>
          </div>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}

const wide = () => matchMedia("(min-width: 64rem)").matches; // Tailwind's lg: the wall is one screen

/**
 * One line that goes round every frame without being lifted: column by column on desktop (down one, up the next), from the
 * top down between the two columns on phones. The agents ride on it, one for each frame of `order`.
 */
function plan(root: HTMLElement, frames: HTMLLIElement[]) {
  const wall = root.querySelector(".wall")!.getBoundingClientRect();
  const path = root.querySelector<SVGPathElement>(".wall-line path")!;
  const agents = [...root.querySelectorAll<HTMLElement>(".wall-agent")];
  const top = (frame: HTMLElement) => frame.getBoundingClientRect().top;
  const order = wide()
    ? [...root.querySelectorAll("ul")].flatMap((ul, c) => {
        const column = [...ul.querySelectorAll("li")];
        return c % 2 ? column.reverse() : column;
      })
    : frames.toSorted((a, b) => top(a) - top(b));

  let x = -wall.left - 60;
  let y = top(order[0]) - wall.top + 40;
  let d = `M ${x} ${y}`;
  const measure = () => {
    path.setAttribute("d", d);
    return path.getTotalLength();
  };
  const stops = order.map((li, n) => {
    const box = li.getBoundingClientRect();
    const frame = li.querySelector<HTMLElement>(".frame")!;
    const tilt = (parseFloat(li.style.getPropertyValue("--tilt")) * Math.PI) / 180;
    // The frame's corners, 6px out, turned like the frame round the nail it hangs from (its transform-origin).
    const nail = [box.left - wall.left + box.width / 2, box.top - wall.top + parseFloat(getComputedStyle(li).paddingTop) - 26];
    const [w, h] = [frame.offsetWidth / 2 + 6, frame.offsetHeight + 32];
    const corners = [[-w, 20], [w, 20], [w, h], [-w, h]].map(([u, v]) => [
      nail[0] + u * Math.cos(tilt) - v * Math.sin(tilt),
      nail[1] + u * Math.sin(tilt) + v * Math.cos(tilt),
    ]);
    // It starts at the corner nearest to where the line is.
    const away = corners.map(([cx, cy]) => Math.hypot(cx - x, cy - y));
    const near = away.indexOf(Math.min(...away));
    const [start, ...rest] = [...corners.slice(near), ...corners.slice(0, near)];
    d += ` Q ${(x + start[0]) / 2} ${(y + start[1]) / 2 + (n % 2 ? -24 : 24)} ${start.join(" ")} L ${[...rest, start].map((p) => p.join(" ")).join(" L ")}`;
    [x, y] = start;
    const middle = [0, 1].map((k) => (corners[0][k] + corners[2][k]) / 2);
    return {
      at: measure(), // how far along the line the frame is closed
      dip: `${middle[0] - x}px ${middle[1] - y}px`, // from there to the middle of the frame
      away: Math.hypot(middle[0] - wall.width / 2, middle[1] - wall.height / 2),
    };
  });
  const length = stops[stops.length - 1].at;

  path.style.strokeDasharray = `${length} ${length}`;
  path.style.strokeDashoffset = `${length}`;
  const slide = (from: number, to: number, options: KeyframeAnimationOptions) => {
    path.style.strokeDashoffset = `${to}`;
    return path.animate({ strokeDashoffset: [from, to] }, { ...options, fill: "backwards" });
  };
  const ride = (agent: HTMLElement, from: number, to: number, duration: number, delay = 0) => {
    agent.hidden = false;
    agent.style.offsetPath = `path("${d}")`;
    agent.style.offsetDistance = `${to}px`;
    agent.animate({ offsetDistance: [`${from}px`, `${to}px`] }, { duration, delay, fill: "backwards" });
  };
  const clear = () => {
    path.getAnimations().forEach((a) => a.cancel());
    path.removeAttribute("d");
    for (const agent of agents) {
      agent.hidden = true;
      agent.removeAttribute("data-in");
      agent.getAnimations().forEach((a) => a.cancel());
    }
  };
  return {
    order,
    clear,
    /**
     * Draws round the frames `first` to `end`. Their agents ride in behind its head, each goes in to the middle of its frame
     * and clicks it onto the wall; the next one waits at the head. `rest` is how long after the line the last click is over.
     */
    run(first: number, end: number) {
      const from = first ? stops[first - 1].at : 0;
      const to = stops[end - 1].at;
      // One steady run on desktop. Quicker on phones, and never long, so the line keeps up with the thumb.
      const ms = wide() ? 3000 : Math.min((to - from) * 0.6, 700);
      const crew = stops.slice(first, end).map(({ at, dip, away }, n) => {
        const agent = agents[first + n];
        const late = (end - first - 1 - n) * 60;
        const riding = ((at - from) / (to - from)) * ms;
        ride(agent, from, at, riding, late);
        agent.animate({ translate: ["0px 0px", dip] }, { duration: 200, delay: late + riding, easing: "ease-in-out", fill: "both" });
        return { parts: [agent, order[first + n]], away, click: late + riding + 200 };
      });
      if (agents[end]) ride(agents[end], from, to, ms);
      if (wide()) {
        // They wait for each other, then click in a wave from the middle of the wall.
        const wave = Math.max(...crew.map(({ click }) => click)) + 280;
        crew.sort((a, b) => a.away - b.away).forEach((one, n) => (one.click = wave + n * 85));
      }
      for (const { parts, click } of crew)
        for (const part of parts) {
          part.style.setProperty("--wait", `${click}ms`);
          part.setAttribute("data-in", "");
        }
      return { line: slide(length - from, length - to, { duration: ms }), rest: Math.max(...crew.map(({ click }) => click)) + 620 - ms };
    },
    /** The line runs off after its own end. */
    leave(delay: number) {
      return slide(0, -length, { delay, duration: 1000, easing: "cubic-bezier(0.5, 0, 0.3, 1)" });
    },
  };
}

/**
 * Every certificate framed on one wall in window light, each a little crooked. One orange line draws them with a convoy of
 * agents on it, who click them onto the wall, once: in one go on desktop, when the wall reaches the middle of the screen; on
 * phones frame by frame as they come into view, the next agent waiting in between. A click on a frame breaks its glass.
 */
export function CertificateWall({ certificates }: { certificates: Certificate[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useStill();

  useEffect(() => {
    if (still) return;
    const root = ref.current!;
    const frames = [...root.querySelectorAll("li")];
    let line: ReturnType<typeof plan> | undefined;
    let drawn = 0;
    let arrived = 0;
    let busy = false;
    root.setAttribute("data-armed", "");
    // The frames are simply there from now on.
    const done = () => {
      line?.clear();
      root.removeAttribute("data-armed");
    };

    // Draws on to the last frame that has arrived; the ones that arrive meanwhile are next.
    const draw = () => {
      if (busy || arrived <= drawn) return;
      line ??= plan(root, frames);
      const { line: drawing, rest } = line.run(drawn, arrived);
      drawn = arrived;
      busy = true;
      drawing.onfinish = () => {
        busy = false;
        if (drawn === frames.length) line!.leave(rest).onfinish = done;
        else draw();
      };
    };

    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        line ??= plan(root, frames);
        // On desktop the wall is one screen, so all of it arrives at once.
        for (const { isIntersecting, target } of entries)
          if (isIntersecting) arrived = wide() ? frames.length : Math.max(arrived, line.order.indexOf(target as HTMLLIElement) + 1);
        draw();
      },
      { rootMargin: wide() ? "0px 0px -50% 0px" : "0px 0px -12% 0px" }
    );
    frames.forEach((frame) => seen.observe(frame));

    // The line fits the wall it was measured on: at another size the frames are simply there.
    const { offsetWidth, offsetHeight } = root;
    const resized = new ResizeObserver(() => {
      // A pixel or two is only rounding, as the scans load.
      if (Math.abs(root.offsetWidth - offsetWidth) < 4 && Math.abs(root.offsetHeight - offsetHeight) < 4) return;
      if (!line) return;
      seen.disconnect();
      resized.disconnect();
      done();
    });
    resized.observe(root);

    return () => {
      seen.disconnect();
      resized.disconnect();
      done();
      frames.forEach((frame) => frame.removeAttribute("data-in"));
    };
  }, [still]);

  const starts = columns.map((_, c) => columns.slice(0, c).reduce((n, [, ...frames]) => n + frames.length, 0));

  return (
    <div ref={ref} className="lg:my-auto lg:pt-5">
      <div aria-hidden className="wall-light" />
      <div className="wall">
        <svg aria-hidden className="wall-line">
          <path />
        </svg>
        {certificates.map((cert, i) => (
          <span key={cert.file} aria-hidden hidden className="wall-agent">
            {/* The site's own arrow (--cursor in globals.css). */}
            <svg viewBox="44 16 437 563">
              <path d="M78 50L447 399L233 402L77 545Z" />
            </svg>
            <span>{names[i % names.length]}</span>
          </span>
        ))}
        {columns.map(([width, ...frames], c) => (
          <ul key={c} style={{ "--w": width } as CSSProperties}>
            {certificates.slice(starts[c], starts[c] + frames.length).map((cert, f) => {
              const i = starts[c] + f;
              return (
                <li key={cert.file} style={{ "--tilt": `${tilts[i % tilts.length]}deg` } as CSSProperties}>
                  <Framed cert={cert} frame={frames[f]} />
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </div>
  );
}
