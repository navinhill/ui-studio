import type { MediaRef, TemplateContent } from "../../schema.ts"
import { WEDDING_MANIFEST } from "./manifest.ts"

export interface WeddingScheduleItem {
  time: string
  title: string
  location?: string
  illustration: MediaRef
}

export interface WeddingHotelItem {
  name: string
  note: string
  href: string
}

export interface WeddingSwatch {
  name: string
  tokenClass: string
}

export interface WeddingFaqItem {
  question: string
  answer: string
}

const img = (src: string, alt: string): MediaRef => ({ media: "image", src, alt, status: "optimized-reference" })

export const WEDDING_CONTENT: TemplateContent = {
  nav: WEDDING_MANIFEST.nav,
  slots: {
    "common.monogram": "O / J",
    "common.coupleNames": "Olivia & James",
    "common.dateShort": "18 SEPTEMBER 2027",
    "common.locationShort": "LAKE COMO · ITALY",

    "home.hero.dateDay": "SATURDAY",
    "home.hero.dateFull": "18 SEPTEMBER 2027",
    "home.hero.placeTop": "LAKE COMO",
    "home.hero.placeBottom": "ITALY",
    "home.hero.firstName": "Olivia",
    "home.hero.ampersand": "&",
    "home.hero.secondName": "James",
    "home.hero.sky": img("hero-sky.png", "Soft Lake Como morning sky"),
    "home.hero.couple": img("hero-couple.png", "Olivia and James portrait with floral bouquet"),

    "home.announcement.eyebrow": "JOIN US IN CELEBRATING OUR WEDDING",
    "home.announcement.monogramLeft": "O",
    "home.announcement.monogramRight": "J",
    "home.announcement.dateLine": "18 SEPTEMBER 2027 · LAKE COMO",
    "home.announcement.stampTop": "COMO",
    "home.announcement.stampMid": "18 · IX · 27",
    "home.announcement.stampBottom": "ITALIA",
    "home.announcement.lakePhoto": img("lake-couple.png", "Olivia and James beside Lake Como"),
    "home.announcement.rosePhoto": img("peach-rose.png", "Single peach garden rose"),

    "home.countdown.eyebrow": "COUNTDOWN TO LAKE COMO",
    "home.countdown.targetIso": "2027-09-18T16:00:00+02:00",

    "home.story.eyebrow": "OUR STORY",
    "home.story.heading": "The best things are unplanned.",
    "home.story.quote": "“It started over coffee in Brooklyn, 2021.”",
    "home.story.paragraphs": [
      "We thought it would be one coffee. It became an entire afternoon, a walk with no destination, and a second date before we had said goodbye.",
      "Six years later, we still take the long way home. When James asked the question beside the lake, there was only ever one answer.",
    ],
    "home.story.cafePhoto": img("story-cafe.png", "Olivia and James over morning coffee"),
    "home.story.ringPhoto": img("story-ring.png", "Close-up of the engagement ring"),
    "home.story.gallery": [
      img("gallery-bridal.png", "Olivia bridal portrait in sunlit garden"),
      img("gallery-chapel.png", "Olivia and James outside the lakeside chapel"),
      img("gallery-veil.png", "Olivia and James portrait beneath the veil"),
    ],

    "home.schedule.eyebrow": "SATURDAY · 18 SEPTEMBER 2027",
    "home.schedule.heading": "Order of the day",
    "home.schedule.items": [
      { time: "3:30 PM", title: "Guest arrival", location: "THE GARDEN · VILLA BALBIANO", illustration: img("illus-easel.png", "Welcome portrait on easel") },
      { time: "4:00 PM", title: "The ceremony", location: "THE GARDEN · VILLA BALBIANO", illustration: img("illus-rings.png", "Watercolor wedding rings") },
      { time: "4:45 PM", title: "Photos", illustration: img("illus-camera.png", "Film camera and florals") },
      { time: "5:00 PM", title: "Cocktail hour", location: "LAKESIDE TERRACE · VILLA BALBIANO", illustration: img("illus-cocktails.png", "Three aperitivo cocktails") },
      { time: "7:00 PM", title: "Dinner", location: "THE COURTYARD · VILLA BALBIANO", illustration: img("illus-dinner.png", "Courtyard candlelit dinner") },
      { time: "8:00 PM", title: "Speeches & Toasts", illustration: img("illus-toast.png", "Champagne toast with bows") },
      { time: "8:30 PM", title: "Cut the cake", illustration: img("illus-cake.png", "Tiered wedding cake") },
      { time: "9:00 PM", title: "First dance", illustration: img("illus-dance.png", "Couple dancing under string lights") },
      { time: "10:00 PM", title: "After party", illustration: img("illus-disco.png", "Evening disco ball") },
      { time: "10:45 PM", title: "Late-night Snacks", illustration: img("illus-pizza.png", "Late-night Italian pizza") },
      { time: "11:30 PM", title: "Send off", illustration: img("illus-sendoff.png", "Sparkler lakeside send off") },
    ] satisfies WeddingScheduleItem[],

    "home.travel.eyebrow": "OSSUCCIO / LAKE COMO",
    "home.travel.heading": "Villa Balbiano",
    "home.travel.date": "18 September 2027",
    "home.travel.addressLabel": "The villa",
    "home.travel.addressLines": ["Via Statale Regina, Ossuccio", "22016 Tremezzina, Italy"],
    "home.travel.mapsHref": "https://maps.google.com/?q=Villa+Balbiano+Ossuccio",
    "home.travel.mapsLabel": "Google Maps ↗",
    "home.travel.stayLabel": "Where to stay",
    "home.travel.hotels": [
      { name: "Grand Hotel Tremezzo ↗", note: "10 minutes north along the western shore", href: "https://www.grandhoteltremezzo.com" },
      { name: "Albergo Lenno ↗", note: "5 minutes south on the lakeside promenade", href: "https://www.albergolenno.com" },
    ] satisfies WeddingHotelItem[],
    "home.travel.shuttleLabel": "Wedding shuttle",
    "home.travel.shuttleLines": [
      "3:00 PM · Albergo Lenno",
      "3:15 PM · Grand Hotel Tremezzo",
      "Return shuttles run continuously after the reception.",
    ],
    "home.travel.airportNote": "From Milan Malpensa, allow an hour by car plus extra time for lake traffic.",
    "home.travel.villaPhoto": img("venue-villa.jpg", "Villa Balbiano garden approach"),
    "home.travel.shorePhoto": img("venue-shore.png", "Lake Como western shore"),
    "home.travel.terracePhoto": img("venue-terrace.png", "Lakeside terrace at golden hour"),

    "home.dress.eyebrow": "ATTIRE",
    "home.dress.heading": "Garden formal",
    "home.dress.note": "Please leave ivory for the bride.",
    "home.dress.swatches": [
      { name: "TERRACOTTA", tokenClass: "bg-primary text-primary-foreground" },
      { name: "ROSE", tokenClass: "bg-highlight text-highlight-foreground" },
      { name: "OAT", tokenClass: "bg-secondary text-secondary-foreground" },
      { name: "SAGE", tokenClass: "bg-muted text-foreground" },
      { name: "CHARCOAL", tokenClass: "bg-foreground text-background" },
    ] satisfies WeddingSwatch[],

    "home.faq.eyebrow": "DETAILS",
    "home.faq.heading": "Good to know",
    "home.faq.items": [
      {
        question: "Can I bring a plus-one?",
        answer: "Your invitation names everyone invited in your party. If you have a question about your household, let us know in the RSVP notes.",
      },
      {
        question: "Are children invited?",
        answer: "We love your little ones, though our lakeside ceremony and evening dinner are adults-only. Local sitter recommendations are available on request.",
      },
      {
        question: "Is there parking on site?",
        answer: "Limited valet parking is available at the Villa Balbiano gate, and we strongly recommend using the wedding shuttles from Lenno and Tremezzo.",
      },
      {
        question: "What if I have a dietary requirement?",
        answer: "Please note allergies or dietary preferences in the RSVP form below — our courtyard kitchen happily prepares vegetarian, vegan, and gluten-free menus.",
      },
      {
        question: "Wedding gifts",
        answer: "Celebrating together in Italy is truly the only gift we ask for. For guests who have asked, a small honeymoon fund is linked in your confirmation email.",
      },
    ] satisfies WeddingFaqItem[],

    "home.rsvp.eyebrow": "KINDLY REPLY BY 1 JULY 2027",
    "home.rsvp.heading": "RSVP",
    "home.rsvp.body": "Join us beside the lake for a relaxed weekend of ceremony, dinner, and dancing.",
    "home.rsvp.submitLabel": "Send RSVP",
    "home.rsvp.confirmText": "Thank you — your RSVP has been noted for Villa Balbiano.",

    "designSystem.eyebrow": "DESIGN SYSTEM",
    "designSystem.heading": "Wedding Design System",
    "designSystem.body": "Live specimen of semantic OKLCH tokens, editorial serif typography, and stationery components powering the Wedding template.",

    "notFound.code": "404",
    "notFound.heading": "Page not found",
    "notFound.body": "The page you are looking for has moved or no longer exists.",
    "notFound.cta": "Return home →",

    "footer.note": "Olivia & James · 18 September 2027 · Villa Balbiano, Lake Como",
  },
}
