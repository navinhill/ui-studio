import type { MediaRef, TemplateContent } from "../../schema.ts"

export interface SterlingLink {
  label: string
  href: string
}

export interface SterlingStat {
  value: number
  suffix: string
  label: string
  description: string
}

export interface SterlingService {
  slug: string
  index: string
  title: string
  summary: string
  deliverables: string[]
  image: MediaRef
}

export interface SterlingCaseStudy {
  slug: string
  client: string
  industry: string
  service: string
  location: string
  metric: string
  metricLabel: string
  title: string
  summary: string
  challenge: string
  approach: string
  outcome: string
  highlights: string[]
  image: MediaRef
}

export interface SterlingBlogPost {
  slug: string
  category: string
  date: string
  readTime: string
  title: string
  excerpt: string
  author: string
  authorRole: string
  image: MediaRef
  sections: Array<{ heading: string; body: string }>
}

export interface SterlingTeamMember {
  name: string
  role: string
  bio: string
  image: MediaRef
}

export interface SterlingValue {
  index: string
  title: string
  body: string
}

export interface SterlingOfficeChannel {
  title: string
  description: string
  actionLabel: string
  href: string
}

export const STERLING_CONTENT: TemplateContent = {
  nav: [
    { label: "Services", href: "/services" },
    { label: "Case Studies", href: "/case-studies" },
    { label: "About", href: "/about" },
    { label: "Blog", href: "/blogs" },
    { label: "Contact", href: "/contact" },
  ],
  slots: {
    "brand.name": "Sterling",
    "brand.eyebrow": "STERLING CONSULTING",
    "brand.tagline": "Strategic advisory and operational clarity for ambitious enterprises.",
    "nav.cta": { label: "Get in touch", href: "/contact" },
    "nav.menuLabel": "Toggle navigation menu",

    "home.hero.eyebrow": "Business Consulting Agency",
    "home.hero.title": "A better direction for lasting growth",
    "home.hero.body":
      "From strategic insight to execution, we help today's ambitious businesses navigate obstacles, capture opportunities, make informed decisions, and achieve measurable growth.",
    "home.hero.primaryCta": { label: "Book consultation", href: "/contact" },
    "home.hero.secondaryCta": { label: "Explore case studies", href: "/case-studies" },
    "home.hero.media": {
      media: "image",
      src: "hero-boardroom.webp",
      alt: "Sterling executive strategy workshop in a modern boardroom",
    },
    "home.hero.featuredEyebrow": "Featured case",
    "home.hero.featuredMetric": "+28% Revenue Growth",
    "home.hero.featuredTitle": "Helping Northbridge Improve Profitability Through Strategic Planning",
    "home.hero.featuredHref": "/case-studies/northbridge",
    "home.hero.featuredImage": {
      media: "image",
      src: "hero-featured.webp",
      alt: "Northbridge financial advisory leadership team",
    },

    "home.clients.label": "Trusted by 210+ enterprises worldwide",
    "home.clients.items": [
      "Northbridge Financial",
      "Apex Industrial",
      "Everwell Network",
      "Horizon Retail Co.",
      "Vertex Digital",
      "Meridian Logistics",
      "Vanguard Bio",
      "Kestrel Energy",
    ],

    "home.about.eyebrow": "About Sterling",
    "home.about.title": "We bring clarity to challenges and turn ambitious plans into measurable growth.",
    "home.about.body":
      "From board-level strategy to floor-level execution, we partner with leadership teams to uncover high-leverage opportunities, align operations, and build durable competitive advantage.",
    "home.about.cta": { label: "About the firm", href: "/about" },
    "home.about.stats": [
      {
        value: 210,
        suffix: "+",
        label: "Businesses Advised",
        description: "Helping enterprise and mid-market leaders navigate complex inflection points.",
      },
      {
        value: 96,
        suffix: "%",
        label: "Client Satisfaction",
        description: "Building multi-year advisory partnerships anchored in measurable outcomes.",
      },
      {
        value: 18,
        suffix: "+",
        label: "Years of Experience",
        description: "Combining commercial rigor with deep cross-industry operational knowledge.",
      },
    ],

    "home.services.eyebrow": "Our Services",
    "home.services.title": "Strategic expertise for what comes next",
    "home.services.body":
      "Tailored advisory practices designed to solve structural challenges, sharpen commercial performance, and accelerate sustainable expansion.",
    "home.services.cta": { label: "All services", href: "/services" },

    "home.cases.eyebrow": "Success Stories",
    "home.cases.title": "Transformations driven by practical strategy and execution",
    "home.cases.cta": { label: "View all case studies", href: "/case-studies" },

    "home.blogs.eyebrow": "News & Insights",
    "home.blogs.title": "Perspectives on strategy, leadership, and operational performance",
    "home.blogs.cta": { label: "Read all articles", href: "/blogs" },

    "about.header.eyebrow": "About Sterling",
    "about.header.title": "Trusted advisors delivering strategies that strengthen business performance.",
    "about.header.body":
      "We bring clarity to complex executive decisions and turn ambitious multi-year plans into measurable commercial progress.",
    "about.story.media": {
      media: "image",
      src: "about-editorial.webp",
      alt: "Sterling senior partners reviewing quarterly strategic roadmap",
    },
    "about.story.secondaryMedia": {
      media: "image",
      src: "about-studio.webp",
      alt: "Sterling Miami headquarters architectural interior",
    },
    "about.story.title": "Commercial perspective paired with hands-on execution.",
    "about.story.body":
      "Founded to bridge the gap between high-level consulting decks and operational reality, Sterling embeds directly with executive teams to turn strategic intent into daily discipline.",
    "about.pillars": [
      {
        index: "01",
        title: "Clear Direction",
        body: "We cut through organizational noise to identify what matters most and create a focused path forward for your leadership team.",
      },
      {
        index: "02",
        title: "Practical Insight",
        body: "We combine commercial perspective with hands-on operational expertise to solve bottlenecks and uncover high-margin opportunities.",
      },
      {
        index: "03",
        title: "Lasting Impact",
        body: "Every engagement is structured to strengthen performance today while building internal capability for sustainable growth.",
      },
    ],
    "about.values.eyebrow": "Our Values",
    "about.values.title": "The principles that guide our advisory work",
    "about.values.items": [
      {
        index: "01",
        title: "Client-First Mindset",
        body: "Every recommendation starts with your commercial objectives, ensuring our strategies fit your market reality and operating model.",
      },
      {
        index: "02",
        title: "Long-Term Value",
        body: "We look beyond quarterly quick wins to build resilient systems, governance, and margins that endure across cycles.",
      },
      {
        index: "03",
        title: "Collaborative Partnership",
        body: "We work alongside your leaders—transferring frameworks, aligning departments, and co-owning execution milestones.",
      },
      {
        index: "04",
        title: "Evidence-Based Decisions",
        body: "We pair market research, unit-economics modeling, and operational telemetry so leadership moves with conviction.",
      },
    ],
    "about.team.eyebrow": "Leadership",
    "about.team.title": "Meet the partners driving your growth",
    "about.team.members": [
      {
        name: "Jordan Bothroyd",
        role: "Managing Director",
        bio: "Leads corporate strategy and turnaround mandates across financial services and industrial portfolios.",
        image: { media: "image", src: "team-jordan.webp", alt: "Portrait of Jordan Bothroyd, Managing Director" },
      },
      {
        name: "Lucien Moreau",
        role: "Head of Financial Strategy",
        bio: "Specializes in margin architecture, capital allocation, and post-merger commercial integration.",
        image: { media: "image", src: "team-lucien.webp", alt: "Portrait of Lucien Moreau, Head of Financial Strategy" },
      },
      {
        name: "Elizabeth Chou",
        role: "Performance & Analytics Lead",
        bio: "Designs executive KPI architectures, demand forecasting models, and decision intelligence systems.",
        image: { media: "image", src: "team-elizabeth.webp", alt: "Portrait of Elizabeth Chou, Performance and Analytics Lead" },
      },
      {
        name: "Joshua Hale",
        role: "Client Success & Operations Partner",
        bio: "Guides multi-site operational transformations and executive alignment programs across North America.",
        image: { media: "image", src: "team-joshua.webp", alt: "Portrait of Joshua Hale, Client Success Partner" },
      },
    ],

    "services.header.eyebrow": "Expert Solutions",
    "services.header.title": "Strategic services designed to solve challenges and accelerate growth.",
    "services.header.body":
      "Each practice combines senior partner oversight with focused analytical execution tailored to your stage and industry.",
    "services.items": [
      {
        slug: "strategic-advisory",
        index: "01",
        title: "Strategic Advisory",
        summary: "Turn complex business priorities into focused decisions, clear direction, and confident board-level leadership.",
        deliverables: ["Corporate Strategy", "Capital Allocation", "Portfolio Prioritization", "Board Advisory", "Scenario Modeling", "M&A Readiness"],
        image: { media: "image", src: "service-advisory.webp", alt: "Executive strategic advisory session" },
      },
      {
        slug: "brand-experience",
        index: "02",
        title: "Brand & Experience",
        summary: "Shape a stronger market presence through sharper positioning, executive narrative, and cohesive customer journeys.",
        deliverables: ["Brand Strategy", "Market Positioning", "Customer Experience", "Brand Architecture", "Experience Design", "Value Proposition"],
        image: { media: "image", src: "service-strategy.webp", alt: "Brand strategy and customer experience workshop" },
      },
      {
        slug: "digital-transformation",
        index: "03",
        title: "Digital Transformation",
        summary: "Modernize enterprise capabilities through pragmatic technology architecture, automation, and decision-ready data.",
        deliverables: ["Digital Strategy", "Technology Consulting", "Process Automation", "Systems Integration", "Data Analytics", "Operating Workflows"],
        image: { media: "image", src: "service-digital.webp", alt: "Digital transformation systems planning" },
      },
      {
        slug: "leadership-advisory",
        index: "04",
        title: "Leadership Advisory",
        summary: "Support executives and management teams with decision frameworks, governance cadence, and cross-functional alignment.",
        deliverables: ["Executive Coaching", "Leadership Development", "Team Alignment", "Talent Strategy", "Change Leadership", "Succession Planning"],
        image: { media: "image", src: "about-editorial.webp", alt: "Leadership advisory executive briefing" },
      },
      {
        slug: "market-expansion",
        index: "05",
        title: "Market Expansion",
        summary: "Enter new geographies and verticals confidently with research-driven commercial models and risk-aware execution.",
        deliverables: ["Market Research", "Entry Strategy", "Competitive Analysis", "Regional Scaling", "Partnership Strategy", "Go-To-Market"],
        image: { media: "image", src: "case-vertex.webp", alt: "Market expansion commercial planning" },
      },
      {
        slug: "operational-excellence",
        index: "06",
        title: "Operational Excellence",
        summary: "Eliminate bottlenecks, standardize multi-site workflows, and unlock durable margin without inflating headcount.",
        deliverables: ["Process Mapping", "Margin Optimization", "Supply Chain Review", "KPI Dashboards", "Cost Architecture", "Continuous Improvement"],
        image: { media: "image", src: "case-apex.webp", alt: "Operational excellence industrial facility review" },
      },
      {
        slug: "business-strategy",
        index: "07",
        title: "Business Strategy",
        summary: "Align commercial growth, pricing discipline, and organizational cadence around measurable multi-year targets.",
        deliverables: ["Growth Roadmaps", "Pricing Architecture", "Unit Economics", "Quarterly OKRs", "Retention Strategy", "Commercial Due Diligence"],
        image: { media: "image", src: "hero-boardroom.webp", alt: "Business strategy planning meeting" },
      },
    ],

    "cases.header.eyebrow": "Case Studies",
    "cases.header.title": "Success stories built on disciplined strategy and execution.",
    "cases.header.body":
      "Explore how Sterling partners with leaders across finance, manufacturing, healthcare, retail, and technology to deliver measurable results.",
    "cases.items": [
      {
        slug: "northbridge",
        client: "Northbridge Financial",
        industry: "Finance",
        service: "Strategic Advisory",
        location: "New York, NY",
        metric: "+28%",
        metricLabel: "Revenue Growth",
        title: "Helping Northbridge Improve Profitability Through Strategic Planning",
        summary:
          "Northbridge sought to unify three regional advisory divisions under a single commercial strategy while protecting client retention.",
        challenge:
          "Fragmented pricing tiers, duplicated reporting lines, and inconsistent cross-selling limited margin expansion despite steady client inflows.",
        approach:
          "Sterling audited unit economics across 14 service lines, restructured regional P&L accountability, and introduced a quarterly strategic planning cadence.",
        outcome:
          "Within four quarters, Northbridge achieved 28% net revenue growth, expanded EBITDA margins by 640 bps, and cut executive reporting cycles in half.",
        highlights: [
          "Unified commercial pricing across three regional divisions",
          "640 bps EBITDA margin expansion within 12 months",
          "Executive KPI dashboard adopted across 42 managing partners",
        ],
        image: { media: "image", src: "case-northbridge.webp", alt: "Northbridge Financial executive headquarters" },
      },
      {
        slug: "apex-industrial",
        client: "Apex Industrial",
        industry: "Manufacturing",
        service: "Operational Excellence",
        location: "San Francisco, CA",
        metric: "+42%",
        metricLabel: "Operational Efficiency",
        title: "How We Helped Apex Industrial Scale Operations Across Three Regions",
        summary:
          "Apex Industrial was expanding rapidly across multiple facilities but struggled to maintain consistent production performance and visibility.",
        challenge:
          "Each regional plant operated with independent workflows and manual reporting, creating bottlenecks, delivery delays, and rising unit costs.",
        approach:
          "We conducted an end-to-end operational assessment across all facilities, standardized production playbooks, and deployed real-time throughput dashboards.",
        outcome:
          "Within twelve months, operational efficiency rose 42%, unplanned downtime dropped by a third, and plant leaders gained daily visibility into margin drivers.",
        highlights: [
          "Standardized operating procedures across 3 regional hubs",
          "34% reduction in unplanned production downtime",
          "Real-time throughput and inventory telemetry for plant directors",
        ],
        image: { media: "image", src: "case-apex.webp", alt: "Apex Industrial modern manufacturing operations" },
      },
      {
        slug: "horizon-retail-co",
        client: "Horizon Retail Co.",
        industry: "Retail",
        service: "Business Strategy",
        location: "Denver, CO",
        metric: "+36%",
        metricLabel: "Customer Retention",
        title: "Driving Sustainable Growth With Data-Led Business Strategy And Planning",
        summary:
          "Horizon Retail Co. partnered with Sterling to unify physical and digital customer engagement and reverse declining repeat purchase rates.",
        challenge:
          "Rising acquisition spend masked softening retention. Store and e-commerce teams ran disconnected campaigns with unclear attribution.",
        approach:
          "We analyzed cohort behavior across 68 retail locations, rebuilt the omnichannel loyalty architecture, and aligned merchandising around lifetime value.",
        outcome:
          "Repeat customer retention climbed 36% over two seasons while marketing efficiency improved by 29% across core regional markets.",
        highlights: [
          "Omnichannel cohort model unifying 68 physical stores and web",
          "29% improvement in blended customer acquisition efficiency",
          "Quarterly merchandising cadence tied to contribution margin",
        ],
        image: { media: "image", src: "case-horizon.webp", alt: "Horizon Retail executive commercial review" },
      },
      {
        slug: "everwell-network",
        client: "Everwell Network",
        industry: "Healthcare",
        service: "Leadership Advisory",
        location: "Miami, FL",
        metric: "+37%",
        metricLabel: "Process Efficiency",
        title: "Transforming Everwell Through Operational Excellence And Leadership Alignment",
        summary:
          "Everwell Health Network engaged Sterling to redesign clinical-adjacent administrative workflows and align multi-clinic leadership.",
        challenge:
          "Siloed regional departments created handoff delays, administrative overload, and inconsistent patient intake experiences.",
        approach:
          "We mapped intake-to-billing workflows, simplified approval layers, and delivered executive alignment workshops for regional medical directors.",
        outcome:
          "Administrative cycle times fell 37%, cross-clinic collaboration improved measurably, and patient satisfaction scores reached a five-year high.",
        highlights: [
          "Streamlined patient intake across 19 regional clinics",
          "37% reduction in administrative handoff delays",
          "Shared quarterly governance for clinical and operations leads",
        ],
        image: { media: "image", src: "case-everwell.webp", alt: "Everwell Network leadership collaboration" },
      },
      {
        slug: "vertex-digital",
        client: "Vertex Digital",
        industry: "Technology",
        service: "Market Expansion",
        location: "Austin, TX",
        metric: "+48%",
        metricLabel: "Annual Revenue",
        title: "Accelerating Expansion With Executive Strategy And Market Positioning",
        summary:
          "Vertex Digital needed a disciplined enterprise go-to-market strategy to expand from mid-market accounts into Fortune 1000 contracts.",
        challenge:
          "Sales cycles stretched beyond nine months due to unclear enterprise positioning and under-resourced solution engineering.",
        approach:
          "Sterling sharpened executive messaging, redesigned enterprise packaging and pricing, and built a repeatable account-based expansion playbook.",
        outcome:
          "Annual recurring revenue grew 48% year-over-year, average contract value doubled, and enterprise win rates improved by 19 percentage points.",
        highlights: [
          "Repositioned product suite for enterprise procurement teams",
          "2.1x increase in average enterprise contract value",
          "Shortened median enterprise sales cycle by 38 days",
        ],
        image: { media: "image", src: "case-vertex.webp", alt: "Vertex Digital executive strategy session" },
      },
    ],

    "blogs.header.eyebrow": "News & Insights",
    "blogs.header.title": "Practical perspectives on strategy, leadership, and operations.",
    "blogs.header.body":
      "Field notes and frameworks from Sterling partners advising high-growth and enterprise leadership teams.",
    "blogs.items": [
      {
        slug: "five-strategies-for-sustainable-business-growth",
        category: "Business Strategy",
        date: "Sep 6, 2025",
        readTime: "6 min read",
        title: "Five strategies for sustainable business growth",
        excerpt:
          "Learn five proven strategies that help organizations achieve durable growth, sharpen decision-making, and build long-term competitive advantage.",
        author: "Jordan Bothroyd",
        authorRole: "Managing Director",
        image: { media: "image", src: "blog-growth.webp", alt: "Executive strategy planning notebook and architecture" },
        sections: [
          {
            heading: "Define a clear strategic direction",
            body: "Growth begins with clarity. Organizations that outperform peers resist chasing every adjacent opportunity and instead align capital, talent, and quarterly priorities around three measurable commercial bets.",
          },
          {
            heading: "Build efficient, repeatable operations",
            body: "As revenue scales, informal workflows become hidden margin leaks. Mapping handoffs, eliminating duplicated approvals, and standardizing reporting keep operating leverage intact.",
          },
          {
            heading: "Invest in leadership bench strength",
            body: "Strategy fails when execution depends on a single founder or executive. Developing second-tier leaders with clear P&L ownership creates resilience through market shifts.",
          },
        ],
      },
      {
        slug: "how-strong-leadership-creates-lasting-business-success",
        category: "Leadership",
        date: "Jun 5, 2026",
        readTime: "5 min read",
        title: "How strong leadership creates lasting business success",
        excerpt:
          "Explore how aligned executive leadership builds resilient organizations, elevates decision velocity, and drives multi-year performance.",
        author: "Joshua Hale",
        authorRole: "Client Success Partner",
        image: { media: "image", src: "blog-leadership.webp", alt: "Executive leadership team discussion" },
        sections: [
          {
            heading: "Establish a shared commercial vision",
            body: "Teams execute with conviction when they understand not only quarterly targets, but why those targets matter. Clear executive communication turns strategy into daily judgment calls.",
          },
          {
            heading: "Build trust through transparent cadence",
            body: "Predictable operating reviews, honest post-mortems, and clear decision rights reduce organizational friction and speed up cross-functional collaboration.",
          },
        ],
      },
      {
        slug: "improving-operational-efficiency-without-costs-increase",
        category: "Operations",
        date: "Sep 6, 2026",
        readTime: "5 min read",
        title: "Improving operational efficiency without increasing costs",
        excerpt:
          "Practical ways to streamline workflows, remove approval bottlenecks, and raise productivity using your existing team and infrastructure.",
        author: "Lucien Moreau",
        authorRole: "Head of Financial Strategy",
        image: { media: "image", src: "blog-operations.webp", alt: "Operational efficiency review in studio" },
        sections: [
          {
            heading: "Audit legacy workflows before buying software",
            body: "Automating a broken process only accelerates waste. Regular workflow audits uncover redundant sign-offs and manual reconciliation steps that can be retired immediately.",
          },
          {
            heading: "Clarify single-threaded ownership",
            body: "Most operational delays happen between departments, not inside them. Assigning a single owner to each end-to-end customer or fulfillment flow cuts cycle times dramatically.",
          },
        ],
      },
      {
        slug: "making-better-decisions-with-business-data",
        category: "Business Intelligence",
        date: "Sep 6, 2026",
        readTime: "4 min read",
        title: "Making better decisions with your business data",
        excerpt:
          "How executive teams cut through dashboard noise and focus on leading indicators that directly inform capital and operating choices.",
        author: "Elizabeth Chou",
        authorRole: "Performance & Analytics Lead",
        image: { media: "image", src: "service-digital.webp", alt: "Executive analytics and business intelligence review" },
        sections: [
          {
            heading: "Focus on decision-grade metrics",
            body: "Not every metric deserves executive attention. Limit weekly leadership reviews to five to seven leading indicators tied directly to margin, retention, and throughput.",
          },
          {
            heading: "Pair numbers with commercial context",
            body: "Telemetry highlights where variance occurs; structured operational reviews reveal why. Combine quantitative dashboards with frontline customer feedback before reallocating budget.",
          },
        ],
      },
      {
        slug: "why-every-business-needs-strategic-planning",
        category: "Strategy",
        date: "Aug 18, 2026",
        readTime: "5 min read",
        title: "Why every business needs a living strategic plan",
        excerpt:
          "Why annual static slide decks fail and how rolling 12-month strategic planning keeps leadership aligned as market conditions shift.",
        author: "Jordan Bothroyd",
        authorRole: "Managing Director",
        image: { media: "image", src: "about-studio.webp", alt: "Boardroom strategic planning table" },
        sections: [
          {
            heading: "Replace annual theater with quarterly cadence",
            body: "A strategic plan should guide resource tradeoffs every quarter, not gather dust after January. Rolling 12-month horizons let teams adapt without losing sight of multi-year goals.",
          },
          {
            heading: "Tie strategy directly to budget",
            body: "Priorities without dedicated budget and executive owners are merely wishes. Link every strategic initiative to explicit staffing, milestones, and kill criteria.",
          },
        ],
      },
    ],

    "contact.header.eyebrow": "Contact Sterling",
    "contact.header.title": "Partner with advisors committed to measurable business results.",
    "contact.header.body":
      "Share your priorities or upcoming inflection point. A managing partner will respond within one business day.",
    "contact.media": {
      media: "image",
      src: "contact-office.webp",
      alt: "Sterling consulting headquarters in Brickell, Miami",
    },
    "contact.channels": [
      {
        title: "Call our advisory desk",
        description: "Speak directly with our consulting team on weekdays from 9:00 AM – 5:00 PM EST.",
        actionLabel: "+1 (305) 555-0194",
        href: "tel:+13055550194",
      },
      {
        title: "Send an email",
        description: "Write to our partner desk and we will route your inquiry to the right practice lead.",
        actionLabel: "info@sterlingadvisory.com",
        href: "mailto:info@sterlingadvisory.com",
      },
      {
        title: "Visit our head office",
        description: "120 Brickell Avenue, Suite 450, Miami, FL 33131 — by appointment, weekdays 9–5.",
        actionLabel: "Schedule a briefing",
        href: "/contact",
      },
    ],
    "contact.serviceOptions": [
      "Strategic Advisory",
      "Digital Transformation",
      "Leadership Advisory",
      "Market Expansion",
      "Brand & Experience",
      "Operational Excellence",
      "Business Strategy",
    ],

    "cta.eyebrow": "Let's connect",
    "cta.title": "Let's build a stronger, more resilient business.",
    "cta.body":
      "Whether you are navigating operational scale, entering a new market, or preparing for your next strategic chapter, our partners are ready to help.",
    "cta.primary": { label: "Book consultation", href: "/contact" },
    "cta.secondary": { label: "View case studies", href: "/case-studies" },

    "notFound.code": "404",
    "notFound.title": "Page not found",
    "notFound.body": "The brief or page you requested is unavailable. Return to the Sterling homepage or explore our advisory practices.",
    "notFound.cta": { label: "Return home", href: "/" },

    "footer.newsletterTitle": "Executive briefings on market trends, capital strategy, and operational shifts.",
    "footer.newsletterNote": "Your information is handled with strict discretion.",
    "footer.copyright": "© 2026 Sterling Consulting. All rights reserved.",
    "footer.address": "120 Brickell Avenue, Suite 450, Miami, FL",
    "footer.email": "info@sterlingadvisory.com",
  },
}
