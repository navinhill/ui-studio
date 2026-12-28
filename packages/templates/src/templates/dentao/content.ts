import type { MediaRef, SlotValue, TemplateContent } from "../../schema.ts"
import { DENTAO_MANIFEST } from "./manifest.ts"

export interface DentaoPillar {
  number: string
  title: string
  description: string
}

export interface DentaoDoctor {
  name: string
  role: string
  bio: string
  image: MediaRef
}

export interface DentaoServiceIncluded {
  title: string
  detail: string
}

export interface DentaoService {
  slug: string
  index: string
  title: string
  tagline: string
  summary: string
  overview: string
  image: MediaRef
  detailImage: MediaRef
  included: DentaoServiceIncluded[]
  visitSteps: string[]
  whoItsFor: string[]
}

export interface DentaoPostSection {
  heading: string
  paragraphs: string[]
}

export interface DentaoPost {
  slug: string
  category: string
  title: string
  excerpt: string
  date: string
  readTime: string
  author: string
  authorRole: string
  featured?: boolean
  image: MediaRef
  intro: string
  sections: DentaoPostSection[]
}

export interface DentaoContactChannel {
  label: string
  value: string
  note: string
  href?: string
}

const img = (src: string, alt: string): MediaRef => ({ media: "image", src, alt })

