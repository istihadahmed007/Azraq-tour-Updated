import { ALL_DESTINATIONS, findDestinationBySlug } from '../src/data/destinationsData';
import { CANONICAL_COUNTRY_VISAS } from '../src/data/visaRequirementsData';
import { buildRealisticTripBudget } from '../src/utils/tripBudget';
import { tripDate } from '../src/utils/tripDates';
import type { BudgetTier } from '../src/types';

export interface CuratedSpot {
  name: string;
  description: string;
  timeSlot: string;
  category: 'Sightseeing' | 'Culture' | 'Food' | 'Nature' | 'Shopping' | 'Adventure' | 'Leisure';
  imageUrl: string;
  aiTip: string;
  lat: number;
  lng: number;
  formattedAddress: string;
}

export interface DestinationKnowledge {
  key: string;
  aliases: RegExp;
  displayName: string;
  country: string;
  airportCode: string;
  airportName: string;
  flightFromDhaka: string;
  visaSummary: string;
  weather: string;
  halalTip: string;
  transitTip: string;
  center: { lat: number; lng: number };
  spots: CuratedSpot[];
  packingExtra: string[];
}

// Distinct, verified travel photography pool so no two stops in an itinerary ever share the same image
const CATEGORY_PHOTO_POOL: Record<string, string[]> = {
  Culture: [
    'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=80',
  ],
  Sightseeing: [
    'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=900&q=80',
  ],
  Nature: [
    'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=900&q=80',
  ],
  Food: [
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1535139262971-c51845709a48?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80',
  ],
  Shopping: [
    'https://images.unsplash.com/photo-1555529669-e69e788ba9f9?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1534452203293-494d7ddbf7e0?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=80',
  ],
  Adventure: [
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=80',
  ],
};

