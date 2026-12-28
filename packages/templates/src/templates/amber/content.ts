import type { MediaRef, TemplateContent } from "../../schema.ts"

export type AmberCredit = {
  role: string
  name: string
}

export type AmberWatchLink = {
  label: string
  href: string
}

export type AmberProject = {
  slug: string
  title: string
  category: string
  client: string
  year: string
  runtime: string
  summary: string
  overview: string
  cover: MediaRef
  secondaryStill?: MediaRef
  credits: AmberCredit[]
  watchLinks: AmberWatchLink[]
}

export type AmberAward = {
  honor: string
  source: string
}

export type AmberTeamMember = {
  name: string
  role: string
  photo: MediaRef
}

export type AmberStat = {
  value: string
  label: string
}

export type AmberFaqItem = {
  question: string
  answer: string
}

export type AmberSocialLink = {
  label: string
  href: string
}

const PROJECTS: AmberProject[] = [
  {
    slug: "after-the-quiet",
    title: "After the Quiet",
    category: "Short Film",
    client: "Independent",
    year: "2023",
    runtime: "06:42",
    summary: "A surreal, symbolic short film exploring post-traumatic growth.",
    overview:
      "Experimental and dreamlike, this film uses abstract visuals, spoken word, and layered sound design to create an immersive emotional landscape. Amber led cinematography and grading for mood and metaphor.",
    cover: { media: "image", src: "proj-after-the-quiet.jpg", alt: "Film still from After the Quiet" },
    secondaryStill: { media: "image", src: "proj-after-the-quiet-2.jpg", alt: "Secondary frame from After the Quiet" },
    credits: [
      { role: "Director", name: "Cas Eron" },
      { role: "Cinematographer", name: "Ori Wynn" },
      { role: "Editor & VFX", name: "Lumen Dray" },
      { role: "Sound Designer", name: "Nico Vahl" },
      { role: "Movement Director", name: "Ayla Rhodes" },
      { role: "Colorist", name: "Ember Faye" },
    ],
    watchLinks: [
      { label: "Vimeo", href: "https://vimeo.com" },
      { label: "YouTube", href: "https://youtube.com" },
    ],
  },
  {
    slug: "the-light-between",
    title: "The Light Between",
    category: "Short Film",
    client: "Independent",
    year: "2025",
    runtime: "08:15",
    summary: "A short art-house film exploring grief and memory through metaphor and landscape.",
    overview:
      "Shot across remote coastal regions, this film blends poetic voiceover with raw visual storytelling. Amber crafted the visual tone — soft, melancholic, and golden — to echo the quiet resilience of loss and healing.",
    cover: { media: "image", src: "proj-the-light-between.jpg", alt: "Coastal horizon frame from The Light Between" },
    credits: [
      { role: "Director", name: "Elise Rowan" },
      { role: "Cinematographer", name: "Luca Emery" },
      { role: "Editor", name: "Liora West" },
      { role: "Composer", name: "Maeva Loren" },
      { role: "Producer", name: "Amber Films Collective" },
    ],
    watchLinks: [
      { label: "Vimeo", href: "https://vimeo.com" },
      { label: "YouTube", href: "https://youtube.com" },
    ],
  },
  {
    slug: "still-breathing",
    title: "Still Breathing",
    category: "Brand Film",
    client: "Zephyr & Loom",
    year: "2025",
    runtime: "04:18",
    summary: "A docu-style branded film spotlighting a slow fashion brand.",
    overview:
      "Filmed in natural light using handheld lenses, this piece follows artisans in rural studios. The result: a tender visual essay on craftsmanship, sustainability, and soul.",
    cover: { media: "image", src: "proj-still-breathing.jpg", alt: "Still frame from Still Breathing for Zephyr & Loom" },
    credits: [
      { role: "Director", name: "Mason Varga" },
      { role: "Cinematographer", name: "Ava Noor" },
      { role: "Editor", name: "Ember Hale" },
      { role: "Sound Design", name: "Isa Kray" },
      { role: "Producer", name: "Elen Hart" },
    ],
    watchLinks: [
      { label: "Vimeo", href: "https://vimeo.com" },
      { label: "YouTube", href: "https://youtube.com" },
    ],
  },
  {
    slug: "heirloom-hands",
    title: "Heirloom Hands",
    category: "Photography",
    client: "National Heritage Museum",
    year: "2025",
    runtime: "24 Stills",
    summary: "A photographic series honoring generational craft, featuring portraits of artisans and their tools.",
    overview:
      "Heirloom Hands is a photographic tribute to generational craftsmanship. Commissioned by the National Heritage Museum, this series documents the weathered hands of artisans — bakers, potters, weavers — each photographed with the tools of their trade. With a reverent, almost timeless palette, the work honors not only the artistry but the human stories etched into every gesture.",
    cover: { media: "image", src: "proj-heirloom-hands.jpg", alt: "Artisan hands portrait from Heirloom Hands" },
    secondaryStill: { media: "image", src: "proj-heirloom-hands-2.jpg", alt: "Craft tools detail from Heirloom Hands" },
    credits: [
      { role: "Director", name: "Alia Sato" },
      { role: "Photographer", name: "Mia Zhang" },
      { role: "Retoucher", name: "Ivo Thorne" },
    ],
    watchLinks: [
      { label: "Vimeo", href: "https://vimeo.com" },
      { label: "YouTube", href: "https://youtube.com" },
    ],
  },
  {
    slug: "wild-interiors",
    title: "Wild Interiors",
    category: "Photography",
    client: "FORM Studio",
    year: "2024",
    runtime: "18 Stills",
    summary: "Editorial ad campaign for a modern furniture brand.",
    overview:
      "A minimalist approach to lifestyle branding — stillness, shadows, and spacious compositions. Amber used a restrained color palette and wide lenses to create a sense of calm and natural elegance.",
    cover: { media: "image", src: "proj-wild-interiors.jpg", alt: "Minimalist architectural interior from Wild Interiors" },
    credits: [
      { role: "Director", name: "Nia Calder" },
      { role: "Photographer", name: "Kael Monroe" },
      { role: "Retoucher", name: "Jun Rivera" },
    ],
    watchLinks: [
      { label: "Vimeo", href: "https://vimeo.com" },
      { label: "YouTube", href: "https://youtube.com" },
    ],
  },
  {
    slug: "echoes-of-us",
    title: "Echoes of Us",
    category: "Wedding Film",
    client: "Private Couple",
    year: "2023",
    runtime: "11:20",
    summary: "A stylized wedding film with a narrative arc.",
    overview:
      "A love story told like a feature, with poetic framing, voiceover, and an intentional structure that moves like memory. Captured across 3 days, blending analog textures with digital clarity.",
    cover: { media: "image", src: "proj-echoes-of-us.jpg", alt: "Warm golden hour frame from Echoes of Us" },
    credits: [
      { role: "Director", name: "Amber Films Collective" },
      { role: "Cinematographer", name: "Milo Tan" },
      { role: "Editor", name: "Harper Cael" },
      { role: "Colorist", name: "Nessa Lane" },
      { role: "Soundtrack Curation", name: "Lark Sync" },
      { role: "Photographer", name: "Sienna Bloom" },
    ],
    watchLinks: [
      { label: "Vimeo", href: "https://vimeo.com" },
      { label: "YouTube", href: "https://youtube.com" },
    ],
  },
  {
    slug: "portraits-in-stillness",
    title: "Portraits in Stillness",
    category: "Photography",
    client: "Gallery No. 11",
    year: "2023",
    runtime: "16 Stills",
    summary: "A fine art photography series capturing modern solitude.",
    overview:
      "A monochromatic series exploring isolation and introspection in urban spaces. Each frame composed like a painting — sparse, quiet, and deeply human.",
    cover: { media: "image", src: "proj-portraits-in-stillness.jpg", alt: "Monochrome portrait from Portraits in Stillness" },
    credits: [
      { role: "Director", name: "Amber Films Collective" },
      { role: "Photographer", name: "Cass Leven" },
      { role: "Retoucher", name: "Mira Quinn" },
    ],
    watchLinks: [
      { label: "Vimeo", href: "https://vimeo.com" },
      { label: "YouTube", href: "https://youtube.com" },
    ],
  },
  {
    slug: "of-earth",
    title: "Of Earth",
    category: "Commercial",
    client: "Terrae Botanicals",
    year: "2022",
    runtime: "02:30",
    summary: "Cinematic campaign for a luxury skincare line rooted in nature.",
    overview:
      "Shot at golden hour across mountains and mossy forests, this piece merges slow-motion cinematography with intimate product details, making nature the hero of the frame.",
    cover: { media: "image", src: "proj-of-earth.jpg", alt: "Golden hour botanical frame from Of Earth" },
    credits: [
      { role: "Director", name: "Jo Maren" },
      { role: "Cinematographer", name: "Selene Miro" },
      { role: "Drone Operator", name: "Ezra Vale" },
      { role: "Editor", name: "Neve Olan" },
      { role: "Colorist", name: "Ren Calder" },
      { role: "Producer", name: "Amber Films Collective" },
    ],
    watchLinks: [{ label: "Vimeo", href: "https://vimeo.com" }],
  },
  {
    slug: "scent-silence",
    title: "Scent & Silence",
    category: "Commercial",
    client: "Laventura Fragrance",
    year: "2022",
    runtime: "01:55",
    summary: "A minimalist stills campaign for a niche perfume line, captured in soft natural light.",
    overview:
      "A visual ode to minimalism and memory, Scent & Silence captures the quiet elegance of Laventura’s latest perfume line. Shot entirely in soft natural light, the series explores the interplay between fragrance and form — delicate bottles resting in shadow, textured surfaces bathed in morning glow.",
    cover: { media: "image", src: "proj-scent-silence.jpg", alt: "Soft natural light still from Scent & Silence" },
    credits: [
      { role: "Director", name: "Lior Bennett" },
      { role: "Cinematographer", name: "Theo Marren" },
      { role: "Set Design", name: "Clara Osei" },
      { role: "Editor", name: "Finn Drew" },
      { role: "Lighting Design", name: "Remi Korr" },
      { role: "Producer", name: "Olive Marks" },
    ],
    watchLinks: [
      { label: "Vimeo", href: "https://vimeo.com" },
      { label: "YouTube", href: "https://youtube.com" },
    ],
  },
]