const SERVICES: DentaoService[] = [
  {
    slug: "general-dentistry",
    index: "01",
    title: "General Dentistry",
    tagline: "General dentistry for a healthier smile",
    summary:
      "Keep your teeth and gums healthy with routine examinations, professional cleanings, fillings, and preventive dental care.",
    overview:
      "Whether it is time for a routine checkup or something does not feel quite right, Dentao helps you understand what is happening and decide what to do next. Your dentist recommends care based on what they observe and what matters most to you.",
    image: img("service-general.png", "Dentist performing a gentle routine dental examination"),
    detailImage: img("service-detail-clinic.png", "Calm Dentao treatment room prepared for preventive care"),
    included: [
      { title: "Dental exams", detail: "Check your teeth and gums thoroughly and spot early changes before they progress." },
      { title: "Professional cleanings", detail: "Remove plaque and tartar gently where daily brushing cannot reach." },
      { title: "Tooth-colored fillings", detail: "Repair cavities conservatively and protect the remaining tooth structure." },
      { title: "Preventive guidance", detail: "Practical brushing, flossing, and enamel care tailored to your routine." },
    ],
    visitSteps: [
      "Unrushed conversation about your oral health history and any sensitivities.",
      "Digital imaging and gentle exam explained in plain language, not jargon.",
      "Thorough hygiene polish and a clear preventive plan agreed together.",
    ],
    whoItsFor: [
      "Adults scheduling six-month checkups and hygiene cleanings",
      "Patients returning to dental care after a long break",
      "Anyone noticing sensitivity, minor chips, or gum tenderness",
    ],
  },
  {
    slug: "pediatric-dentistry",
    index: "02",
    title: "Pediatric Dentistry",
    tagline: "Gentle dental care built for growing smiles",
    summary:
      "Gentle dental visits for children, with preventive care and age-appropriate guidance to build healthy habits early.",
    overview:
      "A calm, positive early visit sets the tone for a lifetime of confident oral health. Our pediatric specialists move at your child's pace, explain every instrument in friendly terms, and partner with parents on brushing and nutrition habits.",
    image: img("service-pediatric.png", "Pediatric dentist welcoming a young patient with a warm smile"),
    detailImage: img("service-detail-clinic.png", "Bright, reassuring pediatric treatment suite at Dentao"),
    included: [
      { title: "First-visit checkups", detail: "Comfortable lap and chair exams starting from the first birthday." },
      { title: "Fluoride & sealants", detail: "Protective enamel coatings that shield back molars from early cavities." },
      { title: "Growth monitoring", detail: "Early tracking of jaw development and incoming permanent teeth." },
      { title: "Habit coaching", detail: "Positive, kid-friendly brushing coaching that makes home routines easier." },
    ],
    visitSteps: [
      "Warm welcome and show-and-tell introduction so every tool feels familiar.",
      "Gentle tooth count, polish, and painless protective varnish when needed.",
      "Clear summary for parents with practical milestones before the next visit.",
    ],
    whoItsFor: [
      "Toddlers attending their very first dental checkup",
      "School-age children needing preventive sealants and cleanings",
      "Kids who feel nervous in traditional clinical environments",
    ],
  },
  {
    slug: "orthodontics",
    index: "03",
    title: "Orthodontics",
    tagline: "Aligned bites with modern, discreet precision",
    summary:
      "Improve tooth alignment and bite with personalized orthodontic solutions, including braces and clear aligners where suitable.",
    overview:
      "Healthy alignment is about more than aesthetics—it reduces uneven enamel wear, eases jaw tension, and makes gums simpler to keep clean. Using 3D digital scans instead of messy impressions, we map predictable movement from day one.",
    image: img("service-orthodontics.png", "Orthodontic consultation with clear aligner trays and 3D scan"),
    detailImage: img("service-detail-clinic.png", "Digital orthodontic planning studio at Dentao"),
    included: [
      { title: "3D digital bite scans", detail: "Fast optical scanning with a preview of your projected alignment." },
      { title: "Clear aligner therapy", detail: "Removable, nearly invisible trays tailored to teens and adults." },
      { title: "Precision braces", detail: "Low-profile ceramic and metal brackets for complex bite corrections." },
      { title: "Long-term retention", detail: "Custom retainers and follow-up checks to protect your finished smile." },
    ],
    visitSteps: [
      "Full 3D intraoral scan and bite assessment with zero putty trays.",
      "Side-by-side comparison of aligner and bracket timelines and costs.",
      "Scheduled progress reviews with minimal disruption to work or school.",
    ],
    whoItsFor: [
      "Adults seeking discreet clear aligners without noticeable hardware",
      "Teens with crowding, spacing, overbite, or crossbite concerns",
      "Past braces wearers experiencing gradual orthodontic relapse",
    ],
  },
  {
    slug: "dental-implants",
    index: "04",
    title: "Dental Implants",
    tagline: "Natural-feeling tooth replacement built to last",
    summary:
      "Explore tooth replacement options with an individualized treatment plan focused on function, comfort, and a natural-looking smile.",
    overview:
      "Missing teeth affect chewing comfort, speech, and neighboring tooth stability. Our oral surgery and restorative team plans each implant digitally with 3D bone imaging so your final crown blends seamlessly in shade, contour, and bite.",
    image: img("service-implants.png", "Restorative dental specialist reviewing a 3D implant plan"),
    detailImage: img("service-detail-clinic.png", "Precision surgical and restorative suite at Dentao"),
    included: [
      { title: "3D CBCT diagnostics", detail: "Exact bone-density mapping for safe, minimally invasive placement." },
      { title: "Single & multi-tooth implants", detail: "Biocompatible titanium and zirconia fixtures that integrate naturally." },
      { title: "Custom porcelain crowns", detail: "Shade-matched restorations crafted to mirror surrounding enamel." },
      { title: "Guided healing support", detail: "Clear aftercare instructions and attentive post-procedure follow-ups." },
    ],
    visitSteps: [
      "Comprehensive 3D imaging and honest discussion of all replacement options.",
      "Gentle, computer-guided placement with local anesthesia for full comfort.",
      "Final custom crown fitting once integration is confirmed strong and stable.",
    ],
    whoItsFor: [
      "Patients replacing a single missing or fractured tooth",
      "Denture wearers looking for fixed, slip-free chewing stability",
      "Anyone wanting a long-term alternative to traditional dental bridges",
    ],
  },
]

