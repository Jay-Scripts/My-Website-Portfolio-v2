"use client";

import { useEffect, type ReactNode } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";

/** Eased glide to a section; jumps at once under reduced motion (Lenis checks it). */
export const glide = { duration: 1.2 } as const;

// base-ui locks the page with overflow: hidden on <body> (or <html>), which Lenis can't see on its own.
const locked = () =>
  [document.documentElement, document.body].some((el) => /hidden|clip/.test(getComputedStyle(el).overflowY));

function InPageLinks() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
      const hash = a?.getAttribute("href");
      // The skip link keeps the native jump, which also moves keyboard focus to main.
      if (!hash || hash === "#main" || !(hash === "#top" || document.getElementById(hash.slice(1)))) return;
      e.preventDefault();
      lenis.scrollTo(hash, glide);
      history.pushState(null, "", hash);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [lenis]);

  return null;
}

/** Smooth wheel scrolling and eased in-page link glides. Touch keeps the phone's native scrolling. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  return (
    // Wheel events pass through untouched while a dialog or the menu locks the page; inner scrollers scroll themselves.
    <ReactLenis root options={{ virtualScroll: () => !locked(), allowNestedScroll: true }}>
      <InPageLinks />
      {children}
    </ReactLenis>
  );
}
