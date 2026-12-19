import { travelBuddiesStore, type CommunityPost } from "./travelBuddiesStore";
import { seedCommunityTravelers } from "./communityTravelersSeed";
import sharp from "sharp";
import path from "node:path";
export const BOT = "azraq_official_id";
const DAY = 86400000;
const destinations = [
  ["BKK", "Bangkok"],
  ["DXB", "Dubai"],
  ["KUL", "Kuala Lumpur"],
  ["SIN", "Singapore"],
  ["MLE", "Maldives"],
  ["CMB", "Colombo"],
  ["KTM", "Kathmandu"],
  ["DPS", "Bali"],
  ["HKT", "Phuket"],
  ["IST", "Istanbul"],
  ["DOH", "Doha"],
];
const hotels = [
  [
    "Breakfast included?",
    "Compare room-only and breakfast rates for all guests before you choose.",
  ],
  [
    "Check the final total",
    "Compare the total for your entire stay, including taxes and property fees.",
  ],
  [
    "Flexible dates",
    "Check the free cancellation deadline and which local time zone applies.",
  ],
  [
    "Arriving late?",
    "Confirm late check-in with the property before booking an overnight arrival.",
  ],
  [
    "Room for everyone",
    "Enter the exact number of adults, children and rooms before comparing prices.",
  ],
  [
    "Pay now or later?",
    "Check the payment date and currency, and whether the property requires a deposit.",
  ],
  [
    "Location matters",
    "Compare the cost of transfers with the savings on rooms farther from the city.",
  ],
  [
    "Check the beds",
    "A double room and a twin room can have different bed layouts. Read the room details.",
  ],
  [
    "A shorter stay",
    "Compare the nightly price with the full total, especially on short stays.",
  ],
];
const guides = [
  [
    "AI TRIP PLANNER",
    "Plan your days",
    "Try the AI planner with your travel dates, preferred pace and a daily budget. Check opening times before setting out.",
    "/ai-travel-planner",
  ],
  [
    "TRAVEL BUDDIES",
    "Find a travel buddy",
    "Open Discover in Travel Buddies to filter hosts by destination, travel date and interests.",
    "/feed",
  ],
  [
    "BOOKING HELP",
    "Keep your receipt",
    "Need to change a booking? Look for the seller on your confirmation email. Our Help Center explains who to contact.",
    "/help",
  ],
  [
    "VISA GUIDE",
    "Before you fly",
    "Start with our visa guide, then confirm entry rules for your passport with the embassy before buying tickets.",
    "/visa",
  ],
  [
    "TOUR PACKAGES",
    "Compare itineraries",
    "Look beyond the trip length. Compare hotel nights, included meals and transport in our tour packages.",
    "/packages",
  ],
  [
    "TRAVEL BUDDIES",
    "Share a moment",
    "Add a photo or short MP4 using Add story. Stories leave the feed after 24 hours. Avoid sharing documents or private addresses.",
    "/feed",
  ],
  [
    "TRAVEL BUDDIES",
    "Meet your group",
    "Planning a group trip? Open Trips, set the destination and dates, then review join requests. Meet in public first.",
    "/feed",
  ],
  [
    "TRAVEL BUDDIES",
    "Save a travel tip",
    "Tap the bookmark on a post to find it later in Saved. Your collection is private.",
    "/feed",
  ],
  [
    "AI TRIP PLANNER",
    "Slow down the pace",
    "Ask the planner for one neighbourhood a day with time for local markets and a flexible afternoon.",
    "/ai-travel-planner",
  ],
  [
    "TRAVEL BUDDIES",
    "Follow a traveler",
    "Tap an author’s name to open their profile. Follow them to see their updates in Following.",
    "/feed",
  ],
];
const airTips = [
  "Compare checked baggage and cabin limits before choosing a ticket.",
  "Check the arrival date in local time before arranging a pickup.",
  "Review change fees and cancellation terms before paying.",
  "Compare total travel time and layovers as well as price.",
  "Check for airport changes and transit requirements on connecting flights.",
  "Use the stops filter in results if you prefer a direct flight.",
  "Check the airport code on your itinerary before arranging a transfer.",
];
export type Poster = {
  category: string;
  title: string;
  line: string;
  date: string;
  art: string;
  href: string;
};
export function dueSlots(now: number, last = "") {
  const local = new Date(now + 6 * 3600000);
  const date = local.toISOString().slice(0, 10);
  return [8, 14, 20].flatMap((hour, i) => {
    const key = date + "-" + String(hour).padStart(2, "0");
    return local.getUTCHours() >= hour && key > last
      ? [{ date, key, i, day: Math.floor(local.getTime() / DAY) }]
      : [];
  });
}
export function priceFrom(result: any, code: string, date: string) {
  if (
    result?.success !== true ||
    result.currency?.toLowerCase() !== "usd" ||
    !Array.isArray(result.data)
  )
    return;
  const prices = result.data
    .filter(
      (x: any) =>
        x?.origin === "DAC" &&
        x.destination === code &&
        x.departure_at?.slice(0, 10) === date &&
        !x.return_at &&
        Number.isFinite(x.price) &&
        x.price > 0 &&
        (!x.currency || x.currency.toLowerCase() === "usd"),
    )
    .map((x: any) => x.price);
  return prices.length ? Math.min(...prices) : undefined;
}
async function flightPrice(code: string, date: string) {
  const token = process.env.TRAVELPAYOUTS_TOKEN || process.env.AVIASALES_TOKEN;
  if (!token) return;
  try {
    const params = new URLSearchParams({
      origin: "DAC",
      destination: code,
      departure_at: date,
      one_way: "true",
      currency: "usd",
      limit: "10",
    });
    const response = await fetch(
      "https://api.travelpayouts.com/aviasales/v3/prices_for_dates?" + params,
      {
        headers: { "X-Access-Token": token },
        redirect: "error",
        signal: AbortSignal.timeout(6000),
      },
    );
    if (response.ok) return priceFrom(await response.json(), code, date);
  } catch {
    /* Unavailable quotes become travel guidance. */
  }
}
export async function edition(
  slot: ReturnType<typeof dueSlots>[number],
  quote = flightPrice,
) {
  const { day, i, date } = slot;
  let poster: Poster, caption: string;
  if (i === 0) {
    const [code, city] = destinations[day % destinations.length];
    const departure = new Date((day + 21) * DAY).toISOString().slice(0, 10);
    const price = await quote(code, departure);
    const key = "DAC" + departure.slice(8) + departure.slice(5, 7) + code + "1";
    const href =
      "https://flights.azraqtrips.com/?flightSearch=" +
      key +
      "&marker=765415&trs=565363&currency=bdt";
    poster = {
      category: "FLIGHT WATCH",
      title: "Dhaka to " + city,
      line: price ? "USD " + price + "  /  One way" : "Compare one-way fares",
      art: "flight",
      date,
      href,
    };
    caption =
      "Dhaka to " +
      city +
      " · " +
      departure +
      " · One way. " +
      (price
        ? "USD " +
          price +
          " in Aviasales cached results checked " +
          date +
          ". Prices and availability may change. "
        : "") +
      airTips[day % airTips.length] +
      " #Flights";
  } else if (i === 1) {
    const city = destinations[(day + 3) % destinations.length][1];
    const [title, tip] = hotels[day % hotels.length];
    poster = {
      category: "HOTEL GUIDE",
      title,
      line: "Staying in " + city + "?",
      art: "stay",
      date,
      href: "https://hotel.azraqtrips.com/",
    };
    caption =
      city +
      " hotel search · " +
      tip +
      " Select your dates on Azraq Trips to check current rates. #Hotels";
  } else {
    const [category, title, tip, href] = guides[day % guides.length];
    poster = {
      category,
      title,
      line: "Azraq Trips  /  How to",
      date,
      art: ["buddies", "coast", "bangkok", "dubai", "kyoto", "bali", "skyline"][
        day % 7
      ],
      href,
    };
    caption = tip + " #AzraqTrips";
  }
  return { poster, caption };
}
export async function publish(
  now = Date.now(),
  store = travelBuddiesStore,
  quote = flightPrice,
) {
  const time = new Date(now).toISOString();
  const bio = "Official Azraq Trips updates. Flights, hotel tips and travel tools. For booking support visit the Help Center.";
  const profile = store.getProfile(BOT);
  if (profile?.bio?.startsWith("Official automated updates from Azraq Trips."))
    store.upsertProfile({ ...profile, bio, updatedAt: time });
  if (!profile) {
    if (store.isUsernameTaken("azraq_official"))
      throw Error("Official handle unavailable");
    store.upsertProfile({
      userId: BOT,
      username: "azraq_official",
      displayName: "Azraq Trips",
      avatarUrl: "/apple-touch-icon.png",
      coverUrl: "/images/hero/coast.webp",
      bio,
      languages: ["English"],
      travelInterests: [],
      travelStyles: [],
      destinationsVisited: [],
      isPrivate: false,
      createdAt: time,
      updatedAt: time,
    });
  }
  for (const slot of dueSlots(now, store.lastEdition())) {
    const id = "azraq_" + slot.key;
    const { poster, caption } = await edition(slot, quote);
    store.publishEdition(slot.key, {
      id,
      authorId: BOT,
      caption,
      poster,
      mediaUrls: ["/api/travel-buddies/posters/" + id + ".webp"],
      createdAt: new Date(now + slot.i).toISOString(),
      updatedAt: time,
      likesCount: 0,
      commentsCount: 0,
    });
  }
}
export function startPublisher() {
  if (
    process.env.AZRAQ_BOT_DISABLED === "true" ||
    process.env.NODE_ENV === "test"
  )
    return;
  let busy = false;
  const run = async () => {
    if (busy) return;
    busy = true;
    try {
      travelBuddiesStore.refresh();
      seedCommunityTravelers(travelBuddiesStore);
      await publish();
    } catch {
      console.warn("[Travel Buddies] Official publication unavailable");
    } finally {
      busy = false;
    }
  };
  void run();
  setInterval(run, 60000).unref();
}