export const DESTINATION_KNOWLEDGE: DestinationKnowledge[] = [
  {
    key: 'bangkok',
    aliases: /bangkok|thailand|pattaya|ব্যাংকক|থাইল্যান্ড/i,
    displayName: 'Bangkok, Thailand',
    country: 'Thailand',
    airportCode: 'BKK',
    airportName: 'Suvarnabhumi Airport',
    flightFromDhaka: 'Direct 2h 30m flights daily from Dhaka (DAC) via Biman, Thai Airways & US-Bangla.',
    visaSummary: 'Thailand eVisa / Sticker Visa required for Bangladeshi passports (processing ~5–7 working days).',
    weather: '29°C · Tropical Warmth (Best Nov–Feb)',
    halalTip: 'Plentiful Halal dining around Nana (Soi 3), Pratunam, MBK 5th-floor food court & ICONSIAM SookSiam.',
    transitTip: 'Use Airport Rail Link + BTS Skytrain/MRT to beat Sukhumvit & Siam rush-hour traffic.',
    center: { lat: 13.7563, lng: 100.5018 },
    packingExtra: ['Modest temple wear covering knees & shoulders', 'Light breathable cottons & foldable umbrella', 'Small Thai Baht notes for river ferries'],
    spots: [
      {
        name: 'Grand Palace & Wat Phra Kaew',
        description: 'Explore Thailand’s ceremonial royal complex and the revered Emerald Buddha chapel in historic Rattanakosin.',
        timeSlot: '08:30 – 11:30',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Arrive right at 08:30 AM before tour buses; full-length trousers or maxi skirts are mandatory.',
        lat: 13.7500,
        lng: 100.4913,
        formattedAddress: 'Phra Borom Maha Ratchawang, Phra Nakhon, Bangkok',
      },
      {
        name: 'Wat Arun (Temple of Dawn) & River Ferry',
        description: 'Cross the Chao Phraya River by 5-Baht ferry to admire the ornate porcelain spires rising above the water.',
        timeSlot: '13:30 – 15:30',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1563492065599-3520f775eeed?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Late afternoon sun lights up the mosaic tiles; riverside cafes across the bank offer iconic sunset views.',
        lat: 13.7437,
        lng: 100.4888,
        formattedAddress: '158 Thanon Wang Doem, Bangkok Yai, Bangkok',
      },
      {
        name: 'ICONSIAM & SookSiam Indoor Floating Market',
        description: 'Browse Thailand’s flagship riverside complex featuring regional Thai dishes, Halal counters, and evening fountain shows.',
        timeSlot: '17:00 – 20:00',
        category: 'Shopping',
        imageUrl: 'https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Take the free shuttle boat from Saphan Taksin BTS pier straight to ICONSIAM.',
        lat: 13.7267,
        lng: 100.5105,
        formattedAddress: '299 Charoen Nakhon Rd, Khlong San, Bangkok',
      },
      {
        name: 'Chao Phraya Sunset Dinner Cruise',
        description: 'Glide past illuminated Wat Arun, Rama VIII Bridge, and royal riverfronts with a buffet dinner onboard.',
        timeSlot: '19:30 – 21:30',
        category: 'Food',
        imageUrl: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Request the upper open-air deck and confirm Halal buffet cruises departing from ICONSIAM or Asiatique.',
        lat: 13.7045,
        lng: 100.5034,
        formattedAddress: 'Asiatique / ICONSIAM Pier, Chao Phraya River, Bangkok',
      },
      {
        name: 'Safari World & Marine Park Day Excursion',
        description: 'Drive through open African savanna enclosures and enjoy live dolphin and sea lion shows—a hit for families.',
        timeSlot: '09:30 – 15:30',
        category: 'Adventure',
        imageUrl: 'https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Book a private round-trip car via Grab or hotel desk so you do not wait for return taxis at closing time.',
        lat: 13.8654,
        lng: 100.7039,
        formattedAddress: '99 Panya Indra Rd, Khlong Sam Wa, Bangkok',
      },
      {
        name: 'Chatuchak Weekend Market & Or Tor Kor',
        description: 'Wander 15,000 stalls of Thai apparel, home crafts, vintage finds, and fresh mango sticky rice.',
        timeSlot: '10:00 – 14:00',
        category: 'Shopping',
        imageUrl: 'https://images.unsplash.com/photo-1555529669-e69e788ba9f9?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Take BTS Mo Chit or MRT Kamphaeng Phet; grab a map at the clock tower and carry cash.',
        lat: 13.7999,
        lng: 100.5506,
        formattedAddress: 'Kamphaeng Phet 2 Rd, Chatuchak, Bangkok',
      },
      {
        name: 'Siam Paragon, SEA LIFE & MBK Center',
        description: 'Visit Southeast Asia’s largest underground aquarium followed by bargain electronics and souvenirs at MBK.',
        timeSlot: '14:30 – 18:30',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=900&q=80',
        aiTip: 'MBK 5th Floor Food Legends has several certified Halal Thai & biryani stalls.',
        lat: 13.7466,
        lng: 100.5347,
        formattedAddress: '991 Rama I Rd, Pathum Wan, Bangkok',
      },
      {
        name: 'Yaowarat Chinatown & Pratunam Night Market',
        description: 'Experience neon-lit culinary lanes with grilled seafood, dim sum, Thai milk tea, and late-night wholesale shopping.',
        timeSlot: '18:30 – 21:30',
        category: 'Food',
        imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Take MRT Wat Mangkon directly to Yaowarat Road to avoid evening taxi gridlock.',
        lat: 13.7410,
        lng: 100.5082,
        formattedAddress: 'Yaowarat Rd, Samphanthawong, Bangkok',
      },
      {
        name: 'Lumphini Park & Benjakitti Forest Skywalk',
        description: 'Take a relaxed morning walk across elevated wetland bridges framed by Bangkok’s gleaming glass skyline.',
        timeSlot: '07:30 – 09:30',
        category: 'Nature',
        imageUrl: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Early morning is cool and quiet before your airport transfer to BKK.',
        lat: 13.7306,
        lng: 100.5418,
        formattedAddress: 'Rama IV Rd, Lumphini, Pathum Wan, Bangkok',
      },
      {
        name: 'Platinum Fashion Mall & Airport Departure',
        description: 'Pick up final fashion bargains and Thai snacks near Pratunam before heading to Suvarnabhumi Airport.',
        timeSlot: '10:30 – 13:30',
        category: 'Shopping',
        imageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Leave at least 3.5 hours before your flight to Dhaka; allow time for VAT refund stamping.',
        lat: 13.7501,
        lng: 100.5397,
        formattedAddress: '222 Phetchaburi Rd, Ratchathewi, Bangkok',
      },
    ],
  },
  {
    key: 'bali',
    aliases: /bali|ubud|indonesia|seminyak|বালি|ইন্দোনেশিয়া/i,
    displayName: 'Bali, Indonesia',
    country: 'Indonesia',
    airportCode: 'DPS',
    airportName: 'Ngurah Rai International Airport',
    flightFromDhaka: '1-stop flights from Dhaka (DAC) via Kuala Lumpur or Singapore (~8h 30m total).',
    visaSummary: 'Indonesia Visa on Arrival (IDR 500,000 / ~৳3,900) available at Denpasar Airport for Bangladeshi passports.',
    weather: '28°C · Warm Tropical Island Breeze (Dry Apr–Oct)',
    halalTip: 'Halal Nusantara warungs, Padang eateries, and certified restaurants are widely available in Kuta, Seminyak & Ubud.',
    transitTip: 'Hire a private full-day AC car with local Balinese driver (~৳4,500–৳5,500/day) for Ubud & Uluwatu loops.',
    center: { lat: -8.5069, lng: 115.2625 },
    packingExtra: ['Reef-safe sunscreen & swimwear', 'Sarong for temple visits (or rent at gates)', 'Light rain poncho for Ubud highlands'],
    spots: [
      {
        name: 'Ubud Palace & Saraswati Lotus Temple',
        description: 'Walk through carved Balinese royal courtyards and the tranquil pink lotus water garden in central Ubud.',
        timeSlot: '09:30 – 12:00',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Combine with a stroll down Ubud Art Market right across the street for woven bags and batik.',
        lat: -8.5069,
        lng: 115.2625,
        formattedAddress: 'Jl. Raya Ubud No.8, Ubud, Gianyar, Bali',
      },
      {
        name: 'Campuhan Ridge Walk & Ubud Organic Cafe',
        description: 'Enjoy a breezy paved ridge trail above palm-lined valleys followed by Indonesian Nasi Goreng and fresh juice.',
        timeSlot: '15:30 – 18:00',
        category: 'Nature',
        imageUrl: 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Start around 4:00 PM when temperatures drop and soft golden light hits the hillside.',
        lat: -8.5036,
        lng: 115.2546,
        formattedAddress: 'Kelusa, Payangan, Ubud, Bali',
      },
      {
        name: 'Tegallalang Rice Terraces & Jungle Swing',
        description: 'Admire emerald stepped paddies irrigated by the ancient Subak system and stop at a Luwak coffee plantation.',
        timeSlot: '08:30 – 11:30',
        category: 'Nature',
        imageUrl: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Visit before 09:30 AM for misty morning light and zero queue at the hillside viewpoints.',
        lat: -8.4312,
        lng: 115.2793,
        formattedAddress: 'Jl. Raya Tegallalang, Gianyar, Bali',
      },
      {
        name: 'Tirta Empul Water Temple & Tegenungan Waterfall',
        description: 'Discover the 10th-century sacred mountain spring temple followed by a lush tropical waterfall gorge.',
        timeSlot: '13:00 – 16:30',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Complimentary sarongs are provided at Tirta Empul; wear grippy sandals for waterfall steps.',
        lat: -8.4157,
        lng: 115.3155,
        formattedAddress: 'Tampaksiring, Gianyar, Bali',
      },
      {
        name: 'Nusa Penida: Kelingking Cliff & Crystal Bay',
        description: 'Take a morning fast boat from Sanur to witness the T-Rex limestone cliff, Broken Beach, and clear snorkeling coves.',
        timeSlot: '07:30 – 16:30',
        category: 'Adventure',
        imageUrl: 'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Pre-book Sanur harbour fast boat tickets + island AC car together to keep transfers effortless.',
        lat: -8.7511,
        lng: 115.4744,
        formattedAddress: 'Bunga Mekar, Nusa Penida, Klungkung, Bali',
      },
      {
        name: 'Uluwatu Clifftop Temple & Sunset Kecak Fire Dance',
        description: 'Watch Indian Ocean swells crash 70 meters below the limestone cliff as the open-air Kecak performance begins at dusk.',
        timeSlot: '16:00 – 19:30',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Buy Kecak tickets by 16:30 and keep sunglasses/phones tucked away from playful cliff monkeys.',
        lat: -8.8291,
        lng: 115.0849,
        formattedAddress: 'Pecatu, South Kuta, Badung, Bali',
      },
      {
        name: 'Jimbaran Bay Beachfront Grilled Seafood',
        description: 'Dine barefoot on the sand with freshly grilled red snapper, jumbo prawns, and Balinese sambal.',
        timeSlot: '19:45 – 21:30',
        category: 'Food',
        imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Ask for Halal-certified seafood tables along Muaya Beach and verify per-kg prices upfront.',
        lat: -8.7785,
        lng: 115.1665,
        formattedAddress: 'Jimbaran Beach, South Kuta, Bali',
      },
      {
        name: 'Tanah Lot Sea Temple & Seminyak Boutiques',
        description: 'Photograph Bali’s iconic offshore rock shrine at low tide before browsing Seminyak’s design studios and cafes.',
        timeSlot: '10:00 – 15:00',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Check daily tide tables—low tide lets you walk right to the base of the sea cliff.',
        lat: -8.6212,
        lng: 115.0868,
        formattedAddress: 'Beraban, Kediri, Tabanan, Bali',
      },
      {
        name: 'Sanur Beachfront Sunrise & Krisna Souvenirs',
        description: 'Enjoy a calm morning walk on Sanur’s paved sea promenade and grab Balinese coffee & crafts before airport transfer.',
        timeSlot: '08:00 – 12:00',
        category: 'Shopping',
        imageUrl: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Krisna Oleh-Oleh near Kuta has fixed prices on Balinese snacks, aromatherapy oils & batik.',
        lat: -8.6882,
        lng: 115.2636,
        formattedAddress: 'Jl. Pantai Sanur, Denpasar Selatan, Bali',
      },
    ],
  },
  {
    key: 'dubai',
    aliases: /dubai|uae|abu dhabi|দুবাই/i,
    displayName: 'Dubai, UAE',
    country: 'United Arab Emirates',
    airportCode: 'DXB',
    airportName: 'Dubai International Airport',
    flightFromDhaka: 'Direct 4h 45m flights daily from Dhaka (DAC) via Emirates, flydubai, Biman & US-Bangla.',
    visaSummary: 'UAE 30-day or 60-day Tourist eVisa required (Azraq processes in 2–4 working days).',
    weather: '27°C · Clear Sunny Desert Skies (Best Nov–Mar)',
    halalTip: '100% Halal dining city-wide—try Al Ustad Special Kabab, Ravi Restaurant, and Arabian Tea House.',
    transitTip: 'Pick up a Silver Nol Card for the automated Dubai Metro Red Line connecting DXB, Downtown & Marina.',
    center: { lat: 25.2048, lng: 55.2708 },
    packingExtra: ['Light jacket for desert evenings & strong mall AC', 'Sunglasses & SPF 50 sunscreen', 'Comfortable walking shoes for Dubai Mall'],
    spots: [
      {
        name: 'Burj Khalifa At The Top & Dubai Fountain',
        description: 'Ascend to Levels 124/125 of the world’s tallest tower and watch the choreographed evening fountain show at Burj Lake.',
        timeSlot: '16:30 – 20:00',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Book a 17:00 slot to catch daylight, sunset, and illuminated skyline in one ticket.',
        lat: 25.1972,
        lng: 55.2744,
        formattedAddress: '1 Sheikh Mohammed bin Rashid Blvd, Downtown Dubai',
      },
      {
        name: 'Al Fahidi Historic District & Dubai Creek Abra',
        description: 'Explore traditional wind-tower coral architecture, Arabian Tea House, and cross Dubai Creek by 1-AED wooden abra to the Gold & Spice Souks.',
        timeSlot: '09:30 – 13:00',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Bargain politely at the Gold & Spice Souks; carry small AED coins for the historic Creek abra.',
        lat: 25.2636,
        lng: 55.2972,
        formattedAddress: 'Al Fahidi St, Bur Dubai, Dubai',
      },
      {
        name: 'Lahbab Red Dunes Desert Safari & Bedouin BBQ',
        description: 'Experience 4x4 dune bashing across terracotta sand dunes, camel rides, falcon photos, Tanoura dance, and a live grilled Arabic BBQ feast.',
        timeSlot: '15:00 – 21:00',
        category: 'Adventure',
        imageUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Choose a Lahbab red-dune camp for taller dunes and bring a light shawl for desert night air.',
        lat: 24.9917,
        lng: 55.6431,
        formattedAddress: 'Lahbab Desert Conservation Corridor, Dubai',
      },
      {
        name: 'Dubai Marina Dhow Cruise & JBR The Walk',
        description: 'Sail beneath glowing waterfront skyscrapers past Ain Dubai and stroll JBR’s open-air seaside boulevard.',
        timeSlot: '17:30 – 21:30',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Take Dubai Metro to DMCC or Sobha Realty station and hop onto the Marina Tram.',
        lat: 25.0805,
        lng: 55.1403,
        formattedAddress: 'Dubai Marina Promenade & JBR, Dubai',
      },
      {
        name: 'Museum of the Future & Dubai Frame',
        description: 'Step inside the iconic calligraphic torus showcasing future space and ecology exhibits, then walk the glass bridge at Dubai Frame.',
        timeSlot: '10:00 – 14:00',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1546412414-e1885259563a?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Reserve Museum of the Future entry at least 2 weeks ahead; it regularly sells out.',
        lat: 25.2192,
        lng: 55.2819,
        formattedAddress: 'Sheikh Zayed Rd, Trade Centre, Dubai',
      },
      {
        name: 'Palm Jumeirah View & Souk Madinat Jumeirah',
        description: 'See the full crescent of Palm Jumeirah from The View observation deck and capture Burj Al Arab from Madinat’s canals.',
        timeSlot: '15:00 – 18:30',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1526495124232-a04e1849168c?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Ride the Palm Monorail to Atlantis for unbeatable panoramic views.',
        lat: 25.1124,
        lng: 55.1390,
        formattedAddress: 'Palm Jumeirah & Al Sufouh, Dubai',
      },
      {
        name: 'Global Village & Miracle Garden (Seasonal)',
        description: 'Stroll 90+ country pavilions with street food, crafts, and live stage shows across Dubai’s favorite evening park.',
        timeSlot: '16:30 – 21:00',
        category: 'Food',
        imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Open October–May; weekdays have far shorter queues at Turkish, Emirati, and Bosnian food stalls.',
        lat: 25.0677,
        lng: 55.3022,
        formattedAddress: 'Sheikh Mohammed Bin Zayed Rd (E311), Dubai',
      },
      {
        name: 'Mall of the Emirates & Meena Bazaar Gifts',
        description: 'See Ski Dubai’s indoor snow slopes and shop dates, Oud perfumes, and chocolates before heading to DXB.',
        timeSlot: '10:30 – 14:00',
        category: 'Shopping',
        imageUrl: 'https://images.unsplash.com/photo-1534452203293-494d7ddbf7e0?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Keep tax-free shopping receipts together to claim your Planet VAT refund at DXB Terminal 3.',
        lat: 25.1181,
        lng: 55.2006,
        formattedAddress: 'Al Barsha 1, Dubai',
      },
      {
        name: 'Bluewaters Island, Ain Dubai & Seafront Walk',
        description: 'Cross the pedestrian bridge from JBR to Bluewaters Island for panoramic Arabian Gulf views beneath Ain Dubai.',
        timeSlot: '10:00 – 13:00',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1512632578888-169bbbc64f33?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Morning breezes and open waterfront cafes make Bluewaters ideal on your final day.',
        lat: 25.0797,
        lng: 55.1225,
        formattedAddress: 'Bluewaters Island, Dubai',
      },
      {
        name: 'City Walk Boulevard & Farewell Arabic Feast',
        description: 'Stroll open-air art-lined avenues and enjoy Levantine grills and kunafa before transferring smoothly to DXB.',
        timeSlot: '14:30 – 17:30',
        category: 'Food',
        imageUrl: 'https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=900&q=80',
        aiTip: 'City Walk is just 15–20 minutes from Dubai International Airport (DXB).',
        lat: 25.2073,
        lng: 55.2624,
        formattedAddress: 'Al Safa St, Al Wasl, Dubai',
      },
    ],
  },
  {
    key: 'kuala-lumpur',
    aliases: /kuala lumpur|malaysia|genting|langkawi|মালয়েশিয়া|কুয়ালালামপুর/i,
    displayName: 'Kuala Lumpur, Malaysia',
    country: 'Malaysia',
    airportCode: 'KUL',
    airportName: 'Kuala Lumpur International Airport',
    flightFromDhaka: 'Direct 4h 00m flights daily from Dhaka (DAC) via Malaysia Airlines, Batik Air, Biman & US-Bangla.',
    visaSummary: 'Malaysia eVisa required for Bangladeshi passports + free MDAC digital arrival card within 3 days of flight.',
    weather: '30°C · Warm Tropical with Brief Afternoon Showers',
    halalTip: 'Halal paradise—enjoy Nasi Lemak, Satay, Roti Canai & Nasi Kandar almost everywhere.',
    transitTip: 'KLIA Ekspres reaches KL Sentral in 28 mins; Grab and MRT/Monorail make city hops cheap and easy.',
    center: { lat: 3.1390, lng: 101.6869 },
    packingExtra: ['Light cardigan for cool 18°C Genting Highlands', 'Compact umbrella for brief tropical rain', 'Printed Malaysia eVisa & MDAC QR'],
    spots: [
      {
        name: 'Petronas Twin Towers & KLCC Park Symphony',
        description: 'Admire the world’s tallest twin skyscrapers from the Skybridge and watch the evening fountain show in KLCC Park.',
        timeSlot: '16:30 – 19:30',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Book Petronas Skybridge tickets online 1 week ahead; Monday is closed for maintenance.',
        lat: 3.1579,
        lng: 101.7116,
        formattedAddress: 'Kuala Lumpur City Centre, 50088 Kuala Lumpur',
      },
      {
        name: 'Jalan Alor & Bukit Bintang Food Walk',
        description: 'Savor Malaysian charcoal satay, grilled fish, durian desserts, and Teh Tarik in KL’s liveliest evening district.',
        timeSlot: '19:45 – 22:00',
        category: 'Food',
        imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Look for JAKIM Halal-certified restaurants along Bukit Bintang and Lot 10 Hutong.',
        lat: 3.1456,
        lng: 101.7089,
        formattedAddress: 'Jalan Alor, Bukit Bintang, Kuala Lumpur',
      },
      {
        name: 'Batu Caves Rainbow Stairs & Cathedral Cave',
        description: 'Climb the 272 vibrant steps beside the towering golden statue into dramatic limestone caverns.',
        timeSlot: '08:30 – 11:00',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1565967511849-76a60a516170?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Go before 09:30 AM to beat the heat; wear clothing covering knees and shoulders.',
        lat: 3.2379,
        lng: 101.6840,
        formattedAddress: 'Gombak, 68100 Batu Caves, Selangor',
      },
      {
        name: 'Genting Highlands Awana SkyWay & SkyWorlds',
        description: 'Ride the glass-floor cable car above 130-million-year-old rainforest to cool mountain air, Chin Swee Temple, and theme park rides.',
        timeSlot: '12:00 – 18:00',
        category: 'Adventure',
        imageUrl: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Stop at Chin Swee Station on the cable car for free panoramic valley views and the 9-story pagoda.',
        lat: 3.4236,
        lng: 101.7932,
        formattedAddress: 'Genting Highlands, 69000 Pahang, Malaysia',
      },
      {
        name: 'Putrajaya Pink Putra Mosque & Lake Cruise',
        description: 'Visit Malaysia’s rose-granite lakeside mosque and take a scenic boat cruise past Seri Wawasan Bridge.',
        timeSlot: '09:30 – 12:30',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Combine Putrajaya on your arrival or departure day—it sits halfway between KLIA and downtown KL.',
        lat: 2.9361,
        lng: 101.6892,
        formattedAddress: 'Persiaran Persekutuan, Presint 1, Putrajaya',
      },
      {
        name: 'Merdeka Square, River of Life & KL Tower Sky Box',
        description: 'Walk colonial Sultan Abdul Samad heritage arches before stepping onto KL Tower’s glass-bottomed viewing box.',
        timeSlot: '14:30 – 18:00',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=900&q=80',
        aiTip: 'KL Tower gives the best unobstructed skyline photo WITH the Petronas Twin Towers in frame.',
        lat: 3.1528,
        lng: 101.7038,
        formattedAddress: 'No. 2 Jalan Punchak, Off Jalan P. Ramlee, KL',
      },
      {
        name: 'Central Market (Pasar Seni) & Pavilion KL',
        description: 'Shop hand-painted Malaysian batik, pewter, Beryl’s chocolates, and flagship fashion in Bukit Bintang.',
        timeSlot: '10:30 – 14:30',
        category: 'Shopping',
        imageUrl: 'https://images.unsplash.com/photo-1555529669-e69e788ba9f9?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Take the air-conditioned pedestrian skywalk linking KLCC directly to Pavilion Mall.',
        lat: 3.1425,
        lng: 101.6956,
        formattedAddress: 'Jalan Hang Kasturi, City Centre, Kuala Lumpur',
      },
    ],
  },
  {
    key: 'singapore',
    aliases: /singapore|sentosa|সিঙ্গাপুর/i,
    displayName: 'Singapore',
    country: 'Singapore',
    airportCode: 'SIN',
    airportName: 'Singapore Changi Airport',
    flightFromDhaka: 'Direct 4h 15m flights daily from Dhaka (DAC) via Singapore Airlines, Biman & US-Bangla.',
    visaSummary: 'Singapore eVisa required via authorized Dhaka agent (requires LOI / Form 14A; ~4–6 working days).',
    weather: '30°C · Equatorial Warmth & Lush Garden Canopy',
    halalTip: 'Kampong Glam (Arab Street / Zam Zam Murtabak) & Lau Pa Sat have legendary MUIS Halal food.',
    transitTip: 'Tap any contactless Visa/Mastercard directly on Singapore MRT & buses—zero need to buy single tickets.',
    center: { lat: 1.2834, lng: 103.8607 },
    packingExtra: ['Contactless international card for MRT', 'Foldable umbrella & light cotton clothes', 'SG Arrival Card submitted 3 days before flight'],
    spots: [
      {
        name: 'Jewel Changi Rain Vortex & Canopy Park',
        description: 'Witness the world’s tallest indoor waterfall surrounded by terraced forest gardens right at Changi Airport.',
        timeSlot: '13:00 – 15:00',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Visit Jewel right upon arrival or 3 hours before departure; luggage storage is available on Level 1.',
        lat: 1.3602,
        lng: 103.9898,
        formattedAddress: '78 Airport Blvd, Singapore 819666',
      },
      {
        name: 'Gardens by the Bay: Cloud Forest & Supertree Rhapsody',
        description: 'Step into the mist-filled indoor mountain dome and watch the free illuminated Supertree light show at 19:45.',
        timeSlot: '16:30 – 20:30',
        category: 'Nature',
        imageUrl: 'https://images.unsplash.com/photo-1508964942454-1a56651d54ac?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Carry a light layer—the Cloud Forest dome is kept cool at 23°C.',
        lat: 1.2816,
        lng: 103.8636,
        formattedAddress: '18 Marina Gardens Dr, Singapore 018953',
      },
      {
        name: 'Sentosa Island: Universal Studios & S.E.A. Aquarium',
        description: 'Spend an action-packed day on Sentosa’s thrilling rides, marine habitats, and Palawan Beach suspension bridge.',
        timeSlot: '10:00 – 18:00',
        category: 'Adventure',
        imageUrl: 'https://images.unsplash.com/photo-1565967511849-76a60a516170?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Take the Sentosa Express monorail from VivoCity Level 3; arrive at USS gates by 09:45 AM.',
        lat: 1.2540,
        lng: 103.8238,
        formattedAddress: '8 Sentosa Gateway, Sentosa Island, Singapore',
      },
      {
        name: 'Kampong Glam, Sultan Mosque & Haji Lane',
        description: 'Stroll beneath the golden dome of Masjid Sultan, explore indie boutiques on Haji Lane, and feast on Zam Zam Murtabak.',
        timeSlot: '10:30 – 14:00',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Best neighborhood in Singapore for Halal Malay, Middle Eastern, and Indian-Muslim cuisine.',
        lat: 1.3023,
        lng: 103.8590,
        formattedAddress: '3 Muscat St, Kampong Glam, Singapore',
      },
      {
        name: 'Marina Bay Sands SkyPark & Merlion Waterfront',
        description: 'Walk the Helix Bridge along Marina Bay past the ArtScience Museum to capture iconic Merlion skyline views.',
        timeSlot: '17:00 – 20:00',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Catch the free Spectra water & laser show at Marina Bay Event Plaza at 20:00.',
        lat: 1.2868,
        lng: 103.8545,
        formattedAddress: '10 Bayfront Ave & 1 Fullerton Rd, Singapore',
      },
      {
        name: 'Mustafa Centre & Orchard Road Shopping',
        description: 'Hunt for duty-free electronics, perfumes, and chocolates at 24-hour Mustafa Centre in Little India and Orchard malls.',
        timeSlot: '10:30 – 15:00',
        category: 'Shopping',
        imageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Bring your passport for instant eTRS GST tourist tax refund registration at checkout.',
        lat: 1.3098,
        lng: 103.8556,
        formattedAddress: '145 Syed Alwi Rd, Little India, Singapore',
      },
      {
        name: 'Singapore Botanic Gardens & Clarke Quay Dining',
        description: 'Stroll UNESCO-listed National Orchid Garden in the morning and dine riverside at Clarke Quay.',
        timeSlot: '09:00 – 13:00',
        category: 'Nature',
        imageUrl: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Botanic Gardens entry is free (small fee only for the Orchid enclosure).',
        lat: 1.3138,
        lng: 103.8159,
        formattedAddress: '1 Cluny Rd, Singapore 259569',
      },
    ],
  },
  {
    key: 'maldives',
    aliases: /maldives|male|maafushi|মালদ্বীপ/i,
    displayName: 'Maldives',
    country: 'Maldives',
    airportCode: 'MLE',
    airportName: 'Velana International Airport',
    flightFromDhaka: 'Direct 4h 00m flights from Dhaka (DAC) to Male (MLE) via US-Bangla & Maldivian (or 1-stop via Colombo).',
    visaSummary: 'FREE 30-day Visa on Arrival for Bangladeshi passports with confirmed hotel booking & IMUGA health form.',
    weather: '29°C · Crystal Turquoise Lagoons (Best Nov–Apr)',
    halalTip: '100% Halal island nation—fresh grilled reef fish, tuna curry, and international resort buffets.',
    transitTip: 'Speedboats from Velana Airport reach Maafushi/Hulhumale in 20–35 mins; outer luxury resorts use seaplanes.',
    center: { lat: 4.1755, lng: 73.5093 },
    packingExtra: ['Reef-safe sunscreen & UV rashguard', 'Waterproof phone pouch & snorkeling mask', 'Printed hotel booking & IMUGA QR code'],
    spots: [
      {
        name: 'Maafushi Island Lagoon & Bikini Beach',
        description: 'Arrive by speedboat from Velana Airport into powdery white sands and shallow crystal-clear turquoise water.',
        timeSlot: '14:00 – 17:30',
        category: 'Nature',
        imageUrl: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Submit your free IMUGA Traveler Declaration online within 96 hours before departure from Dhaka.',
        lat: 3.9423,
        lng: 73.4907,
        formattedAddress: 'Maafushi, Kaafu Atoll, Maldives',
      },
      {
        name: 'Half-Day Nurse Shark, Turtle Reef & Sandbank Picnic',
        description: 'Snorkel alongside gentle nurse sharks and hawksbill sea turtles, followed by lunch on an untouched white sandbank.',
        timeSlot: '09:00 – 14:30',
        category: 'Adventure',
        imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Many Maafushi excursions include underwater GoPro photos & drone shots—ask before boarding!',
        lat: 3.9685,
        lng: 73.5124,
        formattedAddress: 'Vaavu & South Male Atoll Reefs, Maldives',
      },
      {
        name: 'Sunset Dolphin Watching Cruise',
        description: 'Board a traditional Maldivian dhoni boat at golden hour as pods of spinner dolphins leap alongside the bow.',
        timeSlot: '16:30 – 18:45',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Keep your camera on burst mode as dolphins surface quickly near sunset.',
        lat: 3.9520,
        lng: 73.4790,
        formattedAddress: 'South Male Atoll Channel, Maldives',
      },
      {
        name: 'Luxury Overwater Resort Day Pass (Adaaran / Olhuveli)',
        description: 'Spend a full day at a 5-star private island resort with infinity pools, overwater decks, and buffet lunch.',
        timeSlot: '09:30 – 17:30',
        category: 'Leisure',
        imageUrl: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Day resort passes from Maafushi cost a fraction of overnight water-villa rates while giving the full resort experience.',
        lat: 3.8548,
        lng: 73.4570,
        formattedAddress: 'South Male Private Resort Atoll, Maldives',
      },
      {
        name: 'Coral Garden Snorkeling & Watersports',
        description: 'Kayak across glass-clear lagoons, try jet-skiing or parasailing, and explore vibrant Biyadhoo house corals.',
        timeSlot: '10:00 – 13:30',
        category: 'Adventure',
        imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Use biodegradable reef-safe sunscreen to protect live corals.',
        lat: 3.9228,
        lng: 73.4559,
        formattedAddress: 'Biyadhoo Reef, South Male Atoll, Maldives',
      },
      {
        name: 'Male City Heritage Walk & Local Fish Market',
        description: 'Visit the golden-domed Islamic Centre, Old Friday Mosque coral carvings, and bustling waterfront souvenir shops.',
        timeSlot: '10:00 – 13:00',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Male is just a 10-minute ferry or bridge ride from Velana Airport—ideal before your Dhaka flight.',
        lat: 4.1782,
        lng: 73.5122,
        formattedAddress: 'Medhuziyaaraiy Magu, Male, Maldives',
      },
    ],
  },
  {
    key: 'kyoto',
    aliases: /kyoto|osaka|কিয়োটো/i,
    displayName: 'Kyoto, Japan',
    country: 'Japan',
    airportCode: 'KIX',
    airportName: 'Kansai International Airport',
    flightFromDhaka: '1-stop flights from Dhaka (DAC) to Osaka Kansai (KIX) or Tokyo via Singapore, KL or Bangkok (~10–12h).',
    visaSummary: 'Japan Tourist Sticker Visa required via Embassy of Japan in Dhaka (free visa fee for Bangladeshi citizens; ~5–7 days).',
    weather: '18°C · Crisp Seasonal Air (Cherry Blossoms Apr / Foliage Nov)',
    halalTip: 'Halal Ramen (Ayam-YA Kyoto, Naritaya Gion) and certified Muslim-friendly bento options are easy to find near Kyoto Station & Gion.',
    transitTip: 'Load an ICOCA/Suica card on Apple Wallet or at Kyoto Station; avoid buses during peak afternoon by combining subway + walking.',
    center: { lat: 35.0116, lng: 135.7681 },
    packingExtra: ['Slip-on walking shoes for temple interiors', 'ICOCA/Suica card & Japanese Yen cash', 'Layered jacket for evening breeze'],
    spots: [
      {
        name: 'Fushimi Inari Taisha Thousand Torii Gates',
        description: 'Walk beneath thousands of vermilion wooden torii gates winding through cedar-covered Mount Inari.',
        timeSlot: '07:30 – 10:00',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Arrive before 08:00 AM and hike 20 minutes past Yotsutsuji crossroads for quiet photo spots.',
        lat: 34.9671,
        lng: 135.7727,
        formattedAddress: '68 Fukakusa Yabunouchicho, Fushimi Ward, Kyoto',
      },
      {
        name: 'Kiyomizu-dera Temple & Ninenzaka Lanes',
        description: 'Stand on the famous cantilevered wooden stage overlooking Kyoto, then stroll preserved wooden teahouse alleys.',
        timeSlot: '13:30 – 16:30',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Walk downhill from Kiyomizu-dera through Sannenzaka and Ninenzaka toward Yasaka Pagoda.',
        lat: 34.9949,
        lng: 135.7850,
        formattedAddress: '1-294 Kiyomizu, Higashiyama Ward, Kyoto',
      },
      {
        name: 'Arashiyama Bamboo Grove & Tenryu-ji Zen Garden',
        description: 'Step into towering sunlit bamboo stalks and explore a UNESCO landscape garden beside the Katsura River.',
        timeSlot: '08:00 – 11:30',
        category: 'Nature',
        imageUrl: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Exit Tenryu-ji via its North Gate to step straight into the heart of the Bamboo Grove.',
        lat: 35.0170,
        lng: 135.6713,
        formattedAddress: 'Sagaogurayama, Ukyo Ward, Kyoto',
      },
      {
        name: 'Kinkaku-ji (Golden Pavilion) & Ryoan-ji',
        description: 'Marvel at the gold-leaf Zen pavilion shimmering across Mirror Pond, paired with Japan’s most famous rock garden.',
        timeSlot: '13:30 – 16:00',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1492571350019-22de08371fd3?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Afternoon light reflects brilliantly off the gold leaf across Kyoko-chi pond.',
        lat: 35.0394,
        lng: 135.7292,
        formattedAddress: '1 Kinkakujicho, Kita Ward, Kyoto',
      },
      {
        name: 'Nishiki Food Market & Matcha Tasting',
        description: 'Sample Kyoto matcha sweets, grilled seafood skewers, Japanese knives, and artisanal pickles across 5 covered blocks.',
        timeSlot: '11:00 – 13:30',
        category: 'Food',
        imageUrl: 'https://images.unsplash.com/photo-1535139262971-c51845709a48?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Eat standing near each stall rather than walking while eating, respecting Kyoto local etiquette.',
        lat: 35.0050,
        lng: 135.7649,
        formattedAddress: 'Nakagyo Ward, Kyoto 604-8054',
      },
      {
        name: 'Gion Hanamikoji & Pontocho Riverside Evening',
        description: 'Wander lantern-lit wooden machiya lanes along Shirakawa Canal and enjoy Kyoto ramen or Kaiseki dinner.',
        timeSlot: '17:30 – 20:30',
        category: 'Food',
        imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Photography on private side-alleys in Gion is restricted—stick to main Hanamikoji & Shirakawa.',
        lat: 35.0037,
        lng: 135.7751,
        formattedAddress: 'Gionmachi Minamigawa, Higashiyama Ward, Kyoto',
      },
      {
        name: 'Nijo Castle & Philosopher’s Path Walk',
        description: 'Walk the historic "nightingale floors" of the Tokugawa shogun palace and stroll the canal-side stone path.',
        timeSlot: '09:30 – 13:00',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Ninomaru Palace closes on select Tuesdays in winter/summer—check calendar before going.',
        lat: 35.0142,
        lng: 135.7482,
        formattedAddress: '541 Nijojocho, Nakagyo Ward, Kyoto',
      },
    ],
  },
  {
    key: 'tokyo',
    aliases: /tokyo|japan|shibuya|টোকিও|জাপান/i,
    displayName: 'Tokyo, Japan',
    country: 'Japan',
    airportCode: 'NRT',
    airportName: 'Narita / Haneda International Airport',
    flightFromDhaka: 'Direct Biman flights DAC → NRT (~7h) or 1-stop daily via Singapore, Bangkok & KL.',
    visaSummary: 'Japan Tourist Visa required via Dhaka Embassy (visa fee waived for Bangladeshi citizens; ~5–7 days).',
    weather: '19°C · Crisp Clear Skies (Spring Mar–May / Autumn Oct–Nov)',
    halalTip: 'Halal Wagyu yakiniku (Gyumon Shibuya), Halal Ramen (Ayam-YA Okachimachi), and Asakusa Muslim-friendly kitchens.',
    transitTip: 'Use Suica/Pasmo on JR Yamanote Line & Tokyo Metro—faster and far cheaper than taxis.',
    center: { lat: 35.6762, lng: 139.6503 },
    packingExtra: ['Pocket Wi-Fi or eSIM for live train platform navigation', 'Comfortable cushioned walking shoes (15k steps/day)', 'Compact coin pouch for Yen'],
    spots: [
      {
        name: 'Senso-ji Temple & Nakamise Heritage Street',
        description: 'Pass through the giant Kaminarimon red lantern gate into Tokyo’s oldest Buddhist temple and snack-lined market.',
        timeSlot: '08:30 – 11:00',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Nearby Asakusa has several certified Halal ramen and Japanese curry restaurants.',
        lat: 35.7148,
        lng: 139.7967,
        formattedAddress: '2-3-1 Asakusa, Taito City, Tokyo',
      },
      {
        name: 'Shibuya Crossing, Hachiko & Shibuya Sky',
        description: 'Cross the world’s busiest scramble intersection and rise 229m to the open-air 360° rooftop deck.',
        timeSlot: '16:00 – 19:00',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Reserve sunset tickets 3–4 weeks ahead for Mount Fuji silhouettes over Tokyo.',
        lat: 35.6595,
        lng: 139.7004,
        formattedAddress: '2-24-12 Shibuya, Shibuya City, Tokyo',
      },
      {
        name: 'Tsukiji Outer Market Culinary Tasting',
        description: 'Taste grilled seafood, fresh sashimi, sweet tamagoyaki, and Uji matcha right off Tokyo Bay.',
        timeSlot: '09:30 – 12:30',
        category: 'Food',
        imageUrl: 'https://images.unsplash.com/photo-1535139262971-c51845709a48?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Arrive before 11:30 AM as many specialist seafood stalls close by early afternoon.',
        lat: 35.6655,
        lng: 139.7707,
        formattedAddress: '4-16-2 Tsukiji, Chuo City, Tokyo',
      },
      {
        name: 'teamLab Planets TOKYO & Odaiba Waterfront',
        description: 'Walk barefoot through glowing mirror-water digital art rooms, then catch Rainbow Bridge views along Tokyo Bay.',
        timeSlot: '14:00 – 18:00',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Wear trousers that roll up easily to the knee for the knee-deep water room.',
        lat: 35.6491,
        lng: 139.7898,
        formattedAddress: '6-1-16 Toyosu, Koto City, Tokyo',
      },
      {
        name: 'Meiji Jingu Forest Shrine & Harajuku Takeshita',
        description: 'Stroll a serene 100,000-tree forest sanctuary minutes away from Harajuku’s fashion boutiques and Omotesando.',
        timeSlot: '09:30 – 13:30',
        category: 'Nature',
        imageUrl: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Walk from Meiji Jingu through Cat Street to Shibuya for Tokyo’s coolest architecture & coffee shops.',
        lat: 35.6764,
        lng: 139.6993,
        formattedAddress: '1-1 Yoyogikamizonocho, Shibuya City, Tokyo',
      },
      {
        name: 'Akihabara Electric Town & Ginza Tax-Free Shopping',
        description: 'Browse Japanese cameras, anime collectibles, Seiko watches, and flagship Ginza department stores.',
        timeSlot: '14:00 – 18:30',
        category: 'Shopping',
        imageUrl: 'https://images.unsplash.com/photo-1555529669-e69e788ba9f9?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Carry your physical passport everywhere to claim instant 10% tax-free discounts over ¥5,500.',
        lat: 35.7023,
        lng: 139.7745,
        formattedAddress: 'Sotokanda, Chiyoda City, Tokyo',
      },
    ],
  },
  {
    key: 'coxs-bazar',
    aliases: /cox|কক্সবাজার|inani|himchari|saint martin/i,
    displayName: "Cox's Bazar, Bangladesh",
    country: 'Bangladesh',
    airportCode: 'CXB',
    airportName: "Cox's Bazar Airport",
    flightFromDhaka: 'Direct 55-min flights daily from Dhaka (DAC) via Biman, US-Bangla, NOVOAIR & Air Astra.',
    visaSummary: 'Domestic travel inside Bangladesh — carry valid NID / Passport for flights & hotel check-in.',
    weather: '27°C · Warm Coastal Breeze (Best Nov–Mar)',
    halalTip: 'Fresh Rupchanda BBQ, Loitta fry, and Chittagonian Mezbani beef at Poushee, Jhawbon & Mermaid Cafe.',
    transitTip: 'Hire an open Chander Gari or AC sedan (~৳3,500–৳4,500/day) for the scenic Marine Drive to Inani & Teknaf.',
    center: { lat: 21.4272, lng: 92.0058 },
    packingExtra: ['Sunscreen, sunglasses & beach sandals', 'Original NID / Passport for airport check-in', 'Light evening hoodie for winter sea breeze'],
    spots: [
      {
        name: 'Sugandha & Kolatoli Beach Golden Sunset',
        description: 'Walk along the world’s longest unbroken natural sea beach as fishing sampans return at golden hour.',
        timeSlot: '15:30 – 18:30',
        category: 'Nature',
        imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Walk south past Kolatoli toward Mermaid Beach for cleaner, quieter sand and fewer crowds.',
        lat: 21.4145,
        lng: 91.9810,
        formattedAddress: 'Kolatoli Marine Drive, Cox’s Bazar',
      },
      {
        name: 'Marine Drive, Himchari Hilltop & Inani Coral Beach',
        description: 'Drive the dramatic coastal road squeezed between green hills and Bay of Bengal waves to Inani’s coral boulders.',
        timeSlot: '09:00 – 13:30',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Visit Inani during low tide when the ancient coral rocks emerge cleanly along the shoreline.',
        lat: 21.2194,
        lng: 92.0472,
        formattedAddress: 'Marine Drive, Himchari – Inani, Cox’s Bazar',
      },
      {
        name: 'Patuartek Sunset Point & Mermaid Beach Cafe',
        description: 'Relax at the boulder-strewn Patuartek shoreline before enjoying fresh grilled Rupchanda and seafood platters.',
        timeSlot: '15:00 – 19:30',
        category: 'Food',
        imageUrl: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Reserve a sunset table at Mermaid Eco Resort or Poushee Restaurant for signature coastal dishes.',
        lat: 21.1865,
        lng: 92.0545,
        formattedAddress: 'Pechardwip & Patuartek, Marine Drive, Cox’s Bazar',
      },
      {
        name: 'Radiant Fish World & Burmese Market',
        description: 'Walk through Bangladesh’s largest marine aquarium tunnel, then pick up Rakhine pickles, handloom shawls & dry fish.',
        timeSlot: '10:30 – 13:30',
        category: 'Shopping',
        imageUrl: 'https://images.unsplash.com/photo-1555529669-e69e788ba9f9?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Morning slots at Radiant Fish World are quietest for families with kids.',
        lat: 21.4342,
        lng: 91.9793,
        formattedAddress: 'Jhautola Main Rd, Cox’s Bazar',
      },
      {
        name: 'Ramu 100-Foot Buddha & Maheshkhali Island',
        description: 'Discover serene hillside wooden monasteries in Ramu or take a speedboat across to historic Adinath Temple hill.',
        timeSlot: '09:00 – 13:00',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Ramu is just 30 minutes from town—easy to fit on your return morning before an afternoon flight.',
        lat: 21.4310,
        lng: 92.1040,
        formattedAddress: 'Ramu Upazila, Cox’s Bazar',
      },
    ],
  },
  {
    key: 'sylhet',
    aliases: /sylhet|সিলেট|jaflong|ratargul|srimangal|bisnakandi/i,
    displayName: 'Sylhet, Bangladesh',
    country: 'Bangladesh',
    airportCode: 'ZYL',
    airportName: 'Osmani International Airport',
    flightFromDhaka: 'Direct 45-min flights daily from Dhaka (DAC) via Biman, US-Bangla & NOVOAIR, or Intercity Train.',
    visaSummary: 'Domestic travel inside Bangladesh — carry valid NID / Passport.',
    weather: '25°C · Misty Green Tea Valleys & Monsoon Rivers',
    halalTip: 'Try Sylheti Shatkora beef curry and seven-layer tea at Panshi, Pach Bhai & Nilkantha Tea Cabin.',
    transitTip: 'Reserve a private Noah/CNG car (~৳4,000/day) for smooth day loops to Ratargul, Jaflong & Lalakhal.',
    center: { lat: 24.8949, lng: 91.8687 },
    packingExtra: ['Water-resistant sandals for river stones', 'Light rain jacket & mosquito repellent', 'Power bank for day excursions'],
    spots: [
      {
        name: 'Ratargul Freshwater Swamp Forest Boat Ride',
        description: 'Glide quietly by hand-paddled wooden boat beneath submerged Koroch canopies and climb the forest watchtower.',
        timeSlot: '08:30 – 11:30',
        category: 'Nature',
        imageUrl: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Start early from Sylhet city (45 mins drive) for calm reflections and birdsong.',
        lat: 25.0124,
        lng: 91.9255,
        formattedAddress: 'Gowainghat, Sylhet',
      },
      {
        name: 'Sada Pathor (Bholaganj) Crystal Riverbed',
        description: 'Experience emerald Himalayan runoff flowing over gleaming white river stones framed by Meghalaya hills.',
        timeSlot: '13:00 – 16:30',
        category: 'Adventure',
        imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Wear strapped river sandals—smooth river pebbles can be slippery.',
        lat: 25.1765,
        lng: 91.7501,
        formattedAddress: 'Bholaganj Zero Point, Companiganj, Sylhet',
      },
      {
        name: 'Jaflong Zero Point, Sangrampunji & Khasia Village',
        description: 'Cross the Dauki River by boat to view cascading hill waterfalls and traditional betel-leaf plantations.',
        timeSlot: '09:00 – 13:30',
        category: 'Nature',
        imageUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Pair Jaflong with emerald-blue Lalakhal Canal on your return afternoon.',
        lat: 25.1634,
        lng: 92.0175,
        formattedAddress: 'Jaflong, Gowainghat, Sylhet',
      },
      {
        name: 'Malnicherra Tea Estate & Hazrat Shah Jalal (R.) Shrine',
        description: 'Stroll the oldest tea garden in the subcontinent and visit Sylhet’s revered spiritual heritage complex.',
        timeSlot: '15:30 – 18:30',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Stop at Panshi or Woondal King Kebab in Zindabazar afterward for authentic Shatkora beef.',
        lat: 24.9388,
        lng: 91.8744,
        formattedAddress: 'Airport Road & Dargah Gate, Sylhet',
      },
      {
        name: 'Lalakhal Turquoise Canal Boat Cruise',
        description: 'Cruise along crystal blue-green river waters winding between lush tea hills near the Jaintia border.',
        timeSlot: '09:30 – 12:30',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Sunlight between 10:00 AM and 1:00 PM brings out the richest turquoise color in the water.',
        lat: 25.1074,
        lng: 92.1773,
        formattedAddress: 'Jaintiapur, Sylhet',
      },
    ],
  },
  {
    key: 'istanbul',
    aliases: /istanbul|turkey|türkiye|cappadocia|ইস্তাম্বুল|তুরস্ক/i,
    displayName: 'Istanbul, Türkiye',
    country: 'Türkiye',
    airportCode: 'IST',
    airportName: 'Istanbul Airport',
    flightFromDhaka: 'Direct 8h 15m flights from Dhaka (DAC) via Turkish Airlines, or 1-stop via Doha/Dubai.',
    visaSummary: 'Türkiye Sticker Visa (or eVisa if holding valid US/UK/Schengen visa) via Dhaka embassy/Reia.',
    weather: '20°C · Crisp Bosphorus Breeze (Best Apr–Jun & Sep–Nov)',
    halalTip: '100% Halal cuisine—don’t miss Sultanahmet Köftecisi, Karaköy Güllüoğlu Baklava, and Bosphorus fish sandwiches.',
    transitTip: 'Load an Istanbulkart for the T1 Tram connecting Sultanahmet, Grand Bazaar, Eminönü & Kabataş.',
    center: { lat: 41.0082, lng: 28.9784 },
    packingExtra: ['Headscarf for historic mosques', 'Comfortable cobblestones shoes', 'Light windbreaker for Bosphorus ferry'],
    spots: [
      {
        name: 'Hagia Sophia & Blue Mosque (Sultanahmet)',
        description: 'Stand between two architectural masterpieces spanning Byzantine and Ottoman empires in the heart of Old Istanbul.',
        timeSlot: '09:00 – 12:00',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Check prayer times before entering Blue Mosque; entry is free and modest attire is required.',
        lat: 41.0086,
        lng: 28.9802,
        formattedAddress: 'Sultan Ahmet, Fatih, Istanbul',
      },
      {
        name: 'Topkapi Palace & Basilica Cistern',
        description: 'Tour the Ottoman sultans’ riverside palace, imperial treasury, and the atmospheric underground Roman water cistern.',
        timeSlot: '13:30 – 16:30',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Book skip-the-line Harem + Topkapi combo tickets to save 45+ minutes in summer queues.',
        lat: 41.0115,
        lng: 28.9833,
        formattedAddress: 'Cankurtaran, 34122 Fatih, Istanbul',
      },
      {
        name: 'Bosphorus Sunset Cruise Between Europe & Asia',
        description: 'Sail past Dolmabahçe Palace, Rumeli Fortress, and waterfront mansions linking two continents.',
        timeSlot: '17:30 – 20:00',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1527838832700-5059252407fa?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Sit on the left side heading north for the closest views of Dolmabahçe & Ortaköy Mosque.',
        lat: 41.0473,
        lng: 29.0268,
        formattedAddress: 'Eminönü / Kabataş Pier, Bosphorus Strait, Istanbul',
      },
      {
        name: 'Grand Bazaar & Egyptian Spice Bazaar',
        description: 'Wander 4,000 vaulted lanes of Turkish lanterns, ceramics, saffron, Turkish delight, and apple tea.',
        timeSlot: '10:00 – 13:30',
        category: 'Shopping',
        imageUrl: 'https://images.unsplash.com/photo-1555529669-e69e788ba9f9?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Grand Bazaar is closed on Sundays; Spice Bazaar stays open daily.',
        lat: 41.0107,
        lng: 28.9681,
        formattedAddress: 'Beyazıt, Fatih, Istanbul',
      },
      {
        name: 'Galata Tower, Istiklal Street & Karaköy Baklava',
        description: 'Take panoramic Golden Horn views from medieval Galata Tower, ride the vintage red tram, and taste fresh pistachio baklava.',
        timeSlot: '15:00 – 19:00',
        category: 'Food',
        imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Visit Karaköy Güllüoğlu for Istanbul’s most celebrated freshly baked baklava.',
        lat: 41.0256,
        lng: 28.9742,
        formattedAddress: 'Bereketzade, Beyoğlu, Istanbul',
      },
      {
        name: 'Balat Colorful Quarter & Kadıköy Asian Side Ferry',
        description: 'Photograph pastel Ottoman hillside houses in Balat before taking a 20-minute ferry to vibrant Asian-side cafes.',
        timeSlot: '10:00 – 15:00',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Public Şehir Hatları ferries cost under ৳100 and offer authentic tea service onboard.',
        lat: 41.0290,
        lng: 28.9491,
        formattedAddress: 'Balat, Fatih & Kadıköy, Istanbul',
      },
    ],
  },
  {
    key: 'kathmandu',
    aliases: /nepal|kathmandu|pokhara|কাঠমান্ডু|নেপাল/i,
    displayName: 'Kathmandu & Pokhara, Nepal',
    country: 'Nepal',
    airportCode: 'KTM',
    airportName: 'Tribhuvan International Airport',
    flightFromDhaka: 'Direct 1h 30m flights daily from Dhaka (DAC) via Biman Bangladesh & Himalaya Airlines.',
    visaSummary: 'FREE Visa on Arrival for SAARC / Bangladeshi citizens (first visit per calendar year, up to 30 days).',
    weather: '20°C · Crisp Himalayan Mountain Air (Best Oct–Apr)',
    halalTip: 'Halal Kashmiri & Nepali biryani restaurants are concentrated near Kashmiri Takiya Mosque & Thamel.',
    transitTip: 'Use Pathao/InDrive in Kathmandu and a 25-minute domestic flight or tourist coach to scenic Pokhara.',
    center: { lat: 27.7172, lng: 85.3240 },
    packingExtra: ['Warm fleece layer for Nagarkot/Sarangkot sunrise', 'Grippy walking shoes', 'Passport photos for VoA desk'],
    spots: [
      {
        name: 'Boudhanath Stupa & Thamel Evening Walk',
        description: 'Circle one of the world’s largest spherical stupas under fluttering prayer flags, then explore Thamel craft lanes.',
        timeSlot: '14:30 – 18:30',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Rooftop cafes around Boudhanath offer serene sunset views over the dome.',
        lat: 27.7215,
        lng: 85.3620,
        formattedAddress: 'Boudha, Kathmandu 44600, Nepal',
      },
      {
        name: 'Swayambhunath Hilltop & Patan Durbar Square',
        description: 'Take panoramic Kathmandu Valley views from the hilltop stupa before touring intricate Newari palace courtyards.',
        timeSlot: '09:00 – 13:30',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Use the western vehicle entrance if traveling with seniors to skip the 365 eastern stairs.',
        lat: 27.7149,
        lng: 85.2903,
        formattedAddress: 'Swayambhu & Patan, Kathmandu Valley',
      },
      {
        name: 'Nagarkot Himalayan Sunrise & Bhaktapur Heritage',
        description: 'Watch golden dawn illuminate the Langtang & Everest ranges, then walk medieval pottery squares in Bhaktapur.',
        timeSlot: '05:30 – 13:00',
        category: 'Nature',
        imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Try Bhaktapur’s famous Juju Dhau (clay-pot sweet yogurt) in Durbar Square.',
        lat: 27.7174,
        lng: 85.5200,
        formattedAddress: 'Nagarkot & Bhaktapur, Nepal',
      },
      {
        name: 'Pokhara Phewa Lake Boating & World Peace Pagoda',
        description: 'Row across mirror-calm Phewa Lake reflecting Machhapuchhre (Fishtail Peak) and hike to the white hilltop pagoda.',
        timeSlot: '10:00 – 16:00',
        category: 'Nature',
        imageUrl: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Catch a 25-minute Buddha Air flight from KTM to Pokhara to save 6 hours of mountain highway.',
        lat: 28.2096,
        lng: 83.9595,
        formattedAddress: 'Lakeside, Pokhara, Nepal',
      },
      {
        name: 'Sarangkot Annapurna Sunrise & Devi’s Falls',
        description: 'Witness glowing pink sunrise over the Annapurna massif before visiting Gupteshwor Cave and Lakeside cafes.',
        timeSlot: '05:30 – 12:30',
        category: 'Adventure',
        imageUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=80',
        aiTip: 'The Annapurna Cable Car takes you cleanly to Sarangkot summit in 9 minutes.',
        lat: 28.2439,
        lng: 83.9486,
        formattedAddress: 'Sarangkot, Pokhara, Nepal',
      },
    ],
  },
  {
    key: 'phuket',
    aliases: /phuket|krabi|phi phi|ফুকেট/i,
    displayName: 'Phuket, Thailand',
    country: 'Thailand',
    airportCode: 'HKT',
    airportName: 'Phuket International Airport',
    flightFromDhaka: '1-stop flights from Dhaka (DAC) via Bangkok or Kuala Lumpur (~5h 30m–7h total).',
    visaSummary: 'Thailand Tourist Visa required for Bangladeshi passports (~5–7 working days).',
    weather: '29°C · Warm Andaman Sea Sunshine (Best Nov–Apr)',
    halalTip: 'Many Halal Thai seafood eateries along Kamala, Bang Tao, Old Phuket Town & Patong Mosque lane.',
    transitTip: 'Use Grab/Bolt or pre-book private airport minivans (~৳2,600) rather than unmetered street taxis.',
    center: { lat: 7.8804, lng: 98.3923 },
    packingExtra: ['Dry bag & water shoes for island boats', 'Reef-safe SPF 50 sunscreen', 'Light cotton evening outfits'],
    spots: [
      {
        name: 'Phi Phi Islands & Maya Bay Speedboat Tour',
        description: 'Cruise emerald Andaman limestone cliffs, swim at Pileh Lagoon, and photograph world-famous Maya Bay.',
        timeSlot: '08:00 – 16:30',
        category: 'Adventure',
        imageUrl: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Choose an early-bird speedboat with Halal buffet lunch included on Phi Phi Don.',
        lat: 7.6780,
        lng: 98.7655,
        formattedAddress: 'Ko Phi Phi Leh & Don, Andaman Sea',
      },
      {
        name: 'Old Phuket Town Sino-Portuguese Lanes',
        description: 'Stroll pastel heritage shophouses along Thalang Road, artisanal coffee bars, and Sunday night street stalls.',
        timeSlot: '15:30 – 19:30',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Try Roti Chaofa and Aroon Po Chana for authentic local Southern Thai flavors.',
        lat: 7.8848,
        lng: 98.3894,
        formattedAddress: 'Thalang Rd, Talat Yai, Mueang Phuket',
      },
      {
        name: 'Promthep Cape Sunset & Kata Noi Beach',
        description: 'Swim in calm sapphire waters at Kata Noi before heading to Thailand’s most dramatic southern sunset headland.',
        timeSlot: '14:00 – 18:45',
        category: 'Nature',
        imageUrl: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Arrive at Promthep Cape by 17:30 for unobstructed coastal headland photos.',
        lat: 7.7622,
        lng: 98.3053,
        formattedAddress: 'Rawai, Mueang Phuket District',
      },
      {
        name: 'Phang Nga Bay & James Bond Island Kayak',
        description: 'Paddle inflatable sea canoes through limestone sea caves and hidden hongs surrounded by karst towers.',
        timeSlot: '08:30 – 16:30',
        category: 'Adventure',
        imageUrl: 'https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Lunch at Koh Panyee (the floating Muslim fishing village) is 100% Halal and unforgettable.',
        lat: 8.2745,
        lng: 98.5012,
        formattedAddress: 'Ao Phang Nga National Park, Thailand',
      },
      {
        name: 'Wat Chalong, Karon Viewpoint & Central Phuket',
        description: 'Enjoy three-bay coastal vistas from Karon Viewpoint and pick up Thai souvenirs before your flight.',
        timeSlot: '10:00 – 14:30',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1563492065599-3520f775eeed?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Central Phuket Floresta offers great indoor dining and tax-free shopping near town.',
        lat: 7.8469,
        lng: 98.3370,
        formattedAddress: 'Chalong & Karon, Phuket',
      },
    ],
  },
  {
    key: 'jeddah',
    aliases: /jeddah|makkah|mecca|madinah|medina|umrah|saudi|উমরাহ|মক্কা|জেদ্দা/i,
    displayName: 'Makkah & Madinah (Umrah), Saudi Arabia',
    country: 'Saudi Arabia',
    airportCode: 'JED',
    airportName: 'King Abdulaziz International Airport',
    flightFromDhaka: 'Direct 7h 00m flights daily from Dhaka (DAC) to Jeddah (JED) / Madinah (MED) via Saudia & Biman.',
    visaSummary: 'Saudi Umrah eVisa processed through authorized Azraq Umrah desk (typically 2–5 days).',
    weather: '28°C · Dry Warm Skies (Pleasant Nov–Feb)',
    halalTip: '100% Halal dining everywhere — Al Baik, Clock Tower food courts, and Pakistani/Bangladeshi eateries near Ibrahim Al Khalil Rd.',
    transitTip: 'Book Haramain High-Speed Railway (300 km/h) between Makkah and Madinah (~2h 15m) for maximum comfort.',
    center: { lat: 21.4225, lng: 39.8262 },
    packingExtra: ['Ihram garments & belt (men)', 'Comfortable cushioned sandals & prayer mat', 'Nusuk app installed for Rawdah permits'],
    spots: [
      {
        name: 'Masjid al-Haram — Umrah Tawaf & Sa’i',
        description: 'Perform Umrah rituals in serenity around the Holy Kaaba and Safa–Marwah inside Masjid al-Haram.',
        timeSlot: '09:00 – 13:00',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Upper floor Mataf walkways are cooler and less crowded during midday for families and seniors.',
        lat: 21.4225,
        lng: 39.8262,
        formattedAddress: 'Al Haram, Makkah 24231, Saudi Arabia',
      },
      {
        name: 'Makkah Ziyarah: Jabal al-Nour, Arafat & Mina',
        description: 'Guided historical tour visiting the Hira Cultural District, Jabal Rahmah at Arafat, and Muzdalifah.',
        timeSlot: '08:00 – 12:30',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Start right after Fajr to explore outdoor Ziyarah sites comfortably before afternoon heat.',
        lat: 21.4575,
        lng: 39.8597,
        formattedAddress: 'Jabal al-Nour & Arafat Corridor, Makkah',
      },
      {
        name: 'Haramain High-Speed Train & Masjid an-Nabawi',
        description: 'Travel smoothly to Madinah al-Munawwarah, check in near the Prophet’s Mosque, and pray under the shaded courtyards.',
        timeSlot: '13:00 – 18:30',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Reserve your Rawdah Sharif slot early on the official Nusuk app before departing Dhaka.',
        lat: 24.4672,
        lng: 39.6111,
        formattedAddress: 'Al Haram, Madinah 42311, Saudi Arabia',
      },
      {
        name: 'Madinah Ziyarah: Masjid Quba, Uhud & Date Market',
        description: 'Pray two rak’ahs at Masjid Quba, visit Mount Uhud Martyrs Plaza, and select fresh Ajwa dates at the central date market.',
        timeSlot: '07:30 – 11:30',
        category: 'Culture',
        imageUrl: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Perform Wudu at your hotel before leaving for Masjid Quba.',
        lat: 24.4393,
        lng: 39.6173,
        formattedAddress: 'Quba & Mount Uhud, Madinah',
      },
      {
        name: 'Historic Al-Balad & Jeddah Red Sea Corniche',
        description: 'Explore UNESCO coral-stone Hijazi architecture in Al-Balad and enjoy breezy Red Sea sunset walks before your flight.',
        timeSlot: '15:00 – 19:00',
        category: 'Sightseeing',
        imageUrl: 'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=900&q=80',
        aiTip: 'Al-Balad comes alive after Asr prayer with traditional coffee houses and Oud boutiques.',
        lat: 21.4858,
        lng: 39.1862,
        formattedAddress: 'Al-Balad & Corniche, Jeddah',
      },
    ],
  },
];

