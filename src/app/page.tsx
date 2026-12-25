import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Hero } from "@/components/hero";
import { ProjectShowcase } from "@/components/project-showcase";
import { SiteHeader } from "@/components/site-header";
import { StackPile } from "@/components/stack-pile";
import { StairsClimb } from "@/components/stairs-climb";
import { WorkReveal } from "@/components/work-reveal";
import { about, certificates, experience, journey, projects, site, stack } from "@/content";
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

        <section id="journey" aria-labelledby="journey-title" className="wrap py-20 sm:py-32">
          <div data-reveal className="relative">
            <SectionHead id="journey-title" title={<Words text="The climb" />} />
            <p className="mb-12 max-w-2xl text-lg text-muted-foreground sm:mb-16 sm:text-xl">
              <Words text="Built between classes and two jobs. Each system asked for something the last one had not taught me yet." />
            </p>
          </div>
          <WorkReveal />
          {/* Stacked on phones, each step further in; side by side from lg, each step taller, all on the same ground. */}
          <div className="relative">
            <ol className="lg:grid lg:grid-cols-7 lg:items-end">
              <li data-step className="relative mb-10 lg:order-last lg:col-span-7 lg:mb-0">
                <article
                  data-stair="block"
                  className="grid origin-left gap-x-8 gap-y-2 bg-foreground p-5 text-background lg:grid-cols-[auto_1fr] lg:items-baseline lg:px-6"
                >
                  <h3 className="text-2xl font-semibold tracking-[-0.02em]">
                    <Words text={journey.ground.title} />{" "}
                    <time dateTime={journey.ground.year} className="font-serif font-normal italic">
                      <Words text={`since ${journey.ground.year}`} />
                    </time>
                  </h3>
                  <p>
                    <Words text={journey.ground.text} />
                  </p>
                </article>
              </li>
              {journey.steps.map((s, i) => {
                const top = i === journey.steps.length - 1;
                return (
                  <li
                    key={s.name}
                    data-step
                    style={{ "--step": i } as React.CSSProperties}
                    className="relative ml-[calc(var(--step)*0.6rem)] lg:ml-0"
                  >
                    <div
                      data-stair="picture"
                      className="relative mr-3 ml-auto aspect-[16/11] w-3/5 max-w-xs origin-bottom overflow-hidden rounded-t-md lg:mx-2 lg:w-auto"
                    >
                      <Image
                        src={s.image.src}
                        alt={s.image.alt}
                        fill
                        sizes="(min-width: 1024px) 12vw, (min-width: 640px) 320px, 60vw"
                        className="object-cover"
                      />
                    </div>
                    <article
                      data-stair="block"
                      className={cn(
                        "relative origin-left overflow-hidden border-t-4 border-signal bg-card p-4 pb-8 lg:min-h-[calc(21rem+var(--step)*2.75rem)] lg:origin-bottom lg:p-3 xl:min-h-[calc(18rem+var(--step)*2.75rem)] xl:p-4",
                        top && "text-primary-foreground"
                      )}
                    >
                      {top && <span aria-hidden data-stair="flood" className="absolute inset-0 bg-signal" />}
                      <div className="relative z-10">
                        <p className={cn(!top && "text-muted-foreground")}>
                          <time dateTime={s.year}>
                            <Words text={s.year} />
                          </time>
                        </p>
                        <h3 className="mt-1 text-xl leading-tight font-semibold tracking-[-0.02em]">
                          <Words text={s.title} />
                        </h3>
                        <p className={cn("mt-1 font-serif text-lg leading-snug italic lg:text-base xl:text-lg", !top && "text-signal")}>
                          <Words text={s.name} />
                        </p>
                        <p className={cn("mt-3 leading-snug", !top && "text-muted-foreground")}>
                          <Words text={s.text} />
                        </p>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ol>
            <StairsClimb />
          </div>
        </section>

        <section id="about" aria-labelledby="about-title" className="scroll-mt-0">
          {/* One whole screen, header included; on desktop its spacing and text follow the window's height so it always fits. */}
          <div className="wrap flex min-h-svh flex-col pt-28 md:pb-14 lg:pt-[clamp(5rem,12svh,7rem)] lg:pb-[clamp(1.5rem,6svh,3.5rem)] lg:[&>header]:mb-[clamp(1.25rem,5svh,3.5rem)]">
            <SectionHead id="about-title" title="About" />
            <div className="grid gap-10 md:my-auto md:grid-cols-12 md:gap-16 lg:max-h-160 lg:flex-1">
              <figure className="relative mx-auto aspect-[4/5] w-full max-w-xs overflow-hidden rounded-md bg-card md:col-span-4 md:max-w-none lg:aspect-auto">
                <Image
                  src={about.portrait}
                  alt={`${site.name} in a graduation gown and medal`}
                  fill
                  sizes="(min-width: 768px) 30vw, 320px"
                  className="object-cover"
                />
              </figure>
              <div className="flex flex-col justify-between md:col-span-8">
                <p className="font-serif text-2xl leading-snug italic md:text-3xl lg:text-[clamp(1.5rem,min(4.6svh,2.6vw),2.25rem)] lg:leading-snug">{about.text}</p>
                <div className="mt-12 border-t pt-6 lg:mt-6">
                  <h3 className="font-mono text-xs tracking-[0.15em] text-signal uppercase">Education</h3>
                  <p className="mt-3 text-xl font-semibold">{about.education.degree}</p>
                  <p className="text-muted-foreground">
                    {about.education.school}, {about.education.place} · {about.education.dates}
                  </p>
                </div>
              </div>
            </div>
          </div>

        </section>

        <section
          id="stack"
          aria-labelledby="stack-title"
          className="flex min-h-svh scroll-mt-0 flex-col overflow-clip pt-28 lg:pt-[clamp(4.5rem,10svh,7rem)]"
        >
          <h2
            id="stack-title"
            className="wrap mb-14 font-serif text-[clamp(2rem,4.4vw,3.75rem)] leading-[1.06] tracking-[-0.015em] text-balance italic lg:mb-0 lg:text-[clamp(2rem,min(4.4vw,7svh),3.75rem)]"
          >
            {about.stackTitle}
          </h2>
          <StackPile groups={stack} />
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
