"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { useStill } from "@/lib/use-still";
import { Arrival, POP, PopGlow, PrintIn } from "@/components/cover-arrival";
import { coverSrc, type Project } from "@/content";

export function ProjectCover({
  project: { slug, title, cover, gallery },
  onOpen,
}: {
  project: Project;
  /** Gets where the cover sits on screen, so the gallery can grow out of it. */
  onOpen?: (card: HTMLElement) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useStill();
  // Plays once: when the work section has set this project's text (WorkReveal's "reveal") and the cover itself has reached the
  // middle of the screen (on phones it sits well below the text).
  const near = useInView(ref, { once: true, margin: "100% 0px" });
  const inView = useInView(ref, { once: true, margin: "0px 0px -50% 0px" });
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    const row = ref.current!.closest("[data-reveal]")!;
    const reveal = () => setRevealed(true);
    row.addEventListener("reveal", reveal, { once: true });
    return () => row.removeEventListener("reveal", reveal);
  }, []);
  const arriving = inView && revealed && !still;
  // The screens are in and the cover pops: its picture shows.
  const [popped, setPopped] = useState(false);
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    if (!arriving) return;
    const pop = setTimeout(() => setPopped(true), POP * 1000);
    const land = setTimeout(() => setLanded(true), POP * 1000 + 1300);
    return () => (clearTimeout(pop), clearTimeout(land));
  }, [arriving]);
  const entered = popped || still;
  const body = (
    <>
      {arriving && !landed && <PrintIn ground={cover.ground} />}
      <Image
        src={coverSrc(slug)}
        alt={`${title} cover`}
        fill
        sizes="(min-width: 768px) 40vw, 92vw"
        className="object-cover transition-opacity duration-300 group-data-wait/cover:opacity-0"
      />

      {onOpen && gallery && (
        <span
          aria-hidden
          className="absolute bottom-4 left-4 z-10 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-3 py-1.5 font-mono text-[10px] tracking-[0.15em] text-[var(--ground)] uppercase transition-all duration-300 group-data-wait/cover:opacity-0 md:translate-y-2 md:opacity-0 md:group-hover/cover:translate-y-0 md:group-hover/cover:opacity-100"
        >
          {gallery.length} modules{" "}
          <span className="transition-transform group-hover/cover:translate-x-0.5">→</span>
        </span>
      )}
    </>
  );

  const style = {
    // Until it has printed in, the strips of PrintIn are its ground.
    background: landed || still ? cover.ground : "transparent",
    "--ground": cover.ground,
    "--accent": cover.accent,
  } as React.CSSProperties;
  const className =
    "group/cover relative block aspect-[16/11] w-full overflow-hidden rounded-md text-left outline-offset-4 focus-visible:outline-2 focus-visible:outline-signal";

  const shared = {
    className,
    style,
    "data-wait": entered ? undefined : "",
  };

  return (
    <motion.div
      ref={ref}
      className="@container relative"
      animate={popped ? { scale: [1, 1.08, 1] } : undefined}
      transition={{ duration: 0.45, ease: "easeInOut" }}
    >
      {arriving && !landed && <PopGlow />}
      {onOpen ? (
        <button
          type="button"
          onClick={(e) => onOpen(e.currentTarget)}
          {...shared}
        >
          <span className="sr-only">{`Open ${title}: ${gallery?.length ?? 0} modules and walkthrough`}</span>
          {body}
        </button>
      ) : (
        <div {...shared}>{body}</div>
      )}
      {near && !still && !landed && gallery && (
        <Arrival go={arriving} screens={gallery.slice(0, 7)} phone={cover.device === "phone"} ground={cover.ground} />
      )}
    </motion.div>
  );
}
