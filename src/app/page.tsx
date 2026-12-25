import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { BadgeRail } from "@/components/badge-rail";
import { CertificateWall } from "@/components/certificate-wall";
import { Hero } from "@/components/hero";
import { ProjectShowcase } from "@/components/project-showcase";
import { SiteHeader } from "@/components/site-header";
import { StackPile } from "@/components/stack-pile";
import { StairsClimb } from "@/components/stairs-climb";
import { WorkReveal } from "@/components/work-reveal";
import { about, certificates, certificatesTitle, experience, experienceTitle, journey, site, stack, work } from "@/content";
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

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main id="main" className="overflow-x-clip">
        <Hero />

        <section id="work" aria-labelledby="work-title" className="wrap py-20 sm:py-32 lg:scroll-mt-0 lg:pt-16 lg:pb-0">
          {/* From lg each project is one screen; the first shares its own with the heading, the last with the GitHub link. */}
          <div data-reveal className="relative lg:h-20 lg:[&>header]:mb-0">
            <SectionHead id="work-title" title={<Words text="Selected work" />} />
          </div>
          <WorkReveal />
          <ol>
            {work.map((p) => (
              <li key={p.title} className="border-b lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pt-16 lg:first:min-h-[calc(100svh-9rem)] lg:first:pt-0 lg:last:min-h-[calc(100svh-5rem)]">
                <article data-reveal className="group relative grid gap-6 py-8 transition-colors sm:py-10 lg:py-[clamp(0.5rem,3svh,2.5rem)] lg:[@media(max-height:42rem)]:leading-snug md:grid-cols-12 md:px-4 md:hover:bg-card">
                  <p aria-hidden className="font-mono text-xs text-muted-foreground md:col-span-1">
                    <Words text={p.year} />
                  </p>

                  <div className="md:col-span-6 xl:tall:col-span-5 xl:tall:text-lg">
                    <p className="mb-2 font-mono text-xs tracking-[0.15em] text-muted-foreground uppercase">
                      <Words text={p.kind} />
                    </p>
                    <h3 className="flex items-start gap-3 text-2xl font-semibold tracking-[-0.02em] md:text-4xl lg:max-xl:text-3xl">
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

                  <div className="md:col-span-5 xl:tall:col-span-6">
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
            className="link-draw mt-8 inline-flex items-center gap-2 py-3 lg:my-4 font-mono text-xs tracking-[0.15em] text-muted-foreground uppercase hover:text-foreground"
          >
            More on GitHub <ArrowUpRight aria-hidden className="size-4" />
          </a>
        </section>

        <section
          id="journey"
          aria-labelledby="journey-title"
          className="wrap relative py-20 sm:py-32 lg:flex lg:min-h-svh lg:scroll-mt-0 lg:flex-col lg:pt-18 lg:pb-3"
        >
          {/* From lg the section is one screen: the heading stands in the empty corner above the low steps. */}
          <div
            data-reveal
            className="relative lg:absolute lg:w-[38%] lg:[&_h2]:text-[clamp(1.75rem,6svh,3rem)] lg:[&>header]:mb-[1.5svh] lg:[&>header]:border-0 lg:[&>header]:pb-0"
          >
            <SectionHead id="journey-title" title={<Words text="The climb" />} />
            <p className="mb-12 max-w-2xl text-lg text-muted-foreground sm:mb-16 sm:text-xl lg:mb-0 lg:text-base lg:leading-snug lg:[@media(max-height:42rem)]:hidden lg:max-xl:[@media(max-height:46rem)]:hidden xl:tall:text-lg">
              <Words text="Built between classes and two jobs. Each system asked for something the last one had not taught me yet." />
            </p>
          </div>
          <WorkReveal />
          {/* Stacked on phones, each step further in; side by side from lg, each step taller by --rise, all on the same ground. */}
          <div className="relative lg:flex lg:flex-1 lg:flex-col">
            <ol className="lg:grid lg:flex-1 lg:grid-cols-9 lg:grid-rows-[1fr_auto] lg:[--rise:clamp(0.35rem,(100svh-33.5rem)/8,5rem)]">
              <li data-step className="relative mb-10 lg:order-last lg:col-span-9 lg:mb-0">
                <article
                  data-stair="block"
                  className="grid origin-left gap-x-8 gap-y-2 bg-foreground p-5 text-background lg:grid-cols-[auto_1fr] lg:items-baseline lg:px-6 lg:py-[clamp(0.5rem,1.6svh,1.25rem)] lg:leading-snug"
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
                    className="relative ml-[calc(var(--step)*0.6rem)] lg:ml-0 lg:flex lg:flex-col lg:pt-[calc((8-var(--step))*var(--rise))]"
                  >
                    <div
                      data-stair="picture"
                      className="relative mr-3 ml-auto aspect-[16/11] w-3/5 max-w-xs origin-bottom overflow-hidden rounded-t-md lg:mx-2 lg:w-auto"
                    >
                      <Image
                        src={s.image.src}
                        alt={s.image.alt}
                        fill
                        sizes="(min-width: 1024px) 11vw, (min-width: 640px) 320px, 60vw"
                        className="object-cover"
                      />
                    </div>
                    <article
                      data-stair="block"
                      className={cn(
                        "relative origin-left overflow-hidden border-t-4 border-signal bg-card p-4 pb-8 lg:flex-1 lg:origin-bottom lg:px-2 lg:py-[clamp(0.25rem,1.5svh-0.25rem,0.75rem)] xl:px-3",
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
                        <h3 className="mt-1 text-xl leading-tight font-semibold tracking-[-0.02em] lg:mt-0 lg:text-lg lg:leading-tight xl:tall:text-xl">
                          <Words text={s.title} />
                        </h3>
                        <p className={cn("mt-1 font-serif text-lg leading-snug italic lg:text-base lg:leading-snug xl:tall:text-lg", !top && "text-signal")}>
                          <Words text={s.name} />
                        </p>
                        <p className={cn("mt-3 leading-snug lg:mt-1.5 lg:max-xl:text-[15px] xl:tall:mt-3", !top && "text-muted-foreground")}>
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

        <section
          id="experience"
          aria-labelledby="experience-title"
          className="scroll-mt-0 overflow-clip pt-28 pb-20 lg:min-h-svh lg:pt-[clamp(4.5rem,10svh,7rem)] lg:pb-3"
        >
          <div className="wrap">
            <h2
              id="experience-title"
              className="mb-9 font-serif text-[clamp(2rem,4.4vw,3.75rem)] leading-[1.06] tracking-[-0.015em] text-balance italic lg:mb-[clamp(0.75rem,6svh-1.5rem,2.5rem)] lg:text-[clamp(2rem,min(4.4vw,7svh),3.75rem)]"
            >
              {experienceTitle}
            </h2>
            <BadgeRail jobs={experience} />
          </div>
        </section>

        <section
          id="certificates"
          aria-labelledby="certificates-title"
          className="relative isolate scroll-mt-0 overflow-clip bg-secondary pt-28 dark:bg-[color-mix(in_oklab,var(--signal)_26%,var(--background))] pb-20 lg:flex lg:min-h-svh lg:flex-col lg:pt-[clamp(4.5rem,10svh,7rem)] lg:pb-4"
        >
          <div className="wrap lg:flex lg:flex-1 lg:flex-col">
            <h2
              id="certificates-title"
              className="relative z-10 mb-9 font-serif text-[clamp(2rem,4.4vw,3.75rem)] leading-[1.06] tracking-[-0.015em] text-balance italic lg:mb-0 lg:text-[clamp(2rem,min(4.4vw,7svh),3.75rem)]"
            >
              {certificatesTitle}
            </h2>
            <CertificateWall certificates={certificates} />
          </div>
        </section>

        <section
          id="contact"
          aria-labelledby="contact-title"
          className="wrap py-20 sm:py-32 lg:flex lg:min-h-[calc(100svh-6rem)] lg:scroll-mt-0 lg:flex-col lg:justify-center lg:pt-20 lg:pb-4"
        >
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

      <footer className="wrap flex flex-col lg:h-24 justify-between gap-2 border-t py-6 font-mono text-xs tracking-[0.15em] text-muted-foreground uppercase sm:flex-row sm:items-center">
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