const SERVICES: string[] = [
  "Brand Films",
  "Commercials & Ad Spots",
  "Event Cinematography",
  "Editorial & Fashion Films",
  "Wedding Films",
  "Product Films",
  "Music Videos",
  "Documentary Shorts",
  "Social Media Visuals",
  "Creative Direction",
]

const STATS: AmberStat[] = [
  { value: "10+", label: "Years of experience" },
  { value: "120+", label: "Films Delivered" },
  { value: "16", label: "Industry Awards" },
]

const AWARDS: AmberAward[] = [
  { honor: "Featured in", source: "The Lane, Bridal Musings, Milkshake Studio Blog" },
  { honor: "Best Cinematography", source: "Indie Visual Awards" },
  { honor: "Top 10 Creative Studios", source: "Frame & Focus Journal" },
  { honor: "Gold Winner", source: "International Wedding Film Awards" },
  { honor: "Official Selection", source: "ShortCuts Film Festival" },
  { honor: "Vimeo Staff Pick", source: "Golden Hour" },
]

const CLIENTS: string[] = [
  "Aesop",
  "Vogue Australia",
  "The Lane",
  "Assembly Label",
  "Mecca Cosmetica",
  "Scanlan Theodore",
  "Bassike",
  "Cereal Magazine",
  "The Calile Hotel",
  "La Lune Bridal",
  "The Wedding Harvest",
  "White Magazine",
]

