"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Button } from "@/components/ui/button";
import { useStill } from "@/lib/use-still";
import { cn } from "@/lib/utils";

type Item = { label: string; id: string };
type Props = {
  /** One group of links per bar of the burger, from the top. */
  groups: Item[][];
  current?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (id: string) => void;
};
type Move = [el: Element, frames: Keyframe[] | PropertyIndexedKeyframes | null, delay: number, duration: number, easing?: string];

const OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
const TRAVEL = "cubic-bezier(0.65, 0, 0.2, 1)";

/** The burger's bars leave the button, fall to the thumb as lines and open into the blocks of the menu. */
function opening(burger: Element, popup: Element, scrim: Element): Move[] {
  const bars = [...burger.querySelectorAll("[data-bar]")];
  const blocks = [...popup.querySelectorAll("[data-block]")];
  return [
    [scrim, { opacity: [0, 0.42] }, 0, 420, "ease-out"],
    // The blocks stand in for the bars from the first frame to the last.
    ...bars.map((bar): Move => [bar, { opacity: [0, 0] }, 0, 1]),
    ...[...popup.querySelectorAll("[data-cross]")].map((line, i): Move => {
      const turn = `rotate(${i ? -45 : 45}deg)`;
      return [line, { transform: [`${turn} scaleX(0)`, turn] }, 260 + i * 70, 420, OUT];
    }),
    ...blocks.flatMap((block, i): Move[] => {
      const from = bars[i].getBoundingClientRect();
      const to = block.getBoundingClientRect();
      const delay = (blocks.length - 1 - i) * 70;
      return [
        [
          block.querySelector("[data-ground]")!,
          [
            {
              transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
              easing: TRAVEL,
            },
            { transform: `translate(0px, ${to.height / 2 - 2}px) scale(1, ${4 / to.height})`, easing: OUT },
            { transform: "none" },
          ],
          delay,
          860,
        ],
        ...[...block.querySelectorAll("a")].map((a, j): Move => [
          a,
          { transform: ["translateY(18px)", "none"], opacity: [0, 1] },
          delay + 500 + j * 45,
          420,
          OUT,
        ]),
      ];
    }),
  ];
}

function Blocks({ groups, current, open, onOpenChange, onPick, burger }: Props & { burger: RefObject<HTMLElement | null> }) {
  const still = useStill();
  const popup = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const moves = useRef<Animation[]>([]);

  // Closing is the opening run backwards, so a tap halfway turns it round where it is.
  useLayoutEffect(() => {
    if (!moves.current.some((m) => m.playState === "running")) {
      // Measured again each time: the phone may have been turned since.
      moves.current.forEach((m) => m.cancel());
      const list = opening(burger.current!, popup.current!, scrim.current!);
      const total = Math.max(...list.map(([, , delay, duration]) => delay + duration));
      // The last, empty one is on the popup itself: base-ui keeps the menu mounted until it ends.
      moves.current = [...list, [popup.current!, null, 0, total] as Move].map(([el, frames, delay, duration, easing]) => {
        const move = el.animate(frames, { delay, duration, easing, endDelay: total - delay - duration, fill: "both" });
        move.pause();
        return move;
      });
    }
    moves.current.forEach((m) => {
      m.playbackRate = open ? 1 : -1.4;
      m.play();
      if (still) m.finish();
    });
  }, [open, still, burger]);

  useEffect(() => () => moves.current.forEach((m) => m.cancel()), []);

  return (
    <>
      {/* Takes taps on the whole page, but darkens only what is below the header. */}
      <Dialog.Backdrop className="fixed inset-0 z-50 lg:hidden">
        <div ref={scrim} className="absolute inset-x-0 top-16 bottom-0 bg-black opacity-0 pointer-events-none" />
      </Dialog.Backdrop>
      <Dialog.Popup ref={popup} className="pointer-events-none fixed inset-0 z-50 outline-none lg:hidden">
        <Dialog.Title className="sr-only">Menu</Dialog.Title>
        {/* Exactly over the burger, which the open dialog keeps out of reach. */}
        <div className="wrap flex h-16 items-center justify-end">
          <Button
            variant="ghost"
            size="icon"
            className="pointer-events-auto relative size-11 text-foreground hover:bg-transparent dark:hover:bg-transparent"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => onOpenChange(!open)}
          >
            <span data-cross className="absolute h-0.5 w-5.5 bg-current" />
            <span data-cross className="absolute h-0.5 w-5.5 bg-current" />
          </Button>
        </div>
        <nav aria-label="Mobile" className="pointer-events-auto absolute inset-x-0 bottom-0 grid gap-0.5 text-background">
          {groups.map((group) => (
            <div key={group[0].id} data-block className="relative">
              <div
                data-ground
                className={cn("absolute inset-0 origin-top-left", group.some((n) => n.id === current) ? "bg-signal" : "bg-foreground")}
              />
              {/* On a phone held sideways each block is one row. */}
              <ul className="wrap relative py-1 [@media(max-height:32rem)]:flex [@media(max-height:32rem)]:gap-8">
                {group.map((n) => (
                  <li key={n.id}>
                    <a
                      href={`#${n.id}`}
                      aria-current={n.id === current ? "location" : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        onPick(n.id);
                      }}
                      className="flex h-14 items-center text-3xl font-semibold tracking-[-0.03em] decoration-3 underline-offset-8 outline-offset-[-4px] outline-current focus-visible:outline-2 aria-[current]:underline [@media(max-height:32rem)]:text-2xl"
                    >
                      {n.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </Dialog.Popup>
    </>
  );
}

/** The menu below `lg`. The burger's orange bar is the part of the page on screen; its three bars become the menu. */
export function PhoneMenu({ onClosed, ...props }: Props & { onClosed: () => void }) {
  const burger = useRef<HTMLButtonElement>(null);
  return (
    <Dialog.Root open={props.open} onOpenChange={props.onOpenChange} onOpenChangeComplete={(isOpen) => !isOpen && onClosed()}>
      <Dialog.Trigger
        ref={burger}
        aria-label="Open menu"
        render={<Button variant="ghost" size="icon" className="size-11 flex-col gap-1 hover:bg-transparent aria-expanded:bg-transparent lg:hidden dark:hover:bg-transparent" />}
      >
        {props.groups.map((group) => (
          <span
            key={group[0].id}
            data-bar
            className={cn("h-0.5 w-5", group.some((n) => n.id === props.current) ? "bg-signal" : "bg-current")}
          />
        ))}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Blocks {...props} burger={burger} />
      </Dialog.Portal>
    </Dialog.Root>
  );
}
