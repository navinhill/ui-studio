import type { MediaRef, TemplateContent } from "../../schema.ts"

export type MuchoMenuCategoryId = "Tacos" | "Burritos" | "Quesadillas" | "Nachos" | "Drinks"

export interface MuchoMenuItem {
  id: string
  category: MuchoMenuCategoryId
  title: string
  price: string
  description: string
  image: MediaRef
}

export interface MuchoLocationItem {
  id: string
  name: string
  address: string
  hoursWeekday: string
  hoursWeekend: string
  directionsHref: string
  image: MediaRef
}

export interface MuchoFaqItem {
  question: string
  answer: string
}

export interface MuchoLegalSection {
  heading: string
  body: string
}

export interface MuchoSocialItem {
  id: string
  handle: string
  caption: string
  image: MediaRef
}

const img = (src: string, alt: string, width: number, height: number): MediaRef => ({
  media: "image",
  src,
  alt,
  width,
  height,
})

const MENU_ITEMS: MuchoMenuItem[] = [
  // Tacos
  {
    id: "al-pastor-tacos",
    category: "Tacos",
    title: "Al Pastor Tacos",
    price: "$4.69",
    description: "Marinated pork, grilled pineapple, onion, coriander and salsa taquera.",
    image: img("dish-al-pastor.png", "Al Pastor Tacos with grilled pineapple and coriander", 1254, 1254),
  },
  {
    id: "baja-fish-tacos",
    category: "Tacos",
    title: "Baja Fish Tacos",
    price: "$5.09",
    description: "Crispy fish, crunchy cabbage, lime crema and fresh pico de gallo.",
    image: img("dish-baja-fish.png", "Baja Fish Tacos with crunchy cabbage and lime crema", 1254, 1254),
  },
  {
    id: "chipotle-chicken-tacos",
    category: "Tacos",
    title: "Chipotle Chicken Tacos",
    price: "$4.69",
    description: "Grilled chicken, chipotle glaze, pickled red onion and coriander.",
    image: img("dish-chipotle-chicken.png", "Chipotle Chicken Tacos with pickled red onion", 1254, 1254),
  },
  {
    id: "carnitas-tacos",
    category: "Tacos",
    title: "Carnitas Tacos",
    price: "$4.86",
    description: "Tender pulled pork, salsa verde, diced onion and a squeeze of lime.",
    image: img("dish-carnitas.png", "Carnitas Tacos with salsa verde and lime", 1254, 1254),
  },
  {
    id: "mushroom-corn-tacos",
    category: "Tacos",
    title: "Mushroom & Corn Tacos",
    price: "$4.29",
    description: "Seasoned mushrooms, sweet charred corn, avocado and smoky salsa.",
    image: img("dish-mushroom-corn.png", "Mushroom and charred corn vegetarian tacos", 1254, 1254),
  },
  {
    id: "street-tacos",
    category: "Tacos",
    title: "Street Tacos",
    price: "$4.52",
    description: "Soft tortillas, slow-cooked filling, fresh onion, coriander and lime.",
    image: img("dish-street-tacos.png", "Classic Mexican street tacos with onion and lime", 1254, 1254),
  },
  // Burritos
  {
    id: "smoky-chipotle-burrito",
    category: "Burritos",
    title: "Smoky Chipotle Burrito",
    price: "$5.67",
    description: "Chargrilled chicken, smoky chipotle crema, black beans, rice and fresh pico de gallo.",
    image: img("dish-chipotle-chicken.png", "Smoky Chipotle Burrito with chargrilled chicken", 1254, 1254),
  },
  {
    id: "slow-cooked-barbacoa",
    category: "Burritos",
    title: "Slow-Cooked Barbacoa",
    price: "$6.58",
    description: "Slow-braised beef, coriander rice, black beans, pickled onion and salsa roja.",
    image: img("dish-carnitas.png", "Slow-Cooked Barbacoa Burrito with salsa roja", 1254, 1254),
  },
  {
    id: "baja-chicken-burrito",
    category: "Burritos",
    title: "Baja Chicken Burrito",
    price: "$6.01",
    description: "Crispy chicken, lime slaw, avocado, rice and jalapeño dressing.",
    image: img("dish-baja-fish.png", "Baja Chicken Burrito with lime slaw and avocado", 1254, 1254),
  },
  {
    id: "breakfast-burrito",
    category: "Burritos",
    title: "Breakfast Burrito",
    price: "$5.44",
    description: "Scrambled eggs, crispy potato, cheddar, pico de gallo and smoky salsa.",
    image: img("dish-street-tacos.png", "Breakfast Burrito with crispy potato and smoky salsa", 1254, 1254),
  },
  {
    id: "the-classic-burrito",
    category: "Burritos",
    title: "The Classic Burrito",
    price: "$5.09",
    description: "Seasoned chicken, rice, black beans, cheese and house salsa.",
    image: img("dish-al-pastor.png", "The Classic Burrito with rice and black beans", 1254, 1254),
  },
  {
    id: "green-goddess-burrito",
    category: "Burritos",
    title: "Green Goddess Burrito",
    price: "$5.27",
    description: "Roasted vegetables, avocado, black beans, coriander rice and salsa verde.",
    image: img("dish-mushroom-corn.png", "Green Goddess Burrito with roasted vegetables and salsa verde", 1254, 1254),
  },
  // Quesadillas
  {
    id: "chicken-chipotle-quesadilla",
    category: "Quesadillas",
    title: "Chicken & Chipotle",
    price: "$5.09",
    description: "Toasted tortilla filled with grilled chicken, melted cheese and chipotle sauce.",
    image: img("dish-chipotle-chicken.png", "Chicken and Chipotle Quesadilla", 1254, 1254),
  },
  {
    id: "cheesy-quesadilla",
    category: "Quesadillas",
    title: "Cheesy Quesadilla",
    price: "$4.29",
    description: "Cheesy crispy bacon, scrambled egg, chives and fresh pico.",
    image: img("dish-street-tacos.png", "Cheesy Quesadilla with fresh pico", 1254, 1254),
  },
  {
    id: "steak-onion-quesadilla",
    category: "Quesadillas",
    title: "Steak & Onion",
    price: "$5.67",
    description: "Seared steak, caramelised onion, cheddar and smoky salsa.",
    image: img("dish-carnitas.png", "Steak and caramelised onion quesadilla", 1254, 1254),
  },
  {
    id: "spinach-feta-quesadilla",
    category: "Quesadillas",
    title: "Spinach & Feta",
    price: "$4.52",
    description: "Golden toasted tortilla with spinach, creamy feta and melted mozzarella.",
    image: img("dish-mushroom-corn.png", "Spinach and Feta Quesadilla", 1254, 1254),
  },
  {
    id: "mushroom-melt-quesadilla",
    category: "Quesadillas",
    title: "Mushroom Melt",
    price: "$4.69",
    description: "Garlicky mushrooms, gooey cheese and fresh herbs in a crisp tortilla.",
    image: img("about-tacos.png", "Mushroom Melt Quesadilla", 1254, 1254),
  },
  {
    id: "pulled-pork-quesadilla",
    category: "Quesadillas",
    title: "Pulled Pork",
    price: "$5.27",
    description: "Slow-cooked pork, cheddar, pickled jalapeños and smoky salsa.",
    image: img("dish-al-pastor.png", "Pulled Pork Quesadilla with pickled jalapeños", 1254, 1254),
  },
  // Nachos
  {
    id: "beef-bean-nachos",
    category: "Nachos",
    title: "Beef & Bean Nachos",
    price: "$5.67",
    description: "Crispy tortilla chips piled with spiced beef, black beans, cheese and guac.",
    image: img("social-1.png", "Beef and Bean Nachos with guacamole", 1254, 1254),
  },
  {
    id: "pulled-pork-nachos",
    category: "Nachos",
    title: "Pulled Pork Nachos",
    price: "$6.01",
    description: "Slow-cooked pork, melted cheese, jalapeños, pico de gallo and crema.",
    image: img("dish-carnitas.png", "Pulled Pork Nachos with melted cheese and crema", 1254, 1254),
  },
  {
    id: "chicken-tinga-nachos",
    category: "Nachos",
    title: "Chicken Tinga Nachos",
    price: "$5.44",
    description: "Shredded chipotle chicken, queso, avocado and fresh tomato salsa.",
    image: img("dish-chipotle-chicken.png", "Chicken Tinga Nachos with avocado", 1254, 1254),
  },
  {
    id: "veggie-fiesta-nachos",
    category: "Nachos",
    title: "Veggie Fiesta Nachos",
    price: "$5.09",
    description: "Black beans, roasted peppers, corn, guacamole and creamy salsa verde.",
    image: img("dish-mushroom-corn.png", "Veggie Fiesta Nachos with roasted peppers and corn", 1254, 1254),
  },
  {
    id: "loaded-nachos",
    category: "Nachos",
    title: "Loaded Nachos",
    price: "$4.86",
    description: "Crunchy tortilla chips, guacamole, pico de gallo, cheese and crema.",
    image: img("social-2.png", "Loaded Nachos with guacamole and pico de gallo", 1254, 1254),
  },
  {
    id: "elote-nachos",
    category: "Nachos",
    title: "Elote Nachos",
    price: "$4.86",
    description: "Sweetcorn, cotija-style cheese, chilli, lime and coriander over crunchy chips.",
    image: img("social-3.png", "Elote Nachos with charred sweetcorn and lime", 1254, 1254),
  },
  // Drinks
  {
    id: "hibiscus-lime-cooler",
    category: "Drinks",
    title: "Hibiscus Lime Cooler",
    price: "$2.23",
    description: "Tart hibiscus, fresh lime and a little sweetness over plenty of ice.",
    image: img("social-4.png", "Hibiscus Lime Cooler over ice", 1254, 1254),
  },
  {
    id: "mango-passionfruit",
    category: "Drinks",
    title: "Mango Passionfruit",
    price: "$2.40",
    description: "Ripe mango and tangy passionfruit blended into a bright agua fresca.",
    image: img("social-1.png", "Mango Passionfruit Agua Fresca", 1254, 1254),
  },
  {
    id: "watermelon-mint-cooler",
    category: "Drinks",
    title: "Watermelon Mint Cooler",
    price: "$2.23",
    description: "Fresh watermelon, mint and lime — light, crisp and refreshing.",
    image: img("social-2.png", "Watermelon Mint Cooler", 1254, 1254),
  },
  {
    id: "mexican-cola",
    category: "Drinks",
    title: "Mexican Cola",
    price: "$1.83",
    description: "A classic fizzy cola served ice-cold with a wedge of lime.",
    image: img("social-3.png", "Ice-cold Mexican Cola with lime", 1254, 1254),
  },
  {
    id: "iced-horchata",
    category: "Drinks",
    title: "Iced Horchata",
    price: "$2.40",
    description: "A creamy cinnamon rice drink served cold over ice.",
    image: img("social-4.png", "Iced Horchata with cinnamon", 1254, 1254),
  },
  {
    id: "agua-fresca",
    category: "Drinks",
    title: "Agua Fresca",
    price: "$2.00",
    description: "A bright, refreshing house-made fruit drink served over ice.",
    image: img("about-tacos.png", "House-made Agua Fresca", 1254, 1254),
  },
]

