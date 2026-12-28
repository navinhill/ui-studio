import type { MediaRef, TemplateContent } from "../../schema.ts"

export interface ListeningRoomRecord {
  id: string
  title: string
  artist: string
  year: number
  track: string
  durationLabel: string
  durationSec: number
  about: string
  cover: MediaRef
}

export type ListeningRoomShowStatus = "On sale" | "Few left" | "Sold out"

export interface ListeningRoomShow {
  id: string
  city: string
  country: string
  venue: string
  dateLabel: string
  status: ListeningRoomShowStatus
  ticketHref: string
  note?: string
}

export interface ListeningRoomPressQuote {
  id: string
  quote: string
  outlet: string
}

export interface ListeningRoomGuideStep {
  number: number
  title: string
  intro: string
  bullets: string[]
}

export interface ListeningRoomStreamingLink {
  label: string
  href: string
}

const cover = (src: string, alt: string): MediaRef => ({
  media: "image",
  src,
  alt,
  width: 800,
  height: 800,
})

const RECORDS: ListeningRoomRecord[] = [
  {
    id: "second-light",
    title: "Second Light",
    artist: "Yuki Marrow",
    year: 2009,
    track: "Side A · Second Light",
    durationLabel: "3:48",
    durationSec: 30,
    about: "Warm tape loops and close piano recorded between midnight and morning in a quiet studio flat.",
    cover: cover("cover-01.webp", "Second Light vinyl cover by Yuki Marrow"),
  },
  {
    id: "salt-arcade",
    title: "Salt Arcade",
    artist: "The Paper Moths",
    year: 2011,
    track: "Low Tide Hymn",
    durationLabel: "4:02",
    durationSec: 30,
    about: "Coastal percussion, soft analog pads, and hushed vocal harmonies cut straight to quarter-inch tape.",
    cover: cover("cover-02.webp", "Salt Arcade vinyl cover by The Paper Moths"),
  },
  {
    id: "mesa-hours",
    title: "Mesa Hours",
    artist: "Lumen Kato",
    year: 2019,
    track: "Dry Lightning",
    durationLabel: "3:21",
    durationSec: 30,
    about: "Desert dusk electronics paired with spring-reverb guitar phrases and unhurried drum machines.",
    cover: cover("cover-03.webp", "Mesa Hours vinyl cover by Lumen Kato"),
  },
  {
    id: "slow-orbit",
    title: "Slow Orbit",
    artist: "Wren Halloway",
    year: 2021,
    track: "Apogee",
    durationLabel: "4:40",
    durationSec: 30,
    about: "Five nocturnal vignettes built around a borrowed Juno synth and late-night train recordings.",
    cover: cover("cover-04.webp", "Slow Orbit vinyl cover by Wren Halloway"),
  },
  {
    id: "third-summer",
    title: "Third Summer",
    artist: "Kid Meridian",
    year: 2016,
    track: "Blue Jacket",
    durationLabel: "3:12",
    durationSec: 30,
    about: "Sun-faded chords and crisp rimshots pressed on heavyweight vinyl for afternoon listening.",
    cover: cover("cover-05.webp", "Third Summer vinyl cover by Kid Meridian"),
  },
  {
    id: "profile-in-grey",
    title: "Profile in Grey",
    artist: "Imani Rhodes",
    year: 2014,
    track: "Upturned",
    durationLabel: "3:55",
    durationSec: 30,
    about: "Sparse Rhodes keys and intimate vocals captured in a single room with two ribbon microphones.",
    cover: cover("cover-06.webp", "Profile in Grey vinyl cover by Imani Rhodes"),
  },
  {
    id: "kaleido",
    title: "Kaleido",
    artist: "Sable Arcade",
    year: 2009,
    track: "Diamond Eyes",
    durationLabel: "2:58",
    durationSec: 30,
    about: "Refractive arpeggios and warm sub-bass engineered to make floorstanding woofers breathe.",
    cover: cover("cover-07.webp", "Kaleido vinyl cover by Sable Arcade"),
  },
  {
    id: "night-swim",
    title: "Night Swim",
    artist: "Nova Tern",
    year: 2022,
    track: "Portal",
    durationLabel: "4:17",
    durationSec: 30,
    about: "Deep-water ambience and resonant percussion shaped for headphones after 2 a.m.",
    cover: cover("cover-08.webp", "Night Swim vinyl cover by Nova Tern"),
  },
  {
    id: "soft-machines",
    title: "Soft Machines",
    artist: "Halcyon Dept",
    year: 2018,
    track: "Bloomfilter",
    durationLabel: "3:30",
    durationSec: 30,
    about: "Tactile modular sketches softened through tube saturation and dusty acoustic room mics.",
    cover: cover("cover-09.webp", "Soft Machines vinyl cover by Halcyon Dept"),
  },
  {
    id: "field-recordings",
    title: "Field Recordings",
    artist: "Marlo Finch",
    year: 2013,
    track: "Bare Tree",
    durationLabel: "5:06",
    durationSec: 30,
    about: "Rain on glass, distant tram bells, and nylon-string sketches gathered across four winters.",
    cover: cover("cover-10.webp", "Field Recordings vinyl cover by Marlo Finch"),
  },
  {
    id: "red-room",
    title: "Red Room",
    artist: "Ottoline",
    year: 2020,
    track: "Eyes Closed",
    durationLabel: "3:58",
    durationSec: 30,
    about: "Velvet basslines and restrained snare patterns recorded live in one unedited evening session.",
    cover: cover("cover-11.webp", "Red Room vinyl cover by Ottoline"),
  },
  {
    id: "static-bloom",
    title: "Static Bloom",
    artist: "Glass Canyon",
    year: 2015,
    track: "Carrier Wave",
    durationLabel: "4:12",
    durationSec: 30,
    about: "Shortwave static woven into harmonic swells that open up when the tube amp warms.",
    cover: cover("cover-12.webp", "Static Bloom vinyl cover by Glass Canyon"),
  },
]