export function matchDestinationKnowledge(query?: string): DestinationKnowledge | null {
  const q = (query || '').trim();
  if (!q) return null;
  return DESTINATION_KNOWLEDGE.find((d) => d.aliases.test(q)) || null;
}

function pickUniquePhoto(category: string, usedUrls: Set<string>, seedIndex: number): string {
  const pool = CATEGORY_PHOTO_POOL[category] || CATEGORY_PHOTO_POOL.Sightseeing;
  for (let i = 0; i < pool.length; i++) {
    const candidate = pool[(seedIndex + i) % pool.length];
    if (!usedUrls.has(candidate)) {
      usedUrls.add(candidate);
      return candidate;
    }
  }
  // Fall back across all category pools so we NEVER repeat an image inside one itinerary
  const allPhotos = Object.values(CATEGORY_PHOTO_POOL).flat();
  for (let i = 0; i < allPhotos.length; i++) {
    const candidate = allPhotos[(seedIndex + i) % allPhotos.length];
    if (!usedUrls.has(candidate)) {
      usedUrls.add(candidate);
      return candidate;
    }
  }
  return allPhotos[seedIndex % allPhotos.length];
}

/**
 * Enriches ANY itinerary (live Gemini or curated) so every stop has:
 * - A unique, non-repeated photo URL
 * - Accurate lat/lng coordinates (for the Interactive Route Map!)
 * - Clean Google Maps search URL & formattedAddress
 */
