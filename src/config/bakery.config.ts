/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  FAMA'S BAKERY: EDIT EVERYTHING HERE
 *
 *  Prices, products, WhatsApp number, social links, opening hours and reviews
 *  all live in this one file. Change a value, save, and the whole site updates,
 *  including the WhatsApp messages customers send you.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type Category = "sweet" | "savoury";

export interface Product {
  /** Used in links and image file names. Do not change unless you rename the images too. */
  id: string;
  name: string;
  category: Category;
  /** Price in Pakistani rupees, numbers only. */
  price: number;
  /** What the customer gets for that price. */
  unit: string;
  /** One line for the menu card. */
  description: string;
  /** A little more, shown when the product is opened. */
  details: string;
  serving: string;
  keeps: string;
  /** Describes the photo for screen readers and search engines. */
  imageAlt: string;
  /** The set colour in the photo. Decides whether text on it is light or dark. */
  tone: "caramel" | "cream" | "latte" | "cocoa";
}

export interface BestSeller {
  productId: string;
  headline: string;
  reason: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  city: string;
  productId: string;
}

export const business = {
  name: "Fama’s Bakery",
  tagline: "Freshly Baked. Made with Love.",

  /** PLACEHOLDER. Country code first, digits only, no + or spaces. Example: 923001234567 */
  whatsappNumber: "923001234567",

  /** PLACEHOLDER. Replace with your real profile links, or set to "" to hide one. */
  social: {
    instagram: "https://www.instagram.com/famasbakery",
    facebook: "https://www.facebook.com/famasbakery",
    tiktok: "https://www.tiktok.com/@famasbakery",
  },
  instagramHandle: "@famasbakery",

  /** PLACEHOLDER. Shown in the ordering section and footer. */
  hours: "Monday to Saturday, 10 am to 8 pm",
  delivery: "Pickup, or delivery in your area. Send us your location and we’ll confirm.",
  notice: "Please order a day ahead so we can bake it fresh for you.",

  country: "Pakistan",
  currency: "PKR",

  /** Add your domain once the site is live, e.g. "https://famasbakery.pk". Used for search engines. */
  siteUrl: "https://sajawal07.github.io/fama-bakery",
};

/** SAMPLE STORY. Rewrite it in your own words. Each line in `paragraphs` becomes a paragraph. */
export const story = {
  heading: "It Starts in a Home Kitchen",
  paragraphs: [
    "There is no factory and no shop counter. There is one oven, one wooden table and a family that never says no to tasting.",
    "It began with tea cake for our own evening chai. Guests asked for a slice, then for a box to take home. Now we bake for birthdays, lunch boxes and Eid tables, in the same kitchen and in the same small batches.",
    "If I wouldn’t put it on my own table, it doesn’t go in your box.",
  ],
  imageAlt: "Baker’s hands folding dough on a floured wooden table beside eggs, butter and chocolate, in window light",
};

