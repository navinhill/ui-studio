"use client"

import * as React from "react"
import { Counter, Reveal, Stagger, StaggerItem, TextReveal } from "@navin_hill/ui-studio-motion/react"

import { useTemplate } from "../../react.tsx"
import { slotList, slotObject, slotString } from "../../slots.ts"
import { RELAY_TONE_BODY, RELAY_TONE_FILL, RELAY_TONE_SURFACE, RelayButton, RelayClosingCta, RelayFaqList, RelayLabel, cx } from "./chrome.tsx"
import type {
  RelayBenefitCard,
  RelayDiscussionVisual,
  RelayFeature,
  RelayHealthVisual,
  RelayLaunchVisual,
  RelayLink,
  RelayPlan,
  RelayTone,
} from "./content.ts"
import { Icon, type RelayIconName } from "./icons.tsx"
import { WorkspacePreview } from "./workspace.tsx"

const VALUE_ICONS: RelayIconName[] = ["target", "zap", "users"]
const VALUE_TONES: RelayTone[] = ["brand", "neutral", "soft"]
const INTEGRATION_ICONS: RelayIconName[] = ["messages-square", "palette", "folder-open", "file-text", "git-branch", "workflow"]

/* ------------------------------------------------------- section intro */

function SectionIntro({
  labelId,
  titleId,
  bodyId,
  align = "left",
}: {
  labelId?: string
  titleId: string
  bodyId: string
  align?: "left" | "center"
}) {
  const { content } = useTemplate()
  const label = labelId ? slotString(content, labelId) : ""
  const title = slotString(content, titleId)
  const body = slotString(content, bodyId)
  const centered = align === "center"
  return (
    <div className={cx("flex max-w-[880px] flex-col gap-4", centered && "mx-auto items-center text-center")}>
      {label ? (
        <Reveal variant="up" as="div">
          <RelayLabel className={cx(centered && "justify-center")}>{label}</RelayLabel>
        </Reveal>
      ) : null}
      <Reveal
        variant="up"
        as="h2"
        delay={0.08}
        className="text-balance font-heading text-4xl font-bold leading-[1.08] tracking-[-0.045em] text-foreground sm:text-[46px] lg:text-[58px]"
      >
        {title}
      </Reveal>
      {body ? (
        <Reveal
          variant="up"
          as="p"
          delay={0.16}
          className={cx(
            "max-w-[660px] text-base font-medium leading-[1.5] tracking-[-0.015em] text-muted-foreground lg:text-lg",
            centered && "mx-auto",
          )}
        >
          {body}
        </Reveal>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------ hero */

export function HeroSection() {
  const { content } = useTemplate()
  const label = slotString(content, "home.hero.label")
  const title = slotString(content, "home.hero.title")
  const body = slotString(content, "home.hero.body")
  const primary = slotObject<RelayLink>(content, "home.hero.primary")
  const secondary = slotObject<RelayLink>(content, "home.hero.secondary")
  const tagline = slotString(content, "home.showcase.tagline")
  const badge = slotString(content, "home.showcase.badge")

  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1200px] px-5 pb-12 pt-10 sm:px-7 sm:pb-14 sm:pt-12 lg:px-10 lg:pb-12 lg:pt-14">
        <div className="flex flex-col gap-4">
          {label ? (
            <Reveal variant="rise" delay={0.05}>
              <RelayLabel>{label}</RelayLabel>
            </Reveal>
          ) : null}

          <div className="grid gap-4 lg:grid-cols-[minmax(0,670px)_334px] lg:items-center lg:gap-8">
            <h1 className="font-heading text-[52px] font-extrabold leading-[1.04] tracking-[-0.045em] text-foreground md:text-[76px] xl:text-[92px]">
              <TextReveal
                as="span"
                text={title}
                by="word"
                trigger="mount"
                delay={0.1}
                stagger={0.09}
                y={24}
                blur={8}
                duration={0.85}
                easing="outExpo"
                className="block"
              />
            </h1>

            <Reveal
              variant="rise"
              trigger="mount"
              delay={0.25}
              duration={1.1}
              className="flex max-w-[520px] flex-col gap-4 lg:max-w-[334px] lg:pb-1.5"
            >
              {body ? (
                <p className="text-base font-medium leading-[1.5] tracking-[-0.015em] text-muted-foreground lg:text-lg">{body}</p>
              ) : null}
              {primary || secondary ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  {primary ? <RelayButton link={primary} variant="highlight" /> : null}
                  {secondary ? <RelayButton link={secondary} variant="outline" /> : null}
                </div>
              ) : null}
            </Reveal>
          </div>
        </div>

        <Reveal variant="rise" trigger="mount" delay={0.38} duration={1.2} className="mt-7">
          <div
            id="product"
            data-relay-anchor="product"
            className="scroll-mt-6 overflow-hidden rounded-[var(--ui-radius-panel)] bg-highlight px-3 pt-4 text-highlight-foreground sm:px-6 sm:pt-6 lg:px-11 lg:pt-9"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold leading-[1.35] sm:text-base">{tagline}</p>
              {badge ? (
                <p className="hidden items-center gap-1.5 text-xs font-semibold leading-[1.35] text-highlight-foreground/80 sm:flex">
                  <span aria-hidden className="size-2 shrink-0 rounded-full bg-highlight-foreground/70" />
                  {badge}
                </p>
              ) : null}
            </div>
            <div className="mt-3 sm:mt-5">
              <WorkspacePreview />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* --------------------------------------------------- value proposition */

export function ValueSection() {
  const { content } = useTemplate()
  const cards = slotList<RelayBenefitCard>(content, "home.value.cards")
  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-12 sm:px-7 sm:py-16 lg:px-10 lg:pb-[84px] lg:pt-16">
        <SectionIntro labelId="home.value.label" titleId="home.value.title" bodyId="home.value.body" />
        <Stagger className="mt-8 grid gap-3.5 md:grid-cols-3" stagger={0.08}>
          {cards.map((card, index) => {
            const tone = VALUE_TONES[index % VALUE_TONES.length] ?? "brand"
            return (
              <StaggerItem key={card.title} variant="up" className="h-full">
                <article
                  className={cx(
                    "flex h-full flex-col gap-5 rounded-[var(--ui-radius-panel)] p-5 lg:p-6",
                    RELAY_TONE_SURFACE[tone],
                  )}
                >
                  <span
                    aria-hidden
                    className="grid size-[54px] shrink-0 place-items-center rounded-full bg-card text-card-foreground"
                  >
                    <Icon name={VALUE_ICONS[index % VALUE_ICONS.length] ?? "target"} className="size-7" />
                  </span>
                  <div className="flex flex-col gap-2">
                    <h3 className="font-heading text-2xl font-bold leading-[1.15] tracking-[-0.025em]">{card.title}</h3>
                    <p className={cx("text-base font-medium leading-[1.4]", RELAY_TONE_BODY[tone])}>{card.body}</p>
                  </div>
                </article>
              </StaggerItem>
            )
          })}
        </Stagger>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- features */

function FeatureCard({
  label,
  title,
  body,
  tone,
  visualFirst = false,
  children,
}: {
  label: string
  title: string
  body: string
  tone: RelayTone
  visualFirst?: boolean
  children: React.ReactNode
}) {
  return (
    <Reveal variant="up" className="rounded-[var(--ui-radius-panel)] bg-card p-3.5 text-card-foreground sm:p-5 lg:p-[30px]">
      <div
        className={cx(
          "flex flex-col gap-4 lg:items-center lg:gap-11",
          visualFirst ? "lg:flex-row-reverse" : "lg:flex-row",
        )}
      >
        <div className="flex flex-1 flex-col gap-4 px-0.5 sm:px-2 lg:px-3 lg:py-6">
          <RelayLabel>{label}</RelayLabel>
          <h3 className="text-balance font-heading text-2xl font-bold leading-[1.15] tracking-[-0.025em] lg:text-[26px]">
            {title}
          </h3>
          <p className="text-base font-medium leading-[1.5] tracking-[-0.015em] text-muted-foreground lg:text-lg">{body}</p>
        </div>
        <div
          className={cx(
            "flex min-h-[220px] w-full items-center justify-center rounded-[var(--ui-radius-panel)] p-3 sm:p-6 lg:min-h-[258px] lg:w-[520px] lg:shrink-0",
            RELAY_TONE_SURFACE[tone],
          )}
        >
          {children}
        </div>
      </div>
    </Reveal>
  )
}

function LaunchTimelinePreview({ visual }: { visual: RelayLaunchVisual }) {
  return (
    <div className="w-full max-w-[472px] rounded-[var(--ui-radius-panel)] bg-card p-4 text-card-foreground">
      <div className="flex items-center justify-between gap-3">
        <p className="text-base font-bold leading-[1.35]">{visual.title}</p>
        <span className="rounded-full bg-muted px-2.5 py-1.5 text-xs font-semibold leading-none text-foreground">
          {visual.badge}
        </span>
      </div>
      <Stagger className="mt-3.5 flex flex-col gap-3.5" stagger={0.08}>
        {visual.rows.map((row) => (
          <div key={row.label} className="flex items-center gap-2.5">
            <span className="w-24 shrink-0 text-[11px] font-semibold leading-[1.35]">{row.label}</span>
            <span className="flex h-[18px] flex-1 overflow-hidden rounded-full bg-muted">
              <StaggerItem
                variant="left"
                distance={30}
                className={cx("block h-full rounded-full", RELAY_TONE_FILL[row.tone])}
                style={{ width: `${row.width}%` }}
              />
            </span>
          </div>
        ))}
      </Stagger>
    </div>
  )
}

function DiscussionPreview({ visual }: { visual: RelayDiscussionVisual }) {
  return (
    <div className="w-full max-w-[382px] rounded-[var(--ui-radius-panel)] bg-card p-4 text-card-foreground">
      <p className="text-base font-bold leading-[1.35]">{visual.title}</p>
      <ul className="mt-3.5 flex flex-col gap-3.5">
        {visual.comments.map((comment) => (
          <li key={comment.name} className="flex gap-2.5">
            <span
              aria-hidden
              className={cx(
                "grid size-8 shrink-0 place-items-center rounded-full text-[10px] font-bold leading-none",
                RELAY_TONE_SURFACE[comment.tone],
              )}
            >
              {comment.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline gap-x-1.5 text-xs leading-[1.35]">
                <span className="font-semibold text-foreground">{comment.name}</span>
                <span className="font-medium text-muted-foreground">{comment.time}</span>
              </p>
              <p className="mt-1 text-xs font-medium leading-[1.5] text-foreground/80">{comment.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-3.5 flex items-center justify-between gap-2 border-t-2 border-border pt-3.5 text-xs font-medium text-muted-foreground">
        <span>{visual.reply}</span>
        <Icon name="message-circle" className="size-[18px] shrink-0" />
      </div>
    </div>
  )
}

function HealthPreview({ visual }: { visual: RelayHealthVisual }) {
  return (
    <div className="w-full max-w-[382px] rounded-[var(--ui-radius-panel)] bg-card p-[18px] text-card-foreground">
      <p className="text-base font-bold leading-[1.35]">{visual.title}</p>
      <div className="mt-3.5 flex items-center gap-2">
        <p className="font-heading text-[44px] font-extrabold leading-none tracking-[-0.06em]">
          <Counter value={visual.value} suffix="%" duration={1.6} />
        </p>
        {visual.badge ? (
          <span className="rounded-full bg-secondary px-2.5 py-1.5 text-xs font-semibold leading-none text-secondary-foreground">
            {visual.badge}
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-xs font-medium leading-[1.35] text-muted-foreground">{visual.caption}</p>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-muted">
        <Reveal variant="left" distance={40} className="h-full rounded-full bg-highlight" style={{ width: `${visual.value}%` }} />
      </div>
      <div className="mt-3.5 grid grid-cols-3 gap-1.5">
        {visual.stats.map((stat) => (
          <div key={stat.label} className={cx("flex flex-col gap-1 rounded-sm p-2.5", RELAY_TONE_SURFACE[stat.tone])}>
            <p className="text-xl font-bold leading-[1.35]">{stat.value}</p>
            <p className={cx("text-[10px] font-medium leading-[1.35]", RELAY_TONE_BODY[stat.tone])}>{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export function FeaturesSection() {
  const { content } = useTemplate()
  const plan = slotObject<RelayFeature<RelayLaunchVisual>>(content, "home.features.plan")
  const collaborate = slotObject<RelayFeature<RelayDiscussionVisual>>(content, "home.features.collaborate")
  const track = slotObject<RelayFeature<RelayHealthVisual>>(content, "home.features.track")

  return (
    <section id="features" data-relay-anchor="features" className="scroll-mt-6 bg-muted text-foreground">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-12 sm:px-7 sm:py-16 lg:px-10 lg:py-[84px]">
        <SectionIntro labelId="home.features.label" titleId="home.features.title" bodyId="home.features.body" />
        <div className="mt-7 flex flex-col gap-7">
          {plan ? (
            <FeatureCard label={plan.label} title={plan.title} body={plan.body} tone="brand">
              <LaunchTimelinePreview visual={plan.visual} />
            </FeatureCard>
          ) : null}
          {collaborate ? (
            <FeatureCard label={collaborate.label} title={collaborate.title} body={collaborate.body} tone="soft" visualFirst>
              <DiscussionPreview visual={collaborate.visual} />
            </FeatureCard>
          ) : null}
          {track ? (
            <FeatureCard label={track.label} title={track.title} body={track.body} tone="neutral">
              <HealthPreview visual={track.visual} />
            </FeatureCard>
          ) : null}
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------- integrations */

export function IntegrationsSection() {
  const { content } = useTemplate()
  const items = slotList<string>(content, "home.integrations.items")
  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-12 sm:px-7 sm:py-16 lg:px-10 lg:py-[72px]">
        <div className="flex flex-col items-center gap-4 text-center">
          <Reveal
            variant="up"
            as="h2"
            className="max-w-[900px] text-balance font-heading text-4xl font-bold leading-[1.08] tracking-[-0.045em] text-foreground sm:text-[46px] lg:text-[58px]"
          >
            {slotString(content, "home.integrations.title")}
          </Reveal>
          <Reveal
            variant="up"
            as="p"
            delay={0.08}
            className="max-w-[600px] text-base font-medium leading-[1.5] tracking-[-0.015em] text-muted-foreground lg:text-lg"
          >
            {slotString(content, "home.integrations.body")}
          </Reveal>
        </div>
        <Stagger
          className="mx-auto mt-8 grid w-full max-w-[322px] grid-cols-2 gap-3.5 sm:max-w-[500px] sm:grid-cols-3 lg:flex lg:max-w-none lg:justify-center"
          stagger={0.06}
        >
          {items.map((item, index) => (
            <StaggerItem key={item} variant="up" duration={0.6} className="lg:w-[154px] lg:shrink-0">
              <div className="flex h-full flex-col items-center justify-center gap-2.5 rounded-[var(--ui-radius-panel)] border-2 border-border bg-card px-3 py-4 text-card-foreground lg:py-[18px]">
                <Icon name={INTEGRATION_ICONS[index % INTEGRATION_ICONS.length] ?? "workflow"} className="size-[30px]" />
                <p className="text-center text-[13px] font-semibold leading-[1.35]">{item}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- pricing */

export function PricingSection() {
  const { content } = useTemplate()
  const plans = slotList<RelayPlan>(content, "home.pricing.plans")
  return (
    <section id="pricing" data-relay-anchor="pricing" className="scroll-mt-6 bg-muted text-foreground">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-12 sm:px-7 sm:py-16 lg:px-10 lg:py-20">
        <SectionIntro labelId="home.pricing.label" titleId="home.pricing.title" bodyId="home.pricing.body" align="center" />
        <Stagger className="mt-7 grid gap-3.5 lg:grid-cols-3" stagger={0.08}>
          {plans.map((plan) => (
            <StaggerItem key={plan.name} variant="up" className="h-full">
              <article
                className={cx(
                  "flex h-full flex-col gap-[18px] rounded-[var(--ui-radius-panel)] border-2 p-5 lg:p-6",
                  plan.featured ? "border-primary bg-secondary text-secondary-foreground" : "border-border bg-card text-card-foreground",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading text-2xl font-extrabold leading-[1.35] tracking-[-0.04em]">{plan.name}</h3>
                  {plan.featured && plan.badge ? (
                    <span className="rounded-full bg-highlight px-2.5 py-1.5 text-xs font-semibold leading-none text-highlight-foreground">
                      {plan.badge}
                    </span>
                  ) : null}
                </div>
                <div className="flex items-end gap-1">
                  <span className="font-heading text-5xl font-extrabold leading-none tracking-[-0.06em]">{plan.price}</span>
                  <span className={cx("pb-0.5 text-xs font-medium leading-[1.35]", plan.featured ? "text-secondary-foreground/70" : "text-muted-foreground")}>
                    {plan.period}
                  </span>
                </div>
                <p className={cx("text-sm font-medium leading-[1.4]", plan.featured ? "text-secondary-foreground/70" : "text-muted-foreground")}>
                  {plan.description}
                </p>
                <div aria-hidden className="h-0.5 w-full bg-border" />
                <ul className="flex flex-col gap-[18px]">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm font-medium leading-[1.35]">
                      <span
                        aria-hidden
                        className="mt-px grid size-4 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
                      >
                        <Icon name="check" className="size-2.5" strokeWidth={3.2} />
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-0.5">
                  <RelayButton link={plan.cta} variant={plan.featured ? "ink" : "outline"} />
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------- faq */

export function FaqSection() {
  return (
    <section id="faq" data-relay-anchor="faq" className="scroll-mt-6 bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-12 sm:px-7 sm:py-16 lg:px-10 lg:py-[84px]">
        <SectionIntro labelId="home.faq.label" titleId="home.faq.title" bodyId="home.faq.body" />
        <RelayFaqList className="mt-7" />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- home page */

export function RelayHomePage() {
  return (
    <>
      <HeroSection />
      <ValueSection />
      <FeaturesSection />
      <IntegrationsSection />
      <PricingSection />
      <FaqSection />
      <RelayClosingCta />
    </>
  )
}