const SHOWS: ListeningRoomShow[] = [
  {
    id: "london-2027",
    city: "London",
    country: "UK",
    venue: "Village Underground",
    dateLabel: "14 Feb 2027",
    status: "On sale",
    ticketHref: "https://www.ticketmaster.co.uk",
    note: "With special guests",
  },
  {
    id: "berlin-2027",
    city: "Berlin",
    country: "Germany",
    venue: "Astra Kulturhaus",
    dateLabel: "21 Feb 2027",
    status: "Few left",
    ticketHref: "https://dice.fm",
  },
  {
    id: "amsterdam-2027",
    city: "Amsterdam",
    country: "Netherlands",
    venue: "Paradiso Noord",
    dateLabel: "28 Feb 2027",
    status: "Sold out",
    ticketHref: "https://dice.fm",
  },
  {
    id: "dubai-2027",
    city: "Dubai",
    country: "UAE",
    venue: "The Fridge",
    dateLabel: "12 Mar 2027",
    status: "On sale",
    ticketHref: "https://www.platinumlist.net",
    note: "All ages",
  },
  {
    id: "lahore-2027",
    city: "Lahore",
    country: "Pakistan",
    venue: "Alhamra Arts Council",
    dateLabel: "20 Mar 2027",
    status: "On sale",
    ticketHref: "https://www.eventbrite.com",
  },
  {
    id: "new-york-2027",
    city: "New York",
    country: "USA",
    venue: "Bowery Ballroom",
    dateLabel: "03 Apr 2027",
    status: "Few left",
    ticketHref: "https://www.ticketmaster.com",
    note: "Late show added",
  },
]

const PRESS_QUOTES: ListeningRoomPressQuote[] = [
  {
    id: "night-shift",
    quote: "A record that sounds like the city at 3 a.m., in the best way.",
    outlet: "Night Shift Magazine",
  },
  {
    id: "listening-post",
    quote: "Close, warm and quietly huge. One of the debuts of the year.",
    outlet: "The Listening Post",
  },
  {
    id: "northern-gig-guide",
    quote: "Live, she turns a full room into a small one.",
    outlet: "Northern Gig Guide",
  },
]

const GUIDE_STEPS: ListeningRoomGuideStep[] = [
  {
    number: 1,
    title: "Change the artist name and photos",
    intro: "The artist name appears in a few places across the room and side panels:",
    bullets: [
      "Menu Dock: update the navigation labels and section anchors.",
      "About section: swap the bio, stats, and artist press quotes.",
      "Listening Room eyebrow: update the room header title and tagline.",
      "Site metadata: update page titles and descriptions before publishing.",
    ],
  },
  {
    number: 2,
    title: "Add an album, EP or single",
    intro: "Add or edit entries in the records slot list with:",
    bullets: [
      "Title, artist, release year, and featured track name.",
      "Cover: a square image, 800×800 px or larger.",
      "About: two or three sentences of liner notes for the record.",
      "Preview MP3: optional 30-second clip; without it, PreviewPlayer runs a simulated playback timer.",
    ],
  },
  {
    number: 3,
    title: "Add tour dates and ticket links",
    intro: "Maintain upcoming dates in the tour shows slot list:",
    bullets: [
      "City, Country, Venue and Date label sorted chronologically.",
      "Ticket Link: direct link to Ticketmaster, DICE, Eventbrite, or the venue box office.",
      "Status: On sale shows Get tickets, Few left adds a highlight badge, Sold out renders a crossed-out label.",
      "Note: optional callout such as “With special guests” or “Late show added”.",
    ],
  },
  {
    number: 4,
    title: "Update press quotes",
    intro: "Each item in the press slot list renders a quote card in the About section:",
    bullets: [
      "Quote: the sentence without quotation marks — typographic quotes are added automatically.",
      "Outlet: the name of the magazine, blog or radio show.",
    ],
  },
  {
    number: 5,
    title: "Customise the Listening Room stage",
    intro: "Every hotspot in the 16:9 hi-fi room is wired to live room state:",
    bullets: [
      "Turntable & Now Showing sleeve: toggle playback and inspect the active record.",
      "Lamp & Tube Amp: toggle warm ambient room lighting and warm tone coloration.",
      "Window & Plant: switch between day/night atmosphere and rain ambience.",
      "Record bin: pull a random record from the 12-album archive.",
    ],
  },
  {
    number: 6,
    title: "Before you publish",
    intro: "Run a quick checklist before sharing your room:",
    bullets: [
      "Replace hello@alimusa.co in the booking links with your own management email.",
      "Connect your Spotify, Apple Music, YouTube Music, and Bandcamp URLs.",
      "Test every hotspot and the PreviewPlayer on desktop and mobile.",
      "Remove or hide this guide route once your artist room is live.",
    ],
  },
]