const POSTS: DentaoPost[] = [
  {
    slug: "what-to-expect-at-your-first-dentao-visit",
    category: "Featured Guide",
    title: "What to expect at your first Dentao visit",
    excerpt:
      "From your first conversation to your dental exam, here is what happens at your first visit and how to get ready.",
    date: "Nov 27, 2026",
    readTime: "6 min read",
    author: "Alex Weber",
    authorRole: "CEO & Founder",
    featured: true,
    image: img("blog-first-visit.png", "Patient chatting comfortably with a Dentao dentist before an exam"),
    intro:
      "Walking into a new dental practice can feel uncertain, especially if it has been a while since your last visit. Your first visit at Dentao is mostly a conversation, followed by a gentle exam—nothing is rushed, and we explain everything before anything happens.",
    sections: [
      {
        heading: "Before you arrive",
        paragraphs: [
          "Bring a list of any medications you take and any previous dental records or X-rays if you have them. Completing your medical history form online ahead of time keeps your check-in calm and brief.",
          "If you have specific questions—or feel anxious about dental appointments—jot them down in advance so we can address them right at the start.",
        ],
      },
      {
        heading: "Your conversation and gentle exam",
        paragraphs: [
          "We begin in a quiet consultation chair, listening to your goals and any sensitivities before reclined examination begins. Digital photos and low-dose imaging let you see exactly what your dentist sees.",
          "Together we review findings in plain language and prioritize what matters now versus what can simply be monitored over time.",
        ],
      },
    ],
  },
  {
    slug: "how-to-brush-and-floss-more-effectively",
    category: "Prevention",
    title: "How to brush and floss more effectively",
    excerpt:
      "Good brushing is less about force and more about technique. Here is what your dentist wishes everyone knew.",
    date: "Dec 1, 2026",
    readTime: "5 min read",
    author: "Dr. Olivia Bennett",
    authorRole: "Preventive Dentist · DDS",
    image: img("blog-brush-floss.png", "Minimalist toothbrush and oral care essentials on porcelain counter"),
    intro:
      "Ask most people how long they brush for, and they will say two minutes. Time them, and it is closer to forty-five seconds. The gap between what we think we do and what we actually do is where most cavities and gum issues begin.",
    sections: [
      {
        heading: "Brush for two minutes, twice a day",
        paragraphs: [
          "Split your mouth into four zones—top left, top right, bottom left, bottom right—and give thirty unhurried seconds to each. Hold a soft-bristled brush at a gentle 45-degree angle toward the gumline.",
          "Pressing harder does not clean faster; it wears down enamel and irritates gums. Light, small circular strokes sweep plaque away cleanly.",
        ],
      },
      {
        heading: "Floss once a day before bed",
        paragraphs: [
          "Curve the floss into a C-shape around each tooth and glide gently beneath the gum margin. Consistency beats perfection—even two minutes before sleep protects the spaces a toothbrush never reaches.",
        ],
      },
    ],
  },
  {
    slug: "why-do-my-gums-bleed-when-i-brush",
    category: "Gum Health",
    title: "Why do my gums bleed when I brush?",
    excerpt:
      "Bleeding gums are common, and they are usually a sign that something needs attention, not that you should brush less.",
    date: "Nov 19, 2026",
    readTime: "5 min read",
    author: "Dr. Noah Anderson",
    authorRole: "Periodontist · DDS, MS",
    image: img("blog-bleeding-gums.png", "Close-up dental hygiene consultation focusing on gum health"),
    intro:
      "Seeing pink in the sink after brushing can be alarming. In most cases, it has a simple, treatable cause—and it is a signal to clean more gently and consistently rather than avoiding the area.",
    sections: [
      {
        heading: "The most common cause: plaque along the gumline",
        paragraphs: [
          "When plaque settles along the edge of the gums, the tissue becomes inflamed and bleeds easily. This early stage is called gingivitis, and it is fully reversible with steady daily cleaning and a professional scale and polish.",
        ],
      },
      {
        heading: "Other everyday triggers",
        paragraphs: [
          "Switching to a hard-bristled brush, restarting flossing after a long pause, or hormonal shifts can also make gums temporarily tender. If bleeding persists beyond two weeks of gentle care, book a gum check so we can rule out deeper inflammation.",
        ],
      },
    ],
  },
  {
    slug: "teeth-whitening-what-to-know-before-you-start",
    category: "Whitening",
    title: "Teeth whitening: What to know before you start",
    excerpt:
      "Whitening can brighten your smile safely, as long as you know what it can and cannot do.",
    date: "Nov 11, 2026",
    readTime: "6 min read",
    author: "Dr. Olivia Bennett",
    authorRole: "Preventive Dentist · DDS",
    image: img("blog-whitening.png", "Shade-matching ceramic guide during a cosmetic whitening consultation"),
    intro:
      "Everyone wants a brighter smile, and whitening is one of the most requested cosmetic treatments. Before you start, it helps to understand how brightening gels interact with natural enamel and existing dental work.",
    sections: [
      {
        heading: "How whitening actually works",
        paragraphs: [
          "Whitening uses peroxide-based gels to lift deep organic stains inside the tooth structure. It brightens natural enamel effectively, though it will not alter the shade of existing crowns, veneers, or composite fillings.",
        ],
      },
      {
        heading: "Professional supervision vs. over-the-counter strips",
        paragraphs: [
          "Dentist-supervised whitening uses calibrated concentrations and custom trays that keep gel off your gums, minimizing sensitivity and delivering even results across every visible tooth.",
        ],
      },
    ],
  },
  {
    slug: "how-to-prepare-your-child-for-a-first-dental-visit",
    category: "Kids Care",
    title: "How to prepare your child for a first dental visit",
    excerpt:
      "A calm, positive first visit sets the tone for a lifetime of healthy habits.",
    date: "Nov 4, 2026",
    readTime: "5 min read",
    author: "Dr. Emma Wilson",
    authorRole: "Pediatric Dentist · DDS",
    image: img("blog-child-visit.png", "Smiling child comfortable in a bright pediatric dental room"),
    intro:
      "Most dentists recommend a first checkup by your child's first birthday, or within six months of the first tooth appearing. Early appointments are short, relaxed, and focused on building comfort.",
    sections: [
      {
        heading: "Keep the story simple and upbeat",
        paragraphs: [
          "Describe the visit as a quick trip to count teeth and help them sparkle. Avoid words like hurt, needle, or drill—children pick up immediately on adult tension, so calm curiosity goes a long way.",
        ],
      },
      {
        heading: "Practice together at home",
        paragraphs: [
          "Let your child open wide while you count their teeth with a small flashlight, or let them play dentist with a favorite stuffed animal. Familiar routines make the real chair feel like an easy adventure.",
        ],
      },
    ],
  },
  {
    slug: "getting-a-dental-filling-what-to-expect",
    category: "Fillings",
    title: "Getting a dental filling: What to expect",
    excerpt:
      "A filling is one of the most common dental treatments, and it is usually quick and comfortable.",
    date: "Oct 28, 2026",
    readTime: "5 min read",
    author: "Dr. Michael Anderson",
    authorRole: "Oral Surgeon · DDS, MD",
    image: img("blog-filling.png", "Calm modern dental clinic preparation for a routine filling"),
    intro:
      "If your dentist spots an early cavity, a composite filling is how we restore the tooth cleanly. The procedure is routine, gentle, and most patients are surprised by how straightforward it feels.",
    sections: [
      {
        heading: "Why treating cavities early matters",
        paragraphs: [
          "A filling repairs enamel damaged by decay or minor wear. Addressing decay early keeps the restoration small and greatly lowers the chance of ever needing a crown or root canal later.",
        ],
      },
      {
        heading: "Step by step during your appointment",
        paragraphs: [
          "First the area is gently numbed with local anesthetic. Next the decayed portion is cleared, layered with shade-matched composite resin, cured with a focused light, and polished until your bite feels completely natural.",
        ],
      },
    ],
  },
  {
    slug: "why-do-my-teeth-hurt-when-i-drink-cold-water",
    category: "Sensitivity",
    title: "Why do my teeth hurt when I drink cold water?",
    excerpt:
      "Sudden, sharp pain from cold drinks is a common sign of sensitive teeth. Here is what causes it and what helps.",
    date: "Nov 20, 2026",
    readTime: "5 min read",
    author: "Dr. Noah Anderson",
    authorRole: "Periodontist · DDS, MS",
    image: img("blog-sensitivity.png", "Glass of cool water beside modern dental care guidance"),
    intro:
      "A quick twinge when you sip cold water or breathe chilly air is one of the most common reasons patients call us. Usually it is your tooth letting you know its outer enamel shield has thinned.",
    sections: [
      {
        heading: "What is happening beneath the enamel",
        paragraphs: [
          "Beneath hard outer enamel sits dentine, which contains microscopic tubules leading toward the nerve. When enamel wears down from acidic drinks or firm brushing—or when gums recede slightly—cold reaches those tubules directly.",
        ],
      },
      {
        heading: "Simple relief and when to visit",
        paragraphs: [
          "Switching to a soft brush and desensitizing toothpaste helps many people within two weeks. If sensitivity lingers after the drink is gone, or centers on one specific tooth, schedule a checkup to rule out a hairline crack or cavity.",
        ],
      },
    ],
  },
]