export function enrichItineraryDays(
  days: any[],
  destination: string
): any[] {
  const knowledge = matchDestinationKnowledge(destination);
  const catalogDest = findDestinationBySlug(destination, ALL_DESTINATIONS);
  const baseLat = knowledge?.center.lat ?? catalogDest?.lat ?? catalogDest?.coordinates?.lat ?? 13.7563;
  const baseLng = knowledge?.center.lng ?? catalogDest?.lng ?? catalogDest?.coordinates?.lng ?? 100.5018;

  const usedImages = new Set<string>();
  let globalSpotIndex = 0;

  return (days || []).map((day: any, dIdx: number) => ({
    ...day,
    dayNumber: dIdx + 1,
    spots: (day.spots || []).map((spot: any, sIdx: number) => {
      const idx = globalSpotIndex++;
      const spotName = (spot.name || `Stop ${sIdx + 1}`).trim();
      const matchedKnown = knowledge?.spots.find(
        (ks) =>
          ks.name.toLowerCase().includes(spotName.toLowerCase()) ||
          spotName.toLowerCase().includes(ks.name.split(' ')[0].toLowerCase())
      );

      let imageUrl = spot.imageUrl && typeof spot.imageUrl === 'string' && spot.imageUrl.startsWith('http')
        ? spot.imageUrl
        : matchedKnown?.imageUrl;

      if (!imageUrl || usedImages.has(imageUrl)) {
        imageUrl = pickUniquePhoto(spot.category || 'Sightseeing', usedImages, idx + dIdx * 3);
      } else {
        usedImages.add(imageUrl);
      }

      // Guarantee unique realistic coordinates per spot so markers never stack on top of each other
      const angle = (idx * 1.15) % (Math.PI * 2);
      const radius = 0.014 + (idx % 4) * 0.011;
      const lat =
        typeof spot.lat === 'number' && Number.isFinite(spot.lat)
          ? spot.lat
          : matchedKnown?.lat ?? Number((baseLat + Math.sin(angle) * radius).toFixed(5));
      const lng =
        typeof spot.lng === 'number' && Number.isFinite(spot.lng)
          ? spot.lng
          : matchedKnown?.lng ?? Number((baseLng + Math.cos(angle) * radius).toFixed(5));

      return {
        ...spot,
        id: spot.id || `spot-${dIdx + 1}-${sIdx + 1}`,
        name: spotName,
        imageUrl,
        lat,
        lng,
        formattedAddress: spot.formattedAddress || matchedKnown?.formattedAddress || `${spotName}, ${destination}`,
        googleMapsUrl:
          spot.googleMapsUrl ||
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${spotName} ${destination}`)}`,
      };
    }),
  }));
}

