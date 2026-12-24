"use client";

import { useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { useLenis } from "lenis/react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { Menu, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { glide } from "@/components/smooth-scroll";
import { site } from "@/content";
import { cn } from "@/lib/utils";

export const nav = [
  { label: "Work", id: "work" },
  { label: "Craft", id: "craft" },
  { label: "Journey", id: "journey" },
  { label: "About", id: "about" },
  { label: "Experience", id: "experience" },
  { label: "Certificates", id: "certificates" },
  { label: "Contact", id: "contact" },
];

// The pill has room for four; the phone menu lists every section.
const primary = nav.filter((n) => ["work", "about", "experience", "contact"].includes(n.id));

const [first, last] = site.nameLines;

// Icon buttons sit on the inverted pill, so their hover tint comes from the page colour.
const pillButton = "size-11 rounded-full hover:bg-background/15 hover:text-background dark:hover:bg-background/15";

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  // The new theme bursts out of the button as a growing circle, with a glowing
  // shockwave ring on its edge. Falls back to an instant switch without View Transitions.
  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTheme(next);
      return;
    }
    const b = e.currentTarget.getBoundingClientRect();
    const x = b.left + b.width / 2;
    const y = b.top + b.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    const ring = document.createElement("div");
    ring.className = "theme-ring";
    ring.style.setProperty("--x", `${x}px`);
    ring.style.setProperty("--y", `${y}px`);

    const vt = document.startViewTransition(() => {
      // Set the class here so the new snapshot already has the new theme.
      document.documentElement.classList.toggle("dark", next === "dark");
      document.documentElement.style.colorScheme = next;
      flushSync(() => setTheme(next));
      document.body.append(ring);
    });
    vt.ready.then(() => {
      const timing = { duration: 850, easing: "cubic-bezier(0.5, 0, 0.15, 1)", fill: "forwards" as const };
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { ...timing, pseudoElement: "::view-transition-new(root)" }
      );
      ring.animate({ "--wave": ["0px", `${r}px`], opacity: [1, 1, 0] }, timing);
    });
    vt.finished.finally(() => ring.remove());
  };

  return (
    <Button variant="ghost" size="icon" className={pillButton} aria-label="Switch light or dark theme" onClick={toggle}>
      <Sun aria-hidden className="dark:hidden" />
      <Moon aria-hidden className="hidden dark:block" />
    </Button>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const target = useRef<string | null>(null);
  const lenis = useLenis();
  const { scrollY } = useScroll();
  const lastY = useRef(0);
  const [away, setAway] = useState(false);
  const [current, setCurrent] = useState<string>();

  // The pill leaves on the way down and returns on the way up.
  useMotionValueEvent(scrollY, "change", (y) => {
    if (Math.abs(y - lastY.current) > 4) {
      setAway(y > lastY.current && y > 60);
      lastY.current = y;
    }
    const atEnd = y + innerHeight >= document.documentElement.scrollHeight - 4;
    setCurrent(
      nav.findLast((n) => atEnd || document.getElementById(n.id)!.getBoundingClientRect().top <= innerHeight * 0.35)?.id
    );
  });

  // Scroll after the sheet has closed, so its scroll lock can't undo the jump.
  const afterClose = (isOpen: boolean) => {
    if (isOpen || !target.current) return;
    lenis?.scrollTo(`#${target.current}`, glide);
    history.replaceState(null, "", `#${target.current}`);
    target.current = null;
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex justify-center px-4 pt-4">
      <a
        href="#main"
        className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-30 focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div
        className={cn(
          "pointer-events-auto flex h-14 items-center gap-4 rounded-full bg-foreground pr-1.5 pl-6 text-sm text-background transition-transform duration-300 has-focus-visible:translate-y-0 md:gap-0 md:pl-3",
          away && "-translate-y-20"
        )}
      >
        <a href="#top" className="flex h-11 min-w-11 items-center justify-center font-semibold whitespace-nowrap">
          <span className="md:hidden">
            {first[0]}. {last}
          </span>
          <span aria-hidden className="hidden md:inline">
            {first[0]}
            {last[0]}
          </span>
          <span className="sr-only hidden md:inline">{site.name}</span>
        </a>

        <nav aria-label="Primary" className="hidden md:flex">
          {primary.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              aria-current={current === n.id ? "location" : undefined}
              className="flex h-11 items-center px-3.5 opacity-70 transition-opacity hover:opacity-100 aria-[current]:opacity-100"
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center">
          <ThemeToggle />
          <Sheet open={open} onOpenChange={setOpen} onOpenChangeComplete={afterClose}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className={cn(pillButton, "md:hidden")} />}>
              <Menu aria-hidden />
              <span className="sr-only">Open menu</span>
            </SheetTrigger>
            <SheetContent side="right" className="p-6 pt-16 data-[side=right]:w-full data-[side=right]:sm:max-w-sm">
              <SheetTitle className="font-mono text-xs tracking-[0.15em] text-muted-foreground uppercase">
                Menu
              </SheetTitle>
              <nav aria-label="Mobile">
                <ul>
                  {nav.map((n) => (
                    <li key={n.id} className="border-b">
                      <a
                        href={`#${n.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          target.current = n.id;
                          setOpen(false);
                        }}
                        className="block py-4 text-3xl font-semibold tracking-[-0.03em]"
                      >
                        {n.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <p className="mt-auto flex items-center gap-2 font-mono text-xs tracking-[0.15em] text-muted-foreground uppercase">
                <span aria-hidden className="size-1.5 rounded-full bg-signal" />
                {site.status}
              </p>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
