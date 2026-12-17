"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { animate, AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Project } from "@/content";
import { cn } from "@/lib/utils";

const ease = [0.2, 0.7, 0.2, 1] as const;

export function ProjectGallery({
  project,
  from,
  open,
  onOpenChange,
}: {
  project: Project;
  /** The clicked cover's box: the pop-up grows out of it. */
  from?: DOMRect;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const all = project.gallery ?? [];
  const still = useReducedMotion() ?? false;
  const opens = (m: (typeof all)[number], r: string) => (m.access ?? [m.role]).includes(r);
  // Each role with how many modules it opens, in gallery order.
  const roles = [...new Set(all.flatMap((m) => m.access ?? [m.role]))].map((r) => [r, all.filter((m) => opens(m, r)).length] as const);
  const [role, setRole] = useState<string | null>(null);
  const modules = role ? all.filter((m) => opens(m, role)) : all;
  // dir 0 = the first screen after opening: it pops up instead of sliding.
  const [[index, dir], setPage] = useState<[number, number]>([0, 0]);
  const [tab, setTab] = useState<"modules" | "video">("modules");
  const rail = useRef<HTMLUListElement>(null);
  const current = modules[index];

  const go = (next: number) => {
    const n = (next + modules.length) % modules.length;
    setPage([n, next > index ? 1 : -1]);
  };

  // Keep the active thumbnail in view on the rail.
  useEffect(() => {
    rail.current?.children[index]?.scrollIntoView({ block: "nearest", inline: "center", behavior: still ? "auto" : "smooth" });
  }, [index, still]);

  // The pop-up starts as the cover, on top of it, and springs to its own size and place.
  const grow = useCallback(
    (el: HTMLElement | null) => {
      if (!el || !from || still) return;
      const r = el.getBoundingClientRect();
      animate(
        el,
        {
          x: [from.left + from.width / 2 - (r.left + r.width / 2), 0],
          y: [from.top + from.height / 2 - (r.top + r.height / 2), 0],
          scale: [from.width / r.width, 1],
          opacity: [0.4, 1],
        },
        { type: "spring", bounce: 0.18, duration: 0.65 }
      );
    },
    [from, still]
  );

  if (!current) return null;
  const phone = project.cover.device === "phone";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={grow}
        // Its own open animation would fight the grow; closing keeps the stock fade.
        style={open && from && !still ? { animation: "none" } : undefined}
        className="flex h-[min(94svh,900px)] max-w-[calc(100%-1rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-6xl"
        onKeyDown={(e) => {
          if (tab !== "modules") return;
          if (e.key === "ArrowRight") go(index + 1);
          if (e.key === "ArrowLeft") go(index - 1);
        }}
      >
        <header className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b px-4 py-3 pr-14 sm:px-6">
          <div className="mr-auto">
            <DialogTitle className="text-lg font-semibold tracking-[-0.02em]">{project.title}</DialogTitle>
            <DialogDescription className="font-mono text-[11px] tracking-[0.15em] uppercase">
              {project.kind}
            </DialogDescription>
          </div>
          {project.video && (
            <div role="tablist" aria-label="View" className="flex rounded-md border p-0.5 font-mono text-[11px] tracking-[0.15em] uppercase">
              {(["modules", "video"] as const).map((t) => (
                <button
                  key={t}
                  role="tab"
                  type="button"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className="relative min-h-9 px-3 py-1.5"
                >
                  {tab === t && (
                    <motion.span
                      layoutId={`tab-${project.slug}`}
                      className="absolute inset-0 rounded-[3px] bg-primary"
                      transition={{ duration: still ? 0 : 0.35, ease }}
                    />
                  )}
                  <span className={cn("relative", tab === t && "text-primary-foreground")}>
                    {t === "modules" ? `Modules · ${all.length}` : "Walkthrough"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </header>

        {tab === "video" && project.video ? (
          <div className="min-h-0 flex-1 bg-black">
            <video
              src={project.video}
              poster={modules[0].src}
              controls
              playsInline
              preload="none"
              className="h-full w-full object-contain"
            >
              Your browser cannot play this video.
            </video>
          </div>
        ) : (
          <>
            <div className="relative min-h-0 flex-1 overflow-hidden bg-muted">
              <AnimatePresence custom={dir} mode="popLayout">
                <motion.div
                  key={current.src}
                  custom={dir}
                  variants={{
                    enter: (d: number) =>
                      d ? { x: `${d * 18}%`, opacity: 0, scale: 0.97 } : { y: "12%", opacity: 0, scale: 0.6, rotate: -3 },
                    center: { x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 },
                    exit: (d: number) => ({ x: `${d * -18}%`, opacity: 0, scale: 0.97 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={still ? { duration: 0 } : dir ? { duration: 0.45, ease } : { type: "spring", bounce: 0.35, duration: 0.7, delay: 0.25 }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -80) go(index + 1);
                    if (info.offset.x > 80) go(index - 1);
                  }}
                  className="absolute inset-0 flex cursor-grab items-center justify-center gap-6 p-3 active:cursor-grabbing sm:p-6"
                >
                  {/* With a phone capture: both side by side; on a phone screen only the phone one. */}
                  <div className={cn("relative h-full min-w-0 flex-1", current.mobile && "hidden sm:block")}>
                    <Image
                      src={current.src}
                      alt={`${project.title}: ${current.role}, ${current.title}${current.mobile ? " on desktop" : ""}`}
                      fill
                      sizes="(min-width: 1152px) 1100px, 100vw"
                      className="pointer-events-none object-contain drop-shadow-xl"
                      priority
                    />
                  </div>
                  {current.mobile && (
                    <div className="relative aspect-[390/844] h-full shrink-0">
                      <Image
                        src={current.mobile}
                        alt={`${project.title}: ${current.role}, ${current.title} on a phone`}
                        fill
                        sizes="(min-width: 640px) 260px, 60vw"
                        className="pointer-events-none rounded-[10px] object-contain drop-shadow-xl"
                        priority
                      />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <Button
                variant="outline"
                size="icon"
                aria-label="Previous module"
                onClick={() => go(index - 1)}
                className="absolute top-1/2 left-2 hidden size-11 -translate-y-1/2 bg-background/80 backdrop-blur sm:left-4 sm:inline-flex"
              >
                <ChevronLeft aria-hidden />
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Next module"
                onClick={() => go(index + 1)}
                className="absolute top-1/2 right-2 hidden size-11 -translate-y-1/2 bg-background/80 backdrop-blur sm:right-4 sm:inline-flex"
              >
                <ChevronRight aria-hidden />
              </Button>
            </div>

            <div className="border-t px-4 pt-4 sm:px-6">
              {roles.length > 1 && (
                <ul aria-label="Filter modules by role" className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 font-mono text-[11px] tracking-[0.15em] uppercase">
                  {[[null, all.length] as const, ...roles].map(([r, n]) => (
                    <li key={r ?? "all"} className="shrink-0">
                      <button
                        type="button"
                        aria-pressed={role === r}
                        onClick={() => {
                          setRole(r);
                          setPage([0, 1]);
                        }}
                        className={cn(
                          "min-h-11 rounded-md border px-3 transition-colors",
                          role === r ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {r ?? "All"} · {n}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div aria-live="polite" className="grid gap-x-8 gap-y-1 sm:grid-cols-[auto_1fr] sm:items-baseline">
                <p className="font-mono text-[11px] tracking-[0.15em] text-signal uppercase">
                  {String(index + 1).padStart(2, "0")} / {String(modules.length).padStart(2, "0")} · {current.role}
                </p>
                <div className="overflow-hidden">
                  <motion.div
                    key={current.src}
                    initial={still ? false : { y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.35, ease }}
                  >
                    <h3 className="text-xl font-semibold tracking-[-0.02em]">{current.title}</h3>
                    <p className="mt-1 max-w-2xl text-muted-foreground">{current.text}</p>
                    {current.access?.length ? (
                      <p className="mt-2 max-w-2xl font-mono text-[11px] tracking-[0.15em] text-muted-foreground uppercase">
                        Opened by {current.access.join(" · ")}
                      </p>
                    ) : null}
                  </motion.div>
                </div>
              </div>

              <ul ref={rail} aria-label="Modules" className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-4">
                {modules.map((m, i) => (
                  <motion.li
                    key={m.src}
                    className="shrink-0"
                    // The rail deals itself in after the main screen lands.
                    initial={still ? false : { opacity: 0, y: 24, scale: 0.7 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: "spring", bounce: 0.4, duration: 0.5, delay: 0.45 + Math.min(i, 12) * 0.035 }}
                  >
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-label={`${m.role}: ${m.title}`}
                      aria-current={i === index}
                      className={cn(
                        "relative block overflow-hidden rounded-[4px] border bg-card transition-opacity",
                        phone ? "h-20 w-10" : "h-14 w-24",
                        i === index ? "opacity-100" : "opacity-55 hover:opacity-100"
                      )}
                    >
                      <Image src={m.src} alt="" fill sizes="96px" className="object-cover object-top" />
                      {i === index && (
                        <motion.span
                          layoutId={`thumb-${project.slug}`}
                          className="absolute inset-0 rounded-[4px] ring-2 ring-signal ring-inset"
                          transition={{ duration: still ? 0 : 0.35, ease }}
                        />
                      )}
                    </button>
                  </motion.li>
                ))}
              </ul>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