/**
 * Builds a rich, realistic, non-repetitive day-by-day itinerary with accurate BDT budget
 * and unique photography for EVERY destination (curated hubs + all 108 catalog destinations + any custom city).
 */
export function buildRealisticFallbackItinerary(params: {
  destination: string;
  startDate?: string;
  endDate?: string;
  vibes?: string[];
  travelerCount?: number;
  budgetTier?: BudgetTier;
  targetBudget?: number;
  currency?: string;
  origin?: string;
  notes?: string;
}) {
  const destClean = (params.destination || 'Bangkok, Thailand').trim();
  const originClean = (params.origin || 'Dhaka').trim();
  const vibesList = params.vibes && params.vibes.length > 0 ? params.vibes : ['Culture', 'Food', 'Sightseeing'];
  const pax = Math.max(1, Math.min(20, Math.round(params.travelerCount || 2)));
  const tier: BudgetTier = params.budgetTier || 'economy';
  const currency = params.currency || 'BDT';

  let durationDays = 5;
  if (params.startDate && params.endDate) {
    const diff = 1 + Math.round((Date.parse(params.endDate) - Date.parse(params.startDate)) / 86400000);
    if (Number.isFinite(diff) && diff >= 1 && diff <= 30) {
      durationDays = diff;
    }
  }

  const knowledge = matchDestinationKnowledge(destClean);
  const catalogDest = findDestinationBySlug(destClean, ALL_DESTINATIONS);
  const displayDest = knowledge?.displayName || (catalogDest ? `${catalogDest.name}, ${catalogDest.country}` : destClean);
  const cityShort = displayDest.split(',')[0].trim();

  const { budget, recommendedTotalBDT, budgetAssessment } = buildRealisticTripBudget({
    destination: displayDest,
    durationDays,
    travelerCount: pax,
    tier,
    targetBudgetBDT: params.targetBudget,
    currency,
    rateFromBDT: currency === 'USD' ? 1 / 120 : 1,
  });

  // Build authentic, non-repetitive spot catalog for this destination
  const usedImages = new Set<string>();
  const spotPool: CuratedSpot[] = [];

  if (knowledge) {
    knowledge.spots.forEach((s) => {
      usedImages.add(s.imageUrl);
      spotPool.push({ ...s });
    });
  } else {
    const baseLat = catalogDest?.lat ?? catalogDest?.coordinates?.lat ?? 23.7925;
    const baseLng = catalogDest?.lng ?? catalogDest?.coordinates?.lng ?? 90.4078;
    const rawActivities = catalogDest?.activities?.length
      ? catalogDest.activities
      : ['Historic Old Town', 'Signature Local Culinary Market', 'Waterfront Promenade', 'National Museum & Cultural Quarter', 'Panoramic Viewpoint', 'Artisan Craft Bazaar'];

    const dynamicTemplates: Array<{
      title: string;
      desc: string;
      timeSlot: string;
      category: CuratedSpot['category'];
      tip: string;
    }> = [
      {
        title: `${cityShort} Historic Quarter & Central Landmarks`,
        desc: `Begin with an orientation walk through ${cityShort}’s defining architecture, heritage squares, and iconic photo landmarks.`,
        timeSlot: '09:30 – 12:30',
        category: 'Culture',
        tip: `Start early to enjoy clear morning light and quieter streets around central ${cityShort}.`,
      },
      {
        title: `${rawActivities[0] || `${cityShort} Signature Experience`}`,
        desc: `Experience one of ${cityShort}’s top-rated attractions tailored around ${vibesList[0] || 'local culture'}.`,
        timeSlot: '14:00 – 17:00',
        category: 'Sightseeing',
        tip: `Pre-book entry tickets online where available to skip midday ticket queues.`,
      },
      {
        title: `Authentic ${cityShort} Evening Dining & Night Market`,
        desc: `Sample beloved local dishes, grilled specialties, and regional desserts at ${cityShort}’s liveliest evening food district.`,
        timeSlot: '18:30 – 21:00',
        category: 'Food',
        tip: `Ask your hotel concierge for verified Halal or family-friendly dining recommendations nearby.`,
      },
      {
        title: `${rawActivities[1] || `${cityShort} Scenic Nature & Panorama`}`,
        desc: `Take in ${cityShort}’s natural landscapes, scenic viewpoints, and outdoor trails at an unhurried pace.`,
        timeSlot: '09:00 – 12:30',
        category: 'Nature',
        tip: `Carry bottled water, sunscreen, and a portable power bank for outdoor photography.`,
      },
      {
        title: `${rawActivities[2] || `${cityShort} Cultural Heritage & Museum`}`,
        desc: `Discover local history, traditional arts, and curated galleries celebrating ${catalogDest?.country || cityShort}.`,
        timeSlot: '14:00 – 16:30',
        category: 'Culture',
        tip: `Check weekly museum closing days (commonly Mondays) when ordering your schedule.`,
      },
      {
        title: `${rawActivities[3] || `${cityShort} Sunset Waterfront & Promenade`}`,
        desc: `Unwind along the scenic waterfront or skyline terrace as ${cityShort} illuminates at dusk.`,
        timeSlot: '17:00 – 19:30',
        category: 'Sightseeing',
        tip: `Arrive 30 minutes before sunset to secure the best golden-hour seating.`,
      },
      {
        title: `${cityShort} Artisan Markets & Souvenir District`,
        description: '',
        desc: `Browse handcrafted keepsakes, local spices, textiles, and duty-free gifts before preparing for departure.`,
        timeSlot: '10:00 – 13:00',
        category: 'Shopping',
        tip: `Keep passport and shopping receipts together if tourist VAT refunds apply at the airport.`,
      } as any,
      {
        title: `${cityShort} Day-Trip Excursion & Hidden Neighborhoods`,
        desc: `Venture slightly beyond the center to discover calm local cafes, neighborhood parks, and regional scenery.`,
        timeSlot: '09:30 – 15:00',
        category: 'Adventure',
        tip: `Use official rideshare apps or metered transfers for transparent point-to-point fares.`,
      },
    ];

    dynamicTemplates.forEach((tpl, idx) => {
      const angle = (idx * 0.95) % (Math.PI * 2);
      const radius = 0.015 + (idx % 3) * 0.012;
      const img =
        idx === 0 && catalogDest?.imageUrl && !usedImages.has(catalogDest.imageUrl)
          ? (usedImages.add(catalogDest.imageUrl), catalogDest.imageUrl)
          : pickUniquePhoto(tpl.category, usedImages, idx);

      spotPool.push({
        name: tpl.title,
        description: tpl.desc,
        timeSlot: tpl.timeSlot,
        category: tpl.category,
        imageUrl: img,
        aiTip: tpl.tip,
        lat: Number((baseLat + Math.sin(angle) * radius).toFixed(5)),
        lng: Number((baseLng + Math.cos(angle) * radius).toFixed(5)),
        formattedAddress: `${tpl.title}, ${displayDest}`,
      });
    });
  }

  // Distribute spots cleanly across requested durationDays (2–3 realistic stops per day, never repeating identical days)
  const dayThemes = [
    `Arrival from ${originClean} & ${cityShort} Signature Highlights`,
    `Iconic Landmarks & Cultural Immersion`,
    `Scenic Excursions & Local Experiences`,
    `Neighborhood Gems, Culinary Discovery & Leisure`,
    `Hidden Views, Shopping & Sunset Finale`,
    `Relaxed Exploration & Regional Flavors`,
    `Artisan Markets & Smooth Departure to ${originClean}`,
  ];

  const days: any[] = [];
  let cursor = 0;

  for (let d = 1; d <= durationDays; d++) {
    const remainingDays = durationDays - d + 1;
    const remainingSpots = spotPool.length - cursor;
    let spotsCount = 2;
    if (durationDays <= 3 && remainingSpots >= remainingDays * 2 + 1) {
      spotsCount = 3;
    } else if (d === 1 && durationDays === 1) {
      spotsCount = Math.min(3, spotPool.length);
    }

    const daySpots: CuratedSpot[] = [];
    for (let s = 0; s < spotsCount; s++) {
      if (cursor < spotPool.length) {
        daySpots.push(spotPool[cursor++]);
      } else {
        // For very long trips (8+ days), create distinct curated neighborhood/excursion spots with unique photos
        const extraVibe = vibesList[(d + s) % vibesList.length] || 'Culture';
        const extraIdx = d * 7 + s;
        const angle = (extraIdx * 1.1) % (Math.PI * 2);
        const radius = 0.025 + ((d + s) % 4) * 0.012;
        const baseLat = knowledge?.center.lat ?? catalogDest?.lat ?? 13.7563;
        const baseLng = knowledge?.center.lng ?? catalogDest?.lng ?? 100.5018;
        const extraCat: CuratedSpot['category'] =
          s % 2 === 0 ? (extraVibe.toLowerCase().includes('food') ? 'Food' : 'Nature') : 'Food';
        daySpots.push({
          name:
            s % 2 === 0
              ? `${cityShort} ${extraVibe} District & Day Excursion (Day ${d})`
              : `Curated Local Kitchen & Evening Walk in ${cityShort}`,
          description:
            s % 2 === 0
              ? `Dedicate your morning to exploring ${cityShort}’s scenic outskirts and ${extraVibe.toLowerCase()} highlights at a relaxed pace.`
              : `Enjoy an evening dining experience sampling regional specialties and specialty coffee near your hotel.`,
          timeSlot: s % 2 === 0 ? '09:30 – 13:00' : '17:30 – 20:30',
          category: extraCat,
          imageUrl: pickUniquePhoto(extraCat, usedImages, extraIdx),
          aiTip: knowledge?.halalTip || `Confirm local opening hours and book transfers via official rideshare apps.`,
          lat: Number((baseLat + Math.sin(angle) * radius).toFixed(5)),
          lng: Number((baseLng + Math.cos(angle) * radius).toFixed(5)),
          formattedAddress: `${cityShort} District, ${displayDest}`,
        });
      }
    }

    const isLastDay = d === durationDays && durationDays > 1;
    const theme = isLastDay
      ? `Souvenirs, Leisure & Departure to ${originClean}`
      : dayThemes[(d - 1) % (dayThemes.length - 1)];

    days.push({
      dayNumber: d,
      title: `Day ${d}: ${theme}`,
      summary: isLastDay
        ? `Enjoy a relaxed morning in ${cityShort}, pick up gifts, and allow comfortable buffer time for airport check-in.`
        : `Thoughtfully paced ${vibesList.slice(0, 2).join(' & ').toLowerCase()} day across ${daySpots.map((x) => x.name.split('&')[0].trim()).join(' and ')}.`,
      spots: daySpots.map((sp, idx) => ({
        ...sp,
        id: `day${d}-spot${idx + 1}`,
        googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${sp.name} ${displayDest}`)}`,
      })),
      aiInsight:
        d === 1
          ? knowledge?.transitTip || `Keep your hotel address saved offline and confirm airport transfer timing in ${cityShort}.`
          : d === 2 && knowledge?.halalTip
          ? knowledge.halalTip
          : `Group nearby stops in ${cityShort} together to minimize transit time and enjoy unhurried meals.`,
    });
  }

  const budgetNote =
    params.targetBudget && budgetAssessment === 'tight'
      ? ` Note: Your ৳${params.targetBudget.toLocaleString('en-IN')} total limit is tighter than the typical ৳${recommendedTotalBDT.toLocaleString('en-IN')} market estimate for ${pax} traveler(s) — consider booking flights early and selecting value 3★ stays.`
      : '';

  const tierTitle =
    tier === 'backpacker' ? 'Value' : tier === 'luxury' ? 'Luxury' : tier === 'moderate' ? 'Comfort' : 'Curated';

  return {
    title: `${durationDays}-Day ${cityShort} ${tierTitle} Itinerary`,
    destination: displayDest,
    durationDays,
    weatherSummary: knowledge?.weather || '24°C – 29°C · Seasonal Travel Guide',
    aiSummary: `Tailored ${durationDays}-day ${displayDest} plan departing ${originClean} for ${pax} traveler(s), focusing on ${vibesList.join(', ')}.${params.notes ? ` Preferences noted: ${params.notes}.` : ''} ${knowledge?.flightFromDhaka || ''}${budgetNote}`.trim(),
    days,
    packingList: [
      {
        category: 'Travel Documents & Money',
        items: [
          'Passport valid 6+ months & printed flight e-tickets',
          knowledge?.visaSummary || 'Visa approval / hotel vouchers & travel insurance',
          'Endorsed international card + local currency cash',
          'Power bank & universal travel plug adapter',
        ],
      },
      {
        category: `${cityShort} Essentials`,
        items: knowledge?.packingExtra || [
          'Breathable cotton apparel & comfortable walking shoes',
          'Light layer for AC lounges and evening breeze',
          'Sunscreen SPF 50+, sunglasses & refillable bottle',
        ],
      },
    ],
    budget,
  };
}

