"use client";

import { useEffect, useRef, useState } from "react";
import { flyThrough, type Stop } from "@/components/tunnel";
import { flight, site } from "@/content";
import { useStill } from "@/lib/use-still";

const mailto = `mailto:${site.email}`;
const PATIENCE = 1200; // how long the other app or page gets to come up, in ms

/** Where a link flies to; nothing for every other link. */
function stopOf(link: HTMLAnchorElement): Stop | undefined {
  const href = link.getAttribute("href");
  if (href === mailto) return "email";
  if (href === site.resume) return link.hasAttribute("download") ? "download" : "view";
  const label = site.links.find((l) => l.href === href)?.label;
  return label === "GitHub" ? "github" : label === "LinkedIn" ? "linkedin" : undefined;
}

/**
 * The email, GitHub, LinkedIn and résumé links, wherever they stand on the site, leave through a 3-second flight (tunnel.ts).
 * They stay plain links: without the script, under reduced motion, or opened in a new tab by hand, they just open.
 */
export function LinkFlight() {
  const still = useStill();
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const land = useRef<() => void>(undefined);
  const [stop, setStop] = useState<Stop>("email");
  const [stuck, setStuck] = useState(false); // no email app came up

  useEffect(() => {
    if (still) return;
    const cover = dialog.current!;
    let away = false; // the visitor is in the other app or on the other page
    let timer = 0;

    const close = () => cover.close();
    const left = () => (away = true);
    const wheel = (e: Event) => {
      e.preventDefault();
      e.stopPropagation(); // or the smooth scroll moves the page underneath
    };

    const arrive = (link: HTMLAnchorElement, to: Stop) => {
      if (to === "download") {
        link.click(); // the cover is open, so this one goes straight through
        return close();
      }
      if (link.target === "_blank") {
        const tab = window.open(link.href);
        if (tab) {
          tab.opener = null;
          return close();
        }
      }
      // Here for the email app and the résumé, and where a new tab this long after the tap is blocked (Safari).
      away = false;
      location.href = link.href;
      timer = window.setTimeout(() => (to === "email" && !away ? setStuck(true) : close()), PATIENCE);
    };

    const onClick = (e: MouseEvent) => {
      if (cover.open || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest?.<HTMLAnchorElement>("a[href]");
      const to = link && stopOf(link);
      if (!to) return;
      e.preventDefault();
      setStop(to);
      setStuck(false);
      cover.showModal();
      const box = link.getBoundingClientRect();
      // The keyboard's click has no place of its own.
      const [x, y] = e.detail ? [e.clientX, e.clientY] : [box.x + box.width / 2, box.y + box.height / 2];
      const end = flyThrough(canvas.current!, to, x, y, () => arrive(link, to));
      land.current = () => {
        clearTimeout(timer);
        end();
      };
    };

    document.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", left);
    addEventListener("blur", left);
    addEventListener("pagehide", close); // the way back must not find the cover
    cover.addEventListener("wheel", wheel, { passive: false });
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", left);
      removeEventListener("blur", left);
      removeEventListener("pagehide", close);
      cover.removeEventListener("wheel", wheel);
      land.current?.();
      close();
    };
  }, [still]);

  return (
    <dialog
      ref={dialog}
      aria-label={flight.opening[stop]}
      onClose={() => land.current?.()}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none touch-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
    >
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
      {stuck && (
        <div className="absolute inset-0 grid content-center justify-items-center gap-6 bg-background p-6 text-center text-foreground">
          <p className="font-name text-4xl leading-none font-bold tracking-[-0.045em] text-balance">{flight.stuck}</p>
          <p className="text-lg break-all select-text">{site.email}</p>
          <div className="flex w-full max-w-sm flex-col gap-3">
            <a
              href={mailto}
              ref={(link) => link?.focus()}
              onClick={() => setTimeout(() => dialog.current?.close(), PATIENCE)}
              className="flex min-h-12 items-center justify-center bg-foreground px-6 font-semibold text-background"
            >
              {flight.open}
            </a>
            <button type="button" onClick={() => dialog.current?.close()} className="min-h-12 font-semibold underline underline-offset-4">
              {flight.back}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