const LOCATIONS: MuchoLocationItem[] = [
  {
    id: "waterfront",
    name: "Waterfront",
    address: "12 Harbour Walk, V&A Waterfront",
    hoursWeekday: "Mon – Thu · 10:00 – 21:00",
    hoursWeekend: "Fri – Sun · 09:00 – 22:00",
    directionsHref: "https://maps.google.com/?q=V%26A+Waterfront+Cape+Town",
    image: img("loc-waterfront.png", "Mucho Waterfront dining room", 1536, 1024),
  },
  {
    id: "gardens",
    name: "Gardens",
    address: "21 Garden Lane, Gardens",
    hoursWeekday: "Mon – Thu · 10:30 – 21:00",
    hoursWeekend: "Fri – Sun · 10:00 – 22:30",
    directionsHref: "https://maps.google.com/?q=Gardens+Cape+Town",
    image: img("loc-gardens.png", "Mucho Gardens courtyard patio", 1536, 1024),
  },
  {
    id: "sea-point",
    name: "Sea Point",
    address: "48 Oceanview Road, Sea Point",
    hoursWeekday: "Mon – Thu · 11:00 – 21:00",
    hoursWeekend: "Fri – Sun · 10:00 – 22:00",
    directionsHref: "https://maps.google.com/?q=Sea+Point+Cape+Town",
    image: img("loc-sea-point.png", "Mucho Sea Point corner taqueria", 1536, 1024),
  },
  {
    id: "woodstock",
    name: "Woodstock",
    address: "6 Foundry Street, Woodstock",
    hoursWeekday: "Mon – Thu · 11:00 – 20:30",
    hoursWeekend: "Fri – Sun · 10:00 – 22:00",
    directionsHref: "https://maps.google.com/?q=Woodstock+Cape+Town",
    image: img("loc-woodstock.png", "Mucho Woodstock open kitchen", 1536, 1024),
  },
]

