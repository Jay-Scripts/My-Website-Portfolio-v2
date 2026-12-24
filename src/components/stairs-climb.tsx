"use client";

import { useEffect, useRef } from "react";
import { useStill } from "@/lib/use-still";
import { swipe } from "@/components/work-reveal";

const part = (step: Element, name: string) => step.querySelector<HTMLElement>(`[data-stair=${name}]`);

/** The ball comes down on a step: it dips, its picture stands up like a page of a pop-up book, its text is set. */
function land(step: HTMLElement) {
  step.setAttribute("data-in", "");
  const picture = part(step, "picture");
  if (picture) {
    step.animate({ transform: ["none", "translateY(12px)", "translateY(-4px)", "none"] }, { duration: 450, easing: "ease-out" });
    picture.animate(
      { transform: [96, -22, 11, -4, 0].map((deg) => `perspective(600px) rotateX(${deg}deg)`) },
      { duration: 900, easing: "ease-out" }
    );
  }
  const flood = part(step, "flood");
  if (!flood) return swipe(step);

  // The last step: the ball bursts and fills it.
  const { offsetWidth: w, offsetHeight: h } = flood;
  const burst = document.createElement("span");
  burst.className = "absolute rounded-full bg-signal";
  const size = 2 * Math.hypot(w, h);
  Object.assign(burst.style, { width: `${size}px`, height: `${size}px`, left: `${ballX(step) - size / 2}px`, top: `${-size / 2}px` });
  flood.after(burst);
  flood.animate({ opacity: [0, 0] }, 700);
  burst.animate({ transform: ["scale(0)", "scale(1)"] }, { duration: 700, easing: "cubic-bezier(0.3, 0, 0.2, 1)" }).onfinish = () =>
    burst.remove();
  // Its text switches on once the orange is behind it.
  step.querySelectorAll(".word").forEach((word) => word.animate({ opacity: [0, 0] }, 350));
  setTimeout(() => swipe(step), 300);
}

const wide = () => matchMedia("(min-width: 64rem)").matches; // Tailwind's lg: the steps stand side by side
/** Where on a step the ball lands: its middle, or beside the picture when the steps are stacked. */
const ballX = (step: HTMLElement) => (wide() ? step.offsetWidth / 2 : 28);

/**
 * An orange ball climbs the stairs, once. Side by side, the whole flight starts when it reaches the middle of the screen;
 * stacked (phones), the ball hops on to each step as that step gets there.
 */
export function StairsClimb() {
  const ref = useRef<HTMLSpanElement>(null);
  const still = useStill();

  useEffect(() => {
    if (still) return;
    const ball = ref.current!;
    const stairs = ball.parentElement!;
    const [ground, ...steps] = stairs.querySelectorAll<HTMLElement>("[data-step]");
    let at = steps.findIndex((s) => !s.hasAttribute("data-in")) - 1; // the step the ball is on
    if (at === -2) return; // already climbed
    let goal = at;
    let hopping = false;
    let gone = false;

    const spot = (i: number) => {
      const step = steps[Math.max(i, 0)];
      const x = step.offsetLeft + ballX(step) - ball.offsetWidth / 2;
      const y = step.offsetTop + part(step, "block")!.offsetTop - ball.offsetHeight;
      return i < 0 ? { x: x - 70, y: y - 320 } : { x, y }; // it drops in from above
    };
    const rest = () => {
      const { x, y } = spot(at);
      ball.style.transform = `translate(${x}px, ${y}px)`;
    };
    const build = (step: HTMLElement, delay = 0) => {
      const block = part(step, "block")!;
      block.style.opacity = "1";
      block.animate(
        { transform: [wide() ? "scaleY(0)" : "scaleX(0)", "none"] },
        { duration: 550, delay, easing: "cubic-bezier(0.3, 1.35, 0.5, 1)", fill: "backwards" }
      );
    };

    const hop = async () => {
      if (hopping) return;
      hopping = true;
      while (at < goal && !gone) {
        const from = spot(at);
        const to = spot(at + 1);
        const height = at < 0 ? 0 : 70;
        const path = Array.from({ length: 17 }, (_, k) => {
          const t = k / 16;
          const fall = at < 0 ? t * t : t; // the first one is a drop
          const y = from.y + (to.y - from.y) * fall - 4 * height * t * (1 - t);
          return `translate(${from.x + (to.x - from.x) * t}px, ${y}px)`;
        });
        ball.style.opacity = "1";
        // Hurries when the reader has scrolled ahead of it.
        const duration = !wide() && goal - at > 1 ? 260 : 460;
        await ball.animate({ transform: path }, { duration, fill: "forwards" }).finished.catch(() => {});
        if (gone) return;
        at++;
        ball.getAnimations().forEach((a) => a.cancel());
        rest();
        land(steps[at]);
        if (at === steps.length - 1) {
          ball.style.opacity = "0";
          break;
        }
        ball.firstElementChild!.animate(
          { transform: ["scale(1.45, 0.55)", "scale(0.85, 1.15)", "none"] },
          { duration: 320, easing: "ease-out" }
        );
        await new Promise((done) => setTimeout(done, 90));
      }
      hopping = false;
    };

    const last = steps.length - 1;
    const flight = () => {
      if (goal === last) return;
      goal = last;
      if (!ground.hasAttribute("data-in")) {
        build(ground);
        land(ground);
      }
      steps.slice(at + 1).forEach((step, i) => build(step, 150 + i * 70));
      setTimeout(hop, 650);
    };

    const seen = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          seen.unobserve(target);
          const step = target as HTMLElement;
          if (wide()) flight(); // the tallest step gets there first
          else if (!step.hasAttribute("data-in")) {
            build(step);
            if (step === ground) land(ground);
            else {
              goal = Math.max(goal, steps.indexOf(step));
              hop();
            }
          }
        }
      },
      { rootMargin: "0px 0px -50% 0px" }
    );
    [ground, ...steps].forEach((el) => seen.observe(el));
    const resize = () => {
      if (at >= 0 && !hopping) rest();
    };
    addEventListener("resize", resize);
    return () => {
      gone = true;
      seen.disconnect();
      removeEventListener("resize", resize);
    };
  }, [still]);

  return (
    <span ref={ref} aria-hidden className="pointer-events-none absolute top-0 left-0 z-20 size-6 opacity-0">
      <span className="block size-full origin-bottom rounded-full bg-signal" />
    </span>
  );
}
