import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Hero } from "@/components/hero";
import { ProjectShowcase } from "@/components/project-showcase";
import { ResponsivePlayground } from "@/components/responsive-playground";
import { SiteHeader } from "@/components/site-header";
import { StackDrawing } from "@/components/stack-drawing";
import { WorkReveal } from "@/components/work-reveal";
import { about, certificates, experience, journey, practices, projects, site } from "@/content";
import { cn } from "@/lib/utils";

/** Text split into words, so WorkReveal can find where its lines break. */
function Words({ text }: { text: string }) {
  return text.split(" ").map((w, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="word">{w}</span>
    </Fragment>
  ));
}

function SectionHead({ id, title }: { id: string; title: ReactNode }) {
  return (
    <header className="mb-10 border-b pb-5 sm:mb-14">
      <h2 id={id} className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl md:text-5xl">
        {title}
      </h2>
    </header>
  );
}

const certCount = certificates.reduce((n, g) => n + g.items.length, 0);

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main id="main" className="overflow-x-clip">
        <Hero />

        <section id="work" aria-labelledby="work-title" className="wrap py-20 sm:py-32">
          <div data-reveal className="relative">
            <SectionHead id="work-title" title={<Words text="Selected work" />} />
          </div>
          <WorkReveal />
          <ol>
            {projects.map((p) => (
              <li key={p.title} className="border-b">
                <article data-reveal className="group relative grid gap-6 py-8 transition-colors sm:py-10 md:grid-cols-12 md:px-4 md:hover:bg-card">
                  <p aria-hidden className="font-mono text-xs text-muted-foreground md:col-span-1">
                    <Words text={p.year} />
                  </p>

                  <div className="md:col-span-6">
                    <p className="mb-2 font-mono text-xs tracking-[0.15em] text-muted-foreground uppercase">
                      <Words text={p.kind} />
                    </p>
                    <h3 className="flex items-start gap-3 text-2xl font-semibold tracking-[-0.02em] md:text-4xl">
                      {p.href ? (
                        // The title link stretches over the whole row, so the row is one tap target.
                        <a href={p.href} target="_blank" rel="noreferrer" className="after:absolute after:inset-0">
                          <Words text={p.title} />
                        </a>
                      ) : (
                        <span>
                          <Words text={p.title} />
                        </span>
                      )}
                      {p.href && (
                        <ArrowUpRight
                          aria-hidden
                          data-tag
                          className="mt-1 size-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-signal md:size-6"
                        />
                      )}
                    </h3>
                    <p className="mt-4 max-w-xl text-muted-foreground">
                      <Words text={p.problem} />
                    </p>
                    <p className="mt-2 max-w-xl">
                      <Words text={p.built} />
                    </p>
                    <p className="mt-4 font-serif text-lg text-signal italic">
                      <Words text={p.result} />
                    </p>
                    <ul aria-label="Built with" className="mt-5 flex flex-wrap gap-2">
                      {p.stack.map((s) => (
                        <li key={s} data-tag>
                          <Badge variant="outline" className="font-mono">
                            {s}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="md:col-span-5">
                    <ProjectShowcase project={p} />
                  </div>
                </article>
              </li>
            ))}
          </ol>
          <a
            href={site.github}
            target="_blank"
            rel="me noreferrer"
            className="link-draw mt-8 inline-flex items-center gap-2 py-3 font-mono text-xs tracking-[0.15em] text-muted-foreground uppercase hover:text-foreground"
          >
            More on GitHub <ArrowUpRight aria-hidden className="size-4" />
          </a>
        </section>

        <section id="craft" aria-labelledby="craft-title" className="wrap py-20 sm:py-32">
          <SectionHead id="craft-title" title="Responsive by default" />
          <p className="mb-10 max-w-2xl text-lg text-muted-foreground sm:text-xl">
            Don&apos;t take my word for it. This is the site you&apos;re on, running live. Drag the orange handle
            and watch the layout rebuild itself for every screen.
          </p>
          <div className="hidden md:block">
            <ResponsivePlayground />
          </div>
          <p className="border-l-2 border-signal pl-4 font-serif text-xl italic md:hidden">
            You&apos;re already looking at the phone layout. Open this page on a laptop to drag it from 320 px to
            full width.
          </p>

          <ol className="mt-16 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {practices.map((p) => (
              <li key={p.title} className="border-t pt-5">
                <article>
                  <h3 className="text-lg font-semibold tracking-[-0.01em]">{p.title}</h3>
                  <p className="mt-1 text-muted-foreground">{p.text}</p>
                </article>
              </li>
            ))}
          </ol>
        </section>

        <section id="journey" aria-labelledby="journey-title" className="wrap py-20 sm:py-32">
          <SectionHead id="journey-title" title="The climb" />
          <p className="mb-12 max-w-2xl text-lg text-muted-foreground sm:text-xl">
            95 public repositories, from a POS in plain CSS to Next.js in production. Every step is on GitHub.
          </p>
          <ol className="relative grid gap-10 md:grid-cols-3 md:gap-0">
            {/* The rail that ties the years together. */}
            <span aria-hidden className="absolute top-[0.55rem] right-0 left-0 hidden h-px bg-border md:block" />
            {journey.map((j, i) => (
              <li key={j.year} className="group relative md:pr-10">
                <span
                  aria-hidden
                  className={cn(
                    "relative mb-6 hidden size-[1.1rem] rounded-full border-2 border-signal bg-background md:block",
                    i === journey.length - 1 && "bg-signal motion-safe:animate-pulse"
                  )}
                />
                <article className="border-l-2 border-border pl-5 transition-colors group-hover:border-signal md:border-0 md:pl-0">
                  <p className="text-[clamp(3.5rem,7vw,6rem)] leading-none font-semibold tracking-[-0.06em] text-muted-foreground transition-colors duration-300 group-hover:text-signal">
                    <time dateTime={j.year}>{j.year}</time>
                  </p>
                  <h3 className="mt-3 text-xl font-semibold tracking-[-0.02em]">{j.title}</h3>
                  <p className="mt-2 text-muted-foreground">{j.text}</p>
                  <ul aria-label="Stack that year" className="mt-4 flex flex-wrap gap-2">
                    {j.stack.map((s) => (
                      <li key={s}>
                        <Badge variant="outline" className="font-mono">
                          {s}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                  <ul aria-label="Repositories" className="mt-4">
                    {j.repos.map((r) => (
                      <li key={r.name}>
                        <a
                          href={r.href}
                          target="_blank"
                          rel="noreferrer"
                          className="link-draw inline-flex items-center gap-1 py-1.5 font-mono text-xs text-muted-foreground hover:text-foreground"
                        >
                          {r.name} <ArrowUpRight aria-hidden className="size-3" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </article>
              </li>
            ))}
          </ol>
        </section>

        <section id="about" aria-labelledby="about-title" className="wrap overflow-x-clip py-20 sm:py-32">
          <SectionHead id="about-title" title="About" />
          <div className="grid gap-10 md:grid-cols-12 md:gap-16">
            <figure className="relative mx-auto aspect-[4/5] w-full max-w-xs overflow-hidden rounded-md bg-card md:col-span-4 md:max-w-none">
              <Image
                src={about.portrait}
                alt={`Portrait of ${site.name}`}
                fill
                sizes="(min-width: 768px) 30vw, 320px"
                className="object-contain object-bottom"
              />
            </figure>
            <div className="md:col-span-8">
              <p className="font-serif text-2xl leading-snug italic md:text-3xl">{about.text}</p>
              <div className="mt-12 border-t pt-6">
                <h3 className="font-mono text-xs tracking-[0.15em] text-signal uppercase">Education</h3>
                <p className="mt-3 text-xl font-semibold">{about.education.degree}</p>
                <p className="text-muted-foreground">
                  {about.education.school}, {about.education.place} · {about.education.dates}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-20 border-t pt-6 sm:mt-28">
            <h3 className="font-mono text-xs tracking-[0.15em] text-signal uppercase">The stack</h3>
            <p className="mt-3 mb-12 max-w-2xl font-serif text-2xl leading-snug italic md:text-3xl">
              Built from the ground up: tools at the base, the screen on top.
            </p>
            <StackDrawing groups={about.stack} />
          </div>
        </section>

        <section id="experience" aria-labelledby="experience-title" className="wrap py-20 sm:py-32">
          <SectionHead id="experience-title" title="Experience" />
          <ol>
            {experience.map((e) => (
              <li key={e.role + e.dates} className="border-b">
                <article className="grid gap-2 py-8 md:grid-cols-12 md:gap-6">
                  <p className="font-mono text-xs text-muted-foreground md:col-span-3">{e.dates}</p>
                  <h3 className="text-xl font-semibold md:col-span-4">
                    {e.role} <span className="block font-normal text-muted-foreground">{e.company}</span>
                  </h3>
                  <p className="text-muted-foreground md:col-span-5">{e.result}</p>
                </article>
              </li>
            ))}
          </ol>
        </section>

        <section id="certificates" aria-labelledby="certificates-title" className="wrap py-20 sm:py-32">
          <SectionHead id="certificates-title" title="Certificates" />
          <p className="mb-12 max-w-xl text-muted-foreground">
            {certCount} certificates and awards. Each one opens the original scan.
          </p>
          <div className="grid gap-x-16 gap-y-14 md:grid-cols-2">
            {certificates.map((g) => (
              <section key={g.group} aria-labelledby={`cert-${g.group}`}>
                <h3
                  id={`cert-${g.group}`}
                  className="mb-2 flex justify-between font-mono text-xs tracking-[0.15em] text-signal uppercase"
                >
                  {g.group} <span className="text-muted-foreground">{g.items.length}</span>
                </h3>
                <ul>
                  {g.items.map((c) => (
                    <li key={c.file} className="border-b">
                      <a
                        href={c.file}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex items-start justify-between gap-4 py-4"
                      >
                        <span>
                          <span className="block font-medium transition-colors group-hover:text-signal">{c.title}</span>
                          <span className="mt-1 block text-sm text-muted-foreground">
                            {c.issuer} · {c.date}
                          </span>
                        </span>
                        <ArrowUpRight
                          aria-hidden
                          className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-signal"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>

        <section id="contact" aria-labelledby="contact-title" className="wrap py-20 sm:py-32">
          <SectionHead id="contact-title" title="Contact" />
          <p className="max-w-xl text-lg text-muted-foreground sm:text-xl">
            Hiring a full-stack engineer? Email me or grab my résumé.
          </p>
          <address className="not-italic">
            <a
              href={`mailto:${site.email}`}
              className="link-draw mt-8 inline-block text-[clamp(1.25rem,5.2vw,4.5rem)] leading-tight font-semibold tracking-[-0.04em] break-all hover:text-signal sm:mt-10"
            >
              {site.email}
            </a>
          </address>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a href={site.resume} className={cn(buttonVariants({ size: "lg" }), "h-12 px-6 text-sm")}>
              Download résumé
            </a>
            {site.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="me noreferrer"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12 px-6 text-sm")}
              >
                {l.label}
                <ArrowUpRight aria-hidden />
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="wrap flex flex-col justify-between gap-2 border-t py-6 font-mono text-xs tracking-[0.15em] text-muted-foreground uppercase sm:flex-row sm:items-center">
        <p>
          © {site.year} {site.name}
        </p>
        <nav aria-label="Elsewhere">
          <ul className="flex gap-6">
            {site.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="me noreferrer" className="link-draw inline-block py-3 hover:text-foreground">
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <a href={site.resume} className="link-draw inline-block py-3 hover:text-foreground">
                Résumé
              </a>
            </li>
          </ul>
        </nav>
      </footer>
    </>
  );
}
