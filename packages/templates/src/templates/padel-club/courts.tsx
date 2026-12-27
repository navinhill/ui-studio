"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, useTemplate } from "../../react.tsx"
import type { MediaRef } from "../../schema.ts"
import { slotList, slotMedia, slotObject, slotString } from "../../slots.ts"
import {
  DisplayTitle,
  PADEL_TONE_PANEL,
  PadelButton,
  PadelCtaDark,
  PadelHero,
  cx,
} from "./chrome.tsx"
import type { PadelAmenityCard, PadelCourtCard, PadelHeroStat, PadelLink, PadelRate } from "./content.ts"

export function PadelCourtsPage() {
  const { content } = useTemplate()
  const heroImage = slotMedia(content, "courts.hero.image")
  const heroStats = slotList<PadelHeroStat>(content, "courts.hero.stats")
  const courtCards = slotList<PadelCourtCard>(content, "courts.courts.cards")
  const rates = slotList<PadelRate>(content, "courts.pricing.rates")
  const pricingCta = slotObject<PadelLink>(content, "courts.pricing.cta")
  const noteCta = slotObject<PadelLink>(content, "courts.pricing.noteCta")
  const pricingPhoto = slotMedia(content, "courts.pricing.photo")
  const amenities = slotList<PadelAmenityCard>(content, "courts.amenities.cards")
  const amenitiesList = slotList<string>(content, "courts.amenities.list")
  const photos = slotList<MediaRef>(content, "courts.gallery.photos")
  const galleryCta = slotObject<PadelLink>(content, "courts.gallery.cta")

  return (
    <>
      <PadelHero
        titleTop={slotString(content, "courts.hero.titleTop")}
        titleAccent={slotString(content, "courts.hero.titleAccent")}
        body={slotString(content, "courts.hero.body")}
        primary={slotObject<PadelLink>(content, "courts.hero.primaryCta")}
        secondary={slotObject<PadelLink>(content, "courts.hero.secondaryCta")}
        titleSize="lg"
        media={heroImage}
        footer={
          <Stagger className="grid grid-cols-2 gap-6 border-t border-primary-foreground/20 pt-8 lg:grid-cols-4" stagger={0.06}>
            {heroStats.map((stat) => (
              <StaggerItem key={stat.label} variant="up">
                <p className="font-heading text-3xl uppercase leading-none sm:text-4xl">{stat.value}</p>
                <p className="mt-2 text-sm text-primary-foreground/70">{stat.label}</p>
              </StaggerItem>
            ))}
          </Stagger>
        }
      />

      {/* court cards */}
      <section id="rates" className="scroll-mt-6 bg-background py-20 text-foreground lg:py-28">
        <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
          <Reveal variant="up">
            <DisplayTitle
              top={slotString(content, "courts.courts.titleTop")}
              accent={slotString(content, "courts.courts.titleAccent")}
              className="text-5xl sm:text-6xl lg:text-7xl"
              accentClassName="text-primary"
            />
          </Reveal>
          <Stagger className="mt-12 grid gap-5 md:grid-cols-2" stagger={0.09}>
            {courtCards.map((card) => (
              <StaggerItem key={card.title} variant="up" className="h-full">
                <article className={cx("group relative flex min-h-[420px] flex-col justify-end overflow-hidden rounded-[var(--ui-radius-panel)] border p-6 sm:p-8", PADEL_TONE_PANEL[card.tone])}>
                  <Media media={card.image} decorative className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/25 to-transparent" />
                  <div className="relative">
                    <span className="inline-flex rounded-full bg-background px-3 py-1 text-xs font-semibold text-foreground">{card.kicker}</span>
                    <h3 className="mt-3 max-w-sm font-heading text-3xl uppercase leading-[0.95] text-background sm:text-4xl">{card.title}</h3>
                    <div className="mt-5">
                      <PadelButton link={card.cta} variant={card.tone === "accent" ? "ink" : "cream"} />
                    </div>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* pricing panel */}
      <section className="bg-background pb-20 text-foreground lg:pb-28">
        <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
          <div className="relative overflow-hidden rounded-[var(--ui-radius-panel)] bg-primary px-6 py-12 text-primary-foreground sm:px-10 lg:px-12 lg:py-16">
            <Media id="common.texture" decorative className="absolute inset-0 size-full object-cover opacity-60" />
            <div aria-hidden className="absolute inset-0 bg-primary/70" />
            <div className="relative grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
              <div>
                <Reveal variant="up">
                  <DisplayTitle
                    top={slotString(content, "courts.pricing.titleTop")}
                    accent={slotString(content, "courts.pricing.titleAccent")}
                    className="text-5xl sm:text-6xl lg:text-7xl"
                    accentClassName="text-highlight"
                  />
                </Reveal>
                <Reveal variant="up" delay={0.1} as="p" className="mt-5 max-w-sm text-base leading-relaxed text-primary-foreground/75">
                  {slotString(content, "courts.pricing.body")}
                </Reveal>
                {pricingCta ? (
                  <div className="mt-6">
                    <PadelButton link={pricingCta} variant="primary" />
                  </div>
                ) : null}
              </div>
              <div className="space-y-3 lg:mr-40">
                <Stagger className="space-y-3" stagger={0.07}>
                  {rates.map((rate) => (
                    <StaggerItem key={rate.name} variant="up">
                      <div className="flex items-center justify-between gap-6 rounded-sm bg-secondary px-5 py-4 text-secondary-foreground">
                        <div>
                          <p className="font-heading text-xl uppercase leading-tight">{rate.name}</p>
                          <p className="mt-1 text-sm text-secondary-foreground/70">{rate.detail}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-heading text-4xl leading-none text-primary">{rate.price}</p>
                          <p className="mt-1 text-xs text-secondary-foreground/70">{rate.unit}</p>
                        </div>
                      </div>
                    </StaggerItem>
                  ))}
                </Stagger>
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm bg-primary/60 px-5 py-4 backdrop-blur">
                  <p className="text-sm text-primary-foreground/85">{slotString(content, "courts.pricing.note")}</p>
                  {noteCta ? <PadelButton link={noteCta} variant="lime" /> : null}
                </div>
              </div>
            </div>
            {pricingPhoto ? (
              <Media media={pricingPhoto} decorative className="pointer-events-none absolute bottom-0 right-0 hidden h-56 w-56 rounded-tl-[var(--ui-radius-panel)] object-cover lg:block" />
            ) : null}
          </div>
        </div>
      </section>

      {/* amenities */}
      <section className="bg-background pb-20 text-foreground lg:pb-28">
        <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
          <Reveal variant="up">
            <DisplayTitle
              top={slotString(content, "courts.amenities.titleTop")}
              accent={slotString(content, "courts.amenities.titleAccent")}
              className="text-center text-5xl sm:text-6xl lg:text-7xl"
              accentClassName="text-primary"
            />
          </Reveal>
          <Stagger className="mt-12 grid gap-5 md:grid-cols-2" stagger={0.09}>
            {amenities.map((card) => (
              <StaggerItem key={card.title} variant="up" className="h-full">
                <article className="group relative flex min-h-[360px] items-end overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card text-background">
                  <Media media={card.image} decorative className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/20 to-transparent" />
                  <div className="relative w-full p-6 text-center sm:p-8">
                    <h3 className="font-heading text-3xl uppercase leading-tight sm:text-4xl">{card.title}</h3>
                    <p className="mx-auto mt-2 max-w-xs text-sm text-background/80">{card.body}</p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
          <Stagger as="ul" className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3" stagger={0.05}>
            {amenitiesList.map((item) => (
              <StaggerItem key={item} as="li" variant="fade" className="flex items-center gap-2 text-sm font-medium">
                <span aria-hidden className="inline-flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  ✓
                </span>
                {item}
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* gallery */}
      <section className="bg-background pb-20 text-foreground lg:pb-24">
        <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal variant="up">
              <DisplayTitle
                top={slotString(content, "courts.gallery.titleTop")}
                accent={slotString(content, "courts.gallery.titleAccent")}
                className="text-5xl sm:text-6xl lg:text-7xl"
                accentClassName="text-primary"
              />
            </Reveal>
            {galleryCta ? <PadelButton link={galleryCta} variant="ink" /> : null}
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-12">
            {photos.map((photo, index) => {
              const span = index % 4 === 0 || index % 4 === 3 ? "sm:col-span-7" : "sm:col-span-5"
              return (
                <Reveal key={photo.src} variant="scale" delay={(index % 2) * 0.08} className={cx("sm:col-span-6", span)}>
                  <div className="group aspect-[16/9] overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-secondary">
                    <Media media={photo} className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <PadelCtaDark slotId="courts.cta" />
    </>
  )
}