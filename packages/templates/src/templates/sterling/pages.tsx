"use client"

import * as React from "react"
import { Counter, Marquee, Parallax, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList, slotMedia, slotObject, slotString } from "../../slots.ts"
import { ArrowRightIcon, STERLING_SHELL, SterlingButton, SterlingCtaBand, SterlingPageHeader, cx } from "./chrome.tsx"
import type {
  SterlingBlogPost,
  SterlingCaseStudy,
  SterlingLink,
  SterlingOfficeChannel,
  SterlingService,
  SterlingStat,
  SterlingTeamMember,
  SterlingValue,
} from "./content.ts"

/* ------------------------------------------------------------------ Home */

export function SterlingHomePage() {
  const { content } = useTemplate()
  const eyebrow = slotString(content, "home.hero.eyebrow")
  const title = slotString(content, "home.hero.title")
  const body = slotString(content, "home.hero.body")
  const primaryCta = slotObject<SterlingLink>(content, "home.hero.primaryCta")
  const secondaryCta = slotObject<SterlingLink>(content, "home.hero.secondaryCta")
  const heroMedia = slotMedia(content, "home.hero.media")
  const featuredEyebrow = slotString(content, "home.hero.featuredEyebrow")
  const featuredMetric = slotString(content, "home.hero.featuredMetric")
  const featuredTitle = slotString(content, "home.hero.featuredTitle")
  const featuredHref = slotString(content, "home.hero.featuredHref", "/case-studies/northbridge")
  const featuredImage = slotMedia(content, "home.hero.featuredImage")

  const clientsLabel = slotString(content, "home.clients.label")
  const clients = slotList<string>(content, "home.clients.items")
  const aboutEyebrow = slotString(content, "home.about.eyebrow")
  const aboutTitle = slotString(content, "home.about.title")
  const aboutBody = slotString(content, "home.about.body")
  const aboutCta = slotObject<SterlingLink>(content, "home.about.cta")
  const stats = slotList<SterlingStat>(content, "home.about.stats")

  const servicesEyebrow = slotString(content, "home.services.eyebrow")
  const servicesTitle = slotString(content, "home.services.title")
  const servicesBody = slotString(content, "home.services.body")
  const servicesCta = slotObject<SterlingLink>(content, "home.services.cta")
  const services = slotList<SterlingService>(content, "services.items").slice(0, 4)

  const casesEyebrow = slotString(content, "home.cases.eyebrow")
  const casesTitle = slotString(content, "home.cases.title")
  const casesCta = slotObject<SterlingLink>(content, "home.cases.cta")
  const cases = slotList<SterlingCaseStudy>(content, "cases.items").slice(0, 3)

  const blogsEyebrow = slotString(content, "home.blogs.eyebrow")
  const blogsTitle = slotString(content, "home.blogs.title")
  const blogsCta = slotObject<SterlingLink>(content, "home.blogs.cta")
  const blogs = slotList<SterlingBlogPost>(content, "blogs.items").slice(0, 3)

  return (
    <>
      <section className="border-b border-border bg-background py-14 lg:py-20">
        <div className={STERLING_SHELL}>
          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
            <div>
              <Reveal variant="fade">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">{eyebrow}</p>
              </Reveal>
              <Reveal
                variant="rise"
                as="h1"
                className="mt-4 font-heading text-[clamp(2.5rem,5vw,4.25rem)] font-semibold leading-[1.03] tracking-[-0.035em] text-foreground"
              >
                {title}
              </Reveal>
              <Reveal variant="up" delay={0.1} as="p" className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
                {body}
              </Reveal>
              <Reveal variant="up" delay={0.16} className="mt-8 flex flex-wrap gap-3">
                {primaryCta ? <SterlingButton link={primaryCta} variant="primary" /> : null}
                {secondaryCta ? <SterlingButton link={secondaryCta} variant="secondary" /> : null}
              </Reveal>
            </div>

            <Reveal variant="up" delay={0.12} className="space-y-4">
              {heroMedia ? (
                <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
                  <Media media={heroMedia} priority className="aspect-[16/11] w-full object-cover" />
                </div>
              ) : null}
              <TemplateLink
                href={featuredHref}
                className="group flex items-center gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-4 transition-colors hover:bg-secondary/60"
              >
                {featuredImage ? (
                  <Media media={featuredImage} className="size-16 shrink-0 rounded-sm object-cover" />
                ) : null}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{featuredEyebrow}</span>
                    <span className="rounded-sm bg-highlight px-2 py-0.5 font-mono text-[11px] font-medium text-highlight-foreground">
                      {featuredMetric}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-sm font-medium leading-snug text-foreground group-hover:underline">
                    {featuredTitle}
                  </p>
                </div>
                <ArrowRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </TemplateLink>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-secondary/40 py-8">
        <div className={STERLING_SHELL}>
          <p className="mb-4 text-center font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">{clientsLabel}</p>
        </div>
        <Marquee speed={32} pauseOnHover>
          <div className="flex items-center gap-12 px-6">
            {clients.map((client) => (
              <span key={client} className="font-heading text-base font-semibold tracking-tight text-foreground/75">
                {client}
              </span>
            ))}
          </div>
        </Marquee>
      </section>

      <section className="border-b border-border py-20 lg:py-28">
        <div className={STERLING_SHELL}>
          <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">{aboutEyebrow}</p>
              <Reveal variant="up" as="h2" className="mt-3 font-heading text-[clamp(1.85rem,3.4vw,2.85rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
                {aboutTitle}
              </Reveal>
            </div>
            <div>
              <p className="text-base leading-relaxed text-muted-foreground">{aboutBody}</p>
              {aboutCta ? (
                <div className="mt-6">
                  <SterlingButton link={aboutCta} variant="secondary" />
                </div>
              ) : null}
            </div>
          </div>

          <Stagger className="mt-14 grid gap-6 md:grid-cols-3">
            {stats.map((stat) => (
              <StaggerItem key={stat.label}>
                <div className="h-full rounded-[var(--ui-radius-panel)] border border-border bg-card p-6">
                  <p className="font-heading text-4xl font-semibold tracking-tight text-primary">
                    <Counter value={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="mt-3 text-base font-semibold text-foreground">{stat.label}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{stat.description}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="border-b border-border bg-secondary/30 py-20 lg:py-28">
        <div className={STERLING_SHELL}>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">{servicesEyebrow}</p>
              <h2 className="mt-3 font-heading text-[clamp(1.85rem,3.4vw,2.85rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
                {servicesTitle}
              </h2>
              <p className="mt-3 text-base text-muted-foreground">{servicesBody}</p>
            </div>
            {servicesCta ? <SterlingButton link={servicesCta} variant="secondary" /> : null}
          </div>

          <Stagger className="mt-12 grid gap-6 md:grid-cols-2">
            {services.map((service) => (
              <StaggerItem key={service.slug}>
                <article className="flex h-full flex-col justify-between rounded-[var(--ui-radius-panel)] border border-border bg-card p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-muted-foreground">{service.index}</span>
                      <TemplateLink href="/services" className="text-xs font-medium text-primary hover:underline">
                        Practice overview
                      </TemplateLink>
                    </div>
                    <h3 className="mt-4 font-heading text-xl font-semibold tracking-tight text-foreground">{service.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{service.summary}</p>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-1.5 border-t border-border pt-4">
                    {service.deliverables.slice(0, 4).map((item) => (
                      <span key={item} className="rounded-sm bg-secondary px-2.5 py-1 text-xs text-secondary-foreground">
                        {item}
                      </span>
                    ))}
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="border-b border-border py-20 lg:py-28">
        <div className={STERLING_SHELL}>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">{casesEyebrow}</p>
              <h2 className="mt-3 font-heading text-[clamp(1.85rem,3.4vw,2.85rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
                {casesTitle}
              </h2>
            </div>
            {casesCta ? <SterlingButton link={casesCta} variant="secondary" /> : null}
          </div>

          <Stagger className="mt-12 grid gap-6 lg:grid-cols-3">
            {cases.map((item) => (
              <StaggerItem key={item.slug}>
                <TemplateLink
                  href={`/case-studies/${item.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card transition-colors hover:border-primary/40"
                >
                  <div className="overflow-hidden">
                    <Media media={item.image} className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">{item.industry}</span>
                      <span className="rounded-sm bg-highlight px-2 py-0.5 font-mono text-xs font-medium text-highlight-foreground">
                        {item.metric}
                      </span>
                    </div>
                    <h3 className="mt-3 font-heading text-lg font-semibold leading-snug text-foreground group-hover:underline">
                      {item.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{item.summary}</p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-medium text-primary">
                      Read case brief
                      <ArrowRightIcon className="size-3.5" />
                    </span>
                  </div>
                </TemplateLink>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="py-20 lg:py-24">
        <div className={STERLING_SHELL}>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">{blogsEyebrow}</p>
              <h2 className="mt-3 font-heading text-[clamp(1.85rem,3.4vw,2.85rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
                {blogsTitle}
              </h2>
            </div>
            {blogsCta ? <SterlingButton link={blogsCta} variant="secondary" /> : null}
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {blogs.map((post) => (
              <TemplateLink
                key={post.slug}
                href={`/blogs/${post.slug}`}
                className="group flex flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card"
              >
                <div className="overflow-hidden">
                  <Media media={post.image} className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{post.category}</span>
                    <span className="font-mono">{post.date}</span>
                  </div>
                  <h3 className="mt-3 font-heading text-lg font-semibold leading-snug text-foreground group-hover:underline">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{post.excerpt}</p>
                </div>
              </TemplateLink>
            ))}
          </div>
        </div>
      </section>

      <SterlingCtaBand />
    </>
  )
}

/* ----------------------------------------------------------------- About */

export function SterlingAboutPage() {
  const { content } = useTemplate()
  const storyMedia = slotMedia(content, "about.story.media")
  const secondaryMedia = slotMedia(content, "about.story.secondaryMedia")
  const pillars = slotList<SterlingValue>(content, "about.pillars")
  const values = slotList<SterlingValue>(content, "about.values.items")
  const team = slotList<SterlingTeamMember>(content, "about.team.members")

  return (
    <>
      <SterlingPageHeader
        eyebrow={slotString(content, "about.header.eyebrow")}
        title={slotString(content, "about.header.title")}
        body={slotString(content, "about.header.body")}
      />

      <section className="border-b border-border py-16 lg:py-24">
        <div className={STERLING_SHELL}>
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            {storyMedia ? (
              <Parallax speed={0.14}>
                <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
                  <Media media={storyMedia} className="aspect-[16/11] w-full object-cover" />
                </div>
              </Parallax>
            ) : null}
            <div>
              <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
                {slotString(content, "about.story.title")}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">{slotString(content, "about.story.body")}</p>
              {secondaryMedia ? (
                <div className="mt-8 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
                  <Media media={secondaryMedia} className="aspect-[16/9] w-full object-cover" />
                </div>
              ) : null}
            </div>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {pillars.map((pillar) => (
              <div key={pillar.title} className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-6">
                <span className="font-mono text-xs text-muted-foreground">{pillar.index}</span>
                <h3 className="mt-3 font-heading text-xl font-semibold text-foreground">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pillar.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-secondary/30 py-16 lg:py-24">
        <div className={STERLING_SHELL}>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">{slotString(content, "about.values.eyebrow")}</p>
          <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight">{slotString(content, "about.values.title")}</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {values.map((val) => (
              <div key={val.title} className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-6">
                <span className="font-mono text-xs text-primary">{val.index}</span>
                <h3 className="mt-2 font-heading text-lg font-semibold text-foreground">{val.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{val.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className={STERLING_SHELL}>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">{slotString(content, "about.team.eyebrow")}</p>
          <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight">{slotString(content, "about.team.title")}</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <article key={member.name} className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
                <Media media={member.image} className="aspect-[4/5] w-full object-cover" />
                <div className="p-5">
                  <h3 className="font-heading text-base font-semibold text-foreground">{member.name}</h3>
                  <p className="mt-0.5 text-xs font-medium text-primary">{member.role}</p>
                  <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">{member.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <SterlingCtaBand />
    </>
  )
}

/* -------------------------------------------------------------- Services */

export function SterlingServicesPage() {
  const { content } = useTemplate()
  const services = slotList<SterlingService>(content, "services.items")

  return (
    <>
      <SterlingPageHeader
        eyebrow={slotString(content, "services.header.eyebrow")}
        title={slotString(content, "services.header.title")}
        body={slotString(content, "services.header.body")}
      />

      <section className="py-16 lg:py-24">
        <div className={STERLING_SHELL}>
          <div className="space-y-8">
            {services.map((service) => (
              <article
                key={service.slug}
                className="grid gap-8 rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:p-8"
              >
                <div>
                  <span className="font-mono text-xs text-muted-foreground">{service.index}</span>
                  <h2 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground">{service.title}</h2>
                  <p className="mt-3 text-base leading-relaxed text-muted-foreground">{service.summary}</p>
                  <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {service.deliverables.map((item) => (
                      <div key={item} className="rounded-sm bg-secondary px-3 py-2 text-xs font-medium text-secondary-foreground">
                        {item}
                      </div>
                    ))}
                  </div>
                  <div className="mt-6">
                    <SterlingButton link={{ label: "Discuss this practice", href: "/contact" }} variant="primary" />
                  </div>
                </div>
                <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
                  <Media media={service.image} className="aspect-[16/11] w-full object-cover" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <SterlingCtaBand />
    </>
  )
}

/* ---------------------------------------------------------- Case Studies */

export function SterlingCaseStudiesPage() {
  const { content } = useTemplate()
  const cases = slotList<SterlingCaseStudy>(content, "cases.items")
  const [industry, setIndustry] = React.useState("All")
  const industries = React.useMemo(() => ["All", ...Array.from(new Set(cases.map((c) => c.industry)))], [cases])
  const filtered = industry === "All" ? cases : cases.filter((c) => c.industry === industry)

  return (
    <>
      <SterlingPageHeader
        eyebrow={slotString(content, "cases.header.eyebrow")}
        title={slotString(content, "cases.header.title")}
        body={slotString(content, "cases.header.body")}
      />

      <section className="py-16 lg:py-24">
        <div className={STERLING_SHELL}>
          <div className="mb-10 flex flex-wrap gap-2">
            {industries.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setIndustry(item)}
                className={cx(
                  "rounded-sm border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  industry === item
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {filtered.map((item) => (
              <TemplateLink
                key={item.slug}
                href={`/case-studies/${item.slug}`}
                className="group flex flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card transition-colors hover:border-primary/40"
              >
                <div className="overflow-hidden">
                  <Media media={item.image} className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                      {item.industry} · {item.service}
                    </span>
                    <span className="rounded-sm bg-highlight px-2.5 py-0.5 font-mono text-xs font-medium text-highlight-foreground">
                      {item.metric} {item.metricLabel}
                    </span>
                  </div>
                  <h2 className="mt-3 font-heading text-xl font-semibold leading-snug text-foreground group-hover:underline">
                    {item.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{item.summary}</p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-medium text-primary">
                    Explore case brief
                    <ArrowRightIcon className="size-3.5" />
                  </span>
                </div>
              </TemplateLink>
            ))}
          </div>
        </div>
      </section>

      <SterlingCtaBand />
    </>
  )
}

export function SterlingCaseStudyDetailPage({ slug }: { slug?: string }) {
  const { content } = useTemplate()
  const cases = slotList<SterlingCaseStudy>(content, "cases.items")
  const item = cases.find((c) => c.slug === slug) ?? cases[0]
  if (!item) return null
  const more = cases.filter((c) => c.slug !== item.slug).slice(0, 2)

  return (
    <>
      <section className="border-b border-border py-14 lg:py-20">
        <div className={STERLING_SHELL}>
          <TemplateLink href="/case-studies" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
            ← All case studies
          </TemplateLink>
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <span className="rounded-sm bg-secondary px-2.5 py-1 font-mono text-xs text-secondary-foreground">{item.industry}</span>
            <span className="rounded-sm bg-highlight px-2.5 py-1 font-mono text-xs font-medium text-highlight-foreground">
              {item.metric} {item.metricLabel}
            </span>
          </div>
          <h1 className="mt-4 max-w-4xl font-heading text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-foreground">
            {item.title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{item.summary}</p>

          <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-border pt-6 sm:grid-cols-4">
            <div>
              <dt className="font-mono text-xs uppercase text-muted-foreground">Client</dt>
              <dd className="mt-1 text-sm font-medium text-foreground">{item.client}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs uppercase text-muted-foreground">Practice</dt>
              <dd className="mt-1 text-sm font-medium text-foreground">{item.service}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs uppercase text-muted-foreground">Location</dt>
              <dd className="mt-1 text-sm font-medium text-foreground">{item.location}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs uppercase text-muted-foreground">Outcome</dt>
              <dd className="mt-1 font-mono text-sm font-semibold text-primary">
                {item.metric} {item.metricLabel}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className={STERLING_SHELL}>
          <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
            <Media media={item.image} priority className="aspect-[16/8] w-full object-cover" />
          </div>

          <div className="mt-12 grid gap-10 lg:grid-cols-[1.35fr_0.65fr]">
            <div className="space-y-8">
              <div>
                <h2 className="font-heading text-2xl font-semibold text-foreground">The Challenge</h2>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">{item.challenge}</p>
              </div>
              <div>
                <h2 className="font-heading text-2xl font-semibold text-foreground">The Approach</h2>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">{item.approach}</p>
              </div>
              <div>
                <h2 className="font-heading text-2xl font-semibold text-foreground">The Outcome</h2>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">{item.outcome}</p>
              </div>
            </div>

            <aside className="h-fit rounded-[var(--ui-radius-panel)] border border-border bg-card p-6">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Key deliverables</p>
              <ul className="mt-4 space-y-3">
                {item.highlights.map((hl) => (
                  <li key={hl} className="flex items-start gap-2.5 text-sm text-foreground">
                    <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
              <SterlingButton link={{ label: "Start a similar engagement", href: "/contact" }} variant="primary" className="mt-6 w-full" />
            </aside>
          </div>

          {more.length > 0 ? (
            <div className="mt-20 border-t border-border pt-12">
              <h2 className="font-heading text-2xl font-semibold text-foreground">More case studies</h2>
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {more.map((rel) => (
                  <TemplateLink
                    key={rel.slug}
                    href={`/case-studies/${rel.slug}`}
                    className="group rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 hover:border-primary/40"
                  >
                    <p className="font-mono text-xs text-muted-foreground">
                      {rel.industry} · {rel.metric} {rel.metricLabel}
                    </p>
                    <h3 className="mt-2 font-heading text-lg font-semibold text-foreground group-hover:underline">{rel.title}</h3>
                  </TemplateLink>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <SterlingCtaBand />
    </>
  )
}

/* ----------------------------------------------------------------- Blogs */

export function SterlingBlogsPage() {
  const { content } = useTemplate()
  const posts = slotList<SterlingBlogPost>(content, "blogs.items")

  return (
    <>
      <SterlingPageHeader
        eyebrow={slotString(content, "blogs.header.eyebrow")}
        title={slotString(content, "blogs.header.title")}
        body={slotString(content, "blogs.header.body")}
      />

      <section className="py-16 lg:py-24">
        <div className={STERLING_SHELL}>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <TemplateLink
                key={post.slug}
                href={`/blogs/${post.slug}`}
                className="group flex flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card"
              >
                <div className="overflow-hidden">
                  <Media media={post.image} className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{post.category}</span>
                    <span className="font-mono">{post.date}</span>
                  </div>
                  <h2 className="mt-3 font-heading text-xl font-semibold leading-snug text-foreground group-hover:underline">
                    {post.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>
                  <p className="mt-auto pt-5 text-xs font-medium text-foreground">
                    {post.author} · <span className="text-muted-foreground">{post.readTime}</span>
                  </p>
                </div>
              </TemplateLink>
            ))}
          </div>
        </div>
      </section>

      <SterlingCtaBand />
    </>
  )
}

export function SterlingBlogDetailPage({ slug }: { slug?: string }) {
  const { content } = useTemplate()
  const posts = slotList<SterlingBlogPost>(content, "blogs.items")
  const post = posts.find((p) => p.slug === slug) ?? posts[0]
  if (!post) return null
  const more = posts.filter((p) => p.slug !== post.slug).slice(0, 2)

  return (
    <>
      <article className="py-14 lg:py-20">
        <div className="mx-auto w-full max-w-[820px] px-5 sm:px-8">
          <TemplateLink href="/blogs" className="text-sm font-medium text-muted-foreground hover:text-foreground">
            ← All articles
          </TemplateLink>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="rounded-sm bg-secondary px-2.5 py-1 text-secondary-foreground">{post.category}</span>
            <span className="font-mono">{post.date}</span>
            <span>{post.readTime}</span>
          </div>
          <h1 className="mt-4 font-heading text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-foreground">
            {post.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{post.excerpt}</p>
          <p className="mt-4 text-sm font-medium text-foreground">
            {post.author} — <span className="text-muted-foreground">{post.authorRole}</span>
          </p>

          <div className="mt-8 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
            <Media media={post.image} priority className="aspect-[16/9] w-full object-cover" />
          </div>

          <div className="mt-10 space-y-8">
            {post.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-heading text-2xl font-semibold text-foreground">{section.heading}</h2>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">{section.body}</p>
              </section>
            ))}
          </div>

          {more.length > 0 ? (
            <div className="mt-16 border-t border-border pt-10">
              <h2 className="font-heading text-xl font-semibold text-foreground">Further reading</h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {more.map((rel) => (
                  <TemplateLink key={rel.slug} href={`/blogs/${rel.slug}`} className="group rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
                    <p className="font-mono text-xs text-muted-foreground">{rel.category}</p>
                    <h3 className="mt-2 font-heading text-base font-semibold text-foreground group-hover:underline">{rel.title}</h3>
                  </TemplateLink>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </article>

      <SterlingCtaBand />
    </>
  )
}

/* --------------------------------------------------------------- Contact */

export function SterlingContactPage() {
  const { content } = useTemplate()
  const channels = slotList<SterlingOfficeChannel>(content, "contact.channels")
  const options = slotList<string>(content, "contact.serviceOptions")
  const officeMedia = slotMedia(content, "contact.media")
  const [submitted, setSubmitted] = React.useState(false)

  return (
    <>
      <SterlingPageHeader
        eyebrow={slotString(content, "contact.header.eyebrow")}
        title={slotString(content, "contact.header.title")}
        body={slotString(content, "contact.header.body")}
      />

      <section className="py-16 lg:py-24">
        <div className={STERLING_SHELL}>
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 sm:p-8">
              <h2 className="font-heading text-2xl font-semibold text-foreground">Speak with our advisory desk</h2>
              {submitted ? (
                <div className="mt-6 rounded-sm border border-border bg-secondary p-5">
                  <p className="text-sm font-semibold text-foreground">Inquiry received</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Thank you. A Sterling managing partner will follow up within one business day.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-4 text-xs font-medium text-primary hover:underline"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form
                  className="mt-6 space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault()
                    setSubmitted(true)
                  }}
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm">
                      <span className="font-medium text-foreground">Full name</span>
                      <input
                        type="text"
                        required
                        placeholder="Alex Morgan"
                        className="mt-1.5 h-11 w-full rounded-sm border border-border bg-background px-3 text-sm text-foreground"
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="font-medium text-foreground">Work email</span>
                      <input
                        type="email"
                        required
                        placeholder="alex@company.com"
                        className="mt-1.5 h-11 w-full rounded-sm border border-border bg-background px-3 text-sm text-foreground"
                      />
                    </label>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm">
                      <span className="font-medium text-foreground">Company</span>
                      <input
                        type="text"
                        placeholder="Northbridge Holdings"
                        className="mt-1.5 h-11 w-full rounded-sm border border-border bg-background px-3 text-sm text-foreground"
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="font-medium text-foreground">Practice area</span>
                      <select className="mt-1.5 h-11 w-full rounded-sm border border-border bg-background px-3 text-sm text-foreground">
                        {options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className="block text-sm">
                    <span className="font-medium text-foreground">How can we help?</span>
                    <textarea
                      rows={4}
                      required
                      placeholder="Share your objectives, timeline, or current operational challenge..."
                      className="mt-1.5 w-full rounded-sm border border-border bg-background p-3 text-sm text-foreground"
                    />
                  </label>
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center justify-center rounded-sm bg-primary px-6 text-sm font-medium text-primary-foreground hover:opacity-90"
                  >
                    Send message
                  </button>
                </form>
              )}
            </div>

            <div className="space-y-5">
              {officeMedia ? (
                <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
                  <Media media={officeMedia} className="aspect-[16/10] w-full object-cover" />
                </div>
              ) : null}
              {channels.map((ch) => (
                <div key={ch.title} className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
                  <h3 className="font-heading text-base font-semibold text-foreground">{ch.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{ch.description}</p>
                  <TemplateLink href={ch.href} className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                    {ch.actionLabel}
                    <ArrowRightIcon className="size-3.5" />
                  </TemplateLink>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

/* ------------------------------------------------------------- Not Found */

export function SterlingNotFoundPage() {
  const { content } = useTemplate()
  const cta = slotObject<SterlingLink>(content, "notFound.cta")

  return (
    <section className="py-24 lg:py-32">
      <div className={cx(STERLING_SHELL, "text-center")}>
        <p className="font-mono text-sm uppercase tracking-[0.2em] text-primary">{slotString(content, "notFound.code", "404")}</p>
        <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {slotString(content, "notFound.title", "Page not found")}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base text-muted-foreground">{slotString(content, "notFound.body")}</p>
        {cta ? (
          <div className="mt-8 flex justify-center">
            <SterlingButton link={cta} variant="primary" />
          </div>
        ) : null}
      </div>
    </section>
  )
}
