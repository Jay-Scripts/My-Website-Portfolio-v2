"use client";

import { useRef, type ComponentType, type PointerEvent } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "motion/react";
import { FileText, Mail, Repeat, ShieldCheck, SquareCode, Terminal, Webhook, Workflow } from "lucide-react";
import {
  siAndroidstudio,
  siChartdotjs,
  siClaude,
  siCss,
  siEslint,
  siExpo,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siPaypal,
  siPhp,
  siPostgresql,
  siPrettier,
  siReact,
  siResend,
  siShadcnui,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVercel,
  siVitest,
  siXendit,
  type SimpleIcon,
} from "simple-icons";

type Mark = SimpleIcon | ComponentType<{ className?: string }>;

// Brand logo per skill; a line icon where the brand isn't in simple-icons or the skill has no brand.
const marks: Record<string, Mark[]> = {
  TypeScript: [siTypescript],
  JavaScript: [siJavascript],
  React: [siReact],
  "Next.js": [siNextdotjs],
  "Expo React Native": [siExpo],
  "Tailwind CSS": [siTailwindcss],
  "shadcn/ui": [siShadcnui],
  "HTML & CSS": [siHtml5, siCss],
  "Chart.js & Recharts": [siChartdotjs],
  "Node.js": [siNodedotjs],
  PHP: [siPhp],
  "REST APIs": [Webhook],
  "Supabase Auth": [siSupabase],
  "Role-based access": [ShieldCheck],
  "PayPal & Xendit": [siPaypal, siXendit],
  "Resend & PHPMailer": [siResend, Mail],
  Dompdf: [FileText],
  PostgreSQL: [siPostgresql],
  Supabase: [siSupabase],
  MySQL: [siMysql],
  "Schema design": [Workflow],
  "Git & GitHub": [siGit, siGithub],
  "VS Code": [SquareCode],
  Vercel: [siVercel],
  "Vitest & Playwright": [siVitest],
  "ESLint & Prettier": [siEslint, siPrettier],
  "Android Studio": [siAndroidstudio],
  "Claude Code": [siClaude],
  Codex: [Terminal],
  "Agile sprints": [Repeat],
};

function Logo({ mark }: { mark: Mark }) {
  if ("path" in mark)
    return (
      <svg viewBox="0 0 24 24" aria-hidden className="size-4 shrink-0 fill-current">
        <path d={mark.path} />
      </svg>
    );
  const Icon = mark;
  return <Icon className="size-4 shrink-0" />;
}

// Layers land bottom first (the stack is built from the ground up), then their tiles flip in.
const slab: Variants = {
  hidden: { opacity: 0, z: -520, y: 140, rotateX: -65 },
  shown: (delay: number) => ({
    opacity: 1,
    z: 0,
    y: 0,
    rotateX: 0,
    transition: { type: "spring", stiffness: 70, damping: 14, delay },
  }),
};
const tile: Variants = {
  hidden: { opacity: 0, rotateY: -90, scale: 0.6 },
  shown: (delay: number) => ({
    opacity: 1,
    rotateY: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 260, damping: 18, delay },
  }),
};

export function StackTower({ groups }: { groups: { group: string; items: string[] }[] }) {
  const still = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });

  // Pointer tilt around a fixed three-quarter view; mouse only, the tower reads fine without it.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useSpring(useTransform(py, (v) => 12 - v * 16), { stiffness: 120, damping: 20 });
  const rotateY = useSpring(useTransform(px, (v) => -9 + v * 22), { stiffness: 120, damping: 20 });
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (still || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const rest = () => {
    px.set(0);
    py.set(0);
  };

  const last = groups.length - 1;
  return (
    <div ref={ref} onPointerMove={tilt} onPointerLeave={rest} className="mt-12 [perspective:1400px]">
      <motion.div
        initial={still ? "shown" : "hidden"}
        whileInView="shown"
        viewport={{ once: true, amount: 0.25 }}
        style={still ? undefined : { rotateX, rotateY }}
        className="relative pl-6 transform-3d sm:pl-8"
      >
        {/* The request path: a signal runs up from the tools to the screen, over and over. */}
        <span aria-hidden className="absolute inset-y-2 left-1 w-px overflow-hidden bg-border sm:left-2">
          {!still && (
            <motion.span
              className="absolute inset-0"
              initial={{ y: "100%" }}
              animate={inView ? { y: ["100%", "-30%"] } : { y: "100%" }}
              transition={
                inView ? { duration: 2.2, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.8, delay: 1.6 } : { duration: 0 }
              }
            >
              <span className="block h-[30%] bg-linear-to-b from-signal to-transparent" />
            </motion.span>
          )}
        </span>

        <dl className="grid gap-4 transform-3d sm:gap-5">
          {groups.map((g, i) => {
            const delay = (last - i) * 0.22;
            return (
              <motion.div
                key={g.group}
                custom={delay}
                variants={slab}
                whileHover={still ? undefined : { z: 36 }}
                className="relative rounded-lg border bg-card p-4 shadow-[0_12px_0_-2px_color-mix(in_oklab,var(--signal)_28%,var(--card))] transform-3d sm:p-5"
              >
                <dt className="mb-4 flex items-baseline justify-between font-mono text-xs tracking-[0.15em] uppercase">
                  <span className="text-signal">{g.group}</span>
                  {/* Node where the request path meets the layer. */}
                  <span
                    aria-hidden
                    className="absolute top-1/2 -left-[1.4rem] size-2.5 -translate-y-1/2 rounded-full border-2 border-signal bg-background sm:-left-[1.85rem]"
                  />
                  <span aria-hidden className="text-muted-foreground">
                    L{last - i + 1} · {g.items.length}
                  </span>
                </dt>
                <dd className="transform-3d">
                  <ul className="flex flex-wrap gap-2 transform-3d">
                    {g.items.map((item, j) => (
                      <motion.li
                        key={item}
                        custom={delay + 0.45 + j * 0.05}
                        variants={tile}
                        className="inline-flex items-center gap-2 rounded-md border bg-background px-3 py-2 text-sm transition-colors hover:border-signal hover:text-signal"
                      >
                        {marks[item]?.map((m, k) => <Logo key={k} mark={m} />)}
                        {item}
                      </motion.li>
                    ))}
                  </ul>
                </dd>
              </motion.div>
            );
          })}
        </dl>
      </motion.div>
    </div>
  );
}