const STREAMING_LINKS: ListeningRoomStreamingLink[] = [
  { label: "Spotify", href: "https://open.spotify.com" },
  { label: "Apple Music", href: "https://music.apple.com" },
  { label: "YouTube Music", href: "https://music.youtube.com" },
  { label: "Bandcamp", href: "https://bandcamp.com" },
]

export const LISTENING_ROOM_CONTENT: TemplateContent = {
  nav: [
    { label: "Room", href: "/#room" },
    { label: "Records", href: "/#records" },
    { label: "Tour", href: "/#shows" },
    { label: "About", href: "/#about" },
    { label: "Guide", href: "/guide" },
  ],
  slots: {
    "common.brand": "Mara Solen",
    "common.eyebrow": "Mara Solen · Listening Room",
    "common.tagline": "Vinyl / Books / Recordings / Notes",
    "common.backToRoom": "← Back to the room",

    "home.room.hint": "Everything in the room plays. Tap a + hotspot to try it.",
    "home.room.image": {
      media: "image",
      src: "room.png",
      alt: "Interactive hi-fi listening room with turntable, floorstanding speakers, tube amp, lamp, window, and vinyl shelves",
      width: 1536,
      height: 864,
    },

    "home.records.eyebrow": "Archive · 12 Pressings",
    "home.records.heading": "The Record Shelf",
    "home.records.subtitle": "Pull any record onto the turntable or tap Keep to save it in your cabinet.",
    "home.records.items": RECORDS as unknown as TemplateContent["slots"][string],

    "home.shows.eyebrow": "Live Dates · 2027",
    "home.shows.heading": "Tour Shows",
    "home.shows.bookingLabel": "Booking enquiry",
    "home.shows.bookingHref": "mailto:hello@alimusa.co?subject=Booking%20enquiry",
    "home.shows.items": SHOWS as unknown as TemplateContent["slots"][string],

    "home.about.eyebrow": "About the Artist",
    "home.about.heading": "Mara Solen",
    "home.about.subtitle": "Late-night pop from Lahore and London",
    "home.about.bio1":
      "Mara Solen is a singer and producer who writes late-night pop for small rooms and big headphones. She grew up between Lahore and London, recording songs on a borrowed laptop before she owned a microphone.",
    "home.about.bio2":
      "Her debut album Glasshouse was recorded inside an old botanical greenhouse. The new record, Low Light Hours, brings ten songs written between midnight and morning — warm synths, close vocals, and drums cut in one take.",
    "home.about.pressHeading": "Selected Press",
    "home.about.press": PRESS_QUOTES as unknown as TemplateContent["slots"][string],
    "home.about.streaming": STREAMING_LINKS as unknown as TemplateContent["slots"][string],

    "guide.eyebrow": "TEMPLATE GUIDE",
    "guide.heading": "How to edit this site",
    "guide.intro":
      "Everything here can be changed cleanly through template slots. Albums, shows and press quotes live in the slot map, and every object in the Listening Room reacts to live state.",
    "guide.steps": GUIDE_STEPS as unknown as TemplateContent["slots"][string],

    "notFound.eyebrow": "ERROR 404",
    "notFound.heading": "WRONG SHELF",
    "notFound.body": "This record isn’t in the archive. Head back to the room and pick another one.",
    "notFound.cta": "Back to the room",

    "footer.credit": "Listening Room · Designed by Ali Musa®",
    "footer.creditHref": "https://alimusa.co",
    "footer.note": "Interactive Spatial Hi-Fi Template",
  },
}