const DOCTORS: DentaoDoctor[] = [
  {
    name: "Dr. Michael Anderson",
    role: "Oral Surgeon · DDS, MD",
    bio: "Specializes in computer-guided dental implants, gentle extractions, and restorative oral surgery with an emphasis on calm recovery.",
    image: img("doctor-michael.png", "Portrait of Dr. Michael Anderson, Oral Surgeon"),
  },
  {
    name: "Dr. Emma Wilson",
    role: "Pediatric Dentist · DDS",
    bio: "Dedicated to stress-free childhood checkups, preventive enamel care, and helping young families build confident brushing habits.",
    image: img("doctor-emma.png", "Portrait of Dr. Emma Wilson, Pediatric Dentist"),
  },
  {
    name: "Dr. Noah Anderson",
    role: "Periodontist · DDS, MS",
    bio: "Focuses on long-term gum health, microscopic periodontal therapy, and preserving natural tooth support through evidence-based care.",
    image: img("doctor-noah.png", "Portrait of Dr. Noah Anderson, Periodontist"),
  },
  {
    name: "Dr. Olivia Bennett",
    role: "Preventive & Cosmetic Dentist · DDS",
    bio: "Combines conservative restorative dentistry, clear aligners, and natural shade-matched aesthetics for lasting everyday comfort.",
    image: img("doctor-olivia.png", "Portrait of Dr. Olivia Bennett, Preventive Dentist"),
  },
]

