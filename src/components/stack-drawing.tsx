"use client";

import type { ComponentType } from "react";
import { motion, type Variants } from "motion/react";
import { useStill } from "@/lib/use-still";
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
      <svg viewBox="0 0 24 24" aria-hidden className="size-5 shrink-0 fill-current lg:size-6">
        <path d={mark.path} />
      </svg>
    );
  const Icon = mark;
  return <Icon className="size-5 shrink-0 text-signal lg:size-6" />;
}

const ease = [0.16, 1, 0.3, 1] as const;

// Plates lift off the base one by one (custom = [delay, lift as % of the plate]), then hold still.
const plate: Variants = {
  hidden: ([, lift]: number[]) => ({ opacity: 0, y: `${lift}%` }),
  shown: ([delay]: number[]) => ({ opacity: 1, y: 0, transition: { duration: 1.2, ease, delay } }),
};
const rise: Variants = {
  hidden: { opacity: 0, y: 10 },
  shown: (delay: number) => ({ opacity: 1, y: 0, transition: { duration: 0.6, ease, delay } }),
};
const drawX: Variants = {
  hidden: { scaleX: 0 },
  shown: (delay: number) => ({ scaleX: 1, transition: { duration: 0.7, ease, delay } }),
};
const drawY: Variants = {
  hidden: { scaleY: 0 },
  shown: { scaleY: 1, transition: { duration: 1, ease, delay: 2.2 } },
};

// Geometry: --p is a plate's side, --s the gap between plate centres. A plate turned
// rotateX(60deg) rotateZ(-45deg) is a diamond 1.4142p wide and 0.7071p tall.
const guide = "absolute border-l border-dashed border-foreground/35";

/**
 * The stack as an exploded axonometric drawing: tools at the base, the screen on top.
 * The drawing is decoration; the list beside it carries the content.
 */
export function StackDrawing({ groups }: { groups: { group: string; items: string[] }[] }) {
  const still = useStill();
  const last = groups.length - 1;
  // Plates are painted bottom first so each upper plate overlaps the one below.
  const plates = groups.map((g, i) => ({ g, i, k: last - i })).reverse();
  const delayOf = (k: number) => 0.2 + k * 0.38;

  return (
    <motion.div
      key={String(still)}
      initial={still ? "shown" : "hidden"}
      whileInView="shown"
      viewport={{ once: true, amount: 0.3 }}
      className="grid gap-12 [--p:200px] [--s:100px] lg:grid-cols-12 lg:[--p:240px] lg:[--s:120px]"
    >
      <div aria-hidden className="relative lg:col-span-5">
        <div className="relative mx-auto h-[calc(var(--s)*3+var(--p)*0.7071+12px)] w-[calc(var(--p)*1.4142)] lg:mx-0">
          <motion.span variants={drawY} className={`${guide} top-[calc(var(--p)*0.3536)] left-0 h-[calc(var(--s)*3)] origin-top`} />
          <motion.span variants={drawY} className={`${guide} top-[calc(var(--p)*0.3536)] right-0 h-[calc(var(--s)*3)] origin-top`} />
          <motion.span variants={drawY} className={`${guide} top-[calc(var(--p)*0.7071)] left-1/2 h-[calc(var(--s)*3)] origin-top`} />

          {plates.map(({ g, i, k }) => (
            <motion.div
              key={g.group}
              custom={[delayOf(k), k === 0 ? 20 : k * 50]}
              variants={plate}
              className="absolute left-[calc(var(--p)*0.2071)] size-(--p)"
              style={{ top: `calc(var(--s) * ${i} - var(--p) * 0.1464)` }}
            >
              <div className="grid size-full rotate-x-60 -rotate-z-45 grid-cols-3 gap-2 border-[1.5px] border-foreground bg-card p-3.5 shadow-[-9px_9px_0_var(--foreground)] lg:p-4 dark:shadow-[-9px_9px_0_var(--muted-foreground)]">
                {g.items.map((item, j) => (
                  <motion.span
                    key={item}
                    custom={delayOf(k) + 0.6 + j * 0.05}
                    variants={rise}
                    className="flex items-center justify-center gap-1 rounded-sm border bg-background"
                  >
                    {marks[item]?.map((m, n) => <Logo key={n} mark={m} />)}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Leader lines from each plate's right corner across the gap to its label. */}
        {groups.map((g, i) => (
          <motion.span
            key={g.group}
            custom={delayOf(last - i) + 0.9}
            variants={drawX}
            className="absolute -right-8 left-[calc(var(--p)*1.4142)] hidden h-px origin-left bg-foreground lg:block"
            style={{ top: `calc(var(--p) * 0.3536 + var(--s) * ${i})` }}
          >
            <span className="absolute -top-1 -left-1 size-2 rounded-full bg-signal" />
          </motion.span>
        ))}
      </div>

      <dl className="grid gap-8 lg:col-span-7 lg:gap-0 lg:pt-[calc(var(--p)*0.3536-var(--s)/2)]">
        {groups.map((g, i) => (
          <motion.div
            key={g.group}
            custom={delayOf(last - i) + 1.1}
            variants={rise}
            className="lg:flex lg:h-(--s) lg:flex-col lg:justify-center"
          >
            <dt className="mb-2 font-mono text-xs tracking-[0.15em] text-signal uppercase">
              L{last - i + 1} — {g.group}
            </dt>
            <dd>
              <ul className="flex flex-wrap gap-x-5 gap-y-1">
                {g.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </dd>
          </motion.div>
        ))}
      </dl>
    </motion.div>
  );
}
