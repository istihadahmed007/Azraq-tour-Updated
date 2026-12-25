export interface TravelGuide {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  country: string;
  destination: string;
  author: string;
  publishedDate: string;
  modifiedDate: string;
  readingTimeMinutes: number;
  featuredImage: string;
  imageAlt: string;
  intro: string;
  dhakaFlightInfo: string;
  bestTimeToVisit: string;
  visaSummary: string;
  budgetSummaryBDT: string;
  halalFoodAndPrayerInfo: string;
  topAttractions: { name: string; description: string }[];
  localTransportation: string;
  bangladeshTravelTips: string[];
  faqs: { question: string; answer: string }[];
  relatedItinerarySlug?: string;
  relatedDestinationId?: string;
  relatedVisaId?: string;
}

export const TRAVEL_GUIDES: TravelGuide[] = [
  {
    slug: 'malaysia-travel-guide',
    title: 'Malaysia Travel Guide for Bangladeshi Travelers (2026 Edition)',
    seoTitle: 'Malaysia Travel Guide for Bangladeshi Travelers – Visa, Budget, Itinerary & Halal Food',
    metaDescription: 'Complete Malaysia travel guide for Bangladeshis. Covers Kuala Lumpur, Penang, Genting Highlands, eVisa requirements, flight costs from Dhaka (DAC), BDT budget breakdowns, and halal food spots.',
    country: 'Malaysia',
    destination: 'Kuala Lumpur, Penang & Langkawi',
    author: 'AzraqTrips Editorial Team',
    publishedDate: '2026-01-15',
    modifiedDate: '2026-08-20',
    readingTimeMinutes: 7,
    featuredImage: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Petronas Twin Towers illuminated at dusk in Kuala Lumpur Malaysia',
    intro: 'Malaysia is consistently the #1 destination for Bangladeshi tourists, families, and honeymooners. With direct 3.5-hour flights from Dhaka (DAC) to Kuala Lumpur (KUL), straightforward eVisa processing, 100% widespread halal food availability, and great shopping, Malaysia offers an unbeatable holiday experience.',
    dhakaFlightInfo: 'Direct flights operate daily from Dhaka Hazrat Shahjalal International Airport (DAC) to Kuala Lumpur (KUL) via Biman Bangladesh Airlines, US-Bangla Airlines, AirAsia, and Malaysia Airlines. Average flight time is 3 hours 45 minutes.',
    bestTimeToVisit: 'November through March provides pleasant tropical weather with mild breezes. If visiting Langkawi or Penang, December to April has the calmest seas.',
    visaSummary: 'Bangladeshi passport holders can apply for an official Single Entry eVisa (or Sticker Visa). Typical processing time is 3 to 5 business days. Required bank balance is typically BDT 100,000+ per applicant with a 6-month statement and bank solvency certificate.',
    budgetSummaryBDT: 'Economy 5-day trip: ৳55,000 – ৳75,000 per person (including flights, 3-star hotel, local meals & transport). Luxury/Family 5-day trip: ৳85,000 – ৳130,000.',
    halalFoodAndPrayerInfo: 'As a Muslim-majority country, virtually all Malaysian cuisine is Halal certified (JAKIM). Surau (prayer rooms) are readily available in all shopping malls, LRT/MRT stations, theme parks, and airports.',
    topAttractions: [
      { name: 'Petronas Twin Towers & KLCC Park', description: 'Walk across the iconic double-deck skybridge on the 41st floor and relax in the lush 50-acre KLCC park.' },
      { name: 'Batu Caves', description: 'A limestone hill with 272 vibrant colorful steps leading to majestic cathedral caves and a giant golden statue of Lord Murugan.' },
      { name: 'Genting Highlands', description: 'Take the scenic Awana SkyWay cable car up to the cool mist-covered peak to enjoy SkyWorlds Outdoor Theme Park.' },
      { name: 'Jalan Alor & Bukit Bintang', description: 'The culinary beating heart of KL featuring mouthwatering Satay, Nasi Lemak, Durian, and Mango shakes.' },
      { name: 'Penang George Town', description: 'UNESCO World Heritage city famous for interactive street art, colonial heritage mansions, and world-renowned street cuisine.' },
    ],
    localTransportation: 'Download the Grab app for hassle-free e-hailing. For public transit in KL, use the MRT, LRT, and Monorail with a reloadable Touch \'n Go card.',
    bangladeshTravelTips: [
      'Carry Malaysian Ringgit (MYR) converted from USD endorsed on your passport.',
      'Buy a local Malaysian SIM card (CelcomDigi or Maxis) at KLIA airport or pre-book an eSIM before departure.',
      'Dress modestly when visiting temples and mosques, and carry an umbrella as short afternoon showers can happen.',
      'Check in online 24 hours prior to departure from Dhaka to secure preferred seating on Biman or AirAsia.'
    ],
    faqs: [
      {
        question: 'Do Bangladeshi citizens need a visa to travel to Malaysia?',
        answer: 'Yes, Bangladeshi passport holders require a valid tourist visa (Single Entry eVisa or sticker visa) prior to traveling to Malaysia. Processing typically takes 3–5 working days.'
      },
      {
        question: 'How much money is needed for a 5-day Malaysia trip from Dhaka?',
        answer: 'For a comfortable 5-day trip including round-trip flights from Dhaka, central hotel accommodations, meals, and sightseeing tickets, budget approximately BDT 60,000 to BDT 85,000 per traveler.'
      },
      {
        question: 'Is halal food easy to find in Kuala Lumpur?',
        answer: 'Extremely easy. Malaysia is a Muslim-majority country with strict JAKIM halal certification across almost all restaurants, international fast food chains, and street food stalls.'
      }
    ],
    relatedItinerarySlug: 'malaysia-5-day',
    relatedDestinationId: 'kuala-lumpur',
    relatedVisaId: 'malaysia-tourist-single',
  },
  {
    slug: 'thailand-travel-guide',
    title: 'Thailand Travel Guide for Bangladeshi Travelers: Bangkok, Phuket & Pattaya',
    seoTitle: 'Thailand Travel Guide for Bangladeshi Travelers – Visa from Dhaka, Budget & Best Places',
    metaDescription: 'Planning a trip to Thailand from Bangladesh? Read our comprehensive travel guide covering visa application at Dhaka VFS, direct flights, Bangkok shopping, Phuket beaches, and halal dining.',
    country: 'Thailand',
    destination: 'Bangkok, Phuket, Pattaya & Krabi',
    author: 'AzraqTrips Editorial Team',
    publishedDate: '2026-01-20',
    modifiedDate: '2026-08-18',
    readingTimeMinutes: 8,
    featuredImage: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Grand Palace and Wat Arun temple along Chao Phraya River in Bangkok Thailand',
    intro: 'Thailand offers world-class shopping in Bangkok, turquoise beaches in Phuket and Krabi, vibrant night markets, and warm Thai hospitality. It is one of the most accessible international getaways from Dhaka with only 2.5 hours of flying time.',
    dhakaFlightInfo: 'Direct non-stop flights depart daily from Dhaka (DAC) to Bangkok Suvarnabhumi (BKK) and Don Mueang (DMK) on Thai Airways, Biman Bangladesh Airlines, US-Bangla, and Thai Lion Air. Flight duration is approximately 2.5 hours.',
    bestTimeToVisit: 'November to February is the cool and dry season with pleasant sunny days. March to May is warmer and ideal for island hopping in Phuket and Krabi.',
    visaSummary: 'Bangladeshi passport holders require a tourist visa. You can apply via the VFS Global Thai Visa Application Centre in Dhaka or Chittagong. Required bank balance is minimum BDT 60,000+ per applicant with a 6-month statement.',
    budgetSummaryBDT: 'Budget 5-day Bangkok trip: ৳50,000 – ৳70,000 per person. 7-day Bangkok + Phuket/Pattaya combo: ৳75,000 – ৳110,000 per person.',
    halalFoodAndPrayerInfo: 'Halal restaurants are widely available in Bangkok, especially along Sukhumvit Soi 3 (Nana Arab street), Pratunam, and near the Bangkok Central Mosque. In Phuket, Muslim-majority areas in Patong and Phuket Town have abundant halal seafood.',
    topAttractions: [
      { name: 'Grand Palace & Wat Phra Kaew', description: 'The historic residence of Thai kings and the sacred Temple of the Emerald Buddha.' },
      { name: 'Wat Arun (Temple of Dawn)', description: 'Spectacular porcelain temple standing tall on the banks of the Chao Phraya river.' },
      { name: 'Chatuchak Weekend Market & Pratunam', description: 'Over 15,000 market stalls offering clothes, handicrafts, souvenirs, and accessories at wholesale prices.' },
      { name: 'Phi Phi Islands & Maya Bay', description: 'Crystal-clear emerald waters surrounded by towering limestone cliffs, accessible by speedboat from Phuket or Krabi.' },
      { name: 'ICONSIAM & Chao Phraya River Cruise', description: 'Luxury riverside mall with an authentic indoor floating food market and evening dinner cruises.' }
    ],
    localTransportation: 'Use BTS Skytrain and MRT in Bangkok to bypass traffic. For taxis, always insist on using the meter or book rides via Grab or Bolt.',
    bangladeshTravelTips: [
      'Exchange USD to Thai Baht (THB) at SuperRich counters in Bangkok for the highest conversion rates.',
      'Wear modest clothes (shoulders and knees covered) when visiting temples like Wat Phra Kaew and Wat Pho.',
      'Purchase an AIS or TrueMove tourist SIM card at the airport for lightning-fast 5G data.',
      'Bargain politely at street markets like Pratunam and Chatuchak, especially when purchasing multiple items.'
    ],
    faqs: [
      {
        question: 'How long does a Thailand visa take for Bangladeshi passport holders?',
        answer: 'Thai tourist visa applications submitted through VFS Dhaka or Chittagong generally take 4 to 7 business days to process.'
      },
      {
        question: 'What is the flight time from Dhaka to Bangkok?',
        answer: 'A direct non-stop flight from Dhaka (DAC) to Bangkok (BKK/DMK) takes approximately 2 hours and 30 minutes.'
      },
      {
        question: 'Where can I find Halal food in Bangkok?',
        answer: 'Popular halal hubs include Sukhumvit Soi 3 (Arab Street), Pratunam area around Baiyoke Tower, Petchaburi Road, and Charoen Krung.'
      }
    ],
    relatedItinerarySlug: 'thailand-7-day',
    relatedDestinationId: 'bangkok',
    relatedVisaId: 'thailand-tourist-visa',
  },
  {
    slug: 'bali-travel-guide',
    title: 'Bali Travel Guide for Bangladeshi Travelers: Beaches, Villas & Culture',
    seoTitle: 'Bali Travel Guide for Bangladeshi Travelers – Visa On Arrival, Budget, Ubud & Seminyak',
    metaDescription: 'Complete Bali, Indonesia travel guide for Bangladeshi citizens. Discover Visa on Arrival (e-VOA) details, flights from Dhaka, private pool villas, halal dining, Ubud rice terraces, and Nusa Penida tours.',
    country: 'Indonesia',
    destination: 'Bali, Ubud, Seminyak & Nusa Penida',
    author: 'AzraqTrips Editorial Team',
    publishedDate: '2026-02-01',
    modifiedDate: '2026-08-19',
    readingTimeMinutes: 7,
    featuredImage: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Ulun Danu Beratan water temple on scenic lake in Bali Indonesia',
    intro: 'Bali is an enchanting tropical paradise renowned for emerald rice terraces in Ubud, breathtaking cliffside sunsets in Uluwatu, affordable luxury private pool villas, and thrilling sea adventures in Nusa Penida. It is a premier honeymoon and relaxation retreat for Bangladeshi travelers.',
    dhakaFlightInfo: 'Flights from Dhaka (DAC) to Bali Denpasar (DPS) operate with one short layover via Kuala Lumpur (AirAsia, Malaysia Airlines, Batik Air) or Singapore (Singapore Airlines). Total travel time is usually 6.5 to 8 hours.',
    bestTimeToVisit: 'April to October offers dry, sunny weather with gentle ocean breezes, making it ideal for beach activities, surfing, and outdoor photography.',
    visaSummary: 'Bangladeshi passport holders can obtain an Indonesia e-VOA (electronic Visa on Arrival) or apply online beforehand. It is valid for 30 days and extendable. Passport must have minimum 6 months validity.',
    budgetSummaryBDT: '5-Day Bali package: ৳70,000 – ৳95,000 per person including private pool villa stay and daily guided day tours.',
    halalFoodAndPrayerInfo: 'Indonesia is the world\'s largest Muslim-majority country. In Bali (which is predominantly Hindu), Indonesian warungs serving Padang food, Nasi Goreng, and Ayam Bakar are readily halal-certified. Masjid Agung Sudirman and local mosques are located in Denpasar and Kuta.',
    topAttractions: [
      { name: 'Tegallalang Rice Terraces & Bali Swing', description: 'Iconic stepped green valley in Ubud with adrenaline-pumping jungle swings and bird nest photo booths.' },
      { name: 'Uluwatu Temple & Sunset Kecak Fire Dance', description: 'Cliffside temple perched 70 meters above roaring Indian Ocean waves with nightly traditional Kecak performances.' },
      { name: 'Kelingking Beach & Nusa Penida Island', description: 'World-famous T-Rex shaped coastal cliff and pristine turquoise lagoon accessible by day speedboat from Sanur.' },
      { name: 'Seminyak & Canggu Beach Clubs', description: 'Vibrant coastal towns featuring upscale beachfront cafes, boutiques, and sunset lounges.' }
    ],
    localTransportation: 'Renting a private air-conditioned car with a friendly English-speaking driver for 10 hours is very affordable (approx. BDT 4,000–5,000 per day). For short trips, use Grab or Gojek.',
    bangladeshTravelTips: [
      'Book a private pool villa in Ubud or Seminyak for a premium, private experience at a fraction of Western costs.',
      'Pay the Bali Tourist Levy (approx. IDR 150,000) online prior to arrival via Love Bali portal.',
      'Carry Indonesian Rupiah (IDR) or use authorized money changers like BMC Money Changer.',
      'Pack lightweight cotton clothing, reef-safe sunscreen, sunglasses, and comfortable walking sandals.'
    ],
    faqs: [
      {
        question: 'Can Bangladeshi citizens get Visa on Arrival for Bali, Indonesia?',
        answer: 'Yes, Bangladeshi passport holders are eligible for the Indonesia 30-day Electronic Visa on Arrival (e-VOA) which can be completed online before flying.'
      },
      {
        question: 'Are there direct flights from Dhaka to Bali?',
        answer: 'Currently, there are no direct non-stop flights. Most Bangladeshi travelers fly via Kuala Lumpur (AirAsia/Malaysia Airlines) or Singapore (Singapore Airlines) with quick transit times.'
      },
      {
        question: 'Is Bali suitable for a family vacation or honeymoon from Bangladesh?',
        answer: 'Yes! Bali is internationally celebrated for private pool villas, serene natural beauty, kid-friendly safari parks, and warm hospitality.'
      }
    ],
    relatedItinerarySlug: 'bali-5-day',
    relatedDestinationId: 'bali',
    relatedVisaId: 'indonesia-e-voa',
  },
  {
    slug: 'singapore-travel-guide',
    title: 'Singapore Travel Guide for Bangladeshi Travelers (Marina Bay, Sentosa & Universal Studios)',
    seoTitle: 'Singapore Travel Guide for Bangladeshi Travelers – Visa, Budget, Attractions & Halal Spots',
    metaDescription: 'Your ultimate Singapore travel guide from Bangladesh. Discover Marina Bay Sands, Gardens by the Bay, Universal Studios Sentosa, eVisa requirements, and halal dining in Arab Street.',
    country: 'Singapore',
    destination: 'Singapore City & Sentosa Island',
    author: 'AzraqTrips Editorial Team',
    publishedDate: '2026-02-10',
    modifiedDate: '2026-08-17',
    readingTimeMinutes: 6,
    featuredImage: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Marina Bay Sands and Supertree Grove at Gardens by the Bay in Singapore',
    intro: 'Singapore is a futuristic island metropolis blending green urban architecture with world-class entertainment. From the breathtaking Supertrees at Gardens by the Bay to thrilling rollercoasters at Universal Studios, Singapore delivers an efficient, safe, and pristine travel experience.',
    dhakaFlightInfo: 'Daily non-stop direct flights operate from Dhaka (DAC) to Singapore Changi Airport (SIN) via Singapore Airlines, Biman Bangladesh Airlines, and US-Bangla Airlines. Flight duration is approx. 4 hours.',
    bestTimeToVisit: 'Singapore is an all-year tropical destination. Major festivities like Singapore Great Sale and Chinese New Year / Eid offer extraordinary city energy.',
    visaSummary: 'Bangladeshi passport holders require an electronic tourist visa (e-Visa) submitted through an authorized Singapore visa agent or a local sponsor. Processing time is usually 3–5 working days.',
    budgetSummaryBDT: '4-day trip: ৳70,000 – ৳110,000 per person including direct flights, 3-4 star central hotel, and MRT transport.',
    halalFoodAndPrayerInfo: 'MUIS (Islamic Religious Council of Singapore) certifies thousands of eateries across Singapore. Arab Street (Kampong Glam), Geylang Serai, and major food courts have abundant halal dining options.',
    topAttractions: [
      { name: 'Gardens by the Bay & Flower Dome', description: 'Futuristic botanical wonderland featuring towering Supertree structures and the world\'s largest glass greenhouse.' },
      { name: 'Marina Bay Sands & SkyPark', description: 'Iconic architectural marvel offering 360-degree panoramic skyline views from the 57th-floor observation deck.' },
      { name: 'Universal Studios Singapore (Sentosa)', description: 'World-renowned Hollywood theme park with immersive movie-themed zones and thrilling rides.' },
      { name: 'Jewel Changi Airport & Rain Vortex', description: 'The world\'s tallest indoor waterfall surrounded by a lush 4-story indoor forest canopy.' }
    ],
    localTransportation: 'Singapore\'s MRT (subway) and public bus network is among the fastest and cleanest in the world. You can tap your international contactless credit/debit card directly at MRT gates.',
    bangladeshTravelTips: [
      'Combine Singapore with Malaysia in a single trip by crossing the border via express bus or train.',
      'Visit Gardens by the Bay light and sound show (Garden Rhapsody) at 7:45 PM or 8:45 PM for free.',
      'Tap your contactless bank card at MRT turnstiles without needing to buy single tickets.',
      'Keep hydrated and carry a pocket umbrella for occasional tropical showers.'
    ],
    faqs: [
      {
        question: 'How do Bangladeshi citizens get a Singapore visa?',
        answer: 'Bangladeshi passport holders can apply for an e-Visa through authorized visa processing agencies in Dhaka or via a Singapore citizen/PR sponsor.'
      },
      {
        question: 'Can I visit Singapore and Malaysia together on one trip?',
        answer: 'Yes! Many Bangladeshi travelers do a 7-day combo trip covering Kuala Lumpur and Singapore, connected by a 5-hour luxury coach ride or 1-hour flight.'
      }
    ],
    relatedItinerarySlug: 'singapore-4-day',
    relatedDestinationId: 'singapore',
    relatedVisaId: 'singapore-evisa',
  },
  {
    slug: 'japan-travel-guide',
    title: 'Japan Travel Guide for Bangladeshi Travelers: Tokyo, Kyoto & Mt. Fuji',
    seoTitle: 'Japan Travel Guide for Bangladeshi Travelers – Visa from Dhaka, Budget, JR Pass & Halal Food',
    metaDescription: 'Step-by-step Japan travel guide for Bangladeshi travelers. Covers Embassy visa application in Dhaka, flights, Tokyo sights, Kyoto shrines, Shinkansen bullet train, budget in BDT, and Muslim-friendly travel.',
    country: 'Japan',
    destination: 'Tokyo, Kyoto, Osaka & Mount Fuji',
    author: 'AzraqTrips Editorial Team',
    publishedDate: '2026-02-15',
    modifiedDate: '2026-08-16',
    readingTimeMinutes: 9,
    featuredImage: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Scenic view of Kyoto traditional pagodas framed by cherry blossoms and mountains in Japan',
    intro: 'Japan is a dream destination of ancient shrines, futuristic bullet trains, breathtaking seasons (cherry blossoms in spring and blazing red maples in autumn), and immaculate safety and cleanliness.',
    dhakaFlightInfo: 'Biman Bangladesh Airlines operates direct non-stop flights from Dhaka (DAC) to Tokyo Narita (NRT) in approx. 6.5 hours. Transit connections are also available via Bangkok (Thai Airways) and Singapore.',
    bestTimeToVisit: 'March to May (Sakura cherry blossoms) and October to November (vibrant autumn foliage) offer comfortable temperatures and peak natural beauty.',
    visaSummary: 'Bangladeshi passport holders apply for a tourist sticker visa through the Embassy of Japan in Dhaka. Processing time is usually 5–7 working days. Strong financial solvency and authentic travel itinerary are essential.',
    budgetSummaryBDT: '7-Day Japan trip: ৳140,000 – ৳220,000 per person including flights, 3-star boutique hotels, Shinkansen bullet train, and meals.',
    halalFoodAndPrayerInfo: 'Japan has seen an explosion in Muslim-friendly tourism with certified Halal Ramen, Halal Wagyu Yakiniku, and prayer spaces at Tokyo Station, Narita Airport, and Tokyo Camii Mosque.',
    topAttractions: [
      { name: 'Shibuya Crossing & Senso-ji Temple (Tokyo)', description: 'Experience the world\'s busiest pedestrian intersection and Tokyo\'s oldest Buddhist temple in Asakusa.' },
      { name: 'Fushimi Inari Shrine (Kyoto)', description: 'Walk through thousands of vibrant vermilion Torii gates winding up the sacred forested mountain.' },
      { name: 'Mount Fuji & Lake Kawaguchiko', description: 'Marvel at Japan\'s sacred snow-capped volcano reflecting in crystal lake waters.' },
      { name: 'Dotonbori & Osaka Castle (Osaka)', description: 'Osaka\'s bustling culinary street lined with giant mechanical signs and historic fortress grounds.' }
    ],
    localTransportation: 'Use the Shinkansen (Bullet Train) between Tokyo and Kyoto/Osaka. For city subways, buy a digital Suica or Pasmo IC card on your smartphone.',
    bangladeshTravelTips: [
      'Book Biman\'s direct Dhaka to Narita flight early to secure lower promotional fares.',
      'Rent a pocket Wi-Fi router or get an eSIM before arriving in Japan for effortless Google Maps navigation.',
      'Carry cash (Japanese Yen JPY) as many traditional ramen shops and shrines use cash-only ticket vending machines.',
      'Always stand on the left side of escalators in Tokyo and observe quiet etiquette on public trains.'
    ],
    faqs: [
      {
        question: 'Does Biman fly directly from Dhaka to Tokyo?',
        answer: 'Yes! Biman Bangladesh Airlines operates direct non-stop Dreamliner flights connecting Dhaka (DAC) with Tokyo Narita (NRT).'
      },
      {
        question: 'Is it difficult to find Halal food in Tokyo and Kyoto?',
        answer: 'Not anymore. Major cities now offer dedicated Halal-certified Japanese dining spots, including Halal Ramen (Ayam-YA, Honolu) and Halal Kobe beef restaurants.'
      }
    ],
    relatedItinerarySlug: 'japan-7-day',
    relatedDestinationId: 'kyoto',
    relatedVisaId: 'japan-tourist-visa',
  },
  {
    slug: 'dubai-travel-guide',
    title: 'Dubai & UAE Travel Guide for Bangladeshi Travelers: Luxury, Desert & Shopping',
    seoTitle: 'Dubai Travel Guide for Bangladeshi Travelers – Tourist Visa, Flights, Burj Khalifa & Budget',
    metaDescription: 'Everything you need to know for a trip to Dubai from Dhaka, Bangladesh. Tourist visa requirements, flights on Emirates and Biman, Burj Khalifa tickets, desert safari, and BDT budget guidelines.',
    country: 'United Arab Emirates',
    destination: 'Dubai & Abu Dhabi',
    author: 'AzraqTrips Editorial Team',
    publishedDate: '2026-02-20',
    modifiedDate: '2026-08-15',
    readingTimeMinutes: 7,
    featuredImage: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Burj Khalifa and Dubai Downtown skyscraper skyline at night UAE',
    intro: 'Dubai is the pinnacle of luxury, architectural wonder, and family entertainment. Standing at the crossroads of East and West, Dubai features the world\'s tallest skyscraper, massive luxury shopping malls, thrilling desert safaris, and pristine beaches.',
    dhakaFlightInfo: 'Multiple daily direct flights operate between Dhaka (DAC) / Chittagong (CGP) and Dubai (DXB) / Sharjah (SHJ) on Emirates, flydubai, Biman Bangladesh Airlines, US-Bangla, and Air Arabia. Flight time is approx. 4.5 to 5 hours.',
    bestTimeToVisit: 'November to March provides perfect sunny weather with temperatures around 24°C–28°C, ideal for outdoor desert safaris, beach strolls, and Dubai Miracle Garden.',
    visaSummary: 'Bangladeshi passport holders can easily apply for 30-day or 60-day tourist eVisas through authorized UAE travel agencies or airlines. Processing takes 2 to 4 working days.',
    budgetSummaryBDT: '4-day Dubai trip: ৳70,000 – ৳110,000 per person including direct flights, 4-star hotel in Deira/Downtown, desert safari, and Burj Khalifa tickets.',
    halalFoodAndPrayerInfo: 'Dubai is 100% Halal with thousands of authentic Middle Eastern, South Asian, Turkish, and international restaurants. Mosques are located across every neighborhood.',
    topAttractions: [
      { name: 'Burj Khalifa & Dubai Fountain', description: 'Ascend to the 124th and 148th floors of the world\'s tallest building and watch the choreographed fountain show below.' },
      { name: 'Desert Safari with Dune Bashing & BBQ', description: '4x4 dune bashing across golden sands, camel rides, sandboarding, falconry, and starlit Bedouin BBQ dinner.' },
      { name: 'Dubai Mall & Museum of the Future', description: 'World\'s premier shopping destination paired with the futuristic torus-shaped Museum of the Future.' },
      { name: 'Sheikh Zayed Grand Mosque (Abu Dhabi)', description: 'One of the world\'s largest and most majestic white marble mosques, just a 90-minute drive from Dubai.' }
    ],
    localTransportation: 'The Dubai Metro is air-conditioned, fast, and connects DXB Airport to Downtown and Dubai Marina. Use a Silver Nol card or book Careem / Uber taxis.',
    bangladeshTravelTips: [
      'Book Burj Khalifa At The Top tickets online 2 weeks in advance to secure sunset viewing slots.',
      'Purchase a local DU or Etisalat tourist SIM at Dubai Airport (many tourists receive a free 1GB starter SIM upon immigration).',
      'Visit Old Dubai (Deira and Gold Souk) by taking a traditional 1-AED Abra boat ride across Dubai Creek.',
      'Plan a day trip to Abu Dhabi to witness the Sheikh Zayed Grand Mosque and Louvre Abu Dhabi.'
    ],
    faqs: [
      {
        question: 'How fast can a Dubai tourist visa be issued for a Bangladeshi citizen?',
        answer: 'UAE tourist eVisas are usually processed within 48 to 72 business hours when submitted through an authorized agency like AzraqTrips.'
      },
      {
        question: 'How much does a round-trip flight from Dhaka to Dubai cost?',
        answer: 'Round-trip economy airfares from Dhaka (DAC) to Dubai (DXB/SHJ) typically range between BDT 50,000 and BDT 75,000 depending on airline and season.'
      }
    ],
    relatedItinerarySlug: 'dubai-4-day',
    relatedDestinationId: 'dubai',
    relatedVisaId: 'dubai-tourist-visa',
  },
  {
    slug: 'maldives-travel-guide',
    title: 'Maldives Travel Guide for Bangladeshi Travelers: Visa-Free Honeymoon & Budget',
    seoTitle: 'Maldives Travel Guide from Bangladesh – Visa-Free Entry, Maafushi, Resorts & BDT Cost',
    metaDescription: 'Complete Maldives travel guide for Bangladeshi couples and families. Direct flights from Dhaka (DAC) to Male (MLE), 30-day free Visa on Arrival, Maafushi vs water villa BDT budgets, and 100% halal dining.',
    country: 'Maldives',
    destination: 'Male, Maafushi, Hulhumale & Resort Islands',
    author: 'AzraqTrips Editorial Team',
    publishedDate: '2026-12-25',
    modifiedDate: '2026-12-25',
    readingTimeMinutes: 7,
    featuredImage: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Turquoise lagoon and overwater villas in the Maldives at sunset',
    intro: 'The Maldives is the #1 visa-free honeymoon and luxury beach escape for Bangladeshi travelers. With a direct 4-hour flight from Dhaka (DAC) to Velana International Airport (MLE), 30-day free Visa on Arrival for Bangladeshi passports, and 100% halal food across local islands and resorts, planning a Maldives trip is effortless.',
    dhakaFlightInfo: 'US-Bangla Airlines operates direct non-stop flights from Dhaka (DAC) to Male (MLE) multiple times per week (~4 hours 10 minutes). One-stop alternatives operate daily via Colombo (SriLankan Airlines), Kuala Lumpur (AirAsia / Batik Air), and Chennai/Bengaluru (IndiGo).',
    bestTimeToVisit: 'November to April is the dry Northeast Monsoon season with glassy turquoise lagoons, calm seas for snorkeling, and sunny blue skies. May to October offers lower water-villa rates (30–40% cheaper) with short tropical showers.',
    visaSummary: 'Bangladeshi passport holders enjoy a FREE 30-day Tourist Visa on Arrival. Simply complete the free IMUGA Traveler Declaration online within 96 hours before arrival and carry a confirmed hotel/resort booking, return air ticket, and passport valid for at least 6 months.',
    budgetSummaryBDT: 'Budget Local Island (Maafushi / Gulhi) 4-day trip: ৳68,000 – ৳95,000 per person including flights, speedboat transfers, and excursions. Luxury Water Villa Honeymoon (4 days): ৳145,000 – ৳260,000 per person.',
    halalFoodAndPrayerInfo: 'As a 100% Muslim nation, all local island restaurants in Male, Hulhumale, Maafushi, and Dhiffushi serve certified Halal Maldivian, South Asian, and grilled seafood dishes. Luxury resorts also provide dedicated halal menus on request.',
    topAttractions: [
      { name: 'Maafushi Island & Sandbank Excursions', description: 'Affordable vibrant local island offering full-day dolphin cruises, nurse shark snorkeling, and secluded white-sandbank lunches.' },
      { name: 'Overwater Pool Villas (Adaaran / Sun Siyam / Centara)', description: 'Step directly from your private deck into coral reefs with sunrise breakfast floating trays and all-inclusive dining.' },
      { name: 'Bioluminescent Beach (Vaadhoo & Local Lagoons)', description: 'Witness glowing blue sea plankton illuminating the shoreline under clear night skies.' },
      { name: 'Hulhumale & Male City Mosque Tour', description: 'Explore the 17th-century Hukuru Miskiy coral stone mosque, Sultan Park, and waterfront cafes near the airport.' }
    ],
    localTransportation: 'Speedboats connect Male Airport (MLE) to Maafushi, Hulhumale, and nearby Kaafu Atoll resorts in 20–45 minutes. Distant atolls use scenic Maldivian seaplanes or domestic flights.',
    bangladeshTravelTips: [
      'Submit the official IMUGA Traveler Declaration form (imuga.immigration.gov.mv) within 96 hours of your Dhaka departure and return.',
      'Carry crisp USD bills (printed 2013 or newer) endorsed on your passport — USD is widely accepted on both local islands and resorts.',
      'Combine 2 nights in Maafushi (for affordable snorkeling & water sports) with 1–2 nights in a 5-star overwater villa for the best value honeymoon.',
      'Book resort day-passes from Maafushi (approx. USD 100–140 per person) to experience 5-star resort beaches and pools on a modest budget.'
    ],
    faqs: [
      {
        question: 'Do Bangladeshi citizens need a pre-arranged visa for the Maldives?',
        answer: 'No. Bangladeshi passport holders receive a free 30-day Tourist Visa on Arrival at Male International Airport (MLE) with a confirmed hotel voucher, return flight ticket, and IMUGA online declaration.'
      },
      {
        question: 'How much does a Maldives couple honeymoon cost from Dhaka in BDT?',
        answer: 'A 4-day couple trip staying on Maafushi with full excursions costs around BDT 140,000 – 190,000 total for two people. Including a 5-star water villa resort stay typically costs BDT 280,000 – 450,000 per couple.'
      },
      {
        question: 'Which airline flies direct from Dhaka to Male, Maldives?',
        answer: 'US-Bangla Airlines operates direct flights between Dhaka (DAC) and Male (MLE), taking roughly 4 hours.'
      }
    ],
    relatedItinerarySlug: 'maldives-4-day',
    relatedDestinationId: 'maldives',
    relatedVisaId: 'maldives',
  },
  {
    slug: 'india-travel-guide',
    title: 'India Travel Guide for Bangladeshi Travelers: Kolkata, Kashmir, Darjeeling & Delhi',
    seoTitle: 'India Travel Guide from Bangladesh – IVAC Visa, Kolkata, Kashmir, Darjeeling & BDT Budget',
    metaDescription: 'Practical India travel guide for Bangladeshi tourists and families. Covers IVAC visa requirements, Dhaka to Kolkata/Delhi flights and trains, Kashmir & Darjeeling trips, medical travel, and BDT budgets.',
    country: 'India',
    destination: 'Kolkata, Darjeeling, Kashmir, Sikkim & New Delhi',
    author: 'AzraqTrips Editorial Team',
    publishedDate: '2026-12-25',
    modifiedDate: '2026-12-25',
    readingTimeMinutes: 8,
    featuredImage: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Scenic Dal Lake shikara boats and Himalayan peaks in Srinagar Kashmir India',
    intro: 'India is the most visited international destination for Bangladeshi families, shoppers, mountain lovers, and medical travelers. From weekend shopping in Kolkata and misty tea gardens in Darjeeling to snow-capped valleys in Kashmir and royal monuments in Delhi-Agra-Jaipur, India delivers unmatched diversity close to home.',
    dhakaFlightInfo: 'Frequent direct flights operate daily from Dhaka (DAC) and Chittagong (CGP) to Kolkata (CCU, 50 mins), New Delhi (DEL, 2.5 hrs), Mumbai (BOM), and Chennai (MAA) via Biman Bangladesh, US-Bangla, IndiGo, Air India, and Vistara. Land ports (Benapole–Petrapole, Changrabandha) and cross-border trains also connect seamlessly when open.',
    bestTimeToVisit: 'October to March is ideal for Kolkata, Delhi, Agra, Rajasthan, and South India. For Kashmir and Himachal snow, visit December to February; for lush green valleys and tulip gardens in Srinagar, April to June is spectacular.',
    visaSummary: 'Bangladeshi citizens require an Indian Tourist or Medical Visa applied via the official Indian Visa Application Centre (IVAC) in Dhaka, Chittagong, Sylhet, or Rajshahi. Prepare passport (6+ months validity), NID/birth certificate, utility bill, bank statement/dollar endorsement, and NOC/trade license.',
    budgetSummaryBDT: '4-day Kolkata or Darjeeling trip: ৳22,000 – ৳38,000 per person. 6-day Kashmir (Srinagar–Gulmarg–Pahalgam) trip: ৳55,000 – ৳85,000 per person including connecting flights from Dhaka.',
    halalFoodAndPrayerInfo: 'Halal dining is effortless across Kolkata (New Market, Park Circus, Marquis Street — famous for Arsalan & Aminia Biryani), Old Delhi (Jama Masjid), Kashmir (100% Muslim-majority Wazwan cuisine), Hyderabad, and Mumbai.',
    topAttractions: [
      { name: 'Srinagar Dal Lake & Gulmarg Gondola (Kashmir)', description: 'Stay in carved wooden houseboats, ride peaceful Shikaras, and ascend Asia\'s highest cable car to Apharwat Peak snowfields.' },
      { name: 'Darjeeling Tiger Hill & Gangtok (Sikkim)', description: 'Watch golden sunrise over Kanchenjunga, ride the UNESCO Toy Train, and visit Tsomgo glacial lake.' },
      { name: 'Kolkata New Market, Victoria Memorial & Park Street', description: 'Heritage colonial architecture, world-famous Bengali sweets, Mughlai biryani, and unbeatable festive shopping.' },
      { name: 'Golden Triangle: Delhi, Taj Mahal (Agra) & Jaipur', description: 'Discover Mughal architectural masterpieces including the Taj Mahal, Red Fort, Qutub Minar, and Amer Fort.' }
    ],
    localTransportation: 'Use Uber and Ola across metro cities, the clean Metro rail in Kolkata and Delhi, and pre-booked private SUVs (Innova/Dzire) for mountain routes in Kashmir, Darjeeling, and Sikkim.',
    bangladeshTravelTips: [
      'Ensure your bank statement or dollar endorsement matches IVAC Dhaka guidelines and verify your exact port of entry (By Air / Haridaspur / Changrabandha) before submitting.',
      'In Kashmir, remember that standard prepaid Indian SIM cards from other states do not work — carry a postpaid roaming SIM or buy a local J&K tourist SIM in Srinagar.',
      'Book Gulmarg Gondola Phase 1 & Phase 2 tickets online weeks in advance via the official J&K Cable Car portal to avoid sell-outs.',
      'Carry multi-currency travel cards plus endorsed USD/INR cash for smooth hotel check-ins and local markets.'
    ],
    faqs: [
      {
        question: 'How long is the direct flight from Dhaka to Kolkata and New Delhi?',
        answer: 'Dhaka (DAC) to Kolkata (CCU) takes approximately 50 minutes, while Dhaka to New Delhi (DEL) takes about 2 hours 35 minutes.'
      },
      {
        question: 'How much budget is needed for a Kashmir tour from Bangladesh?',
        answer: 'A comfortable 6-day Kashmir tour (Dhaka–Delhi–Srinagar flights, houseboat + hotel stays, private car to Gulmarg, Sonamarg, and Pahalgam, plus meals) costs approximately BDT 55,000 to BDT 85,000 per person.'
      },
      {
        question: 'Is Halal food easily available in Kolkata, Delhi, and Kashmir?',
        answer: 'Yes. Kashmir is predominantly Muslim with 100% halal Wazwan and North Indian cuisine, while Kolkata (Marquis Street, New Market, Park Street) and Delhi have hundreds of renowned halal restaurants.'
      }
    ],
    relatedItinerarySlug: 'india-kashmir-6-day',
    relatedDestinationId: 'kashmir',
    relatedVisaId: 'india',
  },
  {
    slug: 'turkey-travel-guide',
    title: 'Turkey Travel Guide for Bangladeshi Travelers: Istanbul, Cappadocia & Antalya',
    seoTitle: 'Turkey Travel Guide for Bangladeshi Travelers – Visa, Turkish Airlines, Cappadocia & Budget',
    metaDescription: 'Plan your dream Turkey trip from Dhaka, Bangladesh. Covers Turkey sticker visa & eVisa rules, direct Turkish Airlines flights, Istanbul mosques, Cappadocia hot air balloons, halal food, and BDT budgets.',
    country: 'Turkey',
    destination: 'Istanbul, Cappadocia, Pamukkale & Antalya',
    author: 'AzraqTrips Editorial Team',
    publishedDate: '2026-12-25',
    modifiedDate: '2026-12-25',
    readingTimeMinutes: 8,
    featuredImage: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Historic mosques and Bosphorus skyline in Istanbul Turkey at golden hour',
    intro: 'Bridging Europe and Asia, Türkiye captivates Bangladeshi travelers with grand Ottoman mosques, Bosphorus cruises, fairy-chimney hot air balloons in Cappadocia, turquoise Mediterranean beaches in Antalya, and rich 100% halal culinary traditions.',
    dhakaFlightInfo: 'Turkish Airlines operates daily direct non-stop flights from Dhaka (DAC) to Istanbul Airport (IST), taking approximately 8 hours 15 minutes. Economical 1-stop options run on Qatar Airways, Emirates, Etihad, Saudia, and Gulf Air.',
    bestTimeToVisit: 'April to May (spring tulips in Istanbul) and September to October offer crisp 18°C–25°C sightseeing weather and high Cappadocia balloon flight success rates. December to February offers magical snowy landscapes.',
    visaSummary: 'Bangladeshi passport holders with a valid Schengen, US, UK, or Ireland visa/residence permit qualify for an instant online Turkey eVisa. All other Bangladeshi applicants apply for a Sticker Visa via the authorized Visa Application Center (Re-Vize / Gateway) in Dhaka (typical processing 10–15 working days).',
    budgetSummaryBDT: '7-day Istanbul + Cappadocia trip: ৳165,000 – ৳240,000 per person including round-trip flights from Dhaka, domestic flights, 4-star boutique/cave hotels, and guided tours.',
    halalFoodAndPrayerInfo: 'Türkiye is a Muslim-majority country where virtually all traditional restaurants serve halal lamb kebabs, Iskender, pide, baklava, and Turkish tea. Historic mosques and prayer spaces are on nearly every street.',
    topAttractions: [
      { name: 'Hagia Sophia, Blue Mosque & Topkapi Palace (Istanbul)', description: 'Walk through 1,500 years of Byzantine and Ottoman imperial history in Sultanahmet Square.' },
      { name: 'Cappadocia Sunrise Hot Air Balloons & Cave Hotels', description: 'Float over Göreme fairy chimneys at dawn and sleep in authentic stone cave suites.' },
      { name: 'Bosphorus Sunset Cruise & Grand Bazaar', description: 'Sail between Europe and Asia past Dolmabahçe Palace and shop 4,000 historic bazaar stalls.' },
      { name: 'Pamukkale Thermal Travertines & Antalya Coast', description: 'Walk across dazzling white calcium pools and relax along Mediterranean cliffs.' }
    ],
    localTransportation: 'Buy an Istanbulkart for trams, metro, and Bosphorus ferries. Fly domestically (1 hr 20 mins) via Turkish Airlines or Pegasus between Istanbul (IST/SAW) and Cappadocia (ASR/NAV).',
    bangladeshTravelTips: [
      'Book your Cappadocia stay for at least 2 nights so you have a backup morning in case wind postpones hot air balloons.',
      'If you hold a valid US, UK, or Schengen visa, apply directly on the official evisa.gov.tr portal to get approval in minutes.',
      'Purchase a MuseumPass Türkiye if visiting Topkapi Palace, Ephesus, and Göreme Open Air Museum to skip long ticket queues.',
      'Avoid unregulated street taxis in Istanbul; use the BiTaksi or Uber app and verify the meter is running.'
    ],
    faqs: [
      {
        question: 'Can Bangladeshi citizens get a Turkey eVisa?',
        answer: 'Bangladeshi citizens who hold a valid supporting visa or residence permit from the USA, UK, Ireland, or Schengen countries can get an online Turkey eVisa. Otherwise, apply for a standard Turkey Sticker Visa in Dhaka.'
      },
      {
        question: 'How much does a 7-day Turkey tour from Dhaka cost in BDT?',
        answer: 'Plan around BDT 165,000 to BDT 240,000 per person covering Dhaka–Istanbul round-trip airfare, Istanbul–Cappadocia domestic flights, 4-star/cave hotels, transfers, and sightseeing.'
      }
    ],
    relatedItinerarySlug: 'turkey-7-day',
    relatedDestinationId: 'istanbul',
    relatedVisaId: 'turkey',
  },
  {
    slug: 'china-travel-guide',
    title: 'China Travel Guide for Bangladeshi Travelers: Guangzhou, Beijing & Shanghai',
    seoTitle: 'China Travel Guide from Bangladesh – Visa, Canton Fair, Flights from Dhaka & BDT Budget',
    metaDescription: 'Essential China travel guide for Bangladeshi business travelers, tourists, and students. Direct flights from Dhaka to Guangzhou & Kunming, China Visa Center Dhaka rules, Alipay/WeChat Pay setup, and BDT costs.',
    country: 'China',
    destination: 'Guangzhou, Beijing, Shanghai & Kunming',
    author: 'AzraqTrips Editorial Team',
    publishedDate: '2026-12-25',
    modifiedDate: '2026-12-25',
    readingTimeMinutes: 7,
    featuredImage: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Great Wall of China winding across misty mountain ridges near Beijing',
    intro: 'China is a powerhouse destination for Bangladeshi entrepreneurs visiting Guangzhou and Yiwu wholesale markets, students pursuing top-ranked degrees, and families exploring the Great Wall, Shanghai skyline, and high-speed bullet trains.',
    dhakaFlightInfo: 'Direct non-stop flights operate from Dhaka (DAC) to Guangzhou (CAN) on China Southern Airlines and US-Bangla Airlines (~3.5–4 hrs), Kunming (KMG) on China Eastern (~2.5 hrs), and Beijing (PKX/PEK) on Air China.',
    bestTimeToVisit: 'April to May and September to November offer crisp skies and comfortable temperatures across Beijing, Shanghai, and Guangzhou (also aligning with Spring and Autumn Canton Fair seasons).',
    visaSummary: 'Bangladeshi passport holders apply for Tourist (L), Business (M), or Student (X1/X2) visas through the Chinese Visa Application Service Center in Dhaka. Standard processing takes 4–5 working days after biometric submission.',
    budgetSummaryBDT: '5-day Guangzhou business/shopping trip: ৳85,000 – ৳125,000 per person. 7-day Beijing + Shanghai holiday: ৳135,000 – ৳185,000 per person including flights and bullet train.',
    halalFoodAndPrayerInfo: 'Look for green "清真" (Qingzhen / Halal) signs across every major Chinese city. Lanzhou Beef Noodle shops, Xinjiang Uyghur grilled lamb restaurants, and historic mosques (Huaisheng Mosque in Guangzhou, Niujie Mosque in Beijing) offer authentic halal meals.',
    topAttractions: [
      { name: 'The Great Wall (Mutianyu) & Forbidden City (Beijing)', description: 'Walk along scenic restored Great Wall watchtowers and explore imperial Ming & Qing dynasty palaces.' },
      { name: 'The Bund, Yu Garden & Shanghai Disneyland', description: 'Compare futuristic Pudong skyscrapers against classic European waterfront heritage and Asia\'s biggest Disney park.' },
      { name: 'Canton Tower, Pearl River Cruise & Wholesale Markets (Guangzhou)', description: 'Global trade capital for electronics, garments, and footwear paired with dazzling evening river views.' },
      { name: 'Kunming Stone Forest & Yunnan Scenic Highlands', description: 'Just 2.5 hours from Dhaka, China\'s "City of Eternal Spring" offers mild weather, lakes, and halal Yunnan cuisine.' }
    ],
    localTransportation: 'China\'s High-Speed Rail (Fuxing bullet trains at 350 km/h) connects Beijing to Shanghai in 4.5 hours. Use Metro systems and DiDi ride-hailing inside Alipay.',
    bangladeshTravelTips: [
      'Before leaving Bangladesh, install Alipay and WeChat and link your international Visa/Mastercard — China is nearly 100% cashless.',
      'Purchase a roaming travel eSIM (which routes outside the firewall) before flying so WhatsApp, Google Maps, and Gmail work automatically upon landing.',
      'Download Amap (Gaode Maps) or Apple Maps for accurate subway exits and walking directions inside China.',
      'Planning to study in China? Explore our Student Visa Center with 45+ documented Chinese universities for Bangladeshi students.'
    ],
    faqs: [
      {
        question: 'Which airlines fly directly from Dhaka to China?',
        answer: 'China Southern Airlines and US-Bangla fly direct from Dhaka (DAC) to Guangzhou (CAN), China Eastern flies direct to Kunming (KMG), and Air China connects Dhaka to Beijing.'
      },
      {
        question: 'Can Bangladeshi international debit/credit cards work on Alipay in China?',
        answer: 'Yes. Endorse your passport for international usage and link your Bangladeshi dual-currency Visa or Mastercard directly inside the Alipay app before departure.'
      }
    ],
    relatedDestinationId: 'beijing',
    relatedVisaId: 'china',
  },
  {
    slug: 'saudi-arabia-umrah-travel-guide',
    title: 'Saudi Arabia & Umrah Travel Guide from Bangladesh: Makkah, Madinah & Riyadh',
    seoTitle: 'Saudi Arabia & Umrah Guide from Bangladesh – Visa, Flights from Dhaka & BDT Package Cost',
    metaDescription: 'Complete Saudi Arabia & Umrah travel guide for Bangladeshi pilgrims and travelers. Direct Dhaka to Jeddah/Madinah flights, Umrah & tourist visa guide, Haramain High Speed Train, and BDT package costs.',
    country: 'Saudi Arabia',
    destination: 'Makkah, Madinah, Jeddah & Riyadh',
    author: 'AzraqTrips Editorial Team',
    publishedDate: '2026-12-25',
    modifiedDate: '2026-12-25',
    readingTimeMinutes: 8,
    featuredImage: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Masjid al-Haram and the Holy Kaaba illuminated at night in Makkah Saudi Arabia',
    intro: 'Every year, hundreds of thousands of Bangladeshi pilgrims and families journey to Saudi Arabia for Umrah in Makkah and Madinah, while also discovering historic Jeddah (Al-Balad), Taif mountain resorts, and modern Riyadh.',
    dhakaFlightInfo: 'Daily direct flights operate from Dhaka (DAC), Chittagong (CGP), and Sylhet (ZYL) to Jeddah (JED), Madinah (MED), and Riyadh (RUH) on Saudia, Biman Bangladesh Airlines, US-Bangla, and flynas (~6.5 hours).',
    bestTimeToVisit: 'November to February brings cool, comfortable 20°C–28°C weather ideal for Tawaf, Sa\'i, and Ziyarah tours. Ramadan and Shaban are spiritually treasured peak seasons — book hotels 60+ days early.',
    visaSummary: 'Bangladeshi citizens perform Umrah using an official Umrah Visa arranged via authorized agencies (or a Saudi Tourist/Transit Visa if holding a valid used US, UK, or Schengen visa). Always install the official Nusuk app to reserve Rawdah (Riyaz-ul-Jannah) permits in Madinah.',
    budgetSummaryBDT: '10–14 Day Economy Umrah Package from Dhaka: ৳135,000 – ৳165,000 per person. 5-Star Clock Tower / Haram-view Umrah Package: ৳220,000 – ৳340,000 per person.',
    halalFoodAndPrayerInfo: '100% Halal everywhere. Enjoy AlBaik fried chicken, Mandi, Kabsa, and numerous Bangladeshi restaurants around Ibrahim Al Khalil Road (Makkah) and the Central Area (Madinah).',
    topAttractions: [
      { name: 'Masjid al-Haram (Makkah) & Ziyarah Sites', description: 'Perform Umrah at the Holy Kaaba and visit Jabal al-Nour (Cave of Hira), Mina, Arafat, and Muzdalifah.' },
      { name: 'Al-Masjid an-Nabawi & Quba Mosque (Madinah)', description: 'Pray at the Prophet\'s Mosque, book your Rawdah slot via Nusuk, and visit Masjid Quba and Mount Uhud.' },
      { name: 'Haramain High-Speed Railway (300 km/h)', description: 'Travel smoothly between Makkah, Jeddah Airport, and Madinah in just 2 hours 20 minutes.' },
      { name: 'Jeddah Corniche, Al-Balad & Taif Cable Car', description: 'Explore UNESCO coral-stone Old Jeddah, Red Sea sunsets, and cool rose gardens in Taif.' }
    ],
    localTransportation: 'Use the Haramain High-Speed Train between Makkah, Jeddah Airport, and Madinah; book Uber or Careem for city transfers and Ziyarah trips.',
    bangladeshTravelTips: [
      'Register on the official Nusuk app as soon as your visa is issued to reserve your Rawdah (Riyaz-ul-Jannah) prayer permit in Madinah.',
      'Check Zamzam water bottle baggage allowance rules with your airline (Saudia and Biman usually allow one 5-liter factory-sealed Zamzam container free alongside checked luggage).',
      'Carry comfortable slip-on sandals, a lightweight shoe bag for inside the Haram, and unscented toiletries while in Ihram.',
      'Buy an STC, Mobily, or Zain SIM card right inside Jeddah or Madinah Airport arrivals for instant data.'
    ],
    faqs: [
      {
        question: 'How much does a 14-day Umrah package from Bangladesh cost in 2026?',
        answer: 'Economy 10–14 day Umrah packages from Dhaka typically range from BDT 135,000 to BDT 165,000 per person, while 5-star Haram-facing packages start around BDT 220,000+ depending on season.'
      },
      {
        question: 'How do I book Rawdah (Riyaz-ul-Jannah) permission in Madinah?',
        answer: 'Download the official Nusuk app, sign in with your passport and visa number, and reserve an available Rawdah time slot before arriving in Madinah.'
      }
    ],
    relatedDestinationId: 'riyadh',
    relatedVisaId: 'saudi-arabia',
  }
];