const APPROACH_PILLARS: DentaoPillar[] = [
  {
    number: "01",
    title: "Listen first",
    description: "We make unhurried space for your questions, comfort preferences, and long-term oral health goals before we begin.",
  },
  {
    number: "02",
    title: "Explain clearly",
    description: "Every exam photo and treatment option is walked through in plain language—zero rushed dental jargon or guesswork.",
  },
  {
    number: "03",
    title: "Decide together",
    description: "We agree on timing, priorities, and transparent pricing together before a single step of treatment starts.",
  },
]

const CONTACT_CHANNELS: DentaoContactChannel[] = [
  {
    label: "General inquiries",
    value: "hello@dentao.com",
    note: "Every message matters. We respond with clarity, care, and purpose.",
    href: "mailto:hello@dentao.com",
  },
  {
    label: "Phone",
    value: "509-701-2523",
    note: "Speak directly with our Saint Louis front desk Monday through Saturday.",
    href: "tel:+15097012523",
  },
  {
    label: "Instagram",
    value: "@dentao-dental",
    note: "Clinic notes, everyday preventive tips, and behind-the-scenes care.",
    href: "https://instagram.com",
  },
  {
    label: "Clinic Address",
    value: "3398 Bruce Street, Saint Louis, MO 63146",
    note: "Complimentary patient parking right outside the main entrance.",
  },
]

