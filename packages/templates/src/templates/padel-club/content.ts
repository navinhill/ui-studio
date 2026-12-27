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
export interface PadelCta { titleTop: string; titleAccent?: string; body?: string; primary: PadelLink; secondary?: PadelLink; steps?: PadelStep[] }
export interface PadelFaqs { title: string; items: PadelFaq[] }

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