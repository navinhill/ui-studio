import type { MediaRef, TemplateContent } from "../../schema.ts"

/* ---------------------------------------------------------- slot shapes */

export interface PadelLink { label: string; href: string; note?: string }
export interface PadelWayCard { eyebrow: string; title: string; body: string; cta: PadelLink; ticket: string[] }
export interface PadelStat { value: number; prefix?: string; suffix?: string; label: string; detail: string }
export interface PadelClubCard { name: string; detail: string; image: MediaRef }
export interface PadelRule { n: string; title: string; body: string }
export interface PadelLesson { label: string; detail: string; price: string; primary: PadelLink; secondary: PadelLink }
export interface PadelCoach { name: string; role: string; image: MediaRef }
export interface PadelProgram { when: string; name: string; detail: string; price: string }
export interface PadelDay { day: string; items: Array<{ time: string; name: string }> }
export interface PadelTier { name: string; price: string; period: string; features: string[]; cta: PadelLink; featured?: boolean }
export interface PadelTestimonial { quote: string; name: string; role: string; avatar: MediaRef }
export interface PadelStep { n: string; title: string; body: string }
export interface PadelFaq { q: string; a: string }
export interface PadelEvent {
  slug: string
  category: string
  date: string
  title: string
  summary: string
  time: string
  price: string
  image: MediaRef
  skill?: string
  format?: string
  location?: string
}
export interface PadelEventDetail {
  slug: string
  category: string
  title: string
  date: string
  time: string
  price: string
  intro: string
  howItWorksTitle: string
  howItWorksBody: string
  includedTitle: string
  included: string[]
  goodToKnowTitle: string
  goodToKnow: string
  questionsTitle: string
  questions: string
  email: string
  phone: string
  image: MediaRef
  facts: Array<{ label: string; value: string }>
  primary: PadelLink
  secondary: PadelLink
}
export interface PadelCta { titleTop: string; titleAccent?: string; body?: string; primary: PadelLink; secondary?: PadelLink; steps?: PadelStep[]; photo?: MediaRef }
export interface PadelFaqs { title: string; items: PadelFaq[] }
export interface PadelHeroStat { value: string; label: string }
export interface PadelCourtCard { kicker: string; title: string; cta: PadelLink; image: MediaRef; tone: "accent" | "primary" }
export interface PadelRate { name: string; detail: string; price: string; unit: string }
export interface PadelAmenityCard { title: string; body: string; image: MediaRef }
export interface PadelLessonCard { kicker: string; name: string; detail: string; price: string; note: string; tone: "card" | "primary" | "ink" | "accent" }
export interface PadelExpectStep { time: string; title: string; body: string }
export interface PadelJuniorCard { age: string; name: string; detail: string; schedule: string; image: MediaRef; tone: "accent" | "primary" | "ink" }
export interface PadelCoachProfile {
  slug: string
  name: string
  role: string
  featured?: boolean
  motto: string
  years: number
  experience: string
  intro: string
  bio: string[]
  image: MediaRef
  bestFor: string
  specialties: string
  signature: string
  certification: string
  funFact: string
}
export interface PadelCoachLabels { about: string; specialties: string; bestFor: string; certification: string }
export interface PadelStaffStat { value: string; label: string }
export interface PadelStatCard { value: string; title: string; body: string }
export interface PadelFeaturedLabels { years: string; bestFor: string; signature: string }
export interface PadelPlanCard { name: string; price: string; period: string; features: string[]; cta: PadelLink; featured?: boolean; tone?: "card" | "primary" | "ink" }
export interface PadelCompareRow { label: string; values: string[] }
export interface PadelGroupCallout { title: string; body: string; cta: PadelLink }
export interface PadelValueCard { n: string; title: string; body: string }
export interface PadelMilestone { year: string; title: string; body: string; tone: "card" | "primary" | "ink" | "accent" }
export interface PadelLegalBlock { kind: "p" | "h2" | "ul"; text?: string; items?: string[] }
export interface PadelLegalDoc { slug: string; title: string; updated: string; blocks: PadelLegalBlock[] }

const img = (src: string, alt: string): MediaRef => ({ media: "image", src, alt })

/* --------------------------------------------------------------- content */

/**
 * Replaceable content extracted from the rebuilt Padel Club site (local copy, CMS items and media names).
 * Media `src` values resolve against the manifest's `assetBase` (`/templates/padel-club` by default).
 */