interface BilingualAirportEntry {
  code: string;
  city: string;
  bnCity: string;
  country: string;
  name: string;
  isDomestic?: boolean;
  flightTime?: string;
  airlines?: string;
  pattern: RegExp;
}

const BILINGUAL_AIRPORTS: BilingualAirportEntry[] = [
  // All 8 Bangladesh Domestic Airports (English + Bangla including possessive forms like রাজশাহীর, ঢাকার)
  { code: 'DAC', city: 'Dhaka', bnCity: 'ঢাকা', country: 'Bangladesh', name: 'Hazrat Shahjalal International Airport', isDomestic: true, pattern: /\bdhaka\b|\bdac\b|ঢাকা/i },
  { code: 'RJH', city: 'Rajshahi', bnCity: 'রাজশাহী', country: 'Bangladesh', name: 'Shah Makhdum Airport', isDomestic: true, flightTime: '45–55 mins', airlines: 'Biman Bangladesh, US-Bangla & NOVOAIR', pattern: /\brajshahi\b|\brjh\b|রাজশাহী|রাজশাহি/i },
  { code: 'CGP', city: 'Chattogram', bnCity: 'চট্টগ্রাম', country: 'Bangladesh', name: 'Shah Amanat International Airport', isDomestic: true, flightTime: '45–55 mins', airlines: 'Biman Bangladesh, US-Bangla, NOVOAIR & Air Astra', pattern: /\bchattogram\b|\bchittagong\b|\bcgp\b|চট্টগ্রাম|চিটাগাং|চিটাগং/i },
  { code: 'ZYL', city: 'Sylhet', bnCity: 'সিলেট', country: 'Bangladesh', name: 'Osmani International Airport', isDomestic: true, flightTime: '45 mins', airlines: 'Biman Bangladesh, US-Bangla & NOVOAIR', pattern: /\bsylhet\b|\bzyl\b|সিলেট/i },
  { code: 'CXB', city: "Cox's Bazar", bnCity: 'কক্সবাজার', country: 'Bangladesh', name: "Cox's Bazar Airport", isDomestic: true, flightTime: '55–65 mins', airlines: 'Biman Bangladesh, US-Bangla, NOVOAIR & Air Astra', pattern: /\bcox'?s?\s*bazar\b|\bcxb\b|কক্সবাজার/i },
  { code: 'JSR', city: 'Jashore', bnCity: 'যশোর', country: 'Bangladesh', name: 'Jashore Airport', isDomestic: true, flightTime: '45 mins', airlines: 'Biman Bangladesh, US-Bangla & NOVOAIR', pattern: /\bjashore\b|\bjessore\b|\bjsr\b|যশোর/i },
  { code: 'SPD', city: 'Saidpur', bnCity: 'সৈয়দপুর', country: 'Bangladesh', name: 'Saidpur Airport', isDomestic: true, flightTime: '55 mins', airlines: 'Biman Bangladesh, US-Bangla, NOVOAIR & Air Astra', pattern: /\bsaidpur\b|\bspd\b|সৈয়দপুর|সৈয়দপুর|রংপুর/i },
  { code: 'BZL', city: 'Barishal', bnCity: 'বরিশাল', country: 'Bangladesh', name: 'Barishal Airport', isDomestic: true, flightTime: '40 mins', airlines: 'Biman Bangladesh & US-Bangla', pattern: /\bbarishal\b|\bbarisal\b|\bbzl\b|বরিশাল/i },

  // Regional & International Hubs
  { code: 'CCU', city: 'Kolkata', bnCity: 'কলকাতা', country: 'India', name: 'Netaji Subhash Chandra Bose International Airport', flightTime: '55 mins', airlines: 'Biman, US-Bangla & IndiGo', pattern: /\bkolkata\b|\bcalcutta\b|\bccu\b|কলকাতা/i },
  { code: 'DEL', city: 'Delhi', bnCity: 'দিল্লি', country: 'India', name: 'Indira Gandhi International Airport', flightTime: '2h 30m', airlines: 'Biman, Air India & Vistara', pattern: /\bdelhi\b|\bdel\b|দিল্লি/i },
  { code: 'MAA', city: 'Chennai', bnCity: 'চেন্নাই', country: 'India', name: 'Chennai International Airport', flightTime: '2h 40m', airlines: 'US-Bangla & IndiGo', pattern: /\bchennai\b|\bmaa\b|চেন্নাই/i },
  { code: 'BOM', city: 'Mumbai', bnCity: 'মুম্বাই', country: 'India', name: 'Chhatrapati Shivaji Maharaj International Airport', flightTime: '3h 15m', airlines: 'IndiGo & Air India', pattern: /\bmumbai\b|\bbom\b|মুম্বাই/i },
  { code: 'BKK', city: 'Bangkok', bnCity: 'ব্যাংকক', country: 'Thailand', name: 'Suvarnabhumi Airport', flightTime: '2h 30m', airlines: 'Thai Airways, Biman & US-Bangla', pattern: /\bbangkok\b|\bthailand\b|\bbkk\b|ব্যাংকক|থাইল্যান্ড/i },
  { code: 'HKT', city: 'Phuket', bnCity: 'ফুকেট', country: 'Thailand', name: 'Phuket International Airport', flightTime: '5h 30m (1-stop)', airlines: 'Thai Airways & AirAsia', pattern: /\bphuket\b|\bhkt\b|ফুকেট/i },
  { code: 'KUL', city: 'Kuala Lumpur', bnCity: 'কুয়ালালামপুর', country: 'Malaysia', name: 'Kuala Lumpur International Airport', flightTime: '4h 00m', airlines: 'Malaysia Airlines, Batik Air, Biman & US-Bangla', pattern: /\bkuala\s*lumpur\b|\bmalaysia\b|\bkul\b|কুয়ালালামপুর|কুয়ালালামপুর|মালয়েশিয়া|মালয়েশিয়া/i },
  { code: 'SIN', city: 'Singapore', bnCity: 'সিঙ্গাপুর', country: 'Singapore', name: 'Singapore Changi Airport', flightTime: '4h 15m', airlines: 'Singapore Airlines, Biman & US-Bangla', pattern: /\bsingapore\b|\bsin\b|সিঙ্গাপুর/i },
  { code: 'MLE', city: 'Malé', bnCity: 'মালদ্বীপ', country: 'Maldives', name: 'Velana International Airport', flightTime: '4h 00m', airlines: 'US-Bangla & Maldivian', pattern: /\bmaldives\b|\bmale\b|\bmle\b|মালদ্বীপ/i },
  { code: 'DPS', city: 'Bali', bnCity: 'বালি', country: 'Indonesia', name: 'Ngurah Rai International Airport', flightTime: '8h 30m (1-stop)', airlines: 'Malaysia Airlines & Singapore Airlines', pattern: /\bbali\b|\bindonesia\b|\bdps\b|বালি|ইন্দোনেশিয়া|ইন্দোনেশিয়া/i },
  { code: 'KTM', city: 'Kathmandu', bnCity: 'কাঠমান্ডু', country: 'Nepal', name: 'Tribhuvan International Airport', flightTime: '1h 30m', airlines: 'Biman Bangladesh & Himalaya Airlines', pattern: /\bkathmandu\b|\bnepal\b|\bktm\b|কাঠমান্ডু|নেপাল/i },
  { code: 'CMB', city: 'Colombo', bnCity: 'কলম্বো', country: 'Sri Lanka', name: 'Bandaranaike International Airport', flightTime: '3h 30m', airlines: 'SriLankan Airlines', pattern: /\bcolombo\b|\bsri\s*lanka\b|\bcmb\b|কলম্বো|শ্রীলঙ্কা/i },
  { code: 'DXB', city: 'Dubai', bnCity: 'দুবাই', country: 'United Arab Emirates', name: 'Dubai International Airport', flightTime: '4h 45m', airlines: 'Emirates, flydubai, Biman & US-Bangla', pattern: /\bdubai\b|\buae\b|\bdxb\b|দুবাই/i },
  { code: 'AUH', city: 'Abu Dhabi', bnCity: 'আবুধাবি', country: 'United Arab Emirates', name: 'Zayed International Airport', flightTime: '5h 00m', airlines: 'Etihad Airways, Air Arabia & US-Bangla', pattern: /\babu\s*dhabi\b|\bauh\b|আবুধাবি/i },
  { code: 'SHJ', city: 'Sharjah', bnCity: 'শারজাহ', country: 'United Arab Emirates', name: 'Sharjah International Airport', flightTime: '4h 55m', airlines: 'Air Arabia & US-Bangla', pattern: /\bsharjah\b|\bshj\b|শারজাহ/i },
  { code: 'DOH', city: 'Doha', bnCity: 'দোহা', country: 'Qatar', name: 'Hamad International Airport', flightTime: '5h 15m', airlines: 'Qatar Airways, Biman & US-Bangla', pattern: /\bdoha\b|\bqatar\b|\bdoh\b|দোহা|কাতার/i },
  { code: 'JED', city: 'Jeddah', bnCity: 'জেদ্দা', country: 'Saudi Arabia', name: 'King Abdulaziz International Airport', flightTime: '7h 00m', airlines: 'Saudia & Biman Bangladesh', pattern: /\bjeddah\b|\bmakkah\b|\bmecca\b|\bumrah\b|\bjed\b|জেদ্দা|মক্কা|উমরাহ/i },
  { code: 'MED', city: 'Madinah', bnCity: 'মদিনা', country: 'Saudi Arabia', name: 'Prince Mohammad Bin Abdulaziz Airport', flightTime: '7h 00m', airlines: 'Saudia & Biman Bangladesh', pattern: /\bmadinah\b|\bmedina\b|\bmed\b|মদিনা/i },
  { code: 'RUH', city: 'Riyadh', bnCity: 'রিয়াদ', country: 'Saudi Arabia', name: 'King Khalid International Airport', flightTime: '6h 15m', airlines: 'Saudia, Biman & flynas', pattern: /\briyadh\b|\bsaudi\b|\bruh\b|রিয়াদ|রিয়াদ|সৌদি/i },
  { code: 'DMM', city: 'Dammam', bnCity: 'দাম্মাম', country: 'Saudi Arabia', name: 'King Fahd International Airport', flightTime: '5h 50m', airlines: 'Biman & Saudia', pattern: /\bdammam\b|\bdmm\b|দাম্মাম/i },
  { code: 'MCT', city: 'Muscat', bnCity: 'মাস্কাট', country: 'Oman', name: 'Muscat International Airport', flightTime: '4h 40m', airlines: 'SalamAir, Oman Air & Biman', pattern: /\bmuscat\b|\boman\b|\bmct\b|মাস্কাট|ওমান/i },
  { code: 'KWI', city: 'Kuwait City', bnCity: 'কুয়েত', country: 'Kuwait', name: 'Kuwait International Airport', flightTime: '5h 50m', airlines: 'Kuwait Airways, Jazeera & Biman', pattern: /\bkuwait\b|\bkwi\b|কুয়েত|কুয়েত/i },
  { code: 'IST', city: 'Istanbul', bnCity: 'ইস্তাম্বুল', country: 'Türkiye', name: 'Istanbul Airport', flightTime: '8h 15m', airlines: 'Turkish Airlines', pattern: /\bistanbul\b|\bturkey\b|\btürkiye\b|\bist\b|ইস্তাম্বুল|তুরস্ক/i },
  { code: 'NRT', city: 'Tokyo', bnCity: 'টোকিও', country: 'Japan', name: 'Narita International Airport', flightTime: '7h 00m', airlines: 'Biman Bangladesh & Singapore Airlines', pattern: /\btokyo\b|\bjapan\b|\bnrt\b|\bhnd\b|টোকিও|জাপান/i },
  { code: 'KIX', city: 'Kyoto / Osaka', bnCity: 'কিয়োটো', country: 'Japan', name: 'Kansai International Airport', flightTime: '10h (1-stop)', airlines: 'Singapore Airlines & Thai Airways', pattern: /\bkyoto\b|\bosaka\b|\bkix\b|কিয়োটো|কিয়োটো/i },
  { code: 'ICN', city: 'Seoul', bnCity: 'সিউল', country: 'South Korea', name: 'Incheon International Airport', flightTime: '8h (1-stop)', airlines: 'Korean Air & Singapore Airlines', pattern: /\bseoul\b|\bkorea\b|\bicn\b|সিউল|কোরিয়া|কোরিয়া/i },
  { code: 'CAN', city: 'Guangzhou', bnCity: 'গুয়াংজু', country: 'China', name: 'Guangzhou Baiyun International Airport', flightTime: '3h 40m', airlines: 'China Southern, Biman & US-Bangla', pattern: /\bguangzhou\b|\bchina\b|\bcan\b|গুয়াংজু|চীন|চায়না/i },
  { code: 'HAN', city: 'Hanoi', bnCity: 'হ্যানয়', country: 'Vietnam', name: 'Noi Bai International Airport', flightTime: '5h 30m (1-stop)', airlines: 'Thai Airways & Malaysia Airlines', pattern: /\bhanoi\b|\bvietnam\b|\bhan\b|ভিয়েতনাম|হ্যানয়/i },
  { code: 'LHR', city: 'London', bnCity: 'লন্ডন', country: 'United Kingdom', name: 'London Heathrow Airport', flightTime: '10h 45m', airlines: 'Biman Bangladesh, Emirates & Qatar Airways', pattern: /\blondon\b|\buk\b|\blhr\b|লন্ডন/i },
  { code: 'JFK', city: 'New York', bnCity: 'নিউইয়র্ক', country: 'United States', name: 'John F. Kennedy International Airport', flightTime: '18h (1-stop)', airlines: 'Qatar Airways, Emirates & Turkish Airlines', pattern: /\bnew\s*york\b|\busa\b|\bjfk\b|নিউইয়র্ক|আমেরিকা/i },
  { code: 'YYZ', city: 'Toronto', bnCity: 'টরন্টো', country: 'Canada', name: 'Toronto Pearson International Airport', flightTime: '16h 30m', airlines: 'Biman Bangladesh, Emirates & Qatar Airways', pattern: /\btoronto\b|\bcanada\b|\byyz\b|টরন্টো|কানাডা/i },
  { code: 'SYD', city: 'Sydney', bnCity: 'সিডনি', country: 'Australia', name: 'Sydney Airport', flightTime: '13h (1-stop)', airlines: 'Singapore Airlines & Malaysia Airlines', pattern: /\bsydney\b|\baustralia\b|\bsyd\b|সিডনি|অস্ট্রেলিয়া/i },
];

export function extractOriginDestinationRoute(rawText: string): {
  origin: BilingualAirportEntry;
  destination: BilingualAirportEntry | null;
  hasExplicitRoute: boolean;
} {
  const dhaka = BILINGUAL_AIRPORTS[0];
  const matches: Array<{ airport: BilingualAirportEntry; index: number }> = [];

  for (const airport of BILINGUAL_AIRPORTS) {
    const m = airport.pattern.exec(rawText);
    if (m) {
      matches.push({ airport, index: m.index });
    }
  }

  matches.sort((a, b) => a.index - b.index);

  // Deduplicate by airport code
  const ordered: BilingualAirportEntry[] = [];
  for (const item of matches) {
    if (!ordered.some((a) => a.code === item.airport.code)) {
      ordered.push(item.airport);
    }
  }

  if (ordered.length >= 2) {
    return {
      origin: ordered[0],
      destination: ordered[1],
      hasExplicitRoute: true,
    };
  }

  if (ordered.length === 1) {
    if (ordered[0].code === 'DAC') {
      return { origin: dhaka, destination: null, hasExplicitRoute: false };
    }
    return {
      origin: dhaka,
      destination: ordered[0],
      hasExplicitRoute: true,
    };
  }

  return { origin: dhaka, destination: null, hasExplicitRoute: false };
}

/**
 * Intelligent bilingual-capable travel concierge reply when live Gemini API is unavailable.
 */
export function buildSmartConciergeReply(message: string): {
  response: string;
  suggestedAction?: {
    type: 'plan' | 'flight' | 'visa';
    label: string;
    destination?: string;
    country?: string;
  };
} {
  const q = message.trim();
  const lower = q.toLowerCase();
  const isBangla = /[\u0980-\u09FF]/.test(q);
  const knowledge = matchDestinationKnowledge(q);
  const route = extractOriginDestinationRoute(q);

  // Check user intent
  const asksVisa = /visa|ভিসা|embassy|passport|bank statement|solvency|স্টুডেন্ট/i.test(q);
  const asksBudget = /budget|cost|price|koto|taka|bdt|খরচ|বাজেট|কত টাকা/i.test(q);
  const asksFlight = /flight|ticket|air|fly|ফ্লাইট|টিকেট|টিকিট|বিমান/i.test(q);

  // Exact route flight query (handles Dhaka → Rajshahi, Chattogram → Dubai, Rajshahi → Dhaka, etc.!)
  if (asksFlight && route.destination) {
    const o = route.origin;
    const d = route.destination;
    const isDomesticPair = Boolean(o.isDomestic && d.isDomestic);
    return {
      response: isBangla
        ? `**${o.bnCity} (${o.code}) → ${d.bnCity} (${d.code}) ফ্লাইট রুট রেডি**\n\n` +
          `• **রুট**: ${o.name} → ${d.name}\n` +
          (d.flightTime ? `• **সময়কাল**: প্রায় ${d.flightTime}\n` : '') +
          (d.airlines ? `• **জনপ্রিয় এয়ারলাইনস**: ${d.airlines}\n` : '') +
          (isDomesticPair ? `• **ডোমেস্টিক টিপস**: বৈধ NID বা পাসপোর্ট সাথে রাখুন এবং ফ্লাইটের ১ ঘণ্টা আগে এয়ারপোর্টে পৌঁছান।` : `• **টিপস**: সেরা ভাড়ার জন্য লাইভ সার্চে তারিখ মিলিয়ে দেখুন।`)
        : `**${o.city} (${o.code}) → ${d.city} (${d.code}) Flights Ready**\n\n` +
          `• **Route**: ${o.name} → ${d.name}\n` +
          (d.flightTime ? `• **Flight Time**: ~${d.flightTime}\n` : '') +
          (d.airlines ? `• **Popular Airlines**: ${d.airlines}\n` : '') +
          `• Tap below to compare live BDT fares immediately.`,
      suggestedAction: {
        type: 'flight',
        label: isBangla
          ? `${o.bnCity} (${o.code}) → ${d.bnCity} (${d.code}) ফ্লাইট দেখুন`
          : `Search ${o.code} → ${d.code} Flights`,
        destination: `${d.city}, ${d.country}`,
      },
    };
  }

  if (knowledge) {
    const est2Pax5Days = buildRealisticTripBudget({
      destination: knowledge.displayName,
      durationDays: 5,
      travelerCount: 2,
      tier: 'economy',
    });
    const perPax = Math.round(est2Pax5Days.recommendedTotalBDT / 2);
    const topSpots = knowledge.spots.slice(0, 4).map((s) => s.name).join(', ');

    if (isBangla) {
      return {
        response:
          `**${knowledge.displayName}** ভ্রমণের জন্য Azraq AI কনসিয়ার্জ গাইড:\n\n` +
          `• **ঢাকা থেকে ফ্লাইট**: ${knowledge.flightFromDhaka}\n` +
          `• **আনুমানিক বাজেট (৫ দিন)**: জনপ্রতি প্রায় **৳${perPax.toLocaleString('en-IN')}** (২ জনের মোট ~৳${est2Pax5Days.recommendedTotalBDT.toLocaleString('en-IN')}, ফ্লাইট+হোটেল+খাবারসহ)।\n` +
          `• **ভিসা তথ্য**: ${knowledge.visaSummary}\n` +
          `• **সেরা দর্শনীয় স্থান**: ${topSpots}\n` +
          `• **হালাল খাবার ও লোকাল টিপস**: ${knowledge.halalTip}`,
        suggestedAction: asksFlight
          ? { type: 'flight', label: `Search DAC → ${knowledge.airportCode} Flights`, destination: knowledge.displayName }
          : asksVisa
          ? { type: 'visa', label: `Open ${knowledge.country} Visa Checklist`, country: knowledge.country }
          : { type: 'plan', label: `Build 5-Day ${knowledge.displayName.split(',')[0]} Plan`, destination: knowledge.displayName },
      };
    }

    return {
      response:
        `**${knowledge.displayName} — Azraq Concierge Guide**\n\n` +
        `• **Flights from Dhaka**: ${knowledge.flightFromDhaka}\n` +
        `• **Realistic 5-Day Budget**: ~**৳${perPax.toLocaleString('en-IN')}** per person (~৳${est2Pax5Days.recommendedTotalBDT.toLocaleString('en-IN')} for 2 travelers sharing a 3★ room, including flights & meals).\n` +
        `• **Visa**: ${knowledge.visaSummary}\n` +
        `• **Must-Visit Highlights**: ${topSpots}.\n` +
        `• **Dining & Transit Tip**: ${knowledge.halalTip} ${knowledge.transitTip}`,
      suggestedAction: asksFlight
        ? { type: 'flight', label: `Search DAC → ${knowledge.airportCode} Flights`, destination: knowledge.displayName }
        : asksVisa
        ? { type: 'visa', label: `Check ${knowledge.country} Visa Guide`, country: knowledge.country }
        : { type: 'plan', label: `Generate 5-Day ${knowledge.displayName.split(',')[0]} Plan`, destination: knowledge.displayName },
    };
  }

  if (asksVisa) {
    const matchedVisa = CANONICAL_COUNTRY_VISAS.find((v) => lower.includes(v.country.toLowerCase()));
    if (matchedVisa) {
      return {
        response:
          `**${matchedVisa.country} Tourist Visa Guide (from Dhaka)**\n\n` +
          `• **Category**: ${matchedVisa.primaryCategory.name} (${matchedVisa.primaryCategory.entryType})\n` +
          `• **Processing Time**: ${matchedVisa.primaryCategory.processingTime}\n` +
          `• **Estimated Fee**: ${matchedVisa.primaryCategory.totalEstimatedBDT}\n` +
          `• **Core Documents**: 6+ month valid passport, 2 biometric photos, 6-month bank statement & solvency certificate, NOC / Trade License.`,
        suggestedAction: { type: 'visa', label: `View Full ${matchedVisa.country} Checklist`, country: matchedVisa.country },
      };
    }
    return {
      response: isBangla
        ? `**বাংলাদেশি পাসপোর্টের জন্য ভিসা সহায়তা (Azraq Visa Desk)**\n\n` +
          `• **ভিসা ফ্রি / অন অ্যারাইভাল**: মালদ্বীপ (৩০ দিন ফ্রি), নেপাল (SAARC ফ্রি), ইন্দোনেশিয়া/বালি (VoA)।\n` +
          `• **দ্রুত eVisa**: দুবাই/UAE (২–৪ দিন), মালয়েশিয়া (৩–৫ দিন), সিঙ্গাপুর (৪–৬ দিন)।\n` +
          `• **সাধারণ কাগজপত্র**: ৬+ মাস মেয়াদি পাসপোর্ট, ছবি, ৬ মাসের ব্যাংক স্টেটমেন্ট ও সলভেন্সি, NOC বা ট্রেড লাইসেন্স।`
        : `**Azraq Dhaka Visa Desk — Quick Overview**\n\n` +
          `• **Visa-Free / On Arrival**: Maldives (30 days free), Nepal (SAARC free), Indonesia/Bali (VoA).\n` +
          `• **Fast eVisa**: Dubai/UAE (2–4 days), Malaysia (3–5 days), Singapore (4–6 days), Thailand (5–7 days).\n` +
          `• **Standard Documents**: 6+ month passport, 2 biometric photos, 6-month bank statement & solvency, NOC or Trade License.`,
      suggestedAction: { type: 'visa', label: 'Open Visa Center' },
    };
  }

  if (asksBudget) {
    return {
      response: isBangla
        ? `**ঢাকা থেকে ৫ দিনের জনপ্রিয় ট্রিপ বাজেট (জনপ্রতি আনুমানিক)**\n\n` +
          `• **কক্সবাজার / সিলেট (ডোমেস্টিক)**: ৳১৬,০০০ – ৳২৮,০০০\n` +
          `• **নেপাল (কাঠমান্ডু-পোখারা)**: ৳৪৮,০০০ – ৳৬৫,০০০\n` +
          `• **ব্যাংকক / মালয়েশিয়া**: ৳৬৫,০০০ – ৳৮৮,০০০\n` +
          `• **বালি / মালদ্বীপ / সিঙ্গাপুর**: ৳৮৫,০০০ – ৳১,২০,০০০\n` +
          `• **দুবাই / জাপান / তুরস্ক**: ৳১,১৫,০০০ – ৳১,৭৫,০০০\n\nকোন শহর ও কতজনের জন্য প্ল্যান করতে চান বলুন, আমি পুরো ব্রেকডাউন বানিয়ে দিচ্ছি!`
        : `**Realistic 5-Day Trip Budgets from Dhaka (per person, 2 travelers sharing)**\n\n` +
          `• **Cox's Bazar / Sylhet**: ৳16,000 – ৳28,000\n` +
          `• **Nepal (Kathmandu & Pokhara)**: ৳48,000 – ৳65,000\n` +
          `• **Bangkok / Kuala Lumpur**: ৳65,000 – ৳88,000\n` +
          `• **Bali / Maldives / Singapore**: ৳85,000 – ৳1,20,000\n` +
          `• **Dubai / Japan / Istanbul**: ৳1,15,000 – ৳1,75,000\n\nTell me your destination, days, and group size to build an exact day-by-day plan!`,
      suggestedAction: { type: 'plan', label: 'Open AI Trip Planner', destination: 'Bangkok, Thailand' },
    };
  }

  if (asksFlight) {
    return {
      response: isBangla
        ? `**ঢাকা (DAC) থেকে ফ্লাইট সার্চ টিপস**\n\n` +
          `• **সরাসরি ফ্লাইট**: ব্যাংকক (২.৫ ঘণ্টা), কুয়ালালামপুর (৪ ঘণ্টা), সিঙ্গাপুর (৪.২ ঘণ্টা), মালদ্বীপ (৪ ঘণ্টা), দুবাই (৪.৭ ঘণ্টা), কাঠমান্ডু (১.৫ ঘণ্টা)।\n` +
          `• সেরা ভাড়া পেতে ভ্রমণের অন্তত ২১–৩০ দিন আগে রাউন্ড-ট্রিপ সার্চ করুন।\n\nআপনার গন্তব্য ও তারিখ বলুন—আমি সরাসরি লাইভ ফ্লাইট সার্চ খুলে দিচ্ছি!`
        : `**Flights from Dhaka (DAC) — Quick Guide**\n\n` +
          `• **Non-stop routes**: Bangkok (2h 30m), Kathmandu (1h 30m), Kuala Lumpur (4h), Maldives (4h), Singapore (4h 15m), Dubai (4h 45m), Istanbul (8h 15m).\n` +
          `• Booking 3–4 weeks ahead typically saves 15–25% on round-trip fares.\n\nTell me your destination and dates, and I can launch a live BDT flight search!`,
      suggestedAction: { type: 'flight', label: 'Search Flights from Dhaka', destination: 'Bangkok, Thailand' },
    };
  }

  return {
    response: isBangla
      ? `আসসালামু আলাইকুম! আমি **Azraq AI ট্রাভেল অ্যাসিস্ট্যান্ট**। আমি আপনাকে সাহায্য করতে পারি:\n\n` +
        `• **কাস্টম ট্রিপ প্ল্যান**: যেকোনো দেশ বা শহরের দিনভিত্তিক রিয়েল আইটিনারারি ও BDT বাজেট।\n` +
        `• **লাইভ ফ্লাইট সার্চ**: ঢাকা (DAC) থেকে সেরা ফ্লাইট রুট ও ভাড়া।\n` +
        `• **ভিসা গাইড**: ট্যুরিস্ট ও স্টুডেন্ট ভিসার কাগজপত্র ও ফি।\n\nউদাহরণ হিসেবে বলুন: *"৫ দিনের দুবাই ট্রিপ প্ল্যান দাও"* অথবা *"ব্যাংকক যেতে কত খরচ?"*`
      : `Hello! I'm your **Azraq AI Travel Assistant**. Ask me anything about:\n\n` +
        `• **Custom Day-by-Day Itineraries** with realistic BDT budgets & Halal dining\n` +
        `• **Flights from Dhaka (DAC)** across Asia, the Middle East & domestic Bangladesh\n` +
        `• **Tourist & Student Visa Requirements** for Bangladeshi passports\n\nTry asking: *"5-day Bali trip for 2 people under 1.8 lakh BDT"* or *"How much does a Dubai trip cost from Dhaka?"*`,
    suggestedAction: { type: 'plan', label: 'Try 5-Day Bali Plan', destination: 'Bali, Indonesia' },
  };
}

/**
 * Bilingual (English + Bangla) smart parser for voice & text trip/flight requests.
 */
export function parseVoiceTripSmart(rawInput: string) {
  // Normalize Bangla numerals to ASCII digits
  const bnDigits = '০১২৩৪৫৬৭৮৯';
  const normalized = (rawInput || '').replace(/[০-৯]/g, (ch) => String(bnDigits.indexOf(ch)));
  const cleanText = normalized.trim();
  const lower = cleanText.toLowerCase();

  const defaultStart = tripDate(14);
  let durationDays = 5;
  const daysMatch = cleanText.match(/(\d+)\s*(?:day|days|night|nights|d\b|দিন|দিনের|রাত)/i);
  if (daysMatch) {
    durationDays = Math.max(1, Math.min(21, parseInt(daysMatch[1], 10)));
  }

  const route = extractOriginDestinationRoute(cleanText);
  const knowledge = matchDestinationKnowledge(route.destination ? route.destination.city : cleanText);

  const originEntry = route.origin;
  const destEntry = route.destination;

  let destCity = destEntry?.city || (knowledge ? knowledge.displayName.split(',')[0].trim() : 'Bangkok');
  let destCountry = destEntry?.country || (knowledge ? knowledge.country : 'Thailand');
  let destCode = destEntry?.code || (knowledge ? knowledge.airportCode : 'BKK');
  let destAirportName = destEntry?.name || (knowledge ? knowledge.airportName : 'Suvarnabhumi Airport');

  let adults = 2;
  let children = 0;
  const adultMatch = cleanText.match(/(\d+)\s*(?:adult|adults|people|passengers|person|pax|জন|জনের|মানুষ)/i);
  if (adultMatch) {
    adults = Math.max(1, Math.min(20, parseInt(adultMatch[1], 10)));
  } else if (/solo|myself|alone|একা/i.test(cleanText)) {
    adults = 1;
  } else if (/couple|honeymoon|wife|husband|দম্পতি|হানিমুন/i.test(cleanText)) {
    adults = 2;
  } else if (/family|পরিবার/i.test(cleanText)) {
    adults = 4;
  }

  const childMatch = cleanText.match(/(\d+)\s*(?:child|children|kid|kids|বাচ্চা)/i);
  if (childMatch) {
    children = Math.min(10, parseInt(childMatch[1], 10));
  }

  // Parse optional budget in BDT (e.g., "1.5 lakh", "80k", "120000", "১ লাখ")
  let parsedBudgetBDT: number | undefined;
  const lakhMatch = cleanText.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac|লাখ)/i);
  const kMatch = cleanText.match(/(\d+(?:\.\d+)?)\s*(?:k\b|thousand|হাজার)/i);
  const rawBdtMatch = cleanText.match(/(?:৳|bdt|tk|taka)?\s*(\d{5,7})\s*(?:bdt|tk|taka|টাকা)?/i);
  if (lakhMatch) {
    parsedBudgetBDT = Math.round(parseFloat(lakhMatch[1]) * 100000);
  } else if (kMatch) {
    parsedBudgetBDT = Math.round(parseFloat(kMatch[1]) * 1000);
  } else if (rawBdtMatch) {
    parsedBudgetBDT = parseInt(rawBdtMatch[1], 10);
  }

  const isOneWay = /one[\s-]?way|single|ওয়ান ওয়ে/i.test(cleanText);
  const cabinClass = /business|বিজনেস/i.test(cleanText)
    ? 'Business'
    : /first/i.test(cleanText)
    ? 'First'
    : /premium/i.test(cleanText)
    ? 'Premium Economy'
    : 'Economy';

  const isFlight = /flight|fly|ticket|airline|airport|route|ফ্লাইট|টিকেট|টিকিট|বিমান/i.test(cleanText) &&
    !/itinerary|plan|days?\s+(?:trip|holiday|tour)|প্ল্যান|ভ্রমণ/i.test(cleanText);

  const budgetLevel = /luxury|vip|5\s*star|লাক্সারি/i.test(cleanText)
    ? 'Luxury'
    : /budget|cheap|backpack|কম খরচ/i.test(cleanText)
    ? 'Budget-Friendly'
    : 'Moderate / Value';

  const vibes: string[] = [];
  if (/beach|island|sea|সমুদ্র|বিচ/i.test(cleanText)) vibes.push('Beach');
  if (/halal|food|eat|খাবার|হালাল/i.test(cleanText)) vibes.push('Food');
  if (/shop|mall|শপিং/i.test(cleanText)) vibes.push('Shopping');
  if (/nature|mountain|hill|পাহাড়|প্রকৃতি/i.test(cleanText)) vibes.push('Nature');
  if (/family|kid|পরিবার/i.test(cleanText)) vibes.push('Family');
  if (/adventure|trek|safari|অ্যাডভেঞ্চার/i.test(cleanText)) vibes.push('Adventure');
  if (vibes.length === 0) vibes.push('Culture', 'Food', 'Sightseeing');

  const endDate = tripDate(durationDays - 1, defaultStart);
  const destinationLabel = `${destCity}, ${destCountry}`;

  return {
    transcription: cleanText,
    isFlightIntent: isFlight,
    destination: destinationLabel,
    durationDays,
    startDate: defaultStart,
    endDate,
    vibes,
    travelerCount: adults + children,
    travelStyle: /family|পরিবার/i.test(cleanText)
      ? 'Family Holiday'
      : /honeymoon|couple|হানিমুন/i.test(cleanText)
      ? 'Romantic Getaway'
      : 'Curated Holiday',
    budgetLevel,
    targetBudget: parsedBudgetBDT,
    structuredPrompt: cleanText || `Plan a ${durationDays}-day trip to ${destinationLabel} for ${adults} travelers.`,
    spokenSummary: isFlight
      ? `Ready to search ${isOneWay ? 'one-way' : 'round-trip'} ${cabinClass} flights from Dhaka (DAC) to ${destCity} (${destCode}) for ${adults} passenger${adults > 1 ? 's' : ''}.`
      : `Got it! Ready to craft your ${durationDays}-day ${destinationLabel} itinerary for ${adults + children} traveler${adults + children > 1 ? 's' : ''}${parsedBudgetBDT ? ` within ৳${parsedBudgetBDT.toLocaleString('en-IN')}` : ''}.`,
    flightParams: {
      originCode: originEntry.code,
      originCity: originEntry.city,
      originName: originEntry.name,
      originCountry: originEntry.country,
      destinationCode: destCode,
      destinationCity: destCity,
      destinationName: destAirportName,
      destinationCountry: destCountry,
      tripType: (isOneWay ? 'oneway' : 'round') as 'round' | 'oneway',
      departureDate: defaultStart,
      returnDate: isOneWay ? defaultStart : endDate,
      adults,
      children,
      infants: 0,
      cabinClass: cabinClass as 'Economy' | 'Premium Economy' | 'Business' | 'First',
      preferredAirline: 'Biman Bangladesh Airlines',
    },
  };
}

