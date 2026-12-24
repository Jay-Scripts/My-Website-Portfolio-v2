"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

const swing = "cubic-bezier(0.76, 0, 0.24, 1)";
const SWIPE = 850; // one line, in ms

/**
 * An orange bar sweeps across each line of the block and leaves its text behind; the tech tags follow one by one.
 * element.animate, not CSS animations: those fire events per word that React handles.
 */
function swipe(block: HTMLElement) {
  // Words that sit on one line of one paragraph, however the text wraps on this screen.
  const lines: { words: Element[]; from: DOMRect; to: DOMRect }[] = [];
  block.querySelectorAll(".word").forEach((word) => {
    const box = word.getBoundingClientRect();
    const line = lines.at(-1);
    if (line && line.words[0].parentElement === word.parentElement && Math.abs(line.from.top - box.top) < 4) {
      line.words.push(word);
      line.to = box;
    } else lines.push({ words: [word], from: box, to: box });
  });
  const home = block.getBoundingClientRect();
  const step = Math.min(90, 1000 / lines.length);

  lines.forEach(({ words, from, to }, i) => {
    const timing = { duration: SWIPE, delay: i * step, fill: "backwards" } as const;
    const bar = document.createElement("span");
    bar.ariaHidden = "true";
    bar.className = "pointer-events-none absolute bg-signal";
    Object.assign(bar.style, {
      left: `${from.left - home.left - 3}px`,
      top: `${from.top - home.top}px`,
      width: `${to.right - from.left + 6}px`,
      height: `${from.height}px`,
    });
    block.append(bar);
    // Grows from the left until it covers the line, then leaves to the right.
    bar.animate(
      [
        { transform: "scaleX(0)", transformOrigin: "0 50%", easing: swing },
        { transform: "scaleX(1)", transformOrigin: "0 50%", offset: 0.5 },
        { transform: "scaleX(1)", transformOrigin: "100% 50%", offset: 0.501, easing: swing },
        { transform: "scaleX(0)", transformOrigin: "100% 50%" },
      ],
      timing
    ).onfinish = () => bar.remove();
    // The text switches on while the bar covers it.
    words.forEach((word) => word.animate({ opacity: [0, 0, 1, 1], offset: [0, 0.5, 0.501, 1] }, timing));
  });

  block.querySelectorAll("[data-tag]").forEach((tag, i) =>
    tag.animate(
      { transform: ["translateY(60%)", "none"], opacity: [0, 1] },
      { duration: 500, delay: lines.length * step + 400 + i * 60, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" }
    )
  );
}

/** Sets off each project of the work section when it first reaches the middle of the screen: its text here, its cover in project-cover.tsx (it hears "reveal"). */
export function WorkReveal() {
  const ref = useRef<HTMLSpanElement>(null);
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    if (still) return;
    const section = ref.current!.closest("section")!;
    const rows = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          rows.unobserve(target);
          target.setAttribute("data-in", "");
          target.dispatchEvent(new Event("reveal"));
          swipe(target as HTMLElement);
        }
      },
      { rootMargin: "0px 0px -50% 0px" }
    );
    section.querySelectorAll("[data-reveal]:not([data-in])").forEach((el) => rows.observe(el));
    section.setAttribute("data-armed", ""); // only now does the text wait unseen (globals.css)
    return () => rows.disconnect();
  }, [still]);

  return <span ref={ref} hidden />;
}