const TEAM: AmberTeamMember[] = [
  {
    name: "Clara Wynn",
    role: "Founder & Creative Director",
    photo: { media: "image", src: "team-clara.png", alt: "Portrait of Clara Wynn, Founder & Creative Director" },
  },
  {
    name: "Julian Reed",
    role: "Director of Photography",
    photo: { media: "image", src: "team-julian.png", alt: "Portrait of Julian Reed, Director of Photography" },
  },
  {
    name: "Mila Chen",
    role: "Editor & Post-Production Lead",
    photo: { media: "image", src: "team-mila.png", alt: "Portrait of Mila Chen, Editor & Post-Production Lead" },
  },
  {
    name: "Theo Archer",
    role: "Producer & Client Experience",
    photo: { media: "image", src: "team-theo.jpg", alt: "Portrait of Theo Archer, Producer & Client Experience" },
  },
]

const FAQS: AmberFaqItem[] = [
  {
    question: "What types of projects do you specialize in?",
    answer:
      "We specialize in cinematic storytelling across brand films, commercials, documentaries, weddings, fashion editorials, and fine art projects. Every film is crafted with a focus on emotional depth, visual beauty, and intentionality.",
  },
  {
    question: "Where are you based, and do you travel for projects?",
    answer:
      "We are based in Los Angeles, California, and proudly work with clients worldwide. Whether your story unfolds in the city, the mountains, or across oceans, we are available for destination projects both near and far.",
  },
  {
    question: "How do we start a project with Amber Films?",
    answer:
      "Start by reaching out through our Contact Page or email us directly. We’ll schedule a consultation to understand your vision, discuss your project’s needs, and explore how we can best bring your story to life.",
  },
  {
    question: "What is your typical turnaround time?",
    answer:
      "Turnaround times vary depending on the project’s scope and complexity. On average, you can expect delivery within 6–10 weeks for full-length films and 3–6 weeks for shorter projects. We will always provide a clear timeline at the beginning of your project.",
  },
  {
    question: "Do you offer creative direction or help with concept development?",
    answer:
      "Yes. We often collaborate with clients from the very first idea, offering moodboards, storyboarding, visual treatments, and creative strategy to ensure the final film feels cohesive and true to your vision.",
  },
  {
    question: "Can we request a specific visual style or mood?",
    answer:
      "Absolutely. While our signature aesthetic leans toward warm, cinematic, and emotive visuals, we love tailoring each project’s look and feel to reflect your unique story. Together, we’ll craft a mood and tone that feels authentic to you.",
  },
  {
    question: "What is your pricing structure?",
    answer:
      "Our projects are quoted based on the scope, creative needs, and production requirements. After an initial consultation, we provide a custom proposal outlining the investment, timelines, and deliverables.",
  },
  {
    question: "Do you work with brands and individuals alike?",
    answer:
      "Yes. We work with a diverse range of clients — from global brands and creative agencies to independent artists, couples, and dreamers. If you have a story to tell, we would be honored to help you tell it.",
  },
]

