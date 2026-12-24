"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { animate, useInView, type AnimationPlaybackControls } from "motion/react";
import { useStill } from "@/lib/use-still";
import { MoveHorizontal } from "lucide-react";

const MIN = 320;

const breakpoint = (w: number) =>
  w < 640 ? "Phone" : w < 768 ? "Large phone · sm" : w < 1024 ? "Tablet · md" : w < 1280 ? "Laptop · lg" : "Desktop · xl";

/** True when this page is rendered inside the playground's own frame. */
export function useInFrame() {
  return useSyncExternalStore(
    () => () => {},
    () => window.self !== window.top,
    () => false
  );
}

export function ResponsivePlayground() {
  const inFrame = useInFrame();
  const still = useStill();
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { once: true, amount: 0.5 });
  const sweep = useRef<AnimationPlaybackControls | null>(null);
  const [max, setMax] = useState(1200);
  const [width, setWidth] = useState(1200);
  const [dragging, setDragging] = useState(false);

  // The frame can grow to the width of its column.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const m = Math.round(e.contentRect.width);
      setMax(m);
      setWidth((w) => Math.min(w, m));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // One sweep, desktop → phone → tablet, to show it's alive. Any touch cancels it.
  useEffect(() => {
    if (!inView || still) return;
    let cancelled = false;
    (async () => {
      sweep.current = animate(max, 375, { duration: 1.6, ease: [0.65, 0, 0.35, 1], onUpdate: (v) => setWidth(Math.round(v)) });
      await sweep.current;
      if (cancelled) return;
      sweep.current = animate(375, Math.round(max * 0.7), { duration: 1.2, delay: 0.5, ease: [0.65, 0, 0.35, 1], onUpdate: (v) => setWidth(Math.round(v)) });
    })();
    return () => {
      cancelled = true;
      sweep.current?.stop();
    };
  }, [inView, still, max]);

  const take = (w: number) => {
    sweep.current?.stop();
    setWidth(Math.max(MIN, Math.min(max, Math.round(w))));
  };

  // Never nest the playground inside itself.
  if (inFrame) return null;

  return (
    <div>
      <div ref={box} className="relative">
        <div
          className="relative h-[min(72svh,680px)] overflow-hidden rounded-lg border bg-card shadow-[0_30px_80px_-30px_rgb(0_0_0/0.35)]"
          style={{ width }}
        >
          <div className="flex h-7 items-center gap-1.5 border-b bg-muted px-3">
            {[0, 1, 2].map((d) => (
              <span key={d} aria-hidden className="size-2 rounded-full bg-foreground/15" />
            ))}
            <span className="ml-3 truncate font-mono text-[10px] text-muted-foreground">cornelio-portfolio · live</span>
          </div>
          <iframe
            src="/"
            title="This portfolio, rendered live at the chosen width"
            loading="lazy"
            // Scroll only the frame to Work: a "/#work" fragment also scrolls this page to the frame.
            onLoad={(e) => {
              const w = e.currentTarget.contentWindow;
              const top = w?.document.getElementById("work")?.getBoundingClientRect().top;
              if (w && top !== undefined) w.scrollTo({ top: top + w.scrollY, behavior: "instant" });
            }}
            className={`h-[calc(100%-1.75rem)] w-full ${dragging ? "pointer-events-none" : ""}`}
          />
        </div>

        {/* Drag handle on the frame's right edge. */}
        <div
          role="presentation"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            sweep.current?.stop();
          }}
          onPointerMove={(e) => {
            if (!dragging || !box.current) return;
            take(e.clientX - box.current.getBoundingClientRect().left);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          className="group absolute top-0 bottom-0 flex w-6 cursor-ew-resize touch-none items-center justify-center"
          style={{ left: width - 12 }}
        >
          <span className="flex h-16 w-2.5 items-center justify-center rounded-full bg-primary shadow-lg transition-transform group-hover:scale-110 group-active:scale-95">
            <span className="h-8 w-px bg-primary-foreground/60" />
          </span>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <label className="flex flex-1 items-center gap-3">
          <MoveHorizontal aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <span className="sr-only">Preview width in pixels</span>
          <input
            type="range"
            min={MIN}
            max={max}
            value={width}
            onChange={(e) => take(Number(e.target.value))}
            className="h-11 w-full cursor-pointer accent-[var(--signal)]"
          />
        </label>
        <p aria-live="polite" className="font-mono text-xs tracking-[0.15em] uppercase tabular-nums sm:w-64 sm:text-right">
          <span className="text-signal">{width}px</span> · {breakpoint(width)}
        </p>
      </div>
    </div>
  );
}
