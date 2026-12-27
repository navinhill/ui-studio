"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList, slotMedia, slotObject, slotString } from "../../slots.ts"
import {
  DisplayTitle,
  PADEL_TONE_PANEL,
  PadelButton,
  PadelCtaDark,
  PadelFaqs,
  PadelHero,
  cx,
} from "./chrome.tsx"
import type {
  PadelCoachLabels,
  PadelCoachProfile,
  PadelExpectStep,
  PadelFeaturedLabels,
  PadelJuniorCard,
  PadelLessonCard,
  PadelLink,
  PadelStaffStat,
  PadelStatCard,
} from "./content.ts"
import { PadelNotFoundPage } from "./not-found.tsx"

/* -------------------------------------------------------------- coaching */

export function PadelCoachingPage() {
  const { content } = useTemplate()
  const offer = slotObject<{ label: string; price: string; note: string }>(content, "coaching.hero.offer")
  const lessonsCta = slotObject<PadelLink>(content, "coaching.lessons.cta")
  const lessonCards = slotList<PadelLessonCard>(content, "coaching.lessons.cards")
  const steps = slotList<PadelExpectStep>(content, "coaching.expect.steps")
  const expectCta = slotObject<PadelLink>(content, "coaching.expect.cta")
  const expectImage = slotMedia(content, "coaching.expect.image")
  const juniors = slotList<PadelJuniorCard>(content, "coaching.juniors.cards")

  return (
    <>
      <PadelHero
        titleTop={slotString(content, "coaching.hero.titleTop")}
        titleAccent={slotString(content, "coaching.hero.titleAccent")}
        body={slotString(content, "coaching.hero.body")}
        primary={slotObject<PadelLink>(content, "coaching.hero.primaryCta")}
        secondary={slotObject<PadelLink>(content, "coaching.hero.secondaryCta")}
        titleSize="lg"
        strip={slotMedia(content, "coaching.hero.image")}
      >
        {offer ? (
          <Reveal variant="scale" delay={0.2} className="rounded-[var(--ui-radius-panel)] bg-secondary p-7 text-secondary-foreground shadow-2xl sm:p-8">
            <p className="text-sm font-medium">{offer.label}</p>
            <p className="mt-4 font-heading text-7xl uppercase leading-none text-primary">{offer.price}</p>
            <p className="mt-6 text-sm text-secondary-foreground/70">{offer.note}</p>
          </Reveal>
        ) : null}
      </PadelHero>

      {/* lesson formats */}
      <section id="lessons" className="scroll-mt-6 bg-background py-20 text-foreground lg:py-28">
        <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-5 lg:grid-cols-[0.72fr_1.28fr] lg:px-8">
          <div className="lg:sticky lg:top-8 lg:self-start">
            <Reveal variant="up">
              <DisplayTitle
                top={slotString(content, "coaching.lessons.titleTop")}
                accent={slotString(content, "coaching.lessons.titleAccent")}
                className="text-5xl sm:text-6xl"
                accentClassName="text-primary"
              />
            </Reveal>
            <Reveal variant="up" delay={0.08} as="p" className="mt-5 max-w-sm text-base leading-relaxed text-muted-foreground">
              {slotString(content, "coaching.lessons.body")}
            </Reveal>
            {lessonsCta ? (
              <div className="mt-6">
                <PadelButton link={lessonsCta} variant="ink" />
              </div>
            ) : null}
          </div>
          <Stagger className="grid gap-4 sm:grid-cols-2" stagger={0.07}>
            {lessonCards.map((card) => (
              <StaggerItem key={card.name} variant="up" className="h-full">
                <article className={cx("flex h-full min-h-[280px] flex-col rounded-[var(--ui-radius-panel)] border p-6 sm:p-7", PADEL_TONE_PANEL[card.tone])}>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] opacity-75">{card.kicker}</p>
                  <h3 className="mt-2 font-heading text-2xl uppercase leading-tight">{card.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed opacity-80">{card.detail}</p>
                  <p className="mt-auto pt-6 font-heading text-4xl leading-none">{card.price}</p>
                  <p className="mt-2 text-xs opacity-70">{card.note}</p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* what to expect */}
      <section className="bg-background pb-20 text-foreground lg:pb-28">
        <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
          <div className="relative overflow-hidden rounded-[var(--ui-radius-panel)] bg-primary px-6 py-12 text-primary-foreground sm:px-10 lg:px-12 lg:py-16">
            <Media id="common.texture" decorative className="absolute inset-0 size-full object-cover opacity-40" />
            <div aria-hidden className="absolute inset-0 bg-primary/70" />
            <div className="relative grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
              <div>
                <Reveal variant="up">
                  <DisplayTitle
                    top={slotString(content, "coaching.expect.titleTop")}
                    accent={slotString(content, "coaching.expect.titleAccent")}
                    className="text-5xl sm:text-6xl"
                    accentClassName="text-highlight"
                  />
                </Reveal>
                <Reveal variant="up" delay={0.08} as="p" className="mt-5 max-w-md text-base leading-relaxed text-primary-foreground/75">
                  {slotString(content, "coaching.expect.body")}
                </Reveal>
                <Stagger as="ol" className="mt-8 space-y-4" stagger={0.06}>
                  {steps.map((step) => (
                    <StaggerItem key={step.time} as="li" variant="left" distance={16} className="grid grid-cols-[92px_1fr] gap-4 border-t border-primary-foreground/15 pt-4">
                      <span className="h-fit w-fit rounded-sm bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">{step.time}</span>
                      <div>
                        <p className="font-heading text-xl uppercase leading-tight">{step.title}</p>
                        <p className="mt-1 text-sm text-primary-foreground/70">{step.body}</p>
                      </div>
                    </StaggerItem>
                  ))}
                </Stagger>
                {expectCta ? (
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <PadelButton link={expectCta} variant="primary" />
                    <span className="text-sm text-primary-foreground/70">{slotString(content, "coaching.expect.ctaNote")}</span>
                  </div>
                ) : null}
              </div>
              {expectImage ? (
                <Reveal variant="scale" delay={0.12} className="relative overflow-hidden rounded-[var(--ui-radius-panel)]">
                  <Media media={expectImage} className="aspect-[4/3] w-full object-cover lg:aspect-square" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="font-heading text-3xl uppercase leading-none text-background">{slotString(content, "coaching.expect.mediaTitle")}</p>
                    <p className="mt-1 text-sm text-background/75">{slotString(content, "coaching.expect.mediaNote")}</p>
                  </div>
                </Reveal>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* juniors */}
      <section className="bg-secondary py-20 text-secondary-foreground lg:py-28">
        <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
          <Reveal variant="up">
            <DisplayTitle
              top={slotString(content, "coaching.juniors.titleTop")}
              accent={slotString(content, "coaching.juniors.titleAccent")}
              className="text-center text-5xl sm:text-6xl lg:text-7xl"
              accentClassName="text-primary"
            />
          </Reveal>
          <Stagger className="mt-12 grid gap-5 md:grid-cols-3" stagger={0.08}>
            {juniors.map((card) => (
              <StaggerItem key={card.age} variant="up" className="h-full">
                <article className="group flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Media media={card.image} className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                  </div>
                  <div className={cx("flex flex-1 flex-col p-6", PADEL_TONE_PANEL[card.tone])}>
                    <p className="font-heading text-5xl leading-none">{card.age}</p>
                    <p className="mt-3 font-heading text-xl uppercase">{card.name}</p>
                    <p className="mt-2 text-sm leading-relaxed opacity-80">{card.detail}</p>
                    <p className="mt-5 w-fit rounded-sm bg-background/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide">{card.schedule}</p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <PadelFaqs slotId="coaching.faqs" />
      <PadelCtaDark slotId="coaching.cta" />
    </>
  )
}

/* ---------------------------------------------------------- coach card */

export function PadelCoachCard({ coach, href, delay = 0 }: { coach: PadelCoachProfile; href: string; delay?: number }) {
  return (
    <Reveal variant="up" delay={delay} className="h-full">
      <TemplateLink
        href={href}
        className="group flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-secondary text-secondary-foreground transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="relative aspect-square overflow-hidden bg-primary">
          <Media media={coach.image} className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
          <span className="absolute left-4 top-4 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold text-foreground">{coach.bestFor}</span>
        </div>
        <div className="flex flex-1 flex-col gap-1 p-5">
          <h3 className="font-heading text-xl uppercase text-primary">{coach.name}</h3>
          <p className="text-sm text-secondary-foreground/70">{coach.role}</p>
        </div>
      </TemplateLink>
    </Reveal>
  )
}

/* ---------------------------------------------------------- coaches list */

export function PadelCoachesPage() {
  const { content } = useTemplate()
  const coaches = slotList<PadelCoachProfile>(content, "coachDetail.coaches")
  const staffStats = slotList<PadelStaffStat>(content, "coaches.staff.stats")
  const statCards = slotList<PadelStatCard>(content, "coaches.stats")
  const featuredLabels = slotObject<PadelFeaturedLabels>(content, "coaches.featuredLabels")
  const featuredCta = slotObject<PadelLink>(content, "coaches.featuredCta")
  const featured = coaches.find((coach) => coach.slug === slotString(content, "coaches.featuredSlug")) ?? coaches.find((coach) => coach.featured) ?? coaches[0]

  return (
    <>
      <PadelHero
        titleTop={slotString(content, "coaches.hero.titleTop")}
        titleAccent={slotString(content, "coaches.hero.titleAccent")}
        body={slotString(content, "coaches.hero.body")}
        primary={slotObject<PadelLink>(content, "coaches.hero.primaryCta")}
        secondary={slotObject<PadelLink>(content, "coaches.hero.secondaryCta")}
        titleSize="lg"
      >
        <Reveal variant="scale" delay={0.2} className="rounded-[var(--ui-radius-panel)] bg-secondary p-6 text-secondary-foreground shadow-2xl sm:p-7">
          <p className="text-sm font-medium">{slotString(content, "coaches.staff.label")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {coaches.map((coach) => (
              <Media key={coach.slug} media={coach.image} decorative className="size-12 rounded-sm object-cover" />
            ))}
          </div>
          <div className="mt-5 grid grid-cols-3 gap-4 border-t border-border pt-5">
            {staffStats.map((stat) => (
              <div key={stat.label}>
                <p className="font-heading text-3xl leading-none text-primary">{stat.value}</p>
                <p className="mt-1 text-xs text-secondary-foreground/70">{stat.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </PadelHero>

      {featured ? (
        <section className="bg-secondary py-16 text-secondary-foreground lg:py-20">
          <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-5 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-8">
            <Reveal variant="scale" className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
              <Media media={featured.image} className="aspect-square w-full object-cover" />
            </Reveal>
            <Reveal variant="up" delay={0.08}>
              <p className="text-sm text-secondary-foreground/70">{featured.role}</p>
              <h2 className="mt-2 font-heading text-4xl uppercase leading-[0.95] sm:text-5xl">{featured.name}</h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-secondary-foreground/75 sm:text-lg">{featured.intro}</p>
              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-border pt-5">
                {[
                  { value: String(featured.years), label: featuredLabels?.years ?? "Years coaching" },
                  { value: featured.bestFor, label: featuredLabels?.bestFor ?? "Works best with" },
                  { value: featured.signature, label: featuredLabels?.signature ?? "Signature shot" },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="font-heading text-2xl leading-none text-primary">{item.value}</p>
                    <p className="mt-1 text-xs text-secondary-foreground/70">{item.label}</p>
                  </div>
                ))}
              </div>
              {featuredCta ? (
                <div className="mt-7">
                  <PadelButton link={featuredCta} variant="primary" />
                </div>
              ) : null}
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* roster */}
      <section id="roster" className="scroll-mt-6 bg-background py-20 text-foreground lg:py-28">
        <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
          <Reveal variant="up">
            <DisplayTitle
              top={slotString(content, "coaches.roster.titleTop")}
              accent={slotString(content, "coaches.roster.titleAccent")}
              className="text-center text-5xl sm:text-6xl lg:text-7xl"
              accentClassName="text-primary"
            />
          </Reveal>
          <Reveal variant="up" delay={0.08} as="p" className="mx-auto mt-5 max-w-xl text-center text-base leading-relaxed text-muted-foreground">
            {slotString(content, "coaches.roster.body")}
          </Reveal>
          <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" stagger={0.07}>
            {coaches.map((coach, index) => (
              <PadelCoachCard key={coach.slug} coach={coach} href={`/coach/${coach.slug}`} delay={(index % 3) * 0.05} />
            ))}
          </Stagger>
        </div>
      </section>

      {/* coaching stats */}
      <section className="bg-background pb-20 text-foreground lg:pb-28">
        <div className="mx-auto grid w-full max-w-[1200px] gap-8 px-5 sm:grid-cols-3 lg:px-8">
          {statCards.map((stat, index) => (
            <Reveal key={stat.title} variant="up" delay={index * 0.08} className="border-t border-border pt-5">
              <p className="font-heading text-5xl leading-none text-primary">{stat.value}</p>
              <p className="mt-4 text-lg font-semibold">{stat.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{stat.body}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  )
}

/* --------------------------------------------------------- coach detail */

export function PadelCoachDetailPage({ slug }: { slug?: string }) {
  const { content } = useTemplate()
  const coaches = slotList<PadelCoachProfile>(content, "coachDetail.coaches")
  const coach = coaches.find((item) => item.slug === slug) ?? (slug ? undefined : coaches[0])
  const labels = slotObject<PadelCoachLabels>(content, "coachDetail.labels")
  const bookCta = slotObject<PadelLink>(content, "coachDetail.bookCta")
  if (!coach) return <PadelNotFoundPage />
  const details = [
    { n: "02", label: labels?.specialties ?? "Specialties", value: coach.specialties },
    { n: "03", label: labels?.bestFor ?? "Best for", value: coach.bestFor },
    { n: "04", label: labels?.certification ?? "Certification", value: coach.certification },
  ]
  return (
    <>
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <Media id="common.texture" decorative className="absolute inset-0 size-full object-cover opacity-90" />
        <div aria-hidden className="absolute inset-0 bg-primary/40" />
        <div aria-hidden className="pointer-events-none absolute inset-x-3 inset-y-3 z-10 hidden border-x-[6px] border-primary-foreground/80 lg:block" />
        <div className="relative mx-auto grid w-full max-w-[1200px] gap-10 px-5 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8 lg:py-20">
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-stretch overflow-hidden rounded-sm border border-primary-foreground/30 text-xs font-medium">
                <span className="px-3 py-1.5 text-primary-foreground/70">{slotString(content, "coachDetail.experienceLabel")}</span>
                <span className="bg-primary-foreground/10 px-3 py-1.5 font-semibold text-highlight">{coach.experience}</span>
              </span>
              <span className="text-sm text-primary-foreground/75">{coach.role}</span>
            </div>
            <h1 className="mt-6 font-heading uppercase leading-[0.88] tracking-tight">
              <Reveal variant="rise" as="span" delay={0.05} className="block text-[clamp(2.75rem,7.4vw,7rem)]">
                {coach.name}
              </Reveal>
            </h1>
            <Reveal variant="rise" as="p" delay={0.2} className="mt-6 max-w-md text-lg leading-relaxed text-primary-foreground/80">
              {coach.intro}
            </Reveal>
            {bookCta ? (
              <Reveal variant="rise" delay={0.3} className="mt-7">
                <PadelButton link={bookCta} variant="primary" size="lg" />
              </Reveal>
            ) : null}
          </div>
          <Reveal variant="scale" delay={0.1} className="overflow-hidden rounded-[var(--ui-radius-panel)] border-4 border-highlight shadow-2xl">
            <Media media={coach.image} className="aspect-square w-full object-cover" />
          </Reveal>
        </div>
      </section>

      <section className="bg-background py-16 text-foreground lg:py-24">
        <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
          <Reveal variant="up" className="grid gap-4 sm:grid-cols-[40px_1fr] sm:gap-6">
            <span className="inline-flex size-9 items-center justify-center self-start rounded-full bg-highlight text-sm font-bold text-highlight-foreground">01</span>
            <div>
              <h2 className="text-xl font-semibold">{labels?.about ?? "About"}</h2>
              <div className="mt-5 max-w-3xl space-y-4 text-base leading-relaxed">
                {coach.bio.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              {coach.funFact ? (
                <p className="mt-6 inline-flex rounded-sm bg-secondary px-4 py-2 text-sm text-secondary-foreground">{coach.funFact}</p>
              ) : null}
            </div>
          </Reveal>
          <div className="mt-12 grid gap-8 border-t border-border pt-8 sm:grid-cols-3">
            {details.map((item, index) => (
              <Reveal key={item.label} variant="up" delay={index * 0.07} className="grid gap-3">
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-highlight text-xs font-bold text-highlight-foreground">{item.n}</span>
                <div>
                  <p className="text-base font-semibold">{item.label}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.value}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <PadelCtaDark slotId="coachDetail.cta" />
    </>
  )
}