const FAQS: MuchoFaqItem[] = [
  {
    question: "Do you cater for allergies?",
    answer:
      "Let our team know about any allergies when ordering. We’ll help you choose an option and let you know which ingredients to avoid.",
  },
  {
    question: "Do you offer vegetarian options?",
    answer: "Absolutely. Look out for our veggie-friendly burritos, tacos and sides.",
  },
  {
    question: "Can I customise my order?",
    answer: "Of course. Choose your favourite fillings, toppings and extras.",
  },
  {
    question: "Do you offer delivery?",
    answer: "Yes! You can order Mucho for delivery through our available delivery partners.",
  },
  {
    question: "Can I book for a group?",
    answer: "Get in touch with your preferred location and we’ll help you plan.",
  },
]

const SOCIAL_POSTS: MuchoSocialItem[] = [
  {
    id: "social-1",
    handle: "@eatmucho",
    caption: "Fresh masa pressed to order every morning.",
    image: img("social-1.png", "Mucho street food spread on masa table", 1254, 1254),
  },
  {
    id: "social-2",
    handle: "@eatmucho",
    caption: "Salsa taquera, charred lime, and cold horchata.",
    image: img("social-2.png", "Tacos and salsas lined up for Taco Tuesday", 1254, 1254),
  },
  {
    id: "social-3",
    handle: "@eatmucho",
    caption: "Late lunch at V&A Waterfront.",
    image: img("social-3.png", "Friends sharing tacos and nachos at Mucho", 1254, 1254),
  },
  {
    id: "social-4",
    handle: "@eatmucho",
    caption: "Hibiscus coolers poured cold all weekend.",
    image: img("social-4.png", "Chilled agua fresca and tacos", 1254, 1254),
  },
]

