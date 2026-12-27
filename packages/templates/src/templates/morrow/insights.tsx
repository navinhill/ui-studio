"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { slotList, slotObject, slotString } from "../../slots.ts"
import { Media, useTemplate } from "../../react.tsx"
import {
  MorrowCtaBand,
  MorrowTextLink,
  PageHeader,
  PostCard,
  RichText,
  SECTION_Y,
  SHELL,
  SearchIcon,
  SectionHeading,
  cx,
} from "./chrome.tsx"
import type { MorrowFilterLabels, MorrowPost, MorrowPostLabels, MorrowTopic } from "./content.ts"
import { MorrowNotFoundPage } from "./company.tsx"

/* ------------------------------------------------------------ insights page */

/** Searchable, topic-filterable grid of all CMS posts. */
export function AllPostsSection() {
  const { content } = useTemplate()
  const posts = slotList<MorrowPost>(content, "posts.items")
  const topics = slotList<MorrowTopic>(content, "topics.items")
  const labels = slotObject<MorrowFilterLabels>(content, "insights.filter") ?? {
    searchLabel: "",
    searchPlaceholder: "",
    topicLabel: "",
    topicAll: "",
    clearLabel: "",
    empty: "",
  }
  const [query, setQuery] = React.useState("")
  const [topic, setTopic] = React.useState("")
  const needle = query.trim().toLowerCase()
  const filtered = posts.filter((post) => {
    const matchesTopic = !topic || post.topicSlug === topic
    const haystack = (post.title + " " + post.excerpt + " " + post.topic).toLowerCase()
    const matchesQuery = !needle || haystack.includes(needle)
    return matchesTopic && matchesQuery
  })
  const dirty = needle.length > 0 || topic.length > 0
  const clear = () => {
    setQuery("")
    setTopic("")
  }
  return (
    <section className="bg-background pb-16 pt-2 text-foreground lg:pb-24">
      <div className={SHELL}>
        <Reveal variant="up">
          <form
            role="search"
            onSubmit={(event) => event.preventDefault()}
            className="flex flex-col gap-2 rounded-sm border border-border bg-background p-2 sm:inline-flex sm:flex-row sm:items-center sm:gap-0 sm:p-1.5"
          >
            <div className="flex items-center gap-2.5 px-2.5 sm:w-[280px]">
              <SearchIcon className="size-[18px] shrink-0 text-muted-foreground" />
              <label className="sr-only" htmlFor="morrow-insights-search">
                {labels.searchLabel}
              </label>
              <input
                id="morrow-insights-search"
                name="Search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={labels.searchPlaceholder}
                className="h-10 w-full min-w-0 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-none"
              />
            </div>
            <span aria-hidden className="hidden h-8 w-px bg-border sm:block" />
            <div className="flex items-center gap-1 px-2.5 sm:w-[210px]">
              <label htmlFor="morrow-insights-topic" className="shrink-0 text-[15px] leading-none text-muted-foreground">
                {labels.topicLabel}
              </label>
              <select
                id="morrow-insights-topic"
                name="Topic"
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                className="h-10 min-w-0 flex-1 bg-transparent px-2 text-[15px] font-medium text-foreground outline-none focus-visible:outline-none"
              >
                <option value="">{labels.topicAll}</option>
                {topics.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={clear}
              disabled={!dirty}
              className="h-10 shrink-0 rounded-sm border border-border px-4 text-[15px] font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-60"
            >
              {labels.clearLabel}
            </button>
          </form>
        </Reveal>

        {filtered.length > 0 ? (
          <Stagger className="mt-9 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" stagger={0.06}>
            {filtered.map((post) => (
              <StaggerItem key={post.slug} variant="up" className="h-full">
                <PostCard post={post} headingLevel={2} />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <Reveal variant="fade" className="mt-9 rounded-[var(--ui-radius-panel)] border border-dashed border-border p-10 text-center">
            <p className="text-base leading-[1.6] text-muted-foreground">{labels.empty}</p>
          </Reveal>
        )}
      </div>
    </section>
  )
}

export function MorrowInsightsPage() {
  const { content } = useTemplate()
  return (
    <>
      <PageHeader title={slotString(content, "insights.hero.title")} body={slotString(content, "insights.hero.body")} />
      <AllPostsSection />
      <MorrowCtaBand />
    </>
  )
}

/* ----------------------------------------------------------- post detail page */

export function MorrowPostDetailPage({ slug }: { slug?: string } = {}) {
  const { content } = useTemplate()
  const posts = slotList<MorrowPost>(content, "posts.items")
  const labels = slotObject<MorrowPostLabels>(content, "postDetail")
  const index = slug ? posts.findIndex((item) => item.slug === slug) : 0
  const post = index >= 0 ? posts[index] : undefined
  if (!post || !labels) return <MorrowNotFoundPage />

  const count = posts.length
  const more: MorrowPost[] = []
  for (let step = 1; step <= count && more.length < 3; step++) {
    const candidate = posts[(index + step) % count]
    if (candidate && candidate.slug !== post.slug) more.push(candidate)
  }

  return (
    <>
      <section className="bg-background pb-10 pt-12 text-foreground lg:pt-[88px]">
        <div className={SHELL}>
          <Reveal variant="rise">
            <MorrowTextLink link={labels.back} squareFirst />
          </Reveal>
          <Reveal variant="rise" as="p" delay={0.06} className="mt-9 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] leading-[1.5] text-muted-foreground">
            <span>{post.date}</span>
            <span aria-hidden className="size-1 rounded-full bg-muted-foreground" />
            <span>{post.readTime}</span>
          </Reveal>
          <Reveal
            variant="rise"
            as="h1"
            delay={0.1}
            className="mt-4 max-w-[1000px] font-heading text-[clamp(2.25rem,4.6vw,4rem)] font-medium leading-[1.06] tracking-[-0.04em]"
          >
            {post.title}
          </Reveal>
          <Reveal variant="rise" as="p" delay={0.18} className="mt-6 max-w-[760px] text-[19px] leading-[1.55] tracking-[-0.008em] text-muted-foreground">
            {post.excerpt}
          </Reveal>
        </div>
      </section>

      <section className="bg-background pb-6 text-foreground">
        <div className={SHELL}>
          <Reveal variant="scale" className="overflow-hidden rounded-[var(--ui-radius-panel)] bg-secondary">
            <Media media={post.cover} className="aspect-[16/10] w-full object-cover lg:aspect-[2/1]" />
          </Reveal>
        </div>
      </section>

      <section className="bg-background py-14 text-foreground lg:py-20">
        <div className={cx(SHELL, "grid gap-12 lg:grid-cols-[300px_minmax(0,640px)] lg:justify-between lg:gap-16")}>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <Reveal variant="up">
              <dl className="border-t border-border text-[15px] leading-[1.5]">
                <div className="flex items-baseline justify-between gap-4 border-b border-border py-3.5">
                  <dt className="text-muted-foreground">{labels.publishedLabel}</dt>
                  <dd className="text-right font-medium">{post.date}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-border py-3.5">
                  <dt className="text-muted-foreground">{labels.readingLabel}</dt>
                  <dd className="text-right font-medium">{post.readMinutes + " " + labels.readUnit}</dd>
                </div>
              </dl>
              <div className="mt-8 rounded-[var(--ui-radius-panel)] bg-secondary p-6 text-secondary-foreground">
                <p className="text-[15px] font-medium leading-[1.5]">{labels.aside.title}</p>
                <p className="mt-3 text-[15px] leading-[1.55] text-muted-foreground">{labels.aside.body}</p>
                <MorrowTextLink link={labels.aside.cta} className="mt-5" />
              </div>
            </Reveal>
          </aside>
          <article>
            <Reveal variant="up">
              <RichText blocks={post.body} />
            </Reveal>
          </article>
        </div>
      </section>

      {more.length > 0 ? (
        <section className={cx("bg-background text-foreground", SECTION_Y)}>
          <div className={SHELL}>
            <SectionHeading title={labels.more.title} subtitle={labels.more.subtitle} action={labels.more.action} />
            <Stagger className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" stagger={0.07}>
              {more.map((item) => (
                <StaggerItem key={item.slug} variant="up" className="h-full">
                  <PostCard post={item} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      <MorrowCtaBand />
    </>
  )
}