export const DENTAO_CONTENT: TemplateContent = {
  nav: [...DENTAO_MANIFEST.nav],
  slots: {
    "common.brand": "Dentao",
    "common.brandTag": "Oravio Dental Clinic",
    "common.bookCta": "Book Now",
    "common.phone": "509-701-2523",
    "common.email": "hello@dentao.com",
    "common.address": "3398 Bruce Street, Saint Louis, MO 63146",
    "common.hours": "Mon – Sat · 8:00 AM – 6:00 PM",

    "home.hero.eyebrow": "Modern Dental Clinic · Saint Louis",
    "home.hero.title": "A calmer path to a healthier smile.",
    "home.hero.lead":
      "With expert dental care, advanced digital diagnostics, and a gentle touch, we help you achieve lasting oral wellness and quiet confidence.",
    "home.hero.primaryCta": "Book Your Visit Today",
    "home.hero.secondaryCta": "Explore Services",
    "home.hero.image": img("hero-clinic.png", "Warm sunlight across the modern Dentao dental clinic lounge"),
    "home.hero.highlights": [
      "Family-Friendly Care",
      "Digital Dentistry",
      "Expert Specialists",
      "Gentle Modern Clinic",
    ],

    "home.story.eyebrow": "Why Dentao",
    "home.story.title": "Dentao offers more than dental care. It is a journey to a healthier, brighter smile.",
    "home.story.body":
      "At Dentao, we blend modern clinical precision with a calm, personal touch—creating unhurried visits and lasting confidence for every patient, every day.",
    "home.story.imagePrimary": img("home-feature-1.png", "Dentist reviewing digital dental imagery with a smiling patient"),
    "home.story.imageSecondary": img("home-feature-2.png", "Minimalist treatment suite with natural daylight at Dentao"),

    "home.services.eyebrow": "Comprehensive Care",
    "home.services.title": "Comprehensive dental care for every smile",
    "home.services.lead":
      "From routine checkups to advanced restorative treatments, we provide personalized care designed around your comfort.",
    "home.services.viewAll": "View all services",

    "home.guides.eyebrow": "Patient Guides",
    "home.guides.title": "Dental care & smile tips",
    "home.guides.lead": "Plain-language guides to everyday oral care, first visits, and treatment options.",
    "home.guides.viewAll": "Read all guides",

    "about.hero.eyebrow": "About Dentao",
    "about.hero.title": "We help you achieve a healthier smile with personalized care designed to last.",
    "about.hero.lead":
      "Founded to replace rushed waiting rooms with clarity and warmth, our Saint Louis team brings general, pediatric, orthodontic, and surgical specialists under one calm roof.",
    "about.video.eyebrow": "Inside The Clinic",
    "about.video.title": "Step inside our quiet Saint Louis practice",
    "about.video.caption": "Take a short walk through our sunlit consultation rooms and digital imaging suites.",
    "about.video.media": {
      media: "video",
      src: "clinic-tour.mp4",
      poster: "clinic-tour-poster.png",
      alt: "Guided video tour of the Dentao dental clinic",
    },

    "about.approach.eyebrow": "The Dentao Approach",
    "about.approach.title": "Good dentistry starts with listening.",
    "about.approach.lead":
      "You deserve to understand your options clearly before making any decision. We make space for questions, explain what we see, and choose care together.",
    "about.approach.image": img("about-approach.png", "Dentao clinicians collaborating on a patient care plan"),
    "about.approach.pillars": APPROACH_PILLARS as unknown as SlotValue,

    "about.doctors.eyebrow": "Our Specialists",
    "about.doctors.title": "Meet the doctors behind your care",
    "about.doctors.lead":
      "Dedicated dental professionals committed to helping you make confident, informed decisions about your oral health.",
    "about.doctors.items": DOCTORS as unknown as SlotValue,

    "services.hero.eyebrow": "Treatments",
    "services.hero.title": "Dental care & services",
    "services.hero.lead":
      "From routine preventive checkups to orthodontics and implants, every treatment plan is tailored to your pace and goals.",
    "services.items": SERVICES as unknown as SlotValue,

    "blog.hero.eyebrow": "Oral Health Journal",
    "blog.hero.title": "Dental care & smile tips",
    "blog.hero.lead":
      "Explore Dentao's practical guides to everyday oral care, dental visits, and treatment options so you always know what to expect.",
    "blog.posts": POSTS as unknown as SlotValue,

    "contact.hero.eyebrow": "Contact & Appointments",
    "contact.hero.title": "Let's talk about your smile.",
    "contact.hero.lead":
      "Have a question or ready to book your first visit? Send us a note and our care coordinators will reply within 1–2 business days.",
    "contact.channels": CONTACT_CHANNELS as unknown as SlotValue,
    "contact.form.title": "Request an appointment",
    "contact.form.subtitle": "We will confirm your preferred window within one business day.",
    "contact.form.submit": "Send Message",
    "contact.form.confirmed": "Thank you — our Saint Louis care team received your request and will reply shortly.",

    "cta.eyebrow": "Book An Appointment",
    "cta.title": "Ready to love your smile again?",
    "cta.body": "Personalized, unhurried dental care to restore comfort and keep your smile healthy for years to come.",
    "cta.primary": "Book Appointment",
    "cta.secondary": "Call 509-701-2523",
    "cta.image": img("cta-smile.png", "Confident patient smiling in natural light after a Dentao visit"),

    "notFound.code": "404",
    "notFound.title": "We could not find that page.",
    "notFound.body": "The page you are looking for may have moved. Head back home or browse our dental services.",
    "notFound.primary": "Back to Home",
    "notFound.secondary": "View Services",

    "footer.note": "© 2026 Dentao / Oravio Dental Clinic. Calm clinical care in Saint Louis, MO.",
  },
}