export const PADEL_CLUB_CONTENT: TemplateContent = {
  nav: [
    { label: "Home", href: "/" },
    { label: "Courts", href: "/courts" },
    { label: "Coaching", href: "/coaching" },
    { label: "Coaches", href: "/coach" },
    { label: "Memberships", href: "/memberships" },
    { label: "Events", href: "/event" },
    { label: "About", href: "/about" },
    { label: "Visit", href: "/visit" },
  ],
  slots: {
    "brand.name": "Padel Club",
    "nav.menu": "Menu",
    "nav.cta": { label: "Book a court", href: "/visit#book" },
    "common.texture": img("texture-blue.jpg", ""),

    /* ------------------------------------------------------------- home */
    "home.hero.titleTop": "Padel Loves",
    "home.hero.titleAccent": "Rookies",
    "home.hero.body":
      "Eight padel courts, coaches who actually like beginners, and a crowd that plays every night of the week. Pick a time, pay online, show up and play.",
    "home.hero.primaryCta": { label: "Book a Court", href: "/visit#book" },
    "home.hero.secondaryCta": { label: "Try a lesson", href: "/coaching" },
    "home.hero.ticker": "Book · Play · Repeat ·",
    "home.hero.bg": img("texture-blue.jpg", ""),
    "home.hero.ball": img("ball.png", ""),
    "home.hero.quick": {
      title: "Quick book",
      note: "Takes about 30 sec",
      rows: [
        { label: "Court rental", detail: "60 or 90 min · up to 4 players", price: "from $38" },
        { label: "Open match", detail: "Matched by level · come solo", price: "$18 / player" },
        { label: "First lesson", detail: "Paddle included", price: "from $35" },
      ],
      cta: { label: "See open time", href: "/visit#book" },
      ctaNote: "Opens our booking app in a new tab.",
    },

    "home.ways.title": "Play it your way.",
    "home.ways.body":
      "Book a whole court with friends, jump into a match with players at your level, or make it a habit with a membership. Every option books the same way.",
    "home.ways.cards": [
      {
        eyebrow: "Rent by the hour",
        title: "Your court, your crew, your playlist.",
        body: "$44 per court off-peak, $60 at peak. Split four ways that's $11 a head. Choose 60 or 90 minutes.",
        cta: { label: "Book a Court", href: "/visit" },
        ticket: ["Admit 4", "Court 03", "Thu · 7:30 PM"],
      },
      {
        eyebrow: "Join an open match",
        title: "No partner? No problem.",
        body: "Pick a level, grab one of four spots and we fill the rest. Come solo, leave with three new playing partners.",
        cta: { label: "Find a match", href: "/event" },
        ticket: ["LEVEL 2.5 – 3.0", "3 of 4 in", "Valid all year"],
      },
      {
        eyebrow: "Play as a member",
        title: "For the twice-a-week crowd.",
        body: "Lower court rates, a longer booking window and free weekend clinics. Pays for itself by your fourth game.",
        cta: { label: "See plans", href: "/memberships" },
        ticket: ["Member Card", "NO. 0419", "Valid all year"],
      },
    ],
    "home.ways.stats": [
      { value: 6, label: "coaches", detail: "From first rally to tournament prep" },
      { value: 8, label: "courts", detail: "6 indoor, 2 outdoor under lights" },
      { value: 420, label: "players", detail: "Booked a court here last month" },
    ],

    "home.club.words": ["Bandeja", "Por Tres", "Víbora", "Chiquita", "Bajada", "Globo", "Remate"],
    "home.club.titleTop": "Built only for",
    "home.club.titleAccent": "Padel.",
    "home.club.amenities": ["Climate-controlled hall", "Locker rooms + showers", "Paddle demo bar", "Free parking", "Kids' corner", "Spectator deck"],
    "home.club.cards": [
      { name: "Indoor hall", detail: "6 panoramic courts", image: img("court-indoor.jpg", "Indoor padel hall with panoramic courts") },
      { name: "Outdoor", detail: "2 courts under the lights", image: img("court-outdoor.jpg", "Outdoor padel courts under floodlights") },
      { name: "Pro shop", detail: "Paddles, balls and grip", image: img("court-proshop.jpg", "Padel pro shop") },
      { name: "Café + lounge", detail: "Coffee, snacks and a place to sit", image: img("court-cafe.jpg", "Club café and lounge") },
    ],
    "home.club.bg": img("court-bg.jpg", ""),
    "home.club.tickerIcon": img("paddle.png", ""),

    "home.learn.title": "New to padel?",
    "home.learn.timeline": ["4m", "10m", "20m"],
    "home.learn.rulesTitle": "The rules in 60 seconds",
    "home.learn.rules": [
      { n: "01", title: "It's played in doubles", body: "Two on each side, on a small enclosed court. Less running, more rallies." },
      { n: "02", title: "Serve underhand", body: "Bounce the ball, hit it below your waist and send it diagonally into the service box." },
      { n: "03", title: "The walls are your friend", body: "Let the ball bounce once on the ground, then you can play it off the glass." },
      { n: "04", title: "Scoring works like tennis", body: "15, 30, 40, game. Six games wins a set. If you've watched tennis, you already know it." },
    ],
    "home.learn.bringTitle": "What to bring",
    "home.learn.bring": ["Sneakers with grip", "Water and a towel", "Clothes you can move in", "Paddle and balls: on us"],
    "home.learn.band": "See how it's played ·",
    "home.learn.lesson": {
      label: "Your first lesson",
      detail: "60 minutes · 4 players max · paddle included",
      price: "$35",
      primary: { label: "Book your first lesson", href: "/coaching" },
      secondary: { label: "Read the full guide", href: "/coaching" },
    },

    "home.coaching.titleTop": "Coaching for",
    "home.coaching.titleAccent": "every level",
    "home.coaching.leadCoach": { name: "Marcus Reyes", role: "Co-founder and head coach", image: img("coach-marcus.jpg", "Marcus Reyes, co-founder and head coach") },
    "home.coaching.secondCoach": { name: "Elena Brooks", role: "Lead coach, beginners and juniors", image: img("coach-elena.jpg", "Elena Brooks, lead coach for beginners and juniors") },
    "home.coaching.programs": [
      { when: "Saturdays, 9am", name: "Intro clinic", detail: "Total beginners · groups of 4", price: "$35" },
      { when: "4-week blocks", name: "Level-up group", detail: "Weekly players · groups of 4", price: "$140" },
      { when: "Any day, 60 min", name: "Private lesson", detail: "One-on-one or bring a partner", price: "$85" },
      { when: "Tue + Thu, 4:30pm", name: "Juniors", detail: "Ages 8 to 16", price: "$25" },
    ],
    "home.coaching.primaryCta": { label: "Book a lesson", href: "/visit#book" },
    "home.coaching.secondaryCta": { label: "Meet all coaches", href: "/coach" },

    "home.week.titleTop": "On this",
    "home.week.titleAccent": "week",
    "home.week.days": [
      { day: "Mon", items: [{ time: "7:00 PM", name: "Beginner social" }] },
      { day: "Tue", items: [{ time: "4:30 PM", name: "Juniors" }, { time: "6:30 PM", name: "Women's night" }] },
      { day: "Wed", items: [{ time: "7:00 PM", name: "Beginner social" }] },
      { day: "Thu", items: [{ time: "4:30 PM", name: "Juniors" }, { time: "6:00 PM", name: "Level-up drills" }] },
      { day: "Fri", items: [{ time: "8:00 PM", name: "Friday mixer" }] },
      { day: "Sat", items: [{ time: "9:00 AM", name: "Intro clinic" }, { time: "10 AM – 2 PM", name: "Open matches" }] },
      { day: "Sun", items: [{ time: "11:00 AM", name: "Family hour" }] },
    ],
    "home.week.cta": { label: "See the full calendar", href: "/event" },
    "home.week.bg": img("week-bg.jpg", ""),

    "home.membership.marquee": "Memberships",
    "home.membership.tiers": [
      {
        name: "Off-peak",
        price: "$89",
        period: "/month",
        features: ["Weekday courts before 4pm at $20/hr", "Book 7 days ahead", "10% off at the pro shop"],
        cta: { label: "Choose Off-peak", href: "/visit" },
      },
      {
        name: "Unlimited",
        price: "$149",
        period: "/month",
        features: ["Any court, any time at $24/hr", "Book 14 days ahead", "Free open matches + Saturday clinics", "One guest pass every month"],
        cta: { label: "Choose Unlimited", href: "/visit" },
        featured: true,
      },
      {
        name: "Household",
        price: "$229",
        period: "/month",
        features: ["Two adults plus kids under 18", "Everything in Unlimited", "Half off junior programs"],
        cta: { label: "Choose Household", href: "/visit" },
      },
    ],

    "home.testimonials.title": "What they say",
    "home.testimonials.items": [
      { quote: "I booked a first lesson on a whim. Six months later I'm in the Wednesday ladder and half my group chat plays here now.", name: "Rachel Kim", role: "Unlimited member since 2025", avatar: img("avatar-1.jpg", "") },
      { quote: "Open matches are the best part. I moved here knowing nobody, and now I have a standing Thursday game.", name: "Marcus Bell", role: "Plays weekly", avatar: img("avatar-2.jpg", "") },
      { quote: "Booking takes just seconds and the courts are always clean. My kids happily do juniors while I play right next door.", name: "Priya Shah", role: "Household member", avatar: img("avatar-3.jpg", "") },
      { quote: "I came in for a casual game and ended up finding my favorite way to spend the weekend. The people here make every visit worth it.", name: "Olivia Carter", role: "Member since 2025", avatar: img("avatar-4.jpg", "") },
    ],

    "home.cta.titleTop": "Your court is",
    "home.cta.titleAccent": "waiting.",
    "home.cta.primary": { label: "Try a lesson", href: "/coaching" },
    "home.cta.secondary": { label: "Read my story", href: "/about" },
    "home.cta.steps": [
      { n: "01", title: "Pick a time", body: "Any court, any slot that's open" },
      { n: "02", title: "Pay online", body: "Split the cost with your group" },
      { n: "03", title: "Show up and play", body: "Check in at the front desk" },
    ],

    "common.faqs.title": "FAQs",
    "common.faqs.items": [
      { q: "Do I need a partner to play?", a: "Nope. Join an open match and we'll pair you with three players at your level." },
      { q: "Can I host a birthday or team event?", a: "Yes. We host birthdays, team outings and private events. Send us your date and group size, and we'll reply within one business day with options and pricing." },
      { q: "How far ahead can I book?", a: "Off-peak members can book 7 days ahead. Unlimited and Household members get 14 days. Everyone else can book up to 7 days out, right in our booking app." },
      { q: "What's your cancellation policy?", a: "Cancel or move your booking up to 24 hours before it starts for a full refund. Inside 24 hours, the court fee is charged." },
    ],

    /* ----------------------------------------------------------- events */
    "events.hero.kicker": "Club",
    "events.hero.title": "Events.",
    "events.hero.body": "Tournaments, social matches, clinics and club nights. Sign up, show up and play.",
    "events.items": [
      { slug: "spring-doubles-open", category: "Tournament", date: "March 5, 2027", title: "Spring Doubles Open", summary: "A full day of doubles with a seeded bracket and prizes for the top three teams.", time: "9:00 AM to 5:00 PM", price: "$60 per player", image: img("event-spring-doubles-open.jpg", "Spring Doubles Open"), skill: "Intermediate and up", format: "Doubles, 16 teams", location: "Courts 1 to 6" },
      { slug: "sunday-social-mixer", category: "Social Match", date: "January 16, 2027", title: "Sunday Social Mixer", summary: "Meet new players and rotate partners every 20 minutes. No experience needed.", time: "10:00 AM to 12:00 PM", price: "$25 per player", image: img("event-sunday-social-mixer.jpg", "Sunday Social Mixer") },
      { slug: "beginner-clinic-night", category: "Clinic", date: "January 20, 2027", title: "Beginner Clinic Night", summary: "Learn the basics: grips, walls, serves and simple doubles strategy with one of our coaches.", time: "6:30 PM to 8:00 PM", price: "$35 per player", image: img("event-beginner-clinic-night.jpg", "Beginner Clinic Night") },
      { slug: "ladies-night-social", category: "Club Night", date: "February 3, 2027", title: "Ladies Night Social", summary: "Play, meet friends and enjoy music and snacks on the patio afterward.", time: "7:00 PM to 9:30 PM", price: "$30 per player", image: img("event-ladies-night-social.jpg", "Ladies Night Social") },
      { slug: "winter-americano", category: "Social Match", date: "February 12, 2027", title: "Winter Americano", summary: "Everyone plays with everyone. Points are added up and the top scorer wins.", time: "1:00 PM to 4:00 PM", price: "$30 per player", image: img("event-winter-americano.jpg", "Winter Americano") },
      { slug: "junior-skills-camp", category: "Clinic", date: "March 12, 2027", title: "Junior Skills Camp", summary: "A half day camp that builds footwork, wall play and teamwork for young players.", time: "9:00 AM to 12:00 PM", price: "$45 per player", image: img("event-junior-skills-camp.jpg", "Junior Skills Camp") },
      { slug: "corporate-team-day", category: "Club Night", date: "March 19, 2027", title: "Corporate Team Day", summary: "Book the club for your team. We run the games, you bring the energy.", time: "10:00 AM to 2:00 PM", price: "$1,200 per group", image: img("event-corporate-team-day.jpg", "Corporate Team Day") },
      { slug: "club-championship-finals", category: "Tournament", date: "March 26, 2027", title: "Club Championship Finals", summary: "Watch the best members battle for the club title, with food trucks and music.", time: "12:00 PM to 6:00 PM", price: "Free to watch", image: img("event-club-championship-finals.jpg", "Club Championship Finals") },
    ] as unknown as TemplateContent["slots"][string],

    /* ----------------------------------------------------- event detail */
    "eventDetail.event": {
      slug: "spring-doubles-open",
      category: "Tournament",
      title: "Spring Doubles Open",
      date: "March 5, 2027",
      time: "9:00 AM to 5:00 PM",
      price: "$60 per player",
      intro: "Our biggest tournament of the spring. Sixteen teams, one bracket, and a full day of padel at the club.",
      howItWorksTitle: "How it works",
      howItWorksBody:
        "Teams play a group round, then a single elimination bracket. Every team plays at least three matches. Teams of two at intermediate level and up. Sign up with a partner, or ask us and we will help you find one.",
      includedTitle: "What is included",
      included: ["Three or more matches per team", "Court balls and water", "Lunch from the club cafe", "Trophies and pro shop prizes"],
      goodToKnowTitle: "Good to know",
      goodToKnow:
        "Bring your own racket or borrow one from the pro shop. Wear court shoes with a non-marking sole. Cancel up to 24 hours before for a full refund. Check in at the front desk about 20 minutes early. Hours and directions are on our Visit page.",
      questionsTitle: "Questions",
      questions: "Email hello@padelclub.com or call (512) 555-0148 and we will help you out.",
      email: "hello@padelclub.com",
      phone: "(512) 555-0148",
      image: img("event-detail-spring-doubles-open.jpg", "Players on court at the Spring Doubles Open"),
      facts: [
        { label: "Date", value: "March 5, 2027" },
        { label: "Time", value: "9:00 AM to 5:00 PM" },
        { label: "Price", value: "$60 per player" },
        { label: "Skill level", value: "Intermediate and up" },
        { label: "Format", value: "Doubles, 16 teams" },
        { label: "Location", value: "Courts 1 to 6" },
      ],
      primary: { label: "Reserve a spot", href: "/visit#book" },
      secondary: { label: "Email the club", href: "mailto:hello@padelclub.com" },
    },
    "eventDetail.moreTitle": "More events",
    "eventDetail.moreCta": { label: "View all events", href: "/event" },
    "eventDetail.cta": {
      titleTop: "Ready to",
      titleAccent: "play?",
      primary: { label: "Reserve a spot", href: "/visit#book" },
      secondary: { label: "See memberships", href: "/memberships" },
    },
    "eventDetail.ctaBg": img("cta-detail.jpg", ""),

    /* ------------------------------------------------------------ visit */
    "visit.hero.eyebrow": "Visit · East Austin, TX",
    "visit.hero.titleTop": "Come say",
    "visit.hero.titleAccent": "hi.",
    "visit.hero.body": "Drop in for a lesson, a match or just a coffee. We're open every day.",
    "visit.info": {
      addressTitle: "Address",
      address: ["2140 E Cesar Chavez St", "Austin, TX 78702"],
      hoursTitle: "Hours",
      hours: "Every day, 6am to 11pm",
      contactTitle: "Contact",
      phone: "(512) 555-0148",
      email: "hello@padelclub.com",
      directions: { label: "Get directions", href: "https://www.google.com/maps/search/?api=1&query=2140+E+Cesar+Chavez+St+Austin+TX+78702" },
    },
    "visit.form": {
      title: "Send us a note.",
      name: "Name*",
      namePlaceholder: "Your name",
      email: "Email*",
      emailPlaceholder: "you@email.com",
      message: "Message",
      messagePlaceholder: "How can we help?",
      submit: "Send message",
    },
    "visit.cta": {
      titleTop: "See you",
      titleAccent: "soon.",
      primary: { label: "Book a court", href: "/visit#book" },
      secondary: { label: "Get directions", href: "https://www.google.com/maps/search/?api=1&query=2140+E+Cesar+Chavez+St+Austin+TX+78702" },
    },
    "visit.ctaPhoto": img("cta-photo.jpg", ""),


    /* ----------------------------------------------------------- courts */
    "courts.hero.titleTop": "Built only for",
    "courts.hero.titleAccent": "Padel",
    "courts.hero.body": "Eight courts with panoramic glass, pro-grade turf and lighting that doesn’t blind you on a lob. Six indoors, two outside under the lights.",
    "courts.hero.primaryCta": { label: "Book a court", href: "/visit#book" },
    "courts.hero.secondaryCta": { label: "See rates", href: "#rates" },
    "courts.hero.image": img("courts-hero.jpg", "Players on an indoor padel court"),
    "courts.hero.stats": [
      { value: "6 courts", label: "Indoor" },
      { value: "2 courts", label: "Outdoor" },
      { value: "6am to 11pm", label: "Open daily" },
      { value: "60 or 90 min", label: "Slots" },
    ],
    "courts.courts.titleTop": "Pick your",
    "courts.courts.titleAccent": "Court.",
    "courts.courts.cards": [
      { kicker: "Indoor Hall", title: "6 panoramic courts", cta: { label: "Book indoor", href: "/visit" }, image: img("court-indoor.jpg", "Indoor panoramic padel court"), tone: "accent" },
      { kicker: "Outdoor", title: "2 courts under the lights", cta: { label: "Book outdoor", href: "/visit" }, image: img("court-outdoor.jpg", "Outdoor padel court under floodlights"), tone: "primary" },
    ],
    "courts.pricing.titleTop": "Simple",
    "courts.pricing.titleAccent": "Pricing",
    "courts.pricing.body": "Pay per court and split it with your group. Choose 60 or 90 minutes, up to 4 players.",
    "courts.pricing.cta": { label: "Book a court", href: "/visit#book" },
    "courts.pricing.rates": [
      { name: "Off-peak", detail: "Weekdays before 4pm · $11 a head split four ways", price: "$44", unit: "per court" },
      { name: "Peak", detail: "Evenings and weekends · $15 a head split four ways", price: "$60", unit: "per court" },
      { name: "Open match", detail: "Come solo, we pair you with three players at your level", price: "$18", unit: "per player" },
    ],
    "courts.pricing.note": "Play a lot? Member court rates start at $20/hr.",
    "courts.pricing.noteCta": { label: "See memberships", href: "/memberships" },
    "courts.pricing.photo": img("courts-pricing.jpg", "Players shake hands at the net"),
    "courts.amenities.titleTop": "Stay a little",
    "courts.amenities.titleAccent": "Longer.",
    "courts.amenities.cards": [
      { title: "Pro shop", body: "Paddles, balls and grip tape. Members get 10% off.", image: img("court-proshop.jpg", "Padel rackets in the pro shop") },
      { title: "Café + lounge", body: "Coffee, snacks and a courtside seat for the next game.", image: img("court-cafe.jpg", "The club café and lounge") },
    ],
    "courts.amenities.list": ["Locker rooms + showers", "Paddle demo bar", "Free parking", "Kids’ corner", "Spectator deck"],
    "courts.gallery.titleTop": "Court",
    "courts.gallery.titleAccent": "Life.",
    "courts.gallery.cta": { label: "See more on Instagram", href: "https://www.instagram.com/" },
    "courts.gallery.photos": [img("gallery-1.jpg", "Players on court"), img("gallery-2.jpg", "Paddles and balls"), img("gallery-3.jpg", "Rally at the net"), img("gallery-4.jpg", "Footwork on court")],
    "courts.cta": {
      titleTop: "Ready to",
      titleAccent: "Play?",
      primary: { label: "Book a court", href: "/visit#book" },
      secondary: { label: "Try a lesson", href: "/coaching" },
      photo: img("cta-detail.jpg", ""),
    },

    /* --------------------------------------------------------- coaching */
    "coaching.hero.titleTop": "Learn it",
    "coaching.hero.titleAccent": "Right.",
    "coaching.hero.body": "From your very first lesson to junior programs, our coaches make padel easy to pick up and hard to put down.",
    "coaching.hero.primaryCta": { label: "Book a lesson", href: "/visit#book" },
    "coaching.hero.secondaryCta": { label: "See lesson types", href: "#lessons" },
    "coaching.hero.image": img("coaching-hero.jpg", "Indoor padel court"),
    "coaching.hero.offer": { label: "Your first lesson", price: "$35", note: "60 minutes · 4 players max · paddle included" },
    "coaching.lessons.titleTop": "Pick your",
    "coaching.lessons.titleAccent": "Lesson.",
    "coaching.lessons.body": "Whether you want to fix one habit or learn the game from scratch, there’s a format that fits. Every lesson includes balls and a paddle if you need one.",
    "coaching.lessons.cta": { label: "Book a lesson", href: "/visit#book" },
    "coaching.lessons.cards": [
      { kicker: "Start here", name: "Intro lesson", detail: "Your first time on court. Grips, the serve and your first rally, with a paddle on us.", price: "$35", note: "60 min · up to 4 players", tone: "accent" },
      { kicker: "One on one", name: "Private lesson", detail: "Your coach, your pace. Great for fixing a habit or learning fast.", price: "$85", note: "60 min · 1 player", tone: "primary" },
      { kicker: "You plus a partner", name: "Semi-private", detail: "Bring a friend and split the cost. Same attention, half the price.", price: "$55", note: "per player · 60 min · 2 players", tone: "ink" },
      { kicker: "Saturday mornings", name: "Group clinic", detail: "Drills, games and plenty of laughing. Mixed levels welcome.", price: "$30", note: "per player · 75 min · up to 6", tone: "card" },
    ],
    "coaching.expect.titleTop": "What to",
    "coaching.expect.titleAccent": "Expect.",
    "coaching.expect.body": "No experience, no partner and no gear needed. Here’s how your first hour goes.",
    "coaching.expect.steps": [
      { time: "0–10 min", title: "Warm-up and grip", body: "Meet your coach, get a paddle and learn how to hold it." },
      { time: "10–30 min", title: "Serve and basics", body: "Underhand serve, forehand, backhand and the volley." },
      { time: "30–50 min", title: "Rally off the glass", body: "Learn to use the walls. It’s the part everyone loves." },
      { time: "50–60 min", title: "Play a mini game", body: "Finish with a short match and a plan for what’s next." },
    ],
    "coaching.expect.cta": { label: "Book your first lesson", href: "/visit#book" },
    "coaching.expect.ctaNote": "$35 · Paddle included",
    "coaching.expect.mediaTitle": "Max 4 players",
    "coaching.expect.mediaNote": "So everyone gets real coaching",
    "coaching.expect.image": img("coaching-expect.jpg", "Coach talking to a group of players on court"),
    "coaching.juniors.titleTop": "Padel for",
    "coaching.juniors.titleAccent": "Juniors.",
    "coaching.juniors.cards": [
      { age: "5–8", name: "Mini padel", detail: "Soft balls, short courts and games that feel like play. Built for first rackets.", schedule: "Saturdays · 9am", image: img("junior-5-8.jpg", "Young children playing mini padel"), tone: "accent" },
      { age: "9–13", name: "Juniors", detail: "Real technique taught through drills and match play. Groups are matched by level.", schedule: "Tue and Thu · 4:30pm", image: img("junior-9-13.jpg", "Junior player on court"), tone: "primary" },
      { age: "14–17", name: "Teens", detail: "Faster rallies, smarter tactics and a crew to play with after school.", schedule: "Mon and Wed · 5:30pm", image: img("junior-14-17.jpg", "Teenagers playing padel together"), tone: "ink" },
    ],
    "coaching.faqs": {
      title: "Good to know.",
      items: [
        { q: "Do I need any experience?", a: "None at all. Our intro lesson is built for people who have never held a paddle." },
        { q: "What age can kids start?", a: "From age 5. Our Mini padel sessions use softer balls and shorter courts." },
        { q: "Do I need to bring a paddle?", a: "No. We provide a paddle and balls for every lesson. Just bring sneakers with good grip." },
        { q: "Can I cancel or reschedule?", a: "Yes. Cancel or reschedule up to 24 hours before your lesson and you won’t be charged." },
      ],
    },
    "coaching.cta": {
      titleTop: "Ready to",
      titleAccent: "Learn?",
      primary: { label: "Book a lesson", href: "/visit#book" },
      secondary: { label: "See memberships", href: "/memberships" },
      photo: img("cta-detail.jpg", ""),
    },

    /* ---------------------------------------------------------- coaches */
    "coaches.hero.titleTop": "Meet the",
    "coaches.hero.titleAccent": "Coaches.",
    "coaches.hero.body": "Six certified coaches, one goal: getting you on court and having fun. Find the one who fits your level and your sense of humor.",
    "coaches.hero.primaryCta": { label: "Book a lesson", href: "/visit#book" },
    "coaches.hero.secondaryCta": { label: "Meet the crew", href: "#roster" },
    "coaches.staff.label": "Our coaching staff",
    "coaches.staff.stats": [
      { value: "6", label: "Coaches" },
      { value: "64", label: "Years combined" },
      { value: "4", label: "Players max" },
    ],
    "coaches.featuredSlug": "marcus-reyes",
    "coaches.featuredCta": { label: "View profile", href: "/coach/marcus-reyes" },
    "coaches.featuredLabels": { years: "Years coaching", bestFor: "Works best with", signature: "Signature shot" },
    "coaches.roster.titleTop": "Find your",
    "coaches.roster.titleAccent": "Coach.",
    "coaches.roster.body": "Every coach has a different style. Pick the one that matches your level, your goals and how you like to learn.",
    "coaches.stats": [
      { value: "100%", title: "Certified coaches", body: "Every coach holds a PPR certification and trains with us every quarter." },
      { value: "4", title: "Players max per group", body: "Small groups mean more reps, more feedback and fewer people waiting." },
      { value: "1", title: "Plan for every player", body: "You leave each lesson with a drill to practice and a goal for next time." },
    ],

    /* ----------------------------------------------------- coach detail */
    "coachDetail.labels": { about: "About", specialties: "Specialties", bestFor: "Best for", certification: "Certification" },
    "coachDetail.experienceLabel": "Experience",
    "coachDetail.bookCta": { label: "Book a lesson", href: "/visit#book" },
    "coachDetail.coaches": [
      {
        slug: "marcus-reyes",
        name: "Marcus Reyes",
        role: "Co-founder and head coach",
        featured: true,
        motto: "Calm voice, sharp eye.",
        years: 14,
        experience: "14+ years",
        intro: "Marcus built Padel Club’s coaching program from the first lesson in 2021 and still teaches every week.",
        bio: [
          "Marcus grew up playing tennis in Austin and found padel on a trip abroad. He came home convinced the city needed a club where anyone could try it without feeling out of place.",
          "As head coach he designs the lesson plans and trains every new coach on staff. On court he’s patient, precise and very good at making a hard shot feel easy.",
          "His sessions start with a quick chat about your goals, then move into drills that build one habit at a time.",
          "Book Marcus if you want honest feedback and a clear plan for the next month of play.",
        ],
        image: img("coach-marcus.jpg", "Marcus Reyes"),
        bestFor: "All levels",
        specialties: "Serve and return · Wall play · Match strategy",
        signature: "Padel Club",
        certification: "PPR Certified Padel Coach",
        funFact: "Keeps a spare paddle in his car for anyone who forgot theirs.",
      },
      {
        slug: "elena-brooks",
        name: "Elena Brooks",
        role: "Lead coach, beginners and juniors",
        motto: "Big energy, zero pressure.",
        years: 9,
        experience: "9+ years",
        intro: "Elena runs our intro lessons and the junior program, and she makes first-timers feel like regulars.",
        bio: [
          "Elena played college tennis before switching to padel and coaching full time. She loves the moment a beginner hits their first real rally off the glass.",
          "She leads our Mini padel and Juniors sessions and keeps groups small so every player gets attention. Parents tell us she’s the reason their kids ask to come back.",
          "Adults love her intro lessons too. Expect plenty of laughs and almost no jargon.",
          "Book Elena for your first lesson or for a junior who needs a friendly start.",
        ],
        image: img("coach-elena.jpg", "Elena Brooks"),
        bestFor: "Beginners and juniors",
        specialties: "Intro lessons · Junior programs · Fundamentals",
        signature: "Volley",
        certification: "PPR Certified, SafeSport trained",
        funFact: "Has never missed a Saturday clinic.",
      },
      {
        slug: "jordan-pierce",
        name: "Jordan Pierce",
        role: "Performance coach",
        motto: "Fast feet, faster jokes.",
        years: 11,
        experience: "11+ years",
        intro: "Jordan works with competitive players on footwork, tactics and playing under pressure.",
        bio: [
          "Jordan came to padel from competitive racquetball and brings a trainer’s eye for movement. His sessions mix drills, video review and live points.",
          "He coaches our league teams and runs the weekly tactics clinic. Players leave with one clear thing to fix and a drill to fix it.",
          "Off court he helps members build simple warm-up routines that keep them playing all season.",
          "Book Jordan if you’re playing leagues or want to win more close games.",
        ],
        image: img("coach-jordan.jpg", "Jordan Pierce"),
        bestFor: "Competitive players",
        specialties: "Footwork · Doubles tactics · Match prep",
        signature: "Víbora",
        certification: "PPR Certified, strength and conditioning",
        funFact: "Plays every league night with a different partner.",
      },
      {
        slug: "patricia-holt",
        name: "Patricia Holt",
        role: "Senior coach",
        motto: "Plays smart, plays long.",
        years: 18,
        experience: "18+ years",
        intro: "Patricia teaches our 55 plus clinics and proves that touch beats power every time.",
        bio: [
          "Patricia taught racquet sports for nearly two decades before joining Padel Club. Her lessons focus on positioning, patience and shots that save your legs.",
          "She leads the Friday morning clinic for players 55 and up, and she’s happy to coach any adult who wants a slower, smarter way into the game.",
          "Her students often say they feel sharper after four weeks, and a lot less sore.",
          "Book Patricia if you want to play longer and enjoy every rally.",
        ],
        image: img("coach-patricia.jpg", "Patricia Holt"),
        bestFor: "Adults and seniors",
        specialties: "Touch and placement · Doubles positioning · Injury-smart play",
        signature: "Drop shot",
        certification: "PPR Certified, 18 years teaching",
        funFact: "Still wins most Friday round robins.",
      },
      {
        slug: "maya-okafor",
        name: "Maya Okafor",
        role: "Coach, women’s program",
        motto: "Quiet confidence, loud wins.",
        years: 7,
        experience: "7+ years",
        intro: "Maya runs our women’s clinics and ladder, and her sessions are always full of laughter.",
        bio: [
          "Maya started as a Padel Club member and became a coach after two years of league play. She knows what it feels like to be new and designs lessons around that feeling.",
          "Her women’s clinics focus on net play and smart doubles. The ladder she started now has more than forty regular players.",
          "She keeps the mood light, the rallies long and the playlist loud.",
          "Book Maya to level up from beginner to confident intermediate.",
        ],
        image: img("coach-maya.jpg", "Maya Okafor"),
        bestFor: "Intermediate players",
        specialties: "Net play · Lobs · Confidence building",
        signature: "Lob",
        certification: "PPR Certified",
        funFact: "Brings snacks to every clinic.",
      },
      {
        slug: "hannah-cole",
        name: "Hannah Cole",
        role: "Coach, social play",
        motto: "Here for the good rallies.",
        years: 5,
        experience: "5+ years",
        intro: "Hannah hosts our open matches and social nights and pairs you with players at your level.",
        bio: [
          "Hannah hosts our weekly open matches, where solo players get paired up and everyone rotates. She’s the person who makes a room of strangers feel like a team.",
          "She also teaches the rules and etiquette basics so new players walk into any game with confidence.",
          "If you’re new to town, her Thursday social night is the easiest way to meet people.",
          "Book Hannah if you want to meet people and play more often.",
        ],
        image: img("coach-hannah.jpg", "Hannah Cole"),
        bestFor: "Beginners and social players",
        specialties: "Open matches · Social play · Rules and etiquette",
        signature: "Forehand drive",
        certification: "PPR Certified",
        funFact: "Remembers everyone’s name after one match.",
      },
    ],
    "coachDetail.cta": {
      titleTop: "Ready to",
      titleAccent: "Book?",
      primary: { label: "Book a lesson", href: "/visit#book" },
      secondary: { label: "All coaches", href: "/coach" },
      photo: img("cta-detail.jpg", ""),
    },

    /* ------------------------------------------------------ memberships */
    "memberships.hero.titleTop": "Play more.",
    "memberships.hero.titleAccent": "Pay less.",
    "memberships.hero.stats": [
      { value: "From $89", label: "Per month, with no setup fee." },
      { value: "14 days", label: "Booking window on Unlimited and Household." },
      { value: "Cancel anytime", label: "Pause or switch plans from the booking app." },
    ],
    "memberships.plans.titleTop": "Pick your",
    "memberships.plans.titleAccent": "Plan.",
    "memberships.plans.body": "Every plan includes member court rates and a longer booking window. Choose the one that matches how often you play.",
    "memberships.plans.tiers": [
      { name: "Off-peak", price: "$89", period: "/month", features: ["Weekday courts before 4pm at $20/hr", "Book 7 days ahead", "10% off at the pro shop"], cta: { label: "Choose Off-peak", href: "/visit" }, tone: "card" },
      { name: "Unlimited", price: "$149", period: "/month", features: ["Any court, any time at $24/hr", "Book 14 days ahead", "Free open matches + Saturday clinics", "One guest pass every month"], cta: { label: "Choose Unlimited", href: "/visit" }, featured: true, tone: "primary" },
      { name: "Household", price: "$229", period: "/month", features: ["Everything in Unlimited for the household", "Up to 4 players on one account", "2 guest passes every month", "15% off at the pro shop"], cta: { label: "Choose Household", href: "/visit" }, tone: "ink" },
    ],
    "memberships.compare.titleTop": "Compare",
    "memberships.compare.titleAccent": "Plans.",
    "memberships.compare.columns": ["Off-peak", "Unlimited", "Household"],
    "memberships.compare.rows": [
      { label: "Court rate", values: ["$20/hr, weekdays before 4pm", "$24/hr, any time", "$24/hr, any time"] },
      { label: "Booking window", values: ["7 days", "14 days", "14 days"] },
      { label: "Players on the account", values: ["1", "1", "Up to 4"] },
      { label: "Guest passes", values: ["None", "1 per month", "2 per month"] },
      { label: "Pro shop discount", values: ["10%", "10%", "15%"] },
      { label: "Open matches", values: ["$12 per player", "Free", "Free"] },
      { label: "Saturday clinics", values: ["–", "✓", "✓"] },
      { label: "Price", values: ["$89", "$149", "$229"] },
    ],
    "memberships.compare.group": {
      title: "Playing with a crew?",
      body: "Club nights and team bookings for groups of 8 or more.",
      cta: { label: "Ask about groups", href: "/visit" },
    },
    "memberships.steps.titleTop": "Join in",
    "memberships.steps.titleAccent": "3 steps.",
    "memberships.steps.cta": { label: "Choose a plan", href: "#plans" },
    "memberships.steps.items": [
      { n: "01", title: "Pick your plan", body: "Choose Off-peak, Unlimited or Household. Switch whenever your game changes." },
      { n: "02", title: "Sign up online", body: "Create your account in the booking app. It takes about two minutes." },
      { n: "03", title: "Book your first court", body: "Your member rate applies right away. Grab a court and play." },
    ],
    "memberships.faqs": {
      title: "FAQs",
      items: [
        { q: "Can I pause my membership?", a: "Yes. Pause for up to two months a year from the booking app. Your rate and perks are waiting when you return." },
        { q: "Who counts as a Household?", a: "Up to four people living at the same address, including kids. Everyone books under one account." },
        { q: "How do I cancel?", a: "Memberships renew monthly. Cancel any time before your renewal date and you won’t be charged again." },
        { q: "Can I switch plans?", a: "Yes. Upgrade whenever you like and the new rate starts right away. Downgrades begin at your next renewal." },
      ],
    },
    "memberships.cta": {
      titleTop: "Join the",
      titleAccent: "Club.",
      primary: { label: "Choose a plan", href: "#plans" },
      secondary: { label: "Book a court", href: "/visit#book" },
      photo: img("cta-detail.jpg", ""),
    },

    /* ------------------------------------------------------------- about */
    "about.hero.titleTop": "Play hard.",
    "about.hero.titleAccent": "Be kind.",
    "about.hero.primaryCta": { label: "Book a court", href: "/visit#book" },
    "about.hero.image": img("about-hero.jpg", "Players rallying on an indoor court"),
    "about.story.statement": "We opened Padel Club in 2021 because the best part of padel isn’t the game. It’s who you end up playing it with.",
    "about.story.body": "It started with four indoor courts and a few friends who couldn’t find a good place to play in East Austin. Today we run eight courts, indoors and out, with coaches, leagues and a café that stays busy long after the last match.",
    "about.story.stats": [
      { value: "8 courts", label: "Indoors and out" },
      { value: "1,200+", label: "Members and counting" },
      { value: "Daily", label: "6am to 11pm" },
    ],
    "about.story.image": img("about-story.jpg", "Padel action on court"),
    "about.values.titleTop": "Our",
    "about.values.titleAccent": "Values.",
    "about.values.body": "Four things we won’t compromise on, whether you’re holding a paddle for the first time or the thousandth.",
    "about.values.items": [
      { n: "01", title: "Everyone plays", body: "Beginners, parents, former tennis players and competitive regulars all share the same courts and the same welcome." },
      { n: "02", title: "Courts done right", body: "Panoramic glass, pro-grade turf and lighting that doesn’t blind you on a lob. We maintain them like we play on them." },
      { n: "03", title: "Locals first", body: "We hire from the neighborhood, host community nights and keep booking fair for people who live nearby." },
      { n: "04", title: "Fun before ego", body: "Win or lose, the game ends with a handshake and a drink. Taking it seriously is optional." },
    ],
    "about.timeline.titleTop": "How we",
    "about.timeline.titleAccent": "Got here.",
    "about.timeline.items": [
      { year: "2021", title: "First serve", body: "Four indoor courts open on Cesar Chavez, and the first lesson sells out in a week.", tone: "card" },
      { year: "2022", title: "Open matches", body: "Weekly games for solo players, so nobody ever has to wait for a partner.", tone: "primary" },
      { year: "2023", title: "Under the lights", body: "Two outdoor courts join the lineup for warm Austin evenings.", tone: "ink" },
      { year: "2025", title: "Eight courts", body: "Two more indoor courts and our 1,200th member walk in the same year.", tone: "accent" },
    ],
    "about.team.titleTop": "Meet the",
    "about.team.titleAccent": "Team.",
    "about.team.body": "A small crew that knows your name, your racket and probably your backhand.",
    "about.team.cta": { label: "View full team", href: "/coach" },
    "about.team.memberSlugs": ["marcus-reyes", "elena-brooks", "jordan-pierce"],
    "about.cta": {
      titleTop: "Come say",
      titleAccent: "Hi.",
      primary: { label: "Book a court", href: "/visit#book" },
      secondary: { label: "Visit the club", href: "/visit" },
      photo: img("cta-detail.jpg", ""),
    },

    /* ------------------------------------------------------------- legal */
    "legal.hero.kicker": "Legal",
    "legal.documents": [
      {
        slug: "privacy",
        title: "Privacy",
        updated: "December 29, 2026",
        blocks: [
          { kind: "p", text: "At Padel Club, your privacy matters. This policy explains what information we collect when you visit our website, book a court, join a membership or sign up for lessons, and how we use it." },
          { kind: "h2", text: "Information we collect" },
          { kind: "p", text: "When you book a court, buy a membership, register for a lesson or join our newsletter, we may collect your name, email address, phone number, ZIP code and payment details." },
          { kind: "p", text: "We may also collect basic technical information, such as browser type, device details and pages visited, to help us improve the website." },
          { kind: "h2", text: "How we use your information" },
          { kind: "p", text: "We use your information to run the club and improve your experience, including:" },
          { kind: "ul", items: ["Confirming court bookings, lessons and clinics.", "Managing memberships, payments and renewals.", "Sending booking reminders and schedule changes.", "Answering questions and support requests.", "Sharing club news and events, if you opt in."] },
          { kind: "h2", text: "Information sharing" },
          { kind: "p", text: "We do not sell your personal information. We only share what is needed with trusted partners who help us run the club, such as our booking platform and payment processor." },
          { kind: "h2", text: "Cookies" },
          { kind: "p", text: "Our website may use cookies to remember your preferences and understand how visitors use the site. You can manage cookies through your browser settings." },
          { kind: "h2", text: "Data protection and retention" },
          { kind: "p", text: "We use reasonable security measures to protect your information. We keep it only as long as needed to provide our services, meet legal requirements and resolve disputes." },
          { kind: "h2", text: "Your choices" },
          { kind: "p", text: "You can unsubscribe from our emails at any time. Depending on where you live, you may also request access to, correction of or deletion of your personal information by contacting us." },
          { kind: "h2", text: "Changes to this policy" },
          { kind: "p", text: "We may update this policy from time to time. The latest version will always be posted on this page." },
          { kind: "h2", text: "Contact us" },
          { kind: "p", text: "Questions about this page? Our front desk is happy to help." },
          { kind: "p", text: "Email: hello@padelclub.com" },
          { kind: "p", text: "Phone: (512) 555-0148" },
          { kind: "p", text: "Address: 2140 E Cesar Chavez St, Austin, TX 78702" },
        ],
      },
      {
        slug: "terms",
        title: "Terms",
        updated: "December 29, 2026",
        blocks: [
          { kind: "p", text: "These terms apply when you use the Padel Club website, book a court, join a membership or take part in lessons, clinics and events. By booking or playing with us, you agree to them." },
          { kind: "h2", text: "Bookings" },
          { kind: "p", text: "Courts, lessons and clinics are booked online through our booking app. A booking is confirmed once you receive a confirmation email. Please arrive 10 minutes early so your session starts on time." },
          { kind: "h2", text: "Payments" },
          { kind: "p", text: "Prices are listed in US dollars and are due at the time of booking. Membership fees are billed monthly or yearly, depending on the plan you choose." },
          { kind: "h2", text: "Cancellations and changes" },
          { kind: "ul", items: ["Cancel a court booking at least 24 hours ahead for a full refund or credit.", "Late cancellations and no-shows are charged in full.", "Memberships can be paused or canceled with 30 days’ notice.", "We may reschedule sessions due to weather or maintenance and will offer a credit or new time."] },
          { kind: "h2", text: "Club rules" },
          { kind: "p", text: "Please wear non-marking court shoes, respect your booked time and treat other players and staff with respect. We may refuse entry to anyone who puts others at risk." },
          { kind: "h2", text: "Health and safety" },
          { kind: "p", text: "Padel is a physical sport. You play at your own risk and should only play if you are fit to do so. Players under 18 need a parent or guardian’s consent to book." },
          { kind: "h2", text: "Equipment and property" },
          { kind: "p", text: "Rental paddles and balls must be returned in good condition. We are not responsible for lost or stolen personal items." },
          { kind: "h2", text: "Changes to these terms" },
          { kind: "p", text: "We may update these terms from time to time. The latest version will always be posted on this page." },
          { kind: "h2", text: "Contact us" },
          { kind: "p", text: "Questions about this page? Our front desk is happy to help." },
          { kind: "p", text: "Email: hello@padelclub.com" },
          { kind: "p", text: "Phone: (512) 555-0148" },
          { kind: "p", text: "Address: 2140 E Cesar Chavez St, Austin, TX 78702" },
        ],
      },
    ],
    "legal.fallback": { title: "Legal", updated: "", blocks: [] },

    /* --------------------------------------------------------- not found */
    "notFound.code": "404",
    "notFound.titleAccent": "Bounds.",
    "notFound.titleTop": "Out of",
    "notFound.body": "That page flew over the glass. Let’s get you back in play.",
    "notFound.primary": { label: "Back to home", href: "/" },
    "notFound.secondary": { label: "Book a court", href: "/visit#book" },
    "notFound.image": img("not-found-bg.jpg", ""),

    /* ----------------------------------------------------------- footer */
    "footer.tagline": "Get first dibs on clinics and events.",
    "footer.newsletter": { placeholder: "Enter your email", cta: "Sign up" },
    "footer.exploreTitle": "Explore",
    "footer.addressTitle": "Address",
    "footer.address": ["2140 E Cesar Chavez St", "Austin, TX 78702"],
    "footer.hours": "Every day, 6am to 11pm",
    "footer.phone": "(512) 555-0148",
    "footer.email": "hello@padelclub.com",
    "footer.socials": [
      { label: "Facebook", href: "https://www.facebook.com/" },
      { label: "Instagram", href: "https://www.instagram.com/" },
      { label: "X", href: "https://x.com/" },
      { label: "YouTube", href: "https://www.youtube.com/" },
    ],
    "footer.legal": [
      { label: "Privacy", href: "/legal/privacy" },
      { label: "Terms", href: "/legal/terms" },
    ],
    "footer.credit": "Designed by Webestica, Powered by Framer",
    "footer.wordmark": "Padel Club",
  },
}