/** PLACEHOLDER PRICES. Edit `price` and `unit` to match what you charge. */
export const products: Product[] = [
  {
    id: "chocolate-brownies",
    name: "Chocolate Brownies",
    category: "sweet",
    price: 1400,
    unit: "box of 6",
    description: "Crackled on top, dense and fudgy in the middle, with pockets of melted dark chocolate.",
    details:
      "Baked in small trays so every piece stays soft inside. We pull them out while the centre is still fudgy, then let them rest before cutting.",
    serving: "Warm one for ten seconds and add a scoop of vanilla ice cream.",
    keeps: "4 days in an airtight box",
    imageAlt: "Stack of fudgy chocolate brownies with crackled tops, one broken open to show melted chocolate",
    tone: "caramel",
  },
  {
    id: "chocolate-chip-cookies",
    name: "Chocolate Chip Cookies",
    category: "sweet",
    price: 950,
    unit: "box of 6",
    description: "Crisp at the edge, soft in the centre and heavy with dark chocolate chunks.",
    details:
      "The dough rests overnight in the fridge, which gives a deeper, caramel flavour. Chunks of chocolate, not chips, so you get some in every bite.",
    serving: "Best with a glass of cold milk, or straight from the box.",
    keeps: "5 days in an airtight box",
    imageAlt: "Stack of thick chocolate chip cookies, one broken in half with melted chocolate inside",
    tone: "cream",
  },
  {
    id: "cupcakes",
    name: "Cupcakes",
    category: "sweet",
    price: 1300,
    unit: "box of 6",
    description: "Moist chocolate sponge under a tall swirl of buttercream. Chocolate, vanilla or mixed.",
    details:
      "Piped by hand on the day you collect. Planning a birthday? Tell us the colours you want and we’ll match them.",
    serving: "Take them out of the fridge twenty minutes before you eat.",
    keeps: "3 days in the fridge",
    imageAlt: "Three chocolate cupcakes with piped chocolate and vanilla buttercream and chocolate shavings",
    tone: "latte",
  },
  {
    id: "chicken-patties",
    name: "Chicken Patties",
    category: "savoury",
    price: 900,
    unit: "box of 6",
    description: "Flaky puff pastry baked golden, filled with creamy black pepper chicken.",
    details:
      "The ones you remember from the corner bakery, made at home. Buttery layers outside and a proper amount of chicken inside.",
    serving: "Reheat in the oven for five minutes so the pastry stays crisp.",
    keeps: "Same day, or 2 days in the fridge",
    imageAlt: "Golden flaky puff pastry chicken patties, one opened to show creamy chicken filling",
    tone: "cocoa",
  },
  {
    id: "chicken-bread",
    name: "Chicken Bread",
    category: "savoury",
    price: 850,
    unit: "full loaf",
    description: "A soft plaited loaf with sesame on top and seasoned chicken all the way through.",
    details:
      "Rolled, filled and plaited by hand, then brushed with egg and baked until glossy. One loaf slices into about eight pieces.",
    serving: "Slice it warm and put it in the middle of the table.",
    keeps: "Same day, or 2 days in the fridge",
    imageAlt: "Plaited chicken bread loaf with sesame seeds, sliced to show the chicken filling",
    tone: "cream",
  },
  {
    id: "mini-pizza",
    name: "Mini Pizza",
    category: "savoury",
    price: 1100,
    unit: "box of 4",
    description: "Palm sized, with chicken tikka, capsicum, olives and plenty of melted cheese.",
    details:
      "Thick soft crust, homemade sauce and toppings right to the edge. A good size for lunch boxes and birthday tables.",
    serving: "Two minutes in a covered pan brings the cheese back to life.",
    keeps: "Same day, or 2 days in the fridge",
    imageAlt: "Three mini chicken tikka pizzas with capsicum and olives, one with a cheese pull",
    tone: "caramel",
  },
  {
    id: "tea-cake",
    name: "Tea Cake",
    category: "sweet",
    price: 750,
    unit: "full loaf",
    description: "Buttery, golden and light. Slice it thick and pour the chai.",
    details:
      "A plain butter cake done properly, with a soft crumb and a crackled golden top. It is what we bake for our own evening tea.",
    serving: "Thick slices, hot chai, no phone.",
    keeps: "5 days, well wrapped",
    imageAlt: "Sliced golden butter tea cake beside a glass of milky chai",
    tone: "cocoa",
  },
  {
    id: "donuts",
    name: "Donuts",
    category: "sweet",
    price: 1200,
    unit: "box of 6",
    description: "Fluffy yeast donuts in chocolate glaze, caramel drizzle or plain sugar.",
    details:
      "The dough rises twice, so they come out airy and light. Choose one finish or ask for a mixed box.",
    serving: "Eat them the day they’re made. They won’t last longer anyway.",
    keeps: "Best on the same day",
    imageAlt: "Four ring donuts with chocolate glaze, caramel drizzle and sugar, one with a bite taken",
    tone: "cream",
  },
];

export const bestSellers: BestSeller[] = [
  {
    productId: "chocolate-brownies",
    headline: "Gone before the tray cools",
    reason: "Crackled top, fudgy middle, real chocolate. If it’s your first order, start here.",
  },
  {
    productId: "chicken-patties",
    headline: "The chai-time favourite",
    reason: "Dozens of buttery layers around creamy black pepper chicken. Order extra for the guests.",
  },
  {
    productId: "donuts",
    headline: "Everyone picks a different one",
    reason: "Chocolate, caramel or sugar. A mixed box settles the argument.",
  },
];

/** SAMPLE REVIEWS. Replace these with real messages from your customers before you launch. */
export const testimonials: Testimonial[] = [
  {
    quote: "I ordered one box of brownies for guests and had to order another the same evening.",
    name: "Ayesha K.",
    city: "Lahore",
    productId: "chocolate-brownies",
  },
  {
    quote: "The patties were still warm when they reached us. My father said they taste like the ones from his childhood.",
    name: "Hamza R.",
    city: "Rawalpindi",
    productId: "chicken-patties",
  },
  {
    quote: "She matched the cupcakes to my daughter’s birthday colours from one photo on WhatsApp.",
    name: "Sana M.",
    city: "Karachi",
    productId: "cupcakes",
  },
  {
    quote: "Tea cake every Friday now. It has become a rule in our house.",
    name: "Bilal A.",
    city: "Islamabad",
    productId: "tea-cake",
  },
];
