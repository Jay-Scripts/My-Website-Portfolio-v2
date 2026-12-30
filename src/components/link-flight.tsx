"use client";

import { useEffect, useRef, useState } from "react";
import { flyThrough, INK, PAPER, type Stop } from "@/components/tunnel";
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
  const trip = useRef<ReturnType<typeof flyThrough>>(undefined);
  const [stop, setStop] = useState<Stop>("email");
  const [stuck, setStuck] = useState(false); // no email app came up

  /** The cover shrinks back into the link it came from. */
  const leave = () => {
    setStuck(false);
    trip.current?.leave(() => dialog.current?.close());
  };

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
        return leave();
      }
      if (link.target === "_blank") {
        const tab = window.open(link.href);
        if (tab) {
          tab.opener = null;
          return leave(); // seen on the way back, if the new tab hides this one
        }
      }
      // Here for the email app and the résumé, and where a new tab this long after the tap is blocked (Safari).
      away = false;
      location.href = link.href;
      timer = window.setTimeout(() => (to === "email" && !away ? setStuck(true) : leave()), PATIENCE);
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
      trip.current = flyThrough(canvas.current!, to, x, y, () => arrive(link, to));
    };

    const onClose = () => {
      clearTimeout(timer);
      trip.current?.stop();
    };
    // Escape, or the phone's back gesture.
    const cancel = (e: Event) => {
      e.preventDefault();
      clearTimeout(timer);
      leave();
    };

    cover.addEventListener("close", onClose);
    cover.addEventListener("cancel", cancel);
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
      cover.removeEventListener("close", onClose);
      cover.removeEventListener("cancel", cancel);
      onClose();
      close();
    };
  }, [still]);

  return (
    <dialog
      ref={dialog}
      aria-label={flight.opening[stop]}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none touch-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
    >
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
      {stuck && (
        // On the paper the flight ended in.
        <div
          className="absolute inset-0 grid content-center justify-items-center gap-6 p-6 text-center animate-in duration-300 fade-in"
          style={{ color: INK }}
        >
          <p className="font-name text-4xl leading-none font-bold tracking-[-0.045em] text-balance">{flight.stuck}</p>
          <p className="text-lg break-all select-text">{site.email}</p>
          <div className="flex w-full max-w-sm flex-col gap-3">
            <a
              href={mailto}
              ref={(link) => link?.focus()}
              onClick={() => setTimeout(leave, PATIENCE)}
              className="flex min-h-12 items-center justify-center px-6 font-semibold"
              style={{ background: INK, color: PAPER }}
            >
              {flight.open}
            </a>
            <button type="button" onClick={leave} className="min-h-12 font-semibold underline underline-offset-4">
              {flight.back}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