const cache = new Map<string, Promise<Buffer>>();
export function renderPoster(post: CommunityPost) {
  const existing = cache.get(post.id);
  if (existing) return existing;
  const task = draw(post.poster!);
  if (cache.size >= 24) cache.delete(cache.keys().next().value!);
  cache.set(post.id, task);
  task.catch(() => cache.delete(post.id));
  return task;
}
async function draw(p: Poster) {
  const root = path.resolve("public/images");
  const art: Record<string, string> = {
    flight: "hero/dispatch.webp",
    stay: "hero/dispatch.webp",
    coast: "hero/coast.webp",
    buddies: "hero/buddies.webp",
    skyline: "hero/azraq-hero-skyline.webp",
    bangkok: "planner/bangkok.webp",
    kyoto: "planner/kyoto.webp",
    bali: "planner/bali.webp",
    dubai: "planner/dubai.webp",
  };
  const bg = sharp(path.join(root, art[p.art]));
  if (p.art === "flight" || p.art === "stay")
    bg.extract({
      left: 0,
      top: p.art === "stay" ? 704 : 0,
      width: 1122,
      height: 697,
    });
  const logo = await sharp(path.join(root, "brand/azraq-trips-logo.webp"))
    .resize(243)
    .png()
    .toBuffer();
  const esc = (s: string) =>
    s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const svg =
    Buffer.from(`<svg width="1120" height="700" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="#03162f" stop-opacity=".18"/><stop offset=".4" stop-color="#03162f" stop-opacity="0"/><stop offset="1" stop-color="#03162f" stop-opacity=".98"/></linearGradient></defs>
 <rect width="1120" height="700" fill="url(#g)"/><rect x="42" y="37" width="287" height="83" rx="20" fill="white"/>
 <g font-family="DejaVu Sans, sans-serif" font-weight="bold" fill="white">
 <rect x="48" y="433" width="8" height="30" fill="#47d8ff"/>
 <text x="72" y="457" font-size="28" letter-spacing="4">${esc(p.category)}</text>
 <text x="45" y="550" font-size="${p.title.length > 19 ? 65 : 78}">${esc(p.title)}</text>
 <text x="49" y="630" font-size="38" fill="#a1edff">${esc(p.line)}</text>
 <text x="1060" text-anchor="end" y="630" font-size="26">${esc(p.date)}</text></g></svg>`);
  return bg
    .resize(1120, 700)
    .composite([{ input: svg }, { input: logo, left: 64, top: 54 }])
    .webp({ quality: 84 })
    .toBuffer();
}
