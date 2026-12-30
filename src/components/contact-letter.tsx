"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { logoStroke } from "@/components/logo";
import { contact, site } from "@/content";
import { useStill } from "@/lib/use-still";

const ease = "cubic-bezier(0.2, 0.8, 0.2, 1)";
/** Down behind the envelope's front, where the stage cuts it off. */
const inside = (sheet: HTMLElement) => `translateY(${sheet.offsetHeight + 30}px)`;

function Copy({ label, text, className }: { label: string; text: () => string | undefined; className?: string }) {
  const [said, setSaid] = useState("");
  const copy = async () => {
    const value = text();
    if (!value) return;
    setSaid(await navigator.clipboard.writeText(value).then(() => "Copied", () => "Copying was blocked"));
    setTimeout(() => setSaid(""), 1800);
  };
  return (
    <button type="button" onClick={copy} className={className}>
      <span aria-live="polite">{said || label}</span>
    </button>
  );
}

/**
 * A half-written letter in a manila envelope. It rises out once the section is reached; sending puts it back in, opens the
 * visitor's own email app with the letter filled in (the site has no server), and the envelope flies off.
 */
export function ContactLetter() {
  const still = useStill();
  const stage = useRef<HTMLDivElement>(null);
  const flap = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLFormElement>(null);
  const busy = useRef(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (still) return;
    const form = sheet.current!;
    const rise = form.animate([{ transform: inside(form) }, { transform: "none" }], { duration: 900, easing: ease, fill: "backwards" });
    rise.pause();
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        rise.play();
        seen.disconnect();
      },
      { rootMargin: "0px 0px -50% 0px" }
    );
    // The whole block, not the envelope: on a short phone a link to #contact stops with the envelope still below the middle.
    seen.observe(stage.current!.parentElement!);
    return () => {
      seen.disconnect();
      rise.cancel();
    };
  }, [still]);

  const letter = () => {
    const data = new FormData(sheet.current!);
    const [name, company, role, ask] = ["name", "company", "role", "ask"].map((k) => String(data.get(k)).trim());
    return {
      subject: `${role} at ${company}`,
      body: `Hi Cornelio,\r\n\r\nI'm ${name} from ${company}. We're hiring a ${role} and I'd like to ${ask}.\r\n\r\n${name}`,
    };
  };

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (busy.current) return;
    busy.current = true;
    const { subject, body } = letter();
    const open = () => {
      location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setSent(true);
    };
    if (still) {
      open();
      busy.current = false;
      return;
    }

    const form = sheet.current!;
    const move = (el: HTMLElement, frames: Keyframe[], duration: number, easing: string) =>
      el.animate(frames, { duration, easing, fill: "forwards" });
    try {
      const down = move(form, [{ transform: "none" }, { transform: inside(form) }], 600, "cubic-bezier(0.5, 0, 0.3, 1)");
      await down.finished;
      // Now, not after the flight: Safari only lets a click open the email app for about a second.
      open();
      const fold = move(flap.current!, [{ transform: "none" }, { transform: "scaleY(0)" }], 220, ease);
      await fold.finished;
      const fly = move(
        stage.current!,
        [
          { transform: "none" },
          { transform: "translate(-3%, 3%) rotate(-3deg)", offset: 0.28 },
          { transform: "translate(110vw, -60vh) rotate(16deg)" },
        ],
        800,
        "cubic-bezier(0.6, 0, 0.7, 0.4)"
      );
      await fly.finished;
      await new Promise((r) => setTimeout(r, 900));
      const back = form.animate([{ transform: inside(form) }, { transform: "none" }], { duration: 900, easing: ease });
      [down, fold, fly].forEach((a) => a.cancel());
      await back.finished;
    } finally {
      busy.current = false;
    }
  };

  return (
    // Phones first: the letter right under the headline, the other links below it. On desktop both stand left of the envelope.
    <div className="grid gap-x-14 gap-y-6 lg:grid-cols-[4.4fr_7.6fr] lg:gap-y-5">
      <div className="grid gap-3 lg:gap-5 lg:self-end">
        <h2 id="contact-title" className="font-name text-[clamp(2.1rem,4.4vw,4rem)] leading-[0.98] font-bold tracking-[-0.045em] text-balance">
          {contact.title}
        </h2>
        <p className="max-w-[34ch] text-lg text-muted-foreground lg:text-xl">{contact.text}</p>
      </div>

      <div ref={stage} className="letter-stage lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
        <div ref={flap} className="letter-flap" />
        <form ref={sheet} onSubmit={send} className="letter-sheet">
          <p>
            Hi Cornelio, I&apos;m{" "}
            <input name="name" aria-label="Your name" placeholder="your name" autoComplete="name" autoCapitalize="words" enterKeyHint="next" pattern=".*\S.*" required /> from{" "}
            <input name="company" aria-label="Your company" placeholder="your company" autoComplete="organization" autoCapitalize="words" enterKeyHint="next" pattern=".*\S.*" required />.
            We&apos;re hiring a <input name="role" aria-label="The role" defaultValue={contact.role} enterKeyHint="send" pattern=".*\S.*" required /> and I&apos;d
            like to{" "}
            <select name="ask" aria-label="What you would like to do">
              {contact.asks.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
            .
          </p>
          <div className="mt-3 flex flex-col gap-x-5 gap-y-1 sm:flex-row sm:items-center lg:mt-4">
            <button className="letter-send">Write the email</button>
            <Copy
              label="Copy the letter"
              text={() => (sheet.current!.reportValidity() ? letter().body : undefined)}
              className="min-h-11 font-medium underline underline-offset-[5px]"
            />
          </div>
        </form>

        <div className="letter-front">
          <svg aria-hidden viewBox="0 0 190 70" fill="none" stroke="currentColor" strokeWidth="2" className="letter-mark">
            <circle cx="36" cy="35" r="31" />
            <circle cx="36" cy="35" r="21" strokeWidth="1.2" />
            <text x="36" y="39" textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor" stroke="none">
              Manila
            </text>
            <path d="M70 18q10-7 20 0t20 0 20 0 20 0 20 0M73 30q10-7 20 0t20 0 20 0 20 0 20 0M73 42q10-7 20 0t20 0 20 0 20 0 20 0M70 54q10-7 20 0t20 0 20 0 20 0 20 0" />
          </svg>
          <div aria-hidden className="letter-stamp">
            <svg viewBox="0 0 64 64" fill="currentColor">
              <path d={logoStroke} />
            </svg>
          </div>
          <address className="leading-snug not-italic">
            <span className="block font-semibold">{site.name}</span>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </address>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:gap-5 lg:self-start">
        <p role="status" className="font-medium empty:hidden lg:order-last">
          {sent && contact.sent}
        </p>
        <ul className="letter-links grid grid-cols-[auto_1fr] gap-x-10 sm:flex sm:flex-wrap sm:gap-x-6">
          <li>
            <a href={site.resume} download>
              Download résumé
            </a>
          </li>
          {site.links.map((l) => (
            <li key={l.href}>
              <a href={l.href} target="_blank" rel="me noreferrer">
                {l.label}
              </a>
            </li>
          ))}
          <li>
            <Copy label="Copy email" text={() => site.email} />
          </li>
        </ul>
      </div>
    </div>
  );
}