const PRIVACY_SECTIONS: MuchoLegalSection[] = [
  {
    heading: "1. Information we may collect",
    body: "Depending on how you interact with Mucho, we may receive information you choose to provide, such as your name, email address, phone number, message or other details you include when making an enquiry, contacting a location or placing an order through a linked service. We may also receive basic technical information about your visit, such as your device type, browser, approximate location, pages viewed and interactions with the site.",
  },
  {
    heading: "2. How we use information",
    body: "We may use information to respond to enquiries, help process or manage requests, provide information about our menu and locations, improve the website, maintain security and meet applicable legal obligations. We only use personal information for purposes that are reasonably connected to our relationship with you or otherwise permitted by law.",
  },
  {
    heading: "3. Sharing information",
    body: "We do not sell your personal information. We may share relevant information with service providers who help us operate the website or deliver services, such as website hosting, analytics, communications or ordering providers. Those providers should use the information only to provide their services to us. We may also disclose information where required by law or to protect our rights and the safety of others.",
  },
  {
    heading: "4. Cookies and analytics",
    body: "The website or services embedded in it may use cookies and similar technologies to keep the site working, understand website traffic and improve your experience. You can manage cookies through your browser settings. Blocking certain cookies may affect how parts of the site work.",
  },
  {
    heading: "5. Retention and security",
    body: "We keep personal information only for as long as reasonably necessary for the purposes described in this policy, including any legal, accounting or operational requirements. We use reasonable safeguards designed to protect information, but no method of internet transmission or electronic storage can be guaranteed to be completely secure.",
  },
  {
    heading: "6. Your privacy rights",
    body: "Depending on the laws that apply to you, you may have rights to request access to, correction or deletion of your personal information, or to object to or restrict certain processing. If South Africa’s Protection of Personal Information Act (POPIA) applies, you may also exercise the rights provided under that Act. We may need to verify your identity before responding.",
  },
  {
    heading: "7. Third-party websites and services",
    body: "Our website may link to third-party websites or ordering platforms. Those services are operated independently and have their own privacy policies. Please review their policies before providing personal information. Mucho is not responsible for the privacy practices of third-party services.",
  },
  {
    heading: "8. Children",
    body: "Our website is not intended to knowingly collect personal information from children without appropriate consent. If you believe a child has provided us with personal information inappropriately, please contact us so that we can review the matter.",
  },
  {
    heading: "9. Changes to this policy",
    body: "We may update this policy from time to time. The latest version will be published on this page with an updated date.",
  },
  {
    heading: "10. Contact us",
    body: "If you have a question or request about this policy or the personal information we may hold about you, please contact Mucho using the contact details published on this website or speak to your preferred Mucho location.",
  },
]