const SOCIALS: AmberSocialLink[] = [
  { label: "Vimeo", href: "https://vimeo.com" },
  { label: "Instagram", href: "https://instagram.com" },
  { label: "YouTube", href: "https://youtube.com" },
]

export const AMBER_CONTENT: TemplateContent = {
  nav: [
    { label: "Home", href: "/" },
    { label: "Projects", href: "/projects" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  slots: {
    "brand.name": "Amber Films",
    "brand.wordmark": "AMBER STUDIO",
    "brand.tagline": "Creative Production Studio",
    "brand.location": "Los Angeles, California",
    "brand.email": "hello@amberfilms.studio",
    "brand.phone": "+1 (323) 555-0194",
    "brand.address": "8427 Melrose Avenue, Suite 205, Los Angeles, CA 90069 USA",
    "brand.copyright": "© Amber 2026 — All rights reserved",
    "brand.socials": SOCIALS,
    "home.hero.eyebrow": "Creative Production Studio",
    "home.hero.title": "AMBER STUDIO",
    "home.hero.location": "Los Angeles, California",
    "home.hero.reel": {
      media: "image",
      src: "hero-reel.jpg",
      alt: "Amber Studio cinematic showreel frame in warm golden light",
    },
    "home.manifesto.text":
      "We’re a videography studio driven by a love for cinematic storytelling and intentional filmmaking. From brand films and commercials to weddings and editorial pieces, we bring a crafted, artful approach to every frame.",
    "home.featured.heading": "Selected Works",
    "home.featured.cta": "All Projects",
    "home.services.heading": "Services",
    "home.services.items": SERVICES,
    "home.cta.heading": "Let’s Create Something Timeless.",
    "home.cta.cta": "Start a Conversation",

    "projects.header.title": "Projects",
    "projects.header.subtitle":
      "Nine selected commissions across brand films, commercials, short cinema, and fine art photography.",
    "projects.items": PROJECTS,

    "about.hero.lead":
      "Amber Films is a creative studio devoted to the art of cinematic storytelling. With a signature style that blends warmth, elegance, and emotion, we craft timeless visual narratives that resonate deeply.",
    "about.hero.image": {
      media: "image",
      src: "about-studio.jpg",
      alt: "Amber Films production crew framing a shot on location",
    },
    "about.story.eyebrow": "Our Story",
    "about.story.heading": "Amber was born from a love of beautiful visuals and honest storytelling.",
    "about.story.body":
      "What began as a side project with a camera, a curious eye, and a deep appreciation for good light has grown into a creative studio trusted by brands, couples, and storytellers alike. Along the way, we’ve learned that what truly matters isn’t just how things look, it’s how they feel.",
    "about.story.image": {
      media: "image",
      src: "about-story.jpg",
      alt: "Warm natural light through studio windows at Amber Films",
    },
    "about.stats": STATS,
    "about.awards.heading": "Awards & Recognitions",
    "about.awards.subtitle":
      "We’re honored to have our work recognized by some of the industry’s leading platforms and communities.",
    "about.awards.items": AWARDS,
    "about.clients.heading": "Selected Clients",
    "about.clients.subtitle":
      "We’ve had the privilege of working with an inspiring range of clients who value storytelling as much as we do.",
    "about.clients.items": CLIENTS,
    "about.team.heading": "Meet our team",
    "about.team.subtitle":
      "Behind every frame at Amber is a team of storytellers, artists, and visual thinkers who care deeply about the craft of filmmaking.",
    "about.team.items": TEAM,

    "contact.header.title": "Let’s Create Something Timeless.",
    "contact.form.heading": "Reach out",
    "contact.form.subtitle":
      "Whether you're dreaming up a new project, seeking a creative collaborator, or simply curious about our work — we would love to hear from you.",
    "contact.faq.heading": "FAQs",
    "contact.faq.subtitle":
      "Here you'll find answers to some of the things we are asked most often, from how we work to what inspires us.",
    "contact.faq.items": FAQS,

    "notFound.code": "404",
    "notFound.title": "Page Not Found",
    "notFound.body": "It seems the page you're looking for has drifted out of frame.",
    "notFound.cta": "Return to Studio",
  },
}