/**
 * Natural, concise spoken-word responder for the minimal Dynamic AI Voice Card.
 * Produces 1–2 short, natural conversational sentences with zero markdown syntax,
 * plus an optional single clear action (Open Itinerary or Search Flights).
 */
export function buildVoiceConciergeTurn(rawInput: string, lang: string = 'en-US') {
  const text = (rawInput || '').trim();
  const isBangla = /[\u0980-\u09FF]/.test(text) || lang.startsWith('bn');
  const route = extractOriginDestinationRoute(text);
  const knowledge = matchDestinationKnowledge(route.destination ? route.destination.city : text);
  const parsed = parseVoiceTripSmart(text);
  const asksVisa = /visa|ভিসা|embassy|passport/i.test(text);
  const asksFlight = /flight|fly|ticket|airline|ফ্লাইট|টিকেট|টিকিট|বিমান/i.test(text);
  const asksBudget = /budget|cost|price|koto|taka|খরচ|বাজেট|কত/i.test(text);
  const asksPlan = /plan|itinerary|trip|tour|holiday|প্ল্যান|ভ্রমণ|ট্রিপ|ঘুরতে/i.test(text);

  if (!text) {
    return {
      replyText: isBangla
        ? 'হ্যালো! আমি আজরাক এআই। কোথায় ঘুরতে চান বা কোন ফ্লাইট খুঁজছেন বলুন।'
        : 'Hi, I am Azraq AI. Tell me where you would like to travel or ask about flights, budgets, or visas.',
      action: null,
      parsed: null,
    };
  }

  if (/^(hi|hello|hey|assalamu|salam|হ্যালো|হাই|সালাম)/i.test(text) && text.split(/\s+/).length <= 4) {
    return {
      replyText: isBangla
        ? 'আসসালামু আলাইকুম! আমি আজরাক এআই ভয়েস অ্যাসিস্ট্যান্ট। কোথায় যেতে চান, বাজেট বা ফ্লাইট সম্পর্কে বলুন।'
        : 'Hello! I am your Azraq AI voice assistant. Tell me your destination, budget, or flight route and I will help right away.',
      action: null,
      parsed: null,
    };
  }

  // Exact Flight Route Match FIRST (e.g., "ঢাকা থেকে রাজশাহীর ফ্লাইট দেখাও", "Chittagong to Dubai", "Rajshahi to Dhaka")
  if (asksFlight && route.destination && !asksPlan) {
    const o = route.origin;
    const d = route.destination;
    const isDomesticPair = Boolean(o.isDomestic && d.isDomestic);
    return {
      replyText: isBangla
        ? `${o.bnCity} (${o.code}) থেকে ${d.bnCity} (${d.code}) ফ্লাইট রুট তৈরি আছে।${d.flightTime ? ` সময় লাগে প্রায় ${d.flightTime}` : ''}${d.airlines ? ` এবং ${d.airlines} নিয়মিত ফ্লাইট চালায়।` : '।'} লাইভ ভাড়া দেখতে নিচের বাটনে ট্যাপ করুন।`
        : `Ready to search ${isDomesticPair ? 'domestic ' : ''}flights from ${o.city} (${o.code}) to ${d.city} (${d.code}).${d.flightTime ? ` Flight time is about ${d.flightTime}.` : ''} Tap below to check live BDT fares.`,
      action: {
        type: 'flight' as const,
        label: isBangla
          ? `${o.bnCity} (${o.code}) → ${d.bnCity} (${d.code}) ফ্লাইট দেখুন`
          : `Search ${o.city} (${o.code}) → ${d.city} (${d.code}) Flights`,
      },
      parsed,
    };
  }

  // Known destination hub (trip plan / budget / visa)
  if (knowledge) {
    const city = knowledge.displayName.split(',')[0].trim();
    const est = buildRealisticTripBudget({
      destination: knowledge.displayName,
      durationDays: parsed.durationDays,
      travelerCount: parsed.travelerCount,
      tier: 'economy',
    });
    const perPerson = Math.round(est.recommendedTotalBDT / parsed.travelerCount);

    if (asksVisa) {
      return {
        replyText: isBangla
          ? `${city} (${knowledge.country}) ভিসা তথ্য: ${knowledge.visaSummary}`
          : `For ${knowledge.country}, ${knowledge.visaSummary}`,
        action: {
          type: 'plan' as const,
          label: isBangla ? `${parsed.durationDays} দিনের ${city} প্ল্যান খুলুন` : `Open ${parsed.durationDays}-Day ${city} Plan`,
        },
        parsed,
      };
    }

    if (asksBudget && !asksPlan) {
      return {
        replyText: isBangla
          ? `${parsed.durationDays} দিনের ${city} ভ্রমণে জনপ্রতি আনুমানিক ${perPerson.toLocaleString('en-IN')} টাকা এবং ${parsed.travelerCount} জনের মোট প্রায় ${est.recommendedTotalBDT.toLocaleString('en-IN')} টাকা খরচ হবে।`
          : `A ${parsed.durationDays}-day ${city} trip from Dhaka costs around ${perPerson.toLocaleString('en-IN')} Taka per person, or ${est.recommendedTotalBDT.toLocaleString('en-IN')} Taka total for ${parsed.travelerCount} travelers.`,
        action: {
          type: 'plan' as const,
          label: isBangla ? `${city} ট্রিপ প্ল্যান বানান` : `Build ${parsed.durationDays}-Day ${city} Plan`,
        },
        parsed,
      };
    }

    return {
      replyText: isBangla
        ? `${parsed.durationDays} দিনের ${city} ট্রিপের জন্য জনপ্রতি আনুমানিক ${perPerson.toLocaleString('en-IN')} টাকা খরচ হতে পারে। নিচের বাটনে ট্যাপ করলেই আপনার পুরো প্ল্যান তৈরি হয়ে যাবে।`
        : `Great choice! A ${parsed.durationDays}-day ${city} trip for ${parsed.travelerCount} starts around ${est.recommendedTotalBDT.toLocaleString('en-IN')} Taka total. Tap below to open your full plan.`,
      action: {
        type: 'plan' as const,
        label: isBangla ? `${parsed.durationDays} দিনের ${city} প্ল্যান খুলুন` : `Open ${parsed.durationDays}-Day ${city} Plan`,
      },
      parsed,
    };
  }

  // Any other matched airport city even if user didn't say "flight" (e.g., "রাজশাহী যাবো", "Kolkata tour")
  if (route.destination) {
    const o = route.origin;
    const d = route.destination;
    return {
      replyText: isBangla
        ? `${o.bnCity} থেকে ${d.bnCity} (${d.code}) যাওয়ার ফ্লাইট বা ট্রিপ প্ল্যান দুটোই করতে পারবেন। নিচের বাটনে ট্যাপ করে শুরু করুন।`
        : `I can help with ${o.city} to ${d.city} (${d.code}). Tap below to check live flights or build a plan.`,
      action: {
        type: asksPlan ? ('plan' as const) : ('flight' as const),
        label: asksPlan
          ? isBangla
            ? `${d.bnCity} ট্রিপ প্ল্যান বানান`
            : `Build ${d.city} Plan`
          : isBangla
          ? `${o.bnCity} (${o.code}) → ${d.bnCity} (${d.code}) ফ্লাইট দেখুন`
          : `Search ${o.code} → ${d.code} Flights`,
      },
      parsed,
    };
  }

  if (asksVisa) {
    return {
      replyText: isBangla
        ? 'বাংলাদেশি পাসপোর্টে মালদ্বীপ ও নেপালে ফ্রি ভিসা অন অ্যারাইভাল এবং দুবাই, মালয়েশিয়া ও সিঙ্গাপুরে দ্রুত ই-ভিসা পাওয়া যায়। কোন দেশের ভিসা জানতে চান বলুন।'
        : 'With a Bangladeshi passport, Maldives and Nepal offer free visa on arrival, while Dubai, Malaysia, and Singapore have fast eVisas. Tell me which country you want to check.',
      action: null,
      parsed: null,
    };
  }

  if (asksBudget) {
    return {
      replyText: isBangla
        ? 'ঢাকা থেকে ৫ দিনের ট্রিপে কক্সবাজার বা সিলেটে জনপ্রতি ২০ হাজার, ব্যাংকক বা মালয়েশিয়ায় ৭০ হাজার এবং দুবাই বা মালদ্বীপে প্রায় ১ লাখ ২০ হাজার টাকা লাগে। কোন জায়গার প্ল্যান করবেন বলুন।'
        : 'For a 5-day trip from Dhaka, expect around 20,000 Taka for Cox’s Bazar or Sylhet, 70,000 Taka for Bangkok or Malaysia, and 120,000 Taka for Dubai or Maldives. Which city interests you?',
      action: null,
      parsed: null,
    };
  }

  return {
    replyText: isBangla
      ? 'বুঝেছি! আপনি কোন শহরে যেতে চান, কয়দিন থাকবেন এবং কতজন যাচ্ছেন—এইটুকু বললেই আমি সাথে সাথে বাজেটসহ প্ল্যান বা ফ্লাইট দেখিয়ে দেব।'
      : 'Got it! Just tell me your destination, how many days, and how many travelers — for example, five days in Dubai for two people.',
    action: null,
    parsed: null,
  };
}
