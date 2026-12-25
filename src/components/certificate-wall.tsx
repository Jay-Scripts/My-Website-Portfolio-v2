"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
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

/** The scan as large as the window allows: its width follows the height left under the title. */
function Scan({ cert }: { cert: Certificate }) {
  return (
    <DialogContent
      showCloseButton={false}
      data-lenis-prevent
      style={{ "--ratio": cert.width / cert.height } as CSSProperties}
      className="max-h-[calc(100svh-1rem)] w-[min(100%-1rem,max(18rem,(100svh-9rem)*var(--ratio)+2rem),64rem)] max-w-none overflow-y-auto sm:max-w-none"
    >
      <header className="pr-10">
        <DialogTitle className="font-serif text-2xl leading-tight font-normal text-balance italic">{cert.title}</DialogTitle>
        <DialogDescription className="mt-1 text-base text-balance">
          {cert.issuer}, {cert.date}
        </DialogDescription>
      </header>
      <Image
        src={cert.file}
        alt={`Scan of the certificate: ${cert.title}`}
        width={cert.width}
        height={cert.height}
        sizes="(min-width: 64rem) 62rem, 100vw"
        loading="eager"
        className="h-auto w-full bg-muted"
      />
      <DialogClose render={<Button variant="ghost" size="icon" className="absolute top-2 right-2 size-11" />}>
        <XIcon aria-hidden />
        <span className="sr-only">Close</span>
      </DialogClose>
    </DialogContent>
  );
}

const wide = () => matchMedia("(min-width: 64rem)").matches; // Tailwind's lg: the wall is one screen

/**
 * One line that goes round every frame without being lifted: column by column on desktop (down one, up the next), from the
 * top down between the two columns on phones. `stops` is how far along it each frame of `order` is closed.
 */
function plan(root: HTMLElement, frames: HTMLLIElement[]) {
  const wall = root.querySelector(".wall")!.getBoundingClientRect();
  const path = root.querySelector<SVGPathElement>(".wall-line path")!;
  const ball = root.querySelector<HTMLElement>(".wall-ball")!;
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
    return measure();
  });
  d += ` Q ${x + 60} ${y - 90} ${innerWidth - wall.left + 80} ${y - 40}`;
  const length = measure();

  path.style.strokeDasharray = `${length} ${length}`;
  path.style.strokeDashoffset = `${length}`;
  ball.style.offsetPath = `path("${d}")`;
  ball.hidden = false;
  const slide = (from: number, to: number, options: KeyframeAnimationOptions) => {
    path.style.strokeDashoffset = `${to}`;
    return path.animate({ strokeDashoffset: [from, to] }, options);
  };
  const clear = () => {
    path.getAnimations().forEach((a) => a.cancel());
    path.removeAttribute("d");
    ball.hidden = true;
  };
  return {
    order,
    stops,
    length,
    clear,
    run(from: number, to: number, duration: number) {
      ball.style.offsetDistance = `${to}px`;
      ball.animate({ offsetDistance: [`${from}px`, `${to}px`] }, duration);
      return slide(length - from, length - to, { duration });
    },
    /** The line runs off the edge, following itself. */
    leave() {
      return slide(0, -length, { duration: 1000, easing: "cubic-bezier(0.5, 0, 0.3, 1)" });
    },
  };
}

/**
 * Every certificate framed on one wall in window light, each a little crooked. One orange line draws them, once, in one
 * go on desktop, when the wall reaches the middle of the screen; on phones frame by frame as they come into view, the ball
 * waiting in between. A frame opens its scan in a dialog.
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
      const from = drawn ? line.stops[drawn - 1] : 0;
      const last = arrived === frames.length;
      const to = last ? line.length : line.stops[arrived - 1];
      // One steady run on desktop. Quicker on phones, and never long, so the line keeps up with the thumb.
      const ms = wide() ? 3300 : Math.min((to - from) * 0.6, 700);
      for (; drawn < arrived; drawn++) {
        const frame = line.order[drawn];
        frame.style.setProperty("--wait", `${Math.max(0, ((line.stops[drawn] - from) / (to - from)) * ms - 60)}ms`);
        frame.setAttribute("data-in", "");
      }
      busy = true;
      line.run(from, to, ms).onfinish = () => {
        busy = false;
        if (last) line!.leave().onfinish = done;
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
      if (root.offsetWidth === offsetWidth && root.offsetHeight === offsetHeight) return;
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
        <span aria-hidden hidden className="wall-ball" />
        {columns.map(([width, ...frames], c) => (
          <ul key={c} style={{ "--w": width } as CSSProperties}>
            {certificates.slice(starts[c], starts[c] + frames.length).map((cert, f) => {
              const i = starts[c] + f;
              return (
                <li key={cert.file} style={{ "--tilt": `${tilts[i % tilts.length]}deg` } as CSSProperties}>
                  <Dialog>
                    <DialogTrigger className="block w-full">
                      <span className="frame" data-frame={frames[f]}>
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
                    <Scan cert={cert} />
                  </Dialog>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </div>
  );
}
