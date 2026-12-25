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

/**
 * Every certificate framed on one wall in window light, each a little crooked. They are hung once, when they reach the
 * middle of the screen: all together on desktop, one by one in two columns on phones. A frame opens its scan in a dialog.
 */
export function CertificateWall({ certificates }: { certificates: Certificate[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useStill();

  useEffect(() => {
    if (still) return;
    const root = ref.current!;
    const frames = [...root.querySelectorAll("li")];
    root.setAttribute("data-armed", "");
    const seen = new IntersectionObserver(
      (entries) => {
        const arrived = entries.filter((e) => e.isIntersecting).map((e) => e.target);
        if (!arrived.length) return;
        const all = matchMedia("(min-width: 64rem)").matches; // Tailwind's lg: the wall is one screen
        (all ? frames : arrived).forEach((frame) => frame.setAttribute("data-in", ""));
      },
      { rootMargin: "0px 0px -50% 0px" }
    );
    frames.forEach((frame) => seen.observe(frame));
    return () => {
      seen.disconnect();
      root.removeAttribute("data-armed");
      frames.forEach((frame) => frame.removeAttribute("data-in"));
    };
  }, [still]);

  const starts = columns.map((_, c) => columns.slice(0, c).reduce((n, [, ...frames]) => n + frames.length, 0));

  return (
    <div ref={ref} className="lg:my-auto lg:pt-5">
      <div aria-hidden className="wall-light" />
      <div className="wall">
        {columns.map(([width, ...frames], c) => (
          <ul key={c} style={{ "--w": width } as CSSProperties}>
            {certificates.slice(starts[c], starts[c] + frames.length).map((cert, f) => {
              const i = starts[c] + f;
              return (
                <li key={cert.file} style={{ "--i": i, "--tilt": `${tilts[i % tilts.length]}deg` } as CSSProperties}>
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
