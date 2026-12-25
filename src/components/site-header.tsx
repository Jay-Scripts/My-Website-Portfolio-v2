"use client";

import { useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { useLenis } from "lenis/react";
import { Menu, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { HomeLink } from "@/components/home-link";
import { glide } from "@/components/smooth-scroll";
import { playThemeWave, prepareThemeWave } from "@/components/theme-wave";
import { site } from "@/content";
import { cn } from "@/lib/utils";

export const nav = [
  { label: "Work", id: "work" },
  { label: "Journey", id: "journey" },
  { label: "About", id: "about" },
  { label: "Stack", id: "stack" },
  { label: "Experience", id: "experience" },
  { label: "Certificates", id: "certificates" },
  { label: "Contact", id: "contact" },
];

const onMove = (changed: () => void) => {
  addEventListener("scroll", changed, { passive: true });
  addEventListener("resize", changed);
  return () => {
    removeEventListener("scroll", changed);
    removeEventListener("resize", changed);
  };
};
/** The section across the middle of the screen, none in the hero. The page's end is Contact, even if it is too short to get there. */
const sectionInView = () => {
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  return nav.findLast(({ id }) => atEnd || document.getElementById(id)!.getBoundingClientRect().top <= innerHeight / 2);
};

/** The hero is a room with its own colours: the header has no ground of its own at the top of it, and the room's colours until it leaves. */
const surroundings = () =>
  document.getElementById("top")!.getBoundingClientRect().bottom < 32 ? "page" : scrollY > 8 ? "room" : "top";

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  const isPlaying = useRef(false);

  // The page is squeezed into the button and let go in the new theme (theme-wave.ts).
  // Instant without View Transitions or under reduced motion.
  const toggle = async (e: MouseEvent<HTMLButtonElement>) => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTheme(next);
      return;
    }
    if (isPlaying.current) return;
    isPlaying.current = true;
    const b = e.currentTarget.getBoundingClientRect();
    try {
      await playThemeWave(b.left + b.width / 2, b.top + b.height / 2, () => {
        // Set the class here so the new snapshot already has the new theme.
        document.documentElement.classList.toggle("dark", next === "dark");
        document.documentElement.style.colorScheme = next;
        flushSync(() => setTheme(next));
      });
    } finally {
      isPlaying.current = false;
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-11 hover:bg-transparent active:not-aria-[haspopup]:translate-y-0 dark:hover:bg-transparent"
      aria-label="Switch light or dark theme"
      data-plain
      onPointerEnter={prepareThemeWave}
      onFocus={prepareThemeWave}
      onClick={toggle}
    >
      <span aria-hidden className="[view-transition-name:theme-icon]">
        <Sun className="dark:hidden" />
        <Moon className="hidden dark:block" />
      </span>
    </Button>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const target = useRef<string | null>(null);
  const lenis = useLenis();
  const current = useSyncExternalStore(onMove, sectionInView, () => undefined);
  const around = useSyncExternalStore(onMove, surroundings, () => "top");
  const here = (id: string) => (current?.id === id ? "location" : undefined);

  // Scroll after the sheet has closed, so its scroll lock can't undo the jump.
  const afterClose = (isOpen: boolean) => {
    if (isOpen || !target.current) return;
    lenis?.scrollTo(`#${target.current}`, glide);
    history.replaceState(null, "", `#${target.current}`);
    target.current = null;
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-20 text-foreground",
        around !== "page" && "room",
        around !== "top" && "bg-background/75 backdrop-blur-md"
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-30 focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="wrap flex h-16 items-center justify-between text-[0.9375rem]">
        <div className="relative">
          <HomeLink>{site.name}</HomeLink>
          {/* Where the links are behind the menu, the section's name stands under the owner's. */}
          {current && (
            <span
              key={current.id}
              aria-hidden
              className="ink pointer-events-none absolute top-8 left-8.5 pb-2 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 lg:hidden"
            >
              {current.label}
            </span>
          )}
        </div>

        <nav aria-label="Primary" className="hidden gap-6 lg:flex">
          {nav.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              aria-current={here(n.id)}
              className="link-draw ink relative py-3 text-muted-foreground hover:text-foreground aria-[current]:text-foreground"
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Sheet open={open} onOpenChange={setOpen} onOpenChangeComplete={afterClose}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="size-11 lg:hidden" />}>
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
                        aria-current={here(n.id)}
                        onClick={(e) => {
                          e.preventDefault();
                          target.current = n.id;
                          setOpen(false);
                        }}
                        className="block py-4 text-3xl font-semibold tracking-[-0.03em] aria-[current]:text-signal"
                      >
                        {n.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