const TERMS_SECTIONS: MuchoLegalSection[] = [
  {
    heading: "1. About these terms",
    body: "These terms apply to your use of the Mucho website and its content. They should be read alongside any additional terms shown by a third-party ordering, delivery or payment provider when you use that service. If you do not agree with these terms, please do not use the website.",
  },
  {
    heading: "2. Website information",
    body: "We aim to keep the information on this website accurate and up to date. However, menu items, ingredients, prices, promotions, opening hours and availability may change and may differ between locations. Website content is provided for general information and should be confirmed with your preferred Mucho location before you rely on it.",
  },
  {
    heading: "3. Menu, prices and availability",
    body: "Prices displayed on this website are shown in US dollars (USD) unless stated otherwise. The final price, applicable taxes, fees and currency charged may be confirmed by the relevant location or ordering provider before you complete a purchase. Menu items and ingredients are subject to availability. We may update or withdraw items, prices or promotions at any time.",
  },
  {
    heading: "4. Orders and payments",
    body: "Where this website links to an ordering or payment service, your order and payment may be handled by that third-party provider or the relevant Mucho location. Any additional checkout terms, delivery estimates, payment conditions or order confirmation details provided there will also apply. Please check your order details carefully before submitting it.",
  },
  {
    heading: "5. Allergens and dietary information",
    body: "We do our best to provide helpful menu descriptions, but recipes, ingredients and preparation practices may change. Food may be prepared in environments where allergens are present or cross-contact can occur. If you have an allergy or dietary requirement, contact the relevant Mucho location directly before ordering. Do not rely on website descriptions alone for allergen decisions.",
  },
  {
    heading: "6. Intellectual property",
    body: "Unless otherwise stated, the text, branding, graphics, photographs and other content on this website belong to Mucho or are used with permission. You may view and use the website for personal, non-commercial purposes. You may not reproduce, distribute, modify or commercially exploit website content without prior written permission.",
  },
  {
    heading: "7. Acceptable use",
    body: "You agree not to misuse the website, attempt to gain unauthorised access, interfere with its operation, introduce malicious code, or use the site in a way that is unlawful or infringes another person’s rights.",
  },
  {
    heading: "8. Third-party links",
    body: "Links to external websites and services are provided for convenience. We do not control those services and are not responsible for their content, availability, terms or privacy practices. Your use of them is at your own discretion and may be subject to their own terms.",
  },
  {
    heading: "9. Liability",
    body: "To the extent permitted by applicable law, Mucho will not be liable for losses arising from your inability to access the website, reliance on information that has changed, or the acts or omissions of third-party websites and providers. Nothing in these terms excludes or limits liability where doing so would be unlawful, including any rights that cannot be excluded under applicable consumer protection law.",
  },
  {
    heading: "10. Changes to the website or terms",
    body: "We may update, suspend or remove website content or features, and may revise these terms from time to time. The latest version will be published on this page. Your continued use of the website after an update means you accept the revised terms, to the extent permitted by law.",
  },
  {
    heading: "11. Governing law",
    body: "These terms are subject to the laws applicable in the jurisdiction where the relevant Mucho business operates, and any disputes will be dealt with by the courts with jurisdiction under those laws. Nothing in this clause removes any mandatory consumer rights you may have.",
  },
  {
    heading: "12. Contact",
    body: "If you have questions about these terms, please use the contact details published on this website or speak to your preferred Mucho location.",
  },
]

