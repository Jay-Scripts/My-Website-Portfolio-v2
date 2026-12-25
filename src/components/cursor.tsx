"use client";

import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { cn } from "@/lib/utils";
import { useStill } from "@/lib/use-still";

const GAP = 6;
const corners = [
  "top-0 left-0 border-t-2 border-l-2",
  "top-0 right-0 border-t-2 border-r-2",
  "right-0 bottom-0 border-r-2 border-b-2",
  "bottom-0 left-0 border-b-2 border-l-2",
];

/**
 * Mouse only. Four corners close in on whatever can be clicked, and a click sends a ring out from the arrow's tip.
 * The arrow itself is a real CSS cursor (--cursor in globals.css), so it never lags behind the hand.
 * `data-plain` leaves an element out: the theme switch answers a click in its own way, a cover is empty while its screens are out.
 */
export function Cursor() {
  const still = useStill();
  const lenis = useLenis();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    let target: Element | null = null;
    let raf = 0;

    const place = () => {
      if (!target) return;
      // A link stretched over its card (after:inset-0) is as big as the card.
      const stretched = getComputedStyle(target, "::after").position === "absolute";
      const r = ((stretched && (target as HTMLElement).offsetParent) || target).getBoundingClientRect();
      frame.style.width = `${r.width + GAP * 2}px`;
      frame.style.height = `${r.height + GAP * 2}px`;
      frame.style.transform = `translate(${r.left - GAP}px, ${r.top - GAP}px)`;
    };

    // Followed every frame while it shows, so the corners stay on through moving covers and scrolling.
    const follow = () => {
      if (!target?.matches(":hover:not([data-plain])")) {
        target = null;
        raf = 0;
        frame.style.opacity = "0";
        return;
      }
      place();
      raf = requestAnimationFrame(follow);
    };

    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const next = (e.target as Element).closest("a, button");
      if (!next || next === target || next.matches("[data-plain]")) return;
      target = next;
      frame.style.opacity = "1";
      if (!still) frame.animate({ scale: [1.06, 1] }, { duration: 200, easing: "ease-out" });
      if (!raf) follow();
    };

    const down = (e: PointerEvent) => {
      const el = e.target as Element;
      if (still || e.pointerType !== "mouse" || e.button || el.closest("[data-plain]")) return;
      const ring = document.createElement("span");
      ring.className = "click-ring";
      ring.style.left = `${e.clientX}px`;
      ring.style.top = `${e.clientY}px`;
      // Orange on an orange button would not show.
      if (el.closest(".bg-primary")) ring.style.borderColor = "var(--primary-foreground)";
      ring.onanimationend = () => ring.remove();
      document.body.append(ring);
    };

    // Smooth scrolling moves the page after `follow` has run; without this the corners trail by a frame.
    const off = lenis?.on("scroll", place);
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerdown", down);
    return () => {
      off?.();
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerdown", down);
      cancelAnimationFrame(raf);
    };
  }, [still, lenis]);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-60 opacity-0 transition-opacity duration-150"
    >
      {corners.map((c) => (
        <span key={c} className={cn("absolute size-3 border-signal", c)} />
      ))}
    </div>
  );
}
