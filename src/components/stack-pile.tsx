"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import {
  siAndroidstudio,
  siChartdotjs,
  siClaude,
  siEslint,
  siExpo,
  siGithub,
  siHtml5,
  siJavascript,
  siNextdotjs,
  siNodedotjs,
  siPaypal,
  siPhp,
  siPostgresql,
  siReact,
  siResend,
  siShadcnui,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVercel,
  siVitest,
  type SimpleIcon,
} from "simple-icons";
import { coverSrc, type Tool } from "@/content";
import { useStill } from "@/lib/use-still";

// The brand mark stamped on a spine, like a publisher's. A tool without one just has its name.
const marks: Record<string, SimpleIcon> = {
  TypeScript: siTypescript,
  JavaScript: siJavascript,
  React: siReact,
  "Next.js": siNextdotjs,
  "Expo React Native": siExpo,
  "Tailwind CSS": siTailwindcss,
  "shadcn/ui": siShadcnui,
  "HTML & CSS": siHtml5,
  "Chart.js & Recharts": siChartdotjs,
  "Node.js": siNodedotjs,
  PHP: siPhp,
  "Supabase Auth": siSupabase,
  "PayPal & Xendit": siPaypal,
  "Resend & PHPMailer": siResend,
  PostgreSQL: siPostgresql,
  Supabase: siSupabase,
  "Git & GitHub": siGithub,
  Vercel: siVercel,
  "Vitest & Playwright": siVitest,
  "ESLint & Prettier": siEslint,
  "Android Studio": siAndroidstudio,
  "Claude Code": siClaude,
};

const lettering = [
  "font-serif italic",
  "font-bold",
  "font-serif font-semibold",
  "font-medium",
];

const turns = [17, 7, -7, -17]; // each pile faces the middle of the table
const names = new Intl.ListFormat("en-GB"); // "a, b and c"

/** How a book lies on its pile: whole numbers from its place, so server and browser agree. */
function lie(n: number, used: number, fromBottom: number, pile: number) {
  const width = 86 + ((n * 5 + 2) % 15);
  return {
    "--used": used,
    "--w": `${width}%`,
    "--x": `${(n * 3 + 1) % (101 - width)}%`,
    "--r": `${((n * 7 + 3) % 15) - 7}deg`,
    "--i": fromBottom,
    "--pile": pile,
  } as CSSProperties;
}

function Note({ tool: { name, used } }: { tool: Tool }) {
  return (
    <div className="flex items-center gap-5">
      {used[0] && (
        <Image src={coverSrc(used[0].slug)} alt="" width={128} height={88} className="w-28 shrink-0 rounded-sm sm:w-32 lg:w-24" />
      )}
      <p className="max-w-[60ch] lg:text-lg">
        <strong>{name}</strong>{" "}
        {used.length ? `is in ${names.format(used.map((p) => p.title))}.` : "is part of how I work, not tied to one project."}
      </p>
    </div>
  );
}

/**
 * The stack as four piles of books on a table: the more projects a tool is in, the thicker its spine. Pointing at a book
 * slides it out and says where it was used. The books drop into place once, when a pile reaches the middle of the screen.
 */
export function StackPile({ groups }: { groups: { group: string; tools: Tool[] }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useStill();
  // Thickest book at the bottom.
  const piles = groups.map((g) => ({ ...g, tools: g.tools.toSorted((a, b) => a.used.length - b.used.length) }));
  const [picked, setPicked] = useState(piles.map((p) => p.tools.at(-1)!));
  const [last, setLast] = useState(0);

  useEffect(() => {
    if (still) return;
    const root = ref.current!;
    root.setAttribute("data-armed", "");
    const seen = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          seen.unobserve(target);
          target.setAttribute("data-in", "");
        }
      },
      { rootMargin: "0px 0px -50% 0px" }
    );
    root.querySelectorAll("[data-pile]").forEach((pile) => seen.observe(pile));
    return () => {
      seen.disconnect();
      root.removeAttribute("data-armed");
    };
  }, [still]);

  return (
    <div ref={ref} className="lg:mt-auto">
      <div className="wrap grid gap-y-16 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-5">
        {piles.map(({ group, tools }, p) => {
          const pick = (tool: Tool) => {
            setPicked((all) => all.map((t, i) => (i === p ? tool : t)));
            setLast(p);
          };
          const before = piles.slice(0, p).reduce((n, x) => n + x.tools.length, 0);
          return (
            <section
              key={group}
              data-pile
              aria-labelledby={`stack-${group}`}
              className="relative flex flex-col justify-end max-lg:overflow-y-clip"
            >
              <h3
                id={`stack-${group}`}
                className="mb-9 font-serif text-3xl leading-none italic lg:absolute lg:inset-x-0 lg:bottom-[1svh] lg:z-1 lg:mb-0 lg:text-center lg:text-[clamp(1.75rem,4.2svh,2.25rem)] lg:text-primary-foreground"
              >
                {group}
              </h3>
              <div className="relative z-1 perspective-[1500px] perspective-origin-top">
                <ul className="pile" style={{ "--turn": `${turns[p]}deg` } as CSSProperties}>
                  {tools.map((tool, i) => {
                    const mark = marks[tool.name];
                    return (
                      <li
                        key={tool.name}
                        className="book"
                        data-cloth={(i * 3 + p * 2) % 8}
                        style={lie(before + i, tool.used.length, tools.length - 1 - i, p)}
                      >
                        <span aria-hidden className="book-top" />
                        <span aria-hidden className="book-pages -left-(--half) -rotate-y-90" />
                        <span aria-hidden className="book-pages left-[calc(100%-var(--half))] rotate-y-90" />
                        {/* data-plain: the book answers the pointer itself, without the cursor's corners. */}
                        <button
                          type="button"
                          data-plain
                          aria-pressed={picked[p] === tool}
                          onMouseEnter={() => pick(tool)}
                          onFocus={() => pick(tool)}
                          onClick={() => pick(tool)}
                          className={`book-spine ${lettering[(i * 3 + p) % 4]}`}
                        >
                          {tool.name}
                          {mark && (
                            <svg viewBox="0 0 24 24" aria-hidden className="ml-auto size-[1.05em] shrink-0 fill-current">
                              <path d={mark.path} />
                            </svg>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
              {/* The table. Below lg every pile has its own, with its own note. */}
              <div aria-live="polite" className="table-top -mt-14 flex min-h-64 items-center pt-28 pb-6 sm:max-lg:pr-6 lg:min-h-[max(9rem,19svh)] lg:py-0">
                <div className="relative z-1 lg:hidden">
                  <Note tool={picked[p]} />
                </div>
              </div>
            </section>
          );
        })}
      </div>
      <div aria-live="polite" className="hidden bg-primary py-[1.6svh] text-primary-foreground lg:block">
        <div className="wrap flex min-h-17 items-center">
          <Note tool={picked[last]} />
        </div>
      </div>
    </div>
  );
}