export const MUCHO_CONTENT: TemplateContent = {
  nav: [
    { label: "About", href: "/#about" },
    { label: "Menu", href: "/#menu" },
    { label: "Locations", href: "/#locations" },
    { label: "FAQ", href: "/#faq" },
  ],
  slots: {
    "common.brand": "MUCHO",
    "common.orderCta": "Order Now",
    "common.locationsCta": "See Locations",
    "common.directionsCta": "Get Directions",
    "common.backHome": "Back Home",

    "home.hero.eyebrow": "Mexican Style Street Food",
    "home.hero.titleLine1": "MEXICAN FOOD",
    "home.hero.titleLine2": "THE MUCHO WAY",
    "home.hero.body":
      "Warm tortillas, slow-braised fillings, bright salsas, and cold aguas frescas served across four neighbourhood kitchens.",
    "home.hero.image": img("hero-tacos.png", "Signature Mucho taco platter with fresh lime and salsas", 1422, 931),

    "home.ticker.items": [
      "FRESH MASA DAILY",
      "SLOW-COOKED CARNITAS",
      "TACO TUESDAY ALL YOU CAN EAT",
      "HOUSE AGUA FRESCA",
      "FOUR CAPE TOWN KITCHENS",
      "BOLD STREET FLAVOUR",
    ],

    "home.about.eyebrow": "YOUR NEW FAVOURITE HANGOUT.",
    "home.about.heading": "COME HUNGRY. LEAVE HAPPY.",
    "home.about.body":
      "From quick bites to long catch-ups, Mucho is where great food meets even better company. Pull up a chair, grab another taco and make yourself at home.",
    "home.about.cta": "Explore the Menu",
    "home.about.image": img("about-tacos.png", "Freshly assembled tacos at Mucho", 1254, 1254),

    "home.menu.eyebrow": "Fresh Off The Plancha",
    "home.menu.heading": "THE MENU.",
    "home.menu.categories": ["Tacos", "Burritos", "Quesadillas", "Nachos", "Drinks"],
    "home.menu.items": MENU_ITEMS as unknown as TemplateContent["slots"][string],

    "home.locations.eyebrow": "Four Neighbourhood Kitchens",
    "home.locations.heading": "COME FIND US.",
    "home.locations.items": LOCATIONS as unknown as TemplateContent["slots"][string],

    "home.tacoTuesday.eyebrow": "ALL YOU CAN EAT",
    "home.tacoTuesday.heading": "TACO TUESDAY",
    "home.tacoTuesday.body":
      "Join us every Tuesday for all-you-can-eat tacos, packed with flavour and made for sharing. Bring your appetite and let the good times roll!",
    "home.tacoTuesday.cta": "Find Your Nearest Mucho",
    "home.tacoTuesday.image": img("taco-tuesday.png", "All-you-can-eat Taco Tuesday platter", 1774, 860),

    "home.faq.eyebrow": "Answers Before You Order",
    "home.faq.heading": "GOOD TO KNOW.",
    "home.faq.items": FAQS as unknown as TemplateContent["slots"][string],

    "home.social.eyebrow": "FOLLOW THE FLAVOUR.",
    "home.social.heading": "MUCHO INSTAGRAM",
    "home.social.handle": "@eatmucho",
    "home.social.items": SOCIAL_POSTS as unknown as TemplateContent["slots"][string],

    "privacy.eyebrow": "Legal",
    "privacy.heading": "PRIVACY POLICY",
    "privacy.intro":
      "Your privacy matters to us. This policy explains what information Mucho may collect when you visit our website, contact us or interact with our services, and how that information is used.",
    "privacy.updated": "Last updated: 12 December 2026",
    "privacy.sections": PRIVACY_SECTIONS as unknown as TemplateContent["slots"][string],

    "terms.eyebrow": "Legal",
    "terms.heading": "TERMS & CONDITIONS",
    "terms.intro":
      "Welcome to Mucho. By using this website, you agree to the terms below. Please read them before browsing or using any services linked from this site.",
    "terms.updated": "Last updated: 12 December 2026",
    "terms.sections": TERMS_SECTIONS as unknown as TemplateContent["slots"][string],

    "notFound.code": "404",
    "notFound.heading": "Holy guacamole! We can't find this page.",
    "notFound.body": "The page you are looking for might have moved, or we ate it during Taco Tuesday.",

    "footer.tagline": "Let's get you fed.",
    "footer.copyright": "© 2026 Mucho by NWL Designs",
    "footer.privacyLabel": "Privacy Policy",
    "footer.termsLabel": "Terms & Conditions",
    "footer.connectLinks": [
      { label: "Email", href: "mailto:hello@eatmucho.co" },
      { label: "Phone", href: "tel:+27210000000" },
      { label: "Whatsapp", href: "https://wa.me/27210000000" },
      { label: "Instagram", href: "https://instagram.com" },
    ],
  },
}
