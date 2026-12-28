"use client"

import * as React from "react"
import { HoverLift, ImageCurtain, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import { DentaoAppointmentBanner } from "./chrome.tsx"
import type { DentaoPost } from "./content.ts"

export function DentaoBlogPage() {
  const { content } = useTemplate()
  const posts = slotList<DentaoPost>(content, "blog.posts")
  const [activeCategory, setActiveCategory] = React.useState<string>("All")

  const categories = React.useMemo(() => {
    const uniq = Array.from(new Set(posts.map((p) => p.category)))
    return ["All", ...uniq]
  }, [posts])

  const featured = posts.find((p) => p.featured) ?? posts[0]
  const filtered = activeCategory === "All" ? posts : posts.filter((p) => p.category === activeCategory)

  return (
    <div className="flex flex-col">
      <section className="mx-auto w-full max-w-6xl px-5 pt-14 pb-10 sm:px-8 sm:pt-20">
        <Reveal variant="rise" className="max-w-3xl">
          <p className="font-mono text-xs tracking-[0.18em] uppercase text-primary">
            <Slot id="blog.hero.eyebrow" />
          </p>
          <h1 className="mt-3 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
            <Slot id="blog.hero.title" />
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            <Slot id="blog.hero.lead" />
          </p>
        </Reveal>
      </section>

      {featured ? (
        <section className="mx-auto w-full max-w-6xl px-5 pb-12 sm:px-8">
          <Reveal variant="up">
            <TemplateLink
              href={`/blog/${featured.slug}`}
              className="group grid overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card transition-colors hover:border-primary/50 lg:grid-cols-[1.1fr_0.9fr]"
            >
              <div className="overflow-hidden bg-secondary/40">
                <Media
                  media={featured.image}
                  priority
                  className="aspect-[16/10] size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-col justify-center p-8 sm:p-10">
                <span className="font-mono text-xs uppercase text-primary">
                  {featured.category} · {featured.readTime}
                </span>
                <h2 className="mt-3 font-heading text-2xl font-medium text-foreground group-hover:text-primary sm:text-3xl">
                  {featured.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{featured.excerpt}</p>
                <div className="mt-6 flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {featured.author} · {featured.authorRole}
                  </span>
                  <span className="font-medium text-primary">Read guide →</span>
                </div>
              </div>
            </TemplateLink>
          </Reveal>
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-6xl px-5 pb-14 sm:px-8">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={
                activeCategory === cat
                  ? "rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground"
                  : "rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              }
            >
              {cat}
            </button>
          ))}
        </div>

        <Stagger className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => (
            <StaggerItem key={post.slug}>
              <HoverLift>
                <TemplateLink
                  href={`/blog/${post.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card transition-colors hover:border-primary/50"
                >
                  <div className="overflow-hidden bg-secondary/40">
                    <Media
                      media={post.image}
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between font-mono text-[11px] uppercase text-muted-foreground">
                      <span className="text-primary">{post.category}</span>
                      <span>{post.date}</span>
                    </div>
                    <h3 className="mt-2.5 font-heading text-lg font-medium leading-snug text-foreground group-hover:text-primary">
                      {post.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>
                    <span className="mt-4 font-mono text-[11px] text-muted-foreground">{post.readTime}</span>
                  </div>
                </TemplateLink>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <DentaoAppointmentBanner />
    </div>
  )
}

export function DentaoPostDetailPage({ slug }: { slug?: string }) {
  const { content } = useTemplate()
  const posts = slotList<DentaoPost>(content, "blog.posts")
  const post = posts.find((item) => item.slug === slug) ?? posts[0]
  if (!post) return null
  const related = posts.filter((item) => item.slug !== post.slug).slice(0, 3)

  return (
    <div className="flex flex-col">
      <article className="mx-auto w-full max-w-3xl px-5 pt-12 pb-16 sm:px-8 sm:pt-16">
        <TemplateLink href="/blog" className="font-mono text-xs text-primary hover:underline">
          ← All Patient Guides
        </TemplateLink>

        <Reveal variant="rise" className="mt-6">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase text-muted-foreground">
            <span className="text-primary">{post.category}</span>
            <span>·</span>
            <span>{post.date}</span>
            <span>·</span>
            <span>{post.readTime}</span>
          </div>
          <h1 className="mt-3 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-5xl">
            {post.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">{post.excerpt}</p>
          <p className="mt-4 text-xs text-muted-foreground">
            Written by <span className="font-medium text-foreground">{post.author}</span> · {post.authorRole}
          </p>
        </Reveal>

        <ImageCurtain className="mt-8 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
          <Media media={post.image} priority className="aspect-[16/10] w-full object-cover" />
        </ImageCurtain>

        <div className="mt-10 space-y-8 text-base leading-relaxed text-muted-foreground">
          <p className="text-foreground">{post.intro}</p>
          {post.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="font-heading text-2xl font-medium text-foreground">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
        </div>
      </article>

      <section className="border-t border-border bg-secondary/30">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          <p className="font-mono text-xs uppercase text-primary">More Patient Guides</p>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {related.map((item) => (
              <TemplateLink
                key={item.slug}
                href={`/blog/${item.slug}`}
                className="group rounded-[var(--ui-radius-panel)] border border-border bg-card p-5 transition-colors hover:border-primary/50"
              >
                <p className="font-mono text-[11px] uppercase text-primary">{item.category}</p>
                <h3 className="mt-2 font-heading text-lg font-medium text-foreground group-hover:text-primary">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs text-muted-foreground">{item.readTime}</p>
              </TemplateLink>
            ))}
          </div>
        </div>
      </section>

      <DentaoAppointmentBanner />
    </div>
  )
}
