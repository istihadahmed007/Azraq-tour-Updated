import { metadata, planningNotes, pageKey } from './travelPageCopy';
import { ALL_DESTINATIONS, findDestinationBySlug } from '../data/destinationsData';
import { TRAVEL_GUIDES } from '../data/travelGuidesData';
import { CURATED_ITINERARIES } from '../data/itinerariesData';
import { OFFICIAL_VISA_REQUIREMENTS } from '../data/visaRequirementsData';
import { INITIAL_TOUR_PACKAGES } from '../data/initialPackagesData';
import {
  AZRAQ_STUDENT_SERVICE_CHARGE_LABEL,
  STUDENT_COUNTRIES,
  STUDENT_INSTITUTIONS,
  getStudentCountryBySlug,
  getStudentInstitutionBySlug,
} from '../data/student-visa';
import {
  SITE_URL,
  SITE_NAME,
  DEFAULT_OG_IMAGE,
  getOrganizationSchema,
  getWebSiteSchema,
  getBreadcrumbSchema,
  getTouristDestinationSchema,
  getArticleSchema,
  getFAQSchema,
  getSoftwareApplicationSchema,
} from './seo';

export interface SeoRenderResult {
  statusCode: number;
  html: string;
  isPrivate?: boolean;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function renderSeoPage(pathname: string, htmlTemplate: string): SeoRenderResult {
  const cleanPath = pathname.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';

  // Check private paths
  const isPrivate =
    cleanPath.startsWith('/admin') ||
    cleanPath.startsWith('/dashboard') ||
    cleanPath.startsWith('/profile') ||
    cleanPath.startsWith('/settings') ||
    cleanPath.startsWith('/auth') ||
    cleanPath.startsWith('/api');

  if (isPrivate) {
    const safeCanonicalPath = escapeHtml(cleanPath);
    const metaHead = `
    <title>AzraqTrips – Portal</title>
    <meta name="robots" content="noindex, nofollow" />
    <link rel="canonical" href="${SITE_URL}${safeCanonicalPath}" />
    `;
    const replaced = htmlTemplate
      .replace(/<title>.*?<\/title>/is, '')
      .replace(/<link rel="canonical".*?\/>/is, '')
      .replace('</head>', `${metaHead}\n</head>`);
    return { statusCode: 200, html: replaced, isPrivate: true };
  }

  // 1. Homepage
  if (cleanPath === '/') {
    const title = 'Flights from Dhaka, Hotels & Visa Help | Azraq Trips';
    const description =
      'Compare flights from Dhaka, search live hotel rates and explore holiday packages. Get visa guidance and booking support from Azraq Trips in Bangladesh.';
    const canonical = `${SITE_URL}/`;
    const schemas = [getOrganizationSchema(), getWebSiteSchema()];

    const topGuidesLinks = TRAVEL_GUIDES.slice(0, 6)
      .map((g) => `<li><a href="/travel-guides/${escapeHtml(g.slug)}">${escapeHtml(g.title)}</a> — ${escapeHtml(g.budgetSummaryBDT)}</li>`)
      .join('');
    const topVisasLinks = OFFICIAL_VISA_REQUIREMENTS.slice(0, 8)
      .map((v) => `<li><a href="/visa/${escapeHtml(v.id)}">${escapeHtml(v.country)} Visa from Bangladesh</a> (${escapeHtml(v.processingTime || '3–5 Working Days')}, ${escapeHtml(v.totalEstimatedBDT || v.embassyFeeBDT || 'BDT 5,000+')})</li>`)
      .join('');

    const bodySnippet = `
      <main class="max-w-5xl mx-auto p-6 md:p-10 text-[#071A33]">
        <header class="text-center mb-10">
          <h1 class="text-3xl sm:text-5xl font-bold mb-4">Where will you go next?</h1>
          <p class="max-w-2xl mx-auto text-slate-700 mb-6 text-base sm:text-lg">${escapeHtml(description)}</p>
          <nav class="flex flex-wrap gap-3 justify-center text-sm font-semibold">
            <a href="https://flights.azraqtrips.com/?marker=765415&amp;trs=565363&amp;currency=bdt">Compare Flights from Dhaka (DAC)</a>
            <a href="/packages">Holiday Packages (${INITIAL_TOUR_PACKAGES.length}+ Tours)</a>
            <a href="/visa">Tourist Visa Requirements (14 Countries)</a>
            <a href="/visa/student">Student Visa Center (Malaysia, China, Türkiye)</a>
            <a href="/destinations">108+ Travel Destinations</a>
            <a href="/travel-guides">Travel Guides</a>
            <a href="/itineraries">Curated BDT Itineraries</a>
            <a href="/ai-travel-planner">Free AI Travel Planner</a>
            <a href="/feed">Travel Buddies</a>
            <a href="/help">Booking Help Center</a>
          </nav>
        </header>

        <section class="mb-10">
          <h2 class="text-2xl font-bold mb-3">Azraq Trips Services &amp; Transparent BDT Pricing Overview</h2>
          <table>
            <thead>
              <tr><th>Service</th><th>Coverage</th><th>Typical BDT Cost / Turnaround</th><th>Direct Link</th></tr>
            </thead>
            <tbody>
              <tr><td>Flight Search from Dhaka (DAC)</td><td>Bangkok, Kuala Lumpur, Dubai, Singapore, Male, Istanbul, Kolkata, Jeddah</td><td>Live fares in BDT via partner airlines</td><td><a href="https://flights.azraqtrips.com/?marker=765415&amp;trs=565363&amp;currency=bdt">Search Flights</a></td></tr>
              <tr><td>International Holiday Packages</td><td>${INITIAL_TOUR_PACKAGES.length}+ packages across Thailand, Malaysia, Singapore, Maldives, Nepal, Bhutan, Bali &amp; Dubai</td><td>Starting from ৳16,500 per person (land/combo)</td><td><a href="/packages">View Packages</a></td></tr>
              <tr><td>Tourist Visa Assistance</td><td>14 countries including Thailand, Malaysia, Singapore, UAE Dubai, India, China, Turkey, Saudi Arabia</td><td>3–15 working days depending on embassy</td><td><a href="/visa">Check Visa Rules</a></td></tr>
              <tr><td>Student Visa Center</td><td>${STUDENT_INSTITUTIONS.length} documented universities across Malaysia, China &amp; Türkiye</td><td>${escapeHtml(AZRAQ_STUDENT_SERVICE_CHARGE_LABEL)}</td><td><a href="/visa/student">Explore Study Abroad</a></td></tr>
              <tr><td>AI Travel Planner</td><td>Instant day-by-day itineraries with Halal dining &amp; BDT budgets</td><td>100% Free to generate</td><td><a href="/ai-travel-planner">Plan with AI</a></td></tr>
            </tbody>
          </table>
        </section>

        <section class="mb-8">
          <h2 class="text-xl font-bold mb-2">Popular Tourist Visa Guides for Bangladeshi Citizens</h2>
          <ul>${topVisasLinks}</ul>
        </section>

        <section>
          <h2 class="text-xl font-bold mb-2">Latest Bangladesh Travel Guides (2026)</h2>
          <ul>${topGuidesLinks}</ul>
        </section>
      </main>
    `;

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: DEFAULT_OG_IMAGE,
        ogType: 'website',
        schemas,
        bodySnippet,
      }),
    };
  }

  // 2. AI Travel Planner Landing Page
  if (cleanPath === '/ai-travel-planner' || cleanPath === '/ai-planner') {
    const title = 'AI Travel Planner for Bangladesh – Instant Itineraries & Budget in BDT';
    const description =
      'Plan your dream international vacation with AzraqTrips AI Travel Planner. Generate instant day-by-day itineraries from Dhaka, calculate costs in BDT, get Halal food suggestions, and check visa requirements.';
    const canonical = `${SITE_URL}/ai-travel-planner`;
    const faqs = [
      {
        question: 'How does the AzraqTrips AI Travel Planner work?',
        answer: 'Enter your destination, departure date from Dhaka, trip duration, travel style, and budget tier. Our AI instantly constructs an optimized day-by-day itinerary with verified timings, flight options, Halal food suggestions, and BDT budget breakdowns.',
      },
      {
        question: 'Is the AI Travel Planner free to use for Bangladeshi travelers?',
        answer: 'Yes, generating customized travel plans and itineraries on AzraqTrips is 100% free. You can also request personalized visa assistance and flight booking quotes directly.',
      },
      {
        question: 'Does the planner account for flights departing from Dhaka (DAC)?',
        answer: 'Yes, all itineraries and budgets factor in direct and 1-stop flights departing from Hazrat Shahjalal International Airport in Dhaka to popular Asian destinations.',
      },
    ];

    const schemas = [
      getSoftwareApplicationSchema({
        name: 'AzraqTrips AI Travel Planner',
        description,
        url: canonical,
        applicationCategory: 'TravelApplication',
      }),
      getBreadcrumbSchema([
        { name: 'Home', url: '/' },
        { name: 'AI Travel Planner', url: '/ai-travel-planner' },
      ]),
      getFAQSchema(faqs),
    ];

    const bodySnippet = `
      <main class="min-h-screen bg-slate-900 text-white p-6 md:p-12 max-w-5xl mx-auto">
        <h1 class="text-3xl sm:text-5xl font-black text-white mb-4">AI Travel Planner for Bangladesh Travelers</h1>
        <p class="text-slate-200 text-lg mb-8 leading-relaxed">${escapeHtml(description)}</p>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div class="p-6 rounded-2xl bg-slate-800 border border-slate-700">
            <h2 class="text-xl font-bold mb-2">⚡ Instant Day-by-Day Plans</h2>
            <p class="text-slate-300 text-sm">Detailed schedules with morning, afternoon, and evening activities optimized for hassle-free travel.</p>
          </div>
          <div class="p-6 rounded-2xl bg-slate-800 border border-slate-700">
            <h2 class="text-xl font-bold mb-2">৳ BDT Budget Estimator</h2>
            <p class="text-slate-300 text-sm">Real-world cost projections for flights from Dhaka, hotels, local transport, meals, and tickets.</p>
          </div>
          <div class="p-6 rounded-2xl bg-slate-800 border border-slate-700">
            <h2 class="text-xl font-bold mb-2">🛂 Visa & Halal Dining</h2>
            <p class="text-slate-300 text-sm">Bangladeshi passport visa requirements, bank statement rules, and verified Halal food locations.</p>
          </div>
        </div>
      </main>
    `;

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: DEFAULT_OG_IMAGE,
        ogType: 'website',
        schemas,
        bodySnippet,
      }),
    };
  }

  // 3. Destinations Directory
  if (cleanPath === '/destinations') {
    const title = 'Popular Travel Destinations for Bangladeshi Tourists – AzraqTrips';
    const description =
      'Explore top travel destinations for Bangladeshi travelers including Malaysia, Thailand, Bali Indonesia, Singapore, Dubai UAE, Maldives, and Japan with visa details and flight routes from Dhaka.';
    const canonical = `${SITE_URL}/destinations`;

    const schemas = [
      getBreadcrumbSchema([
        { name: 'Home', url: '/' },
        { name: 'Destinations', url: '/destinations' },
      ]),
    ];

    const destListHtml = ALL_DESTINATIONS.slice(0, 48)
      .map(
        (d) => `
        <article class="p-4 rounded-xl bg-slate-800 border border-slate-700">
          <h2 class="text-lg font-bold text-white"><a href="/destinations/${d.id}" class="hover:text-blue-400">${escapeHtml(d.name)}, ${escapeHtml(d.country)}</a></h2>
          <p class="text-slate-300 text-sm mt-1">${escapeHtml(d.description)}</p>
          <div class="mt-2 text-xs text-amber-400">Budget: ${escapeHtml(d.priceRange || d.estimatedBudget || 'BDT 60,000 - 90,000')}</div>
        </article>
      `
      )
      .join('');

    const bodySnippet = `
      <main class="min-h-screen bg-slate-900 text-white p-6 md:p-12 max-w-6xl mx-auto">
        <h1 class="text-3xl sm:text-4xl font-black text-white mb-4">Popular Travel Destinations for Bangladeshi Tourists</h1>
        <p class="text-slate-200 text-base mb-8">${escapeHtml(description)}</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">${destListHtml}</div>
      </main>
    `;

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: DEFAULT_OG_IMAGE,
        ogType: 'website',
        schemas,
        bodySnippet,
      }),
    };
  }

  // 4. Destination Detail Page (/destinations/:slug or /destination/:slug)
  if (cleanPath.startsWith('/destinations/') || cleanPath.startsWith('/destination/')) {
    const rawSlug = cleanPath.startsWith('/destinations/')
      ? cleanPath.replace('/destinations/', '')
      : cleanPath.replace('/destination/', '');
    
    const dest = findDestinationBySlug(rawSlug, ALL_DESTINATIONS);

    if (!dest) {
      return render404Page(cleanPath, htmlTemplate);
    }

    const title = `${dest.name}, ${dest.country} Travel Guide for Bangladeshi Tourists – AzraqTrips`;
    const description = `Complete travel guide for ${dest.name}, ${dest.country}. Flight options from Dhaka, estimated BDT budget (${dest.priceRange || dest.estimatedBudget}), best time to visit (${dest.bestTimeToVisit}), visa guidance, and top sights.`;
    const canonical = `${SITE_URL}/destinations/${dest.id}`;

    const destinationFaqs = [
      {
        question: `What is the best time to visit ${dest.name} from Bangladesh?`,
        answer: `The ideal season to visit ${dest.name} (${dest.country}) is during ${dest.bestTimeToVisit || 'the dry and pleasant winter/spring season'}, offering comfortable sightseeing conditions.`,
      },
      {
        question: `How much budget is needed for a trip to ${dest.name} from Dhaka?`,
        answer: `A comfortable trip to ${dest.name} typically costs around ${dest.priceRange || dest.estimatedBudget || 'BDT 55,000 - 85,000'} per person including round-trip flights from Dhaka, central hotels, local transport, and meals.`,
      },
      {
        question: `Do Bangladeshi citizens need a visa for ${dest.country}?`,
        answer: dest.visaInfo || `Bangladeshi passport holders require a tourist visa or eVisa before departure. Check passport validity of at least 6 months.`,
      },
    ];

    const schemas = [
      getTouristDestinationSchema({
        name: dest.name,
        country: dest.country,
        description: dest.description,
        imageUrl: dest.imageUrl,
        bestTimeToVisit: dest.bestTimeToVisit,
        currency: dest.currency,
        url: `/destinations/${dest.id}`,
        rating: dest.rating,
      }),
      getBreadcrumbSchema([
        { name: 'Home', url: '/' },
        { name: 'Destinations', url: '/destinations' },
        { name: `${dest.name}, ${dest.country}`, url: `/destinations/${dest.id}` },
      ]),
      getFAQSchema(destinationFaqs),
    ];

    const bodySnippet = `
      <main class="min-h-screen bg-slate-900 text-white p-6 md:p-12 max-w-5xl mx-auto">
        <nav class="text-xs text-slate-400 mb-4 flex gap-2">
          <a href="/">Home</a> / <a href="/destinations">Destinations</a> / <span>${escapeHtml(dest.name)}</span>
        </nav>
        <h1 class="text-3xl sm:text-5xl font-black text-white mb-3">${escapeHtml(dest.name)}, ${escapeHtml(dest.country)} Travel Guide</h1>
        <p class="text-slate-200 text-lg mb-6 leading-relaxed">${escapeHtml(dest.description)}</p>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 my-8">
          <div class="p-6 rounded-2xl bg-slate-800 border border-slate-700">
            <h2 class="text-xl font-bold mb-2 text-sky-400">✈️ Dhaka Flight & Travel Info</h2>
            <p class="text-sm text-slate-300">Flights operate from Dhaka Hazrat Shahjalal International Airport (DAC). Best time to visit is ${escapeHtml(dest.bestTimeToVisit || 'year-round')}.</p>
          </div>
          <div class="p-6 rounded-2xl bg-slate-800 border border-slate-700">
            <h2 class="text-xl font-bold mb-2 text-amber-400">৳ BDT Budget & Visa</h2>
            <p class="text-sm text-slate-300">Estimated budget: <strong>${escapeHtml(dest.priceRange || dest.estimatedBudget || 'BDT 60,000 - 85,000')}</strong>. ${escapeHtml(dest.visaInfo || 'Visa assistance available via AzraqTrips.')}</p>
          </div>
        </div>

        <section class="mt-10">
          <h2 class="text-2xl font-bold mb-4">Frequently Asked Questions</h2>
          <div class="space-y-4">
            ${destinationFaqs
              .map(
                (f) => `
              <div class="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
                <h3 class="font-bold text-white text-base">${escapeHtml(f.question)}</h3>
                <p class="text-slate-300 text-sm mt-1">${escapeHtml(f.answer)}</p>
              </div>
            `
              )
              .join('')}
          </div>
        </section>
      </main>
    `;

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: dest.imageUrl || DEFAULT_OG_IMAGE,
        ogType: 'place',
        schemas,
        bodySnippet,
      }),
    };
  }

  // 5. Travel Guides Directory
  if (cleanPath === '/travel-guides') {
    const title = 'Travel Guides for Bangladeshi Tourists (2026 Edition) – AzraqTrips';
    const description =
      'In-depth international travel guides for Bangladeshi passport holders. Featuring Kuala Lumpur, Bangkok, Phuket, Bali, Singapore, and Dubai with flight costs, visa rules, and Halal dining.';
    const canonical = `${SITE_URL}/travel-guides`;

    const schemas = [
      getBreadcrumbSchema([
        { name: 'Home', url: '/' },
        { name: 'Travel Guides', url: '/travel-guides' },
      ]),
    ];

    const guidesListHtml = TRAVEL_GUIDES.map(
      (g) => `
      <article class="p-5 rounded-2xl bg-slate-800 border border-slate-700">
        <h2 class="text-xl font-bold text-white"><a href="/travel-guides/${g.slug}" class="hover:text-blue-400">${escapeHtml(g.title)}</a></h2>
        <p class="text-slate-300 text-sm mt-2">${escapeHtml(g.metaDescription)}</p>
        <div class="mt-3 text-xs text-sky-400 font-semibold">Duration: ${g.readingTimeMinutes} min read • Country: ${escapeHtml(g.country)}</div>
      </article>
    `
    ).join('');

    const bodySnippet = `
      <main class="min-h-screen bg-slate-900 text-white p-6 md:p-12 max-w-5xl mx-auto">
        <h1 class="text-3xl sm:text-4xl font-black text-white mb-4">Travel Guides for Bangladeshi Tourists</h1>
        <p class="text-slate-200 text-base mb-8">${escapeHtml(description)}</p>
        <div class="space-y-6">${guidesListHtml}</div>
      </main>
    `;

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: DEFAULT_OG_IMAGE,
        ogType: 'website',
        schemas,
        bodySnippet,
      }),
    };
  }

  // 6. Travel Guide Detail Page (/travel-guides/:slug)
  if (cleanPath.startsWith('/travel-guides/')) {
    const slug = cleanPath.replace('/travel-guides/', '').toLowerCase();
    const guide = TRAVEL_GUIDES.find(
      (g) =>
        g.slug.toLowerCase() === slug ||
        g.country.toLowerCase() === slug ||
        g.slug.toLowerCase().replace('-travel-guide', '') === slug
    );

    if (!guide) {
      return render404Page(cleanPath, htmlTemplate);
    }

    const title = guide.seoTitle || guide.title;
    const description = guide.metaDescription;
    const canonical = `${SITE_URL}/travel-guides/${guide.slug}`;

    const schemas = [
      getArticleSchema({
        title: guide.title,
        description: guide.metaDescription,
        url: `/travel-guides/${guide.slug}`,
        imageUrl: guide.featuredImage,
        publishedDate: guide.publishedDate,
        modifiedDate: guide.modifiedDate,
        authorName: guide.author,
      }),
      getBreadcrumbSchema([
        { name: 'Home', url: '/' },
        { name: 'Travel Guides', url: '/travel-guides' },
        { name: guide.country, url: `/travel-guides/${guide.slug}` },
      ]),
      getFAQSchema(guide.faqs),
    ];

    const bodySnippet = `
      <main class="min-h-screen bg-slate-900 text-white p-6 md:p-12 max-w-4xl mx-auto">
        <nav class="text-xs text-slate-400 mb-4 flex gap-2">
          <a href="/">Home</a> / <a href="/travel-guides">Travel Guides</a> / <span>${escapeHtml(guide.country)}</span>
        </nav>
        <h1 class="text-3xl sm:text-5xl font-black text-white mb-4 leading-tight">${escapeHtml(guide.title)}</h1>
        <div class="flex gap-4 text-xs text-slate-400 mb-6">
          <span>By ${escapeHtml(guide.author)}</span> • <span>Updated ${escapeHtml(guide.modifiedDate)}</span> • <span>${guide.readingTimeMinutes} min read</span>
        </div>
        <p class="text-slate-200 text-lg leading-relaxed mb-8">${escapeHtml(guide.intro)}</p>

        <section class="p-6 rounded-2xl bg-slate-800 border border-slate-700 mb-8 space-y-4">
          <h2 class="text-xl font-bold text-sky-400">🛫 Flights from Dhaka & Best Season</h2>
          <p class="text-sm text-slate-300">${escapeHtml(guide.dhakaFlightInfo)}</p>
          <p class="text-sm text-slate-300"><strong>Best Time to Visit:</strong> ${escapeHtml(guide.bestTimeToVisit)}</p>
        </section>

        <section class="p-6 rounded-2xl bg-slate-800 border border-slate-700 mb-8 space-y-4">
          <h2 class="text-xl font-bold text-amber-400">🛂 Visa & Budget Breakdown in BDT</h2>
          <p class="text-sm text-slate-300">${escapeHtml(guide.visaSummary)}</p>
          <p class="text-sm text-slate-300"><strong>Estimated Cost:</strong> ${escapeHtml(guide.budgetSummaryBDT)}</p>
          <p class="text-sm text-slate-300"><strong>Halal Dining & Prayers:</strong> ${escapeHtml(guide.halalFoodAndPrayerInfo)}</p>
        </section>

        <section class="mb-8">
          <h2 class="text-2xl font-bold mb-4">Top Attractions & Things to Do</h2>
          <div class="space-y-4">
            ${guide.topAttractions
              .map(
                (att) => `
              <div class="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
                <h3 class="text-base font-bold text-white">${escapeHtml(att.name)}</h3>
                <p class="text-sm text-slate-300 mt-1">${escapeHtml(att.description)}</p>
              </div>
            `
              )
              .join('')}
          </div>
        </section>

        <section class="mt-10">
          <h2 class="text-2xl font-bold mb-4">Frequently Asked Questions</h2>
          <div class="space-y-4">
            ${guide.faqs
              .map(
                (f) => `
              <div class="p-4 rounded-xl bg-slate-800 border border-slate-700">
                <h3 class="font-bold text-white text-base">${escapeHtml(f.question)}</h3>
                <p class="text-slate-300 text-sm mt-1">${escapeHtml(f.answer)}</p>
              </div>
            `
              )
              .join('')}
          </div>
        </section>
      </main>
    `;

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: guide.featuredImage || DEFAULT_OG_IMAGE,
        ogType: 'article',
        publishedTime: guide.publishedDate,
        modifiedTime: guide.modifiedDate,
        author: guide.author,
        schemas,
        bodySnippet,
      }),
    };
  }

  // 7. Curated Itineraries Hub
  if (cleanPath === '/itineraries') {
    const title = 'Curated Travel Itineraries for Bangladeshi Travelers – AzraqTrips';
    const description =
      'Explore handcrafted day-by-day travel itineraries for Malaysia, Thailand, Bali, Singapore, and Dubai. Includes budget in BDT, flight schedules from Dhaka, and sightseeing spots.';
    const canonical = `${SITE_URL}/itineraries`;

    const schemas = [
      getBreadcrumbSchema([
        { name: 'Home', url: '/' },
        { name: 'Itineraries', url: '/itineraries' },
      ]),
    ];

    const itinListHtml = CURATED_ITINERARIES.map(
      (it) => `
      <article class="p-5 rounded-2xl bg-slate-800 border border-slate-700">
        <h2 class="text-xl font-bold text-white"><a href="/itineraries/${it.slug}" class="hover:text-blue-400">${escapeHtml(it.title)}</a></h2>
        <p class="text-slate-300 text-sm mt-2">${escapeHtml(it.metaDescription)}</p>
        <div class="mt-3 text-xs text-amber-400 font-semibold">Duration: ${it.durationDays} Days • Estimated Budget: ${escapeHtml(it.estimatedBudgetBDT)}</div>
      </article>
    `
    ).join('');

    const bodySnippet = `
      <main class="min-h-screen bg-slate-900 text-white p-6 md:p-12 max-w-5xl mx-auto">
        <h1 class="text-3xl sm:text-4xl font-black text-white mb-4">Curated Travel Itineraries for Bangladeshi Tourists</h1>
        <p class="text-slate-200 text-base mb-8">${escapeHtml(description)}</p>
        <div class="space-y-6">${itinListHtml}</div>
      </main>
    `;

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: DEFAULT_OG_IMAGE,
        ogType: 'website',
        schemas,
        bodySnippet,
      }),
    };
  }

  // 8. Itinerary Detail Page (/itineraries/:slug)
  if (cleanPath.startsWith('/itineraries/')) {
    const slug = cleanPath.replace('/itineraries/', '').toLowerCase();
    const itinerary = CURATED_ITINERARIES.find(
      (it) =>
        it.slug.toLowerCase() === slug ||
        it.destination.toLowerCase().includes(slug) ||
        it.country.toLowerCase() === slug ||
        (slug.includes('malaysia') && it.slug.includes('malaysia')) ||
        (slug.includes('thailand') && it.slug.includes('thailand')) ||
        (slug.includes('bali') && it.slug.includes('bali')) ||
        (slug.includes('singapore') && it.slug.includes('singapore')) ||
        (slug.includes('dubai') && it.slug.includes('dubai'))
    );

    if (!itinerary) {
      return render404Page(cleanPath, htmlTemplate);
    }

    const title = itinerary.seoTitle || itinerary.title;
    const description = itinerary.metaDescription;
    const canonical = `${SITE_URL}/itineraries/${itinerary.slug}`;

    const tripSchema = {
      '@context': 'https://schema.org',
      '@type': 'Trip',
      name: itinerary.title,
      description: itinerary.metaDescription,
      image: itinerary.heroImage,
      url: canonical,
      itinerary: {
        '@type': 'ItemList',
        itemListElement: itinerary.days.map((day, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: day.title,
          description: day.summary,
        })),
      },
    };

    const schemas = [
      tripSchema,
      getBreadcrumbSchema([
        { name: 'Home', url: '/' },
        { name: 'Itineraries', url: '/itineraries' },
        { name: itinerary.title, url: `/itineraries/${itinerary.slug}` },
      ]),
    ];

    const daysHtml = itinerary.days
      .map(
        (d) => `
      <div class="p-6 rounded-2xl bg-slate-800 border border-slate-700">
        <h3 class="text-lg font-bold text-sky-400 mb-2">Day ${d.dayNumber}: ${escapeHtml(d.title)}</h3>
        <p class="text-slate-300 text-sm mb-3">${escapeHtml(d.summary)}</p>
        <div class="space-y-2 text-xs text-slate-400">
          ${d.spots.map((s) => `<div>• <strong>${escapeHtml(s.name)}</strong>: ${escapeHtml(s.description)}</div>`).join('')}
        </div>
      </div>
    `
      )
      .join('');

    const bodySnippet = `
      <main class="min-h-screen bg-slate-900 text-white p-6 md:p-12 max-w-4xl mx-auto">
        <nav class="text-xs text-slate-400 mb-4 flex gap-2">
          <a href="/">Home</a> / <a href="/itineraries">Itineraries</a> / <span>${escapeHtml(itinerary.destination)}</span>
        </nav>
        <h1 class="text-3xl sm:text-5xl font-black text-white mb-3">${escapeHtml(itinerary.title)}</h1>
        <p class="text-slate-200 text-lg mb-6">${escapeHtml(itinerary.overview)}</p>
        
        <div class="p-4 rounded-xl bg-blue-950/60 border border-blue-800 text-sm text-sky-200 mb-8">
          💰 Estimated Budget: <strong>${escapeHtml(itinerary.estimatedBudgetBDT)}</strong> • Season: <strong>${escapeHtml(itinerary.bestSeason)}</strong>
        </div>

        <h2 class="text-2xl font-bold mb-4">Day-by-Day Schedule</h2>
        <div class="space-y-6">${daysHtml}</div>
      </main>
    `;

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: itinerary.heroImage || DEFAULT_OG_IMAGE,
        ogType: 'article',
        schemas,
        bodySnippet,
      }),
    };
  }

  // 9. Visa Requirements Hub
  if (cleanPath === '/visa') {
    const title = 'Tourist Visa Requirements for Bangladeshi Citizens (2026) – AzraqTrips';
    const description =
      'Official tourist visa guidance for Bangladeshi passport holders. Check documents, bank statement criteria, visa processing time, embassy fees in BDT, and eVisa links for Malaysia, Thailand, Singapore, Dubai, and Indonesia.';
    const canonical = `${SITE_URL}/visa`;

    const schemas = [
      getBreadcrumbSchema([
        { name: 'Home', url: '/' },
        { name: 'Visa Requirements', url: '/visa' },
      ]),
      getFAQSchema([
        {
          question: 'Which countries offer Visa on Arrival or Visa-Free entry for Bangladeshi passport holders?',
          answer: 'Bangladeshi citizens can enjoy free 30-day Visa on Arrival in the Maldives and Nepal (first visit per calendar year), and e-VOA options for Indonesia (Bali).',
        },
        {
          question: 'What is the typical bank balance required for a tourist visa from Bangladesh?',
          answer: 'Most Asian embassies in Dhaka (such as Malaysia, Thailand, and Singapore) require a 6-month bank statement and solvency certificate showing approximately BDT 60,000 to BDT 150,000+ per applicant.',
        },
      ]),
    ];

    const visaTableRows = OFFICIAL_VISA_REQUIREMENTS.map(
      (v) => `
      <tr>
        <td><a href="/visa/${escapeHtml(v.id)}">${escapeHtml(v.country)} Tourist Visa</a></td>
        <td>${escapeHtml(v.visaType || 'Tourist Visa')}</td>
        <td>${escapeHtml(v.processingTime || '3–5 Working Days')}</td>
        <td>${escapeHtml(v.totalEstimatedBDT || v.embassyFeeBDT || 'Contact')}</td>
        <td>${escapeHtml(v.minBankBalance || 'BDT 100,000+')}</td>
      </tr>
    `
    ).join('');

    const visaListHtml = OFFICIAL_VISA_REQUIREMENTS.map(
      (v) => `
      <article class="p-5 rounded-2xl border border-slate-200 bg-white">
        <h2 class="text-xl font-bold"><a href="/visa/${escapeHtml(v.id)}">${escapeHtml(v.country)} Tourist Visa</a></h2>
        <p class="text-sm mt-2">Processing Time: ${escapeHtml(v.processingTime || '3-5 Working Days')} • Estimated Fee: ${escapeHtml(v.totalEstimatedBDT || v.embassyFeeBDT || 'BDT 5,000')} • Min Bank Balance: ${escapeHtml(v.minBankBalance || 'BDT 100,000+')}</p>
      </article>
    `
    ).join('');

    const bodySnippet = `
      <main class="p-6 md:p-12 max-w-5xl mx-auto text-[#071A33]">
        <h1 class="text-3xl sm:text-4xl font-bold mb-4">Tourist Visa Guidance for Bangladeshi Travelers (2026)</h1>
        <p class="text-base mb-6">${escapeHtml(description)}</p>
        <section class="mb-8">
          <h2 class="text-2xl font-bold mb-3">Quick Comparison: Visa Fees in BDT &amp; Processing Time from Dhaka</h2>
          <table>
            <thead>
              <tr><th>Country</th><th>Visa Type</th><th>Processing Time</th><th>Estimated Cost (BDT)</th><th>Min. Bank Balance</th></tr>
            </thead>
            <tbody>${visaTableRows}</tbody>
          </table>
        </section>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">${visaListHtml}</div>
      </main>
    `;

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: DEFAULT_OG_IMAGE,
        ogType: 'website',
        schemas,
        bodySnippet,
      }),
    };
  }

  // 9b. Dedicated Student Visa Center Routes (must execute before generic /visa/:country)
  if (
    cleanPath === '/visa/student' ||
    cleanPath === '/student-visa' ||
    cleanPath.startsWith('/visa/student/') ||
    cleanPath.startsWith('/student-visa/')
  ) {
    const subPath = cleanPath
      .replace(/^\/visa\/student\/?/, '')
      .replace(/^\/student-visa\/?/, '');

    if (!subPath) {
      const title = 'Student Visa Assistance for Bangladeshi Students | Azraq Trips';
      const description =
        `Start your study abroad journey with Azraq Trips. Explore universities and programs in Malaysia, China, and Türkiye, review admission & document checklists, and apply (${AZRAQ_STUDENT_SERVICE_CHARGE_LABEL}).`;
      const canonical = `${SITE_URL}/visa/student`;
      const schemas = [
        getBreadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Visa Center', url: '/visa' },
          { name: 'Student Visa Center', url: '/visa/student' },
        ]),
        getFAQSchema([
          {
            question: 'How much is Azraq Trips service charge for student visa processing from Bangladesh?',
            answer: `${AZRAQ_STUDENT_SERVICE_CHARGE_LABEL}. This covers university shortlisting, admission application support, document verification, and student visa filing guidance.`,
          },
          {
            question: 'Which study abroad destinations does Azraq Trips support?',
            answer: `Azraq Trips provides documented university admission and student visa support across Malaysia, China, and Türkiye covering ${STUDENT_INSTITUTIONS.length} institutions.`,
          },
        ]),
      ];
      const countryComparisonRows = STUDENT_COUNTRIES.map((c) => {
        const count = STUDENT_INSTITUTIONS.filter((i) => i.countrySlug === c.slug).length;
        return `
          <tr>
            <td><a href="/visa/student/destinations/${escapeHtml(c.slug)}">Study in ${escapeHtml(c.name)}</a></td>
            <td>${count} Documented Institutions</td>
            <td>${escapeHtml(c.intakesSummary)}</td>
            <td>${escapeHtml(c.availableLevels.join(', '))}</td>
          </tr>
        `;
      }).join('');
      const countryLinksHtml = STUDENT_COUNTRIES.map(
        (c) => `
          <article class="p-5 rounded-2xl border border-slate-200 bg-white">
            <h2 class="text-xl font-bold"><a href="/visa/student/destinations/${escapeHtml(c.slug)}">Study in ${escapeHtml(c.name)}</a></h2>
            <p class="text-sm mt-2">${escapeHtml(c.overview)}</p>
            <p class="text-xs mt-2"><strong>Intakes:</strong> ${escapeHtml(c.intakesSummary)}</p>
          </article>
        `
      ).join('');
      const bodySnippet = `
        <main class="p-6 md:p-12 max-w-5xl mx-auto text-[#071A33]">
          <h1 class="text-3xl sm:text-4xl font-bold mb-4">Start Your Study Abroad Journey with Azraq Trips</h1>
          <p class="text-base mb-4">${escapeHtml(description)}</p>
          <p class="font-semibold mb-6">${escapeHtml(AZRAQ_STUDENT_SERVICE_CHARGE_LABEL)}</p>
          <section class="mb-8">
            <h2 class="text-2xl font-bold mb-3">Study Destination Comparison (Malaysia vs China vs Türkiye)</h2>
            <table>
              <thead><tr><th>Destination</th><th>Universities</th><th>Intakes</th><th>Study Levels</th></tr></thead>
              <tbody>${countryComparisonRows}</tbody>
            </table>
          </section>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">${countryLinksHtml}</div>
          <nav class="flex flex-wrap gap-4 text-sm font-semibold">
            <a href="/visa/student/institutions">Browse All ${STUDENT_INSTITUTIONS.length} Universities</a>
            <a href="/visa/student/programs">Explore Programs &amp; Degrees</a>
            <a href="/visa/student/checklists">Document Checklists</a>
            <a href="/visa/student/assessment">Free Eligibility Assessment</a>
          </nav>
        </main>
      `;
      return {
        statusCode: 200,
        html: injectSeo(htmlTemplate, {
          title,
          description,
          canonical,
          ogImage: `${SITE_URL}/images/student-visa/hero-campus.jpg`,
          ogType: 'website',
          schemas,
          bodySnippet,
        }),
      };
    }

    if (subPath === 'destinations') {
      const title = 'Study Destinations for Bangladeshi Students | Azraq Trips';
      const description =
        `Explore study destinations including Malaysia, China, and Türkiye with university selection, admission guidance, and document support (${AZRAQ_STUDENT_SERVICE_CHARGE_LABEL}).`;
      const canonical = `${SITE_URL}/visa/student/destinations`;
      return {
        statusCode: 200,
        html: injectSeo(htmlTemplate, {
          title,
          description,
          canonical,
          ogImage: `${SITE_URL}/images/student-visa/hero-campus.jpg`,
          ogType: 'website',
          schemas: [
            getBreadcrumbSchema([
              { name: 'Home', url: '/' },
              { name: 'Student Visa Center', url: '/visa/student' },
              { name: 'Study Destinations', url: '/visa/student/destinations' },
            ]),
          ],
          bodySnippet: `<main class="p-8 max-w-5xl mx-auto text-white"><h1>Study Destinations</h1><p>${escapeHtml(description)}</p></main>`,
        }),
      };
    }

    if (subPath.startsWith('destinations/')) {
      const slug = subPath.replace(/^destinations\//, '').toLowerCase();
      const country = getStudentCountryBySlug(slug);
      if (!country) {
        return render404Page(cleanPath, htmlTemplate);
      }
      const title = `Study in ${country.name} from Bangladesh — Universities & Student Visa | Azraq Trips`;
      const description = country.overview.slice(0, 160);
      const canonical = `${SITE_URL}/visa/student/destinations/${country.slug}`;
      const countryInstitutions = STUDENT_INSTITUTIONS.filter((i) => i.countrySlug === country.slug);
      const instLinksHtml = countryInstitutions
        .map((i) => `<li><a href="/visa/student/institutions/${escapeHtml(i.slug)}">${escapeHtml(i.name)}</a> (${escapeHtml(i.location)}) — ${escapeHtml(i.shortSummary)}</li>`)
        .join('');
      const academicHtml = country.academicRequirements.map((r) => `<li>${escapeHtml(r)}</li>`).join('');
      const englishHtml = country.englishRequirements.map((r) => `<li>${escapeHtml(r)}</li>`).join('');
      const docsHtml = country.requiredDocuments.map((r) => `<li>${escapeHtml(r)}</li>`).join('');
      return {
        statusCode: 200,
        html: injectSeo(htmlTemplate, {
          title,
          description,
          canonical,
          ogImage: `${SITE_URL}${country.heroImage}`,
          ogType: 'website',
          schemas: [
            getBreadcrumbSchema([
              { name: 'Home', url: '/' },
              { name: 'Student Visa Center', url: '/visa/student' },
              { name: `Study in ${country.name}`, url: `/visa/student/destinations/${country.slug}` },
            ]),
            getFAQSchema([
              {
                question: `What are the intakes to study in ${country.name} from Bangladesh?`,
                answer: country.intakesSummary,
              },
              {
                question: `How much does Azraq Trips charge for ${country.name} student visa processing?`,
                answer: AZRAQ_STUDENT_SERVICE_CHARGE_LABEL,
              },
            ]),
          ],
          bodySnippet: `
            <main class="p-8 max-w-5xl mx-auto text-[#071A33]">
              <h1>Study in ${escapeHtml(country.name)} from Bangladesh</h1>
              <p>${escapeHtml(country.overview)}</p>
              <p><strong>Intakes:</strong> ${escapeHtml(country.intakesSummary)} • <strong>${escapeHtml(AZRAQ_STUDENT_SERVICE_CHARGE_LABEL)}</strong></p>
              <section><h2>Academic Requirements</h2><ul>${academicHtml}</ul></section>
              <section><h2>English Language Requirements</h2><ul>${englishHtml}</ul></section>
              <section><h2>Required Admission &amp; Visa Documents</h2><ul>${docsHtml}</ul></section>
              <section><h2>Documented Universities in ${escapeHtml(country.name)} (${countryInstitutions.length})</h2><ul>${instLinksHtml}</ul></section>
            </main>
          `,
        }),
      };
    }

    if (subPath === 'institutions') {
      const title = 'Universities & Programs (Malaysia, China, Türkiye) | Azraq Trips';
      const description = `Browse ${STUDENT_INSTITUTIONS.length} documented institutions across Malaysia, China, and Türkiye with guided admission and student visa support.`;
      const canonical = `${SITE_URL}/visa/student/institutions`;
      const allInstHtml = STUDENT_INSTITUTIONS.map(
        (i) => `<li><a href="/visa/student/institutions/${escapeHtml(i.slug)}">${escapeHtml(i.name)}</a> — ${escapeHtml(i.countryName)} (${escapeHtml(i.location)})${i.worldRank ? ` • ${escapeHtml(i.worldRank)}` : ''}</li>`
      ).join('');
      return {
        statusCode: 200,
        html: injectSeo(htmlTemplate, {
          title,
          description,
          canonical,
          ogImage: `${SITE_URL}/images/student-visa/hero-campus.jpg`,
          ogType: 'website',
          schemas: [
            getBreadcrumbSchema([
              { name: 'Home', url: '/' },
              { name: 'Student Visa Center', url: '/visa/student' },
              { name: 'Universities & Programs', url: '/visa/student/institutions' },
            ]),
          ],
          bodySnippet: `
            <main class="p-8 max-w-5xl mx-auto text-[#071A33]">
              <h1>Universities &amp; Programs (${STUDENT_INSTITUTIONS.length} Institutions)</h1>
              <p>${escapeHtml(description)}</p>
              <ul>${allInstHtml}</ul>
            </main>
          `,
        }),
      };
    }

    if (subPath.startsWith('institutions/')) {
      const slug = subPath.replace(/^institutions\//, '').toLowerCase();
      const inst = getStudentInstitutionBySlug(slug);
      if (!inst) {
        return render404Page(cleanPath, htmlTemplate);
      }
      const country = getStudentCountryBySlug(inst.countrySlug);
      const instSummary = `${inst.name} in ${inst.location}. ${inst.shortSummary}`;
      const title = `${inst.name} (${inst.countryName}) — Programs & Admission Requirements | Azraq Trips`;
      const description = instSummary.slice(0, 160);
      const canonical = `${SITE_URL}/visa/student/institutions/${inst.slug}`;
      const programsHtml = inst.programs
        .slice(0, 20)
        .map((p) => `<li><strong>${escapeHtml(p.name)}</strong> (${escapeHtml(p.studyLevelLabel)}${p.duration ? `, ${escapeHtml(p.duration)}` : ''}${p.teachingLanguage ? `, ${escapeHtml(p.teachingLanguage)}` : ''})</li>`)
        .join('');
      const reqsHtml = inst.admissionRequirements.map((r) => `<li>${escapeHtml(r)}</li>`).join('');
      const docsHtml = inst.requiredDocuments.map((d) => `<li>${escapeHtml(d)}</li>`).join('');
      const collegeSchema = {
        '@context': 'https://schema.org',
        '@type': 'CollegeOrUniversity',
        name: inst.name,
        description: inst.shortSummary,
        url: canonical,
        address: {
          '@type': 'PostalAddress',
          addressLocality: inst.cityRegion,
          addressCountry: inst.countryName,
        },
      };
      return {
        statusCode: 200,
        html: injectSeo(htmlTemplate, {
          title,
          description,
          canonical,
          ogImage: country ? `${SITE_URL}${country.heroImage}` : `${SITE_URL}/images/student-visa/hero-campus.jpg`,
          ogType: 'website',
          schemas: [
            collegeSchema,
            getBreadcrumbSchema([
              { name: 'Home', url: '/' },
              { name: 'Student Visa Center', url: '/visa/student' },
              { name: inst.name, url: `/visa/student/institutions/${inst.slug}` },
            ]),
          ],
          bodySnippet: `
            <main class="p-8 max-w-5xl mx-auto text-[#071A33]">
              <h1>${escapeHtml(inst.name)} (${escapeHtml(inst.countryName)})</h1>
              <p>${escapeHtml(instSummary)}</p>
              <p><strong>Location:</strong> ${escapeHtml(inst.location)}${inst.worldRank ? ` • <strong>Ranking:</strong> ${escapeHtml(inst.worldRank)}` : ''} • <strong>${escapeHtml(AZRAQ_STUDENT_SERVICE_CHARGE_LABEL)}</strong></p>
              ${programsHtml ? `<section><h2>Available Programs</h2><ul>${programsHtml}</ul></section>` : ''}
              <section><h2>Admission Requirements</h2><ul>${reqsHtml}</ul><p>${escapeHtml(inst.englishRequirementsNote)}</p></section>
              <section><h2>Required Documents</h2><ul>${docsHtml}</ul></section>
            </main>
          `,
        }),
      };
    }

    if (subPath === 'programs' || subPath === 'courses') {
      const title = 'Study Abroad Programs & Degrees (Malaysia, China, Türkiye) | Azraq Trips';
      const description =
        `Explore undergraduate, master's, MBBS, engineering, and business programs in Malaysia, China, and Türkiye for Bangladeshi students (${AZRAQ_STUDENT_SERVICE_CHARGE_LABEL}).`;
      const canonical = `${SITE_URL}/visa/student/programs`;
      return {
        statusCode: 200,
        html: injectSeo(htmlTemplate, {
          title,
          description,
          canonical,
          ogImage: `${SITE_URL}/images/student-visa/hero-campus.jpg`,
          ogType: 'website',
          schemas: [
            getBreadcrumbSchema([
              { name: 'Home', url: '/' },
              { name: 'Student Visa Center', url: '/visa/student' },
              { name: 'Programs', url: '/visa/student/programs' },
            ]),
          ],
          bodySnippet: `<main class="p-8 max-w-5xl mx-auto text-white"><h1>Study Abroad Programs for Bangladeshi Students</h1><p>${escapeHtml(description)}</p></main>`,
        }),
      };
    }

    if (subPath === 'checklists' || subPath === 'documents') {
      const title = 'Student Visa Document Checklists from Bangladesh | Azraq Trips';
      const description =
        `Complete student visa and university admission document checklists for Malaysia, China, and Türkiye including transcripts, passport, bank solvency, and medical checks.`;
      const canonical = `${SITE_URL}/visa/student/checklists`;
      return {
        statusCode: 200,
        html: injectSeo(htmlTemplate, {
          title,
          description,
          canonical,
          ogImage: `${SITE_URL}/images/student-visa/hero-campus.jpg`,
          ogType: 'website',
          schemas: [
            getBreadcrumbSchema([
              { name: 'Home', url: '/' },
              { name: 'Student Visa Center', url: '/visa/student' },
              { name: 'Document Checklists', url: '/visa/student/checklists' },
            ]),
          ],
          bodySnippet: `<main class="p-8 max-w-5xl mx-auto text-white"><h1>Student Visa Document Checklists</h1><p>${escapeHtml(description)}</p></main>`,
        }),
      };
    }

    if (subPath === 'assessment' || subPath === 'apply') {
      const title = 'Free Student Visa Eligibility Assessment & Apply | Azraq Trips';
      const description =
        `Check your eligibility for universities in Malaysia, China, and Türkiye and submit your guided study abroad application with Azraq Trips (${AZRAQ_STUDENT_SERVICE_CHARGE_LABEL}).`;
      const canonical = `${SITE_URL}/visa/student/assessment`;
      return {
        statusCode: 200,
        html: injectSeo(htmlTemplate, {
          title,
          description,
          canonical,
          ogImage: `${SITE_URL}/images/student-visa/hero-campus.jpg`,
          ogType: 'website',
          schemas: [
            getBreadcrumbSchema([
              { name: 'Home', url: '/' },
              { name: 'Student Visa Center', url: '/visa/student' },
              { name: 'Eligibility Assessment', url: '/visa/student/assessment' },
            ]),
          ],
          bodySnippet: `<main class="p-8 max-w-5xl mx-auto text-white"><h1>Student Visa Eligibility Assessment</h1><p>${escapeHtml(description)}</p></main>`,
        }),
      };
    }

    return render404Page(cleanPath, htmlTemplate);
  }

  // 10. Visa Detail Page (/visa/:country)
  if (cleanPath.startsWith('/visa/')) {
    const countryParam = cleanPath.replace('/visa/', '').toLowerCase();
    const visa = OFFICIAL_VISA_REQUIREMENTS.find(
      (v) =>
        v.country.toLowerCase().replace(/\s+/g, '-') === countryParam ||
        v.id.toLowerCase() === countryParam ||
        v.country.toLowerCase().includes(countryParam)
    );

    if (!visa) {
      return render404Page(cleanPath, htmlTemplate);
    }

    const title = `${visa.country} Visa for Bangladeshi Citizens – Requirements, Fees & Processing (2026)`;
    const description = `Complete ${visa.country} tourist visa guide for Bangladeshis. Learn mandatory documents, minimum bank balance (${visa.minBankBalance || 'BDT 100,000+'}), processing time (${visa.processingTime || '3–5 Working Days'}), and Embassy in Dhaka guidelines.`;
    const canonical = `${SITE_URL}/visa/${visa.id}`;

    const schemas = [
      getBreadcrumbSchema([
        { name: 'Home', url: '/' },
        { name: 'Visa', url: '/visa' },
        { name: `${visa.country} Visa`, url: `/visa/${visa.id}` },
      ]),
      getFAQSchema([
        {
          question: `How long does it take to process a ${visa.country} visa from Bangladesh?`,
          answer: `Standard processing takes approximately ${visa.processingTime || '3–5 working days'}.`,
        },
        {
          question: `What is the required bank statement for a ${visa.country} visa?`,
          answer: `Applicants generally need a 6-month bank statement with a minimum balance of approximately ${visa.minBankBalance || 'BDT 100,000 – 150,000'} along with a Bank Solvency Certificate.`,
        },
      ]),
    ];

    const bodySnippet = `
      <main class="min-h-screen bg-slate-900 text-white p-6 md:p-12 max-w-4xl mx-auto">
        <nav class="text-xs text-slate-400 mb-4 flex gap-2">
          <a href="/">Home</a> / <a href="/visa">Visa</a> / <span>${escapeHtml(visa.country)}</span>
        </nav>
        <h1 class="text-3xl sm:text-5xl font-black text-white mb-4">${escapeHtml(visa.country)} Tourist Visa Guide</h1>
        <p class="text-slate-200 text-lg mb-8 leading-relaxed">${escapeHtml(description)}</p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div class="p-6 rounded-2xl bg-slate-800 border border-slate-700">
            <h2 class="text-xl font-bold text-sky-400 mb-2">⏱️ Processing Time & Type</h2>
            <p class="text-sm text-slate-300">Processing Time: <strong>${escapeHtml(visa.processingTime || '3–5 Working Days')}</strong></p>
            <p class="text-sm text-slate-300 mt-1">Visa Type: <strong>${escapeHtml(visa.visaType)} (${escapeHtml(visa.entryType || 'Tourist')})</strong></p>
          </div>
          <div class="p-6 rounded-2xl bg-slate-800 border border-slate-700">
            <h2 class="text-xl font-bold text-amber-400 mb-2">৳ Fee & Bank Solvency</h2>
            <p class="text-sm text-slate-300">Estimated Cost: <strong>${escapeHtml(visa.totalEstimatedBDT || visa.embassyFeeBDT || 'BDT 5,000')}</strong></p>
            <p class="text-sm text-slate-300 mt-1">Min. Bank Balance: <strong>${escapeHtml(visa.minBankBalance || 'BDT 100,000+')}</strong></p>
          </div>
        </div>

        <section class="p-6 rounded-2xl bg-slate-800 border border-slate-700 mb-8">
          <h2 class="text-xl font-bold mb-3">Mandatory Documents Required</h2>
          <ul class="space-y-2 text-sm text-slate-300 list-disc list-inside">
            ${(visa.generalRequirements || []).map((doc: string) => `<li>${escapeHtml(doc)}</li>`).join('')}
          </ul>
        </section>
      </main>
    `;

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: DEFAULT_OG_IMAGE,
        ogType: 'article',
        schemas,
        bodySnippet,
      }),
    };
  }

  // 11. Flights Landing Page
  if (cleanPath === '/flights') {
    const title = 'Flights from Dhaka (DAC) – Compare Airfares & Schedules | AzraqTrips';
    const description =
      'Compare flight routes and airfares from Dhaka Hazrat Shahjalal International Airport (DAC) to Bangkok, Kuala Lumpur, Singapore, Dubai, Bali, and Tokyo with AzraqTrips.';
    const canonical = `${SITE_URL}/flights`;

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: DEFAULT_OG_IMAGE,
        ogType: 'website',
        schemas: [
          getBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Flights', url: '/flights' },
          ]),
        ],
        bodySnippet: `
          <main class="min-h-screen bg-slate-900 text-white p-6 md:p-12 max-w-5xl mx-auto">
            <h1 class="text-3xl sm:text-5xl font-black text-white mb-4">Flight Deals & Routes from Dhaka (DAC)</h1>
            <p class="text-slate-200 text-lg mb-8">${escapeHtml(description)}</p>
          </main>
        `,
      }),
    };
  }

  // 12. Tour Packages Landing Page (unified for /packages, /package, /tours, /tour)
  if (cleanPath === '/packages' || cleanPath === '/package' || cleanPath === '/tours' || cleanPath === '/tour') {
    const title = 'International Tour Packages from Bangladesh – AzraqTrips';
    const description =
      'Handcrafted holiday packages from Dhaka with direct airline flights, central accommodations, private transfers, and verified tourist visas for families, couples, and friends.';
    const canonical = `${SITE_URL}/packages`;

    const packageListSchema = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Azraq Trips International Tour Packages from Bangladesh',
      numberOfItems: INITIAL_TOUR_PACKAGES.length,
      itemListElement: INITIAL_TOUR_PACKAGES.slice(0, 30).map((pkg, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'TouristTrip',
          name: pkg.package_name,
          description: pkg.description,
          touristType: 'Bangladeshi Travelers',
          offers: {
            '@type': 'Offer',
            priceCurrency: pkg.currency || 'BDT',
            price: pkg.price,
            availability: 'https://schema.org/InStock',
            url: canonical,
          },
        },
      })),
    };

    const packageRowsHtml = INITIAL_TOUR_PACKAGES.map(
      (pkg) => `
      <tr>
        <td><strong>${escapeHtml(pkg.package_name)}</strong></td>
        <td>${escapeHtml(pkg.country)} (${escapeHtml(pkg.destination_name)})</td>
        <td>${escapeHtml(pkg.duration)}</td>
        <td>৳${Number(pkg.price || 0).toLocaleString('en-US')} BDT</td>
      </tr>
    `
    ).join('');

    const packageCardsHtml = INITIAL_TOUR_PACKAGES.slice(0, 24)
      .map(
        (pkg) => `
      <article class="p-4 rounded-xl border border-slate-200 bg-white">
        <h3 class="font-bold">${escapeHtml(pkg.package_name)} — ${escapeHtml(pkg.country)}</h3>
        <p class="text-sm">${escapeHtml(pkg.description)}</p>
        <p class="text-xs font-semibold">Duration: ${escapeHtml(pkg.duration)} • Starting from ৳${Number(pkg.price || 0).toLocaleString('en-US')} BDT</p>
      </article>
    `
      )
      .join('');

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: DEFAULT_OG_IMAGE,
        ogType: 'website',
        schemas: [
          getOrganizationSchema(),
          packageListSchema,
          getBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Tour Packages', url: '/packages' },
          ]),
          getFAQSchema([
            {
              question: 'What is the starting price of international tour packages from Bangladesh on Azraq Trips?',
              answer: `Land and combo holiday packages on Azraq Trips start from ৳16,500 BDT per person across ${INITIAL_TOUR_PACKAGES.length}+ curated tours in Thailand, Malaysia, Singapore, Maldives, Nepal, Bhutan, Bali, and Dubai.`,
            },
            {
              question: 'Can Azraq Trips customize flight + hotel + visa packages from Dhaka?',
              answer: 'Yes. Every holiday package can be customized with round-trip flights from Dhaka (DAC), halal-friendly hotels, private airport transfers, and tourist visa processing.',
            },
          ]),
        ],
        bodySnippet: `
          <main class="p-6 md:p-12 max-w-6xl mx-auto text-[#071A33]">
            <h1 class="text-3xl sm:text-5xl font-bold mb-4">Handcrafted Holiday Tour Packages from Bangladesh</h1>
            <p class="text-lg mb-8">${escapeHtml(description)}</p>
            <section class="mb-10">
              <h2 class="text-2xl font-bold mb-3">Complete BDT Tour Package Price List (${INITIAL_TOUR_PACKAGES.length} Packages)</h2>
              <table>
                <thead><tr><th>Package Name</th><th>Destination</th><th>Duration</th><th>Starting Price</th></tr></thead>
                <tbody>${packageRowsHtml}</tbody>
              </table>
            </section>
            <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">${packageCardsHtml}</section>
          </main>
        `,
      }),
    };
  }

  // 13. About Page
  if (cleanPath === '/about') {
    const title = 'About AzraqTrips – AI-Powered Travel Agency in Bangladesh';
    const description =
      'Learn about AzraqTrips (Azraq Tours & Travels), an AI-driven travel planning and services platform based in Dhaka, dedicated to providing seamless holiday planning for Bangladeshi tourists.';
    const canonical = `${SITE_URL}/about`;

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: DEFAULT_OG_IMAGE,
        ogType: 'website',
        schemas: [
          getOrganizationSchema(),
          getBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'About Us', url: '/about' },
          ]),
        ],
        bodySnippet: `
          <main class="min-h-screen bg-slate-900 text-white p-6 md:p-12 max-w-4xl mx-auto">
            <h1 class="text-3xl sm:text-5xl font-black text-white mb-4">About AzraqTrips</h1>
            <p class="text-slate-200 text-lg leading-relaxed mb-6">${escapeHtml(description)}</p>
          </main>
        `,
      }),
    };
  }

  // 14. Contact Page
  if (cleanPath === '/contact') {
    const title = 'Contact AzraqTrips – Bangladesh Travel Desk & 24/7 WhatsApp Support';
    const description =
      'Get in touch with AzraqTrips for custom flight quotes, visa processing assistance, or itinerary support in Bangladesh. WhatsApp: +8801851172032.';
    const canonical = `${SITE_URL}/contact`;

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: DEFAULT_OG_IMAGE,
        ogType: 'website',
        schemas: [
          getOrganizationSchema(),
          getBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Contact', url: '/contact' },
          ]),
        ],
        bodySnippet: `
          <main class="min-h-screen bg-slate-900 text-white p-6 md:p-12 max-w-4xl mx-auto">
            <h1 class="text-3xl sm:text-5xl font-black text-white mb-4">Contact AzraqTrips</h1>
            <p class="text-slate-200 text-lg leading-relaxed mb-6">Our travel advisors are available 24/7 via WhatsApp and through our Bangladesh operations desk.</p>
            <div class="p-6 rounded-2xl bg-slate-800 border border-slate-700 space-y-3">
              <p>📍 <strong>Address:</strong> Bangladesh</p>
              <p>📞 <strong>Phone & WhatsApp:</strong> +8801851172032</p>
              <p>✉️ <strong>Email:</strong> info@azraqtrips.com</p>
            </div>
          </main>
        `,
      }),
    };
  }

  // 15. Hotels & Resorts Page
  if (cleanPath === '/hotels' || cleanPath === '/hotel' || cleanPath === '/resorts') {
    const title = 'Hotels & Resorts for Bangladeshi Travelers – AzraqTrips';
    const description =
      'Book verified 4-star and 5-star hotels in Bangkok, Kuala Lumpur, Singapore, Bali, Dubai, and Cox\'s Bazar. Transparent BDT pricing, halal dining options, and instant room hold.';
    const canonical = `${SITE_URL}/hotels`;

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: DEFAULT_OG_IMAGE,
        ogType: 'website',
        schemas: [
          getOrganizationSchema(),
          getBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Hotels & Resorts', url: '/hotels' },
          ]),
        ],
        bodySnippet: `
          <main class="min-h-screen bg-slate-900 text-white p-6 md:p-12 max-w-6xl mx-auto">
            <h1 class="text-3xl sm:text-5xl font-black text-white mb-4">Hotels & Resorts Curated for You</h1>
            <p class="text-slate-200 text-lg leading-relaxed mb-6">${escapeHtml(description)}</p>
          </main>
        `,
      }),
    };
  }

  // 16. Activities Page
  if (cleanPath === '/activities' || cleanPath === '/activity' || cleanPath === '/tours-activities' || cleanPath === '/experiences') {
    const title = 'Tours & Activities for Bangladeshi Travelers – AzraqTrips';
    const description =
      'Discover and book handpicked Asian tours, theme park tickets, island excursions, and cultural experiences verified for Bangladeshi travelers.';
    const canonical = `${SITE_URL}/activities`;

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: DEFAULT_OG_IMAGE,
        ogType: 'website',
        schemas: [
          getOrganizationSchema(),
          getBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Activities & Experiences', url: '/activities' },
          ]),
        ],
        bodySnippet: `
          <main class="min-h-screen bg-slate-900 text-white p-6 md:p-12 max-w-6xl mx-auto">
            <h1 class="text-3xl sm:text-5xl font-black text-white mb-4">Tours & Activities</h1>
            <p class="text-slate-200 text-lg leading-relaxed mb-6">${escapeHtml(description)}</p>
          </main>
        `,
      }),
    };
  }

  // 18. Trip Planner Workspace Page
  if (['/feed', '/buddies', '/community', '/travel-buddies'].includes(cleanPath)) {
    const title = 'Travel Buddies – Find Travel Companions | Azraq Trips';
    const description = 'Meet travelers from Bangladesh, share destination tips and travel stories, and explore upcoming group trips with the Azraq Trips Travel Buddies community.';
    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical: `${SITE_URL}/feed`,
        ogImage: DEFAULT_OG_IMAGE,
        ogType: 'website',
        schemas: [
          getOrganizationSchema(),
          getBreadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Travel Buddies', url: '/feed' }]),
        ],
        bodySnippet: `<main class="max-w-6xl mx-auto p-6 text-ink">
          <h1 class="text-3xl font-bold">Travel Buddies</h1>
          <p class="mt-3 text-muted">${escapeHtml(description)}</p>
        </main>`,
      }),
    };
  }

  if (cleanPath === '/planner' || cleanPath === '/trip-planner') {
    const title = 'Interactive Trip Planner & Asia Map – AzraqTrips';
    const description =
      'Plan international trips from Dhaka with custom day-by-day itineraries, BDT cost tracking, visa classifications, and route maps.';
    const canonical = `${SITE_URL}/planner`;

    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title,
        description,
        canonical,
        ogImage: DEFAULT_OG_IMAGE,
        ogType: 'website',
        schemas: [
          getOrganizationSchema(),
          getBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Trip Planner', url: '/planner' },
          ]),
        ],
        bodySnippet: `
          <main class="min-h-screen bg-[#FAF8F5] text-[#071A33] p-6 md:p-12 max-w-6xl mx-auto">
            <h1 class="text-3xl sm:text-5xl font-semibold text-[#071A33] mb-4">Interactive Trip Planner</h1>
            <p class="text-slate-600 text-lg leading-relaxed mb-6">${escapeHtml(description)}</p>
          </main>
        `,
      }),
    };
  }

  if (cleanPath === '/map' || cleanPath === '/search') {
    const search = cleanPath === '/search';
    const title = search
      ? 'Search Destinations, Trips and Travel Guides | Azraq Trips'
      : 'Interactive Asia Map and Destination Guide | Azraq Trips';
    const description = search
      ? 'Search Azraq Trips for destinations, holiday packages and practical travel guides. Compare trip ideas and find useful resources for your next journey from Dhaka.'
      : 'Explore Asian destinations on an interactive map, compare places to visit and discover practical travel guides to help plan your next journey from Bangladesh.';
    return {
      statusCode: 200,
      html: injectSeo(htmlTemplate, {
        title, description, canonical: SITE_URL + cleanPath,
        ogImage: DEFAULT_OG_IMAGE, ogType: 'website', noindex: search,
        schemas: [getOrganizationSchema()],
        bodySnippet: `<main><h1>${title}</h1><p>${description}</p></main>`,
      }),
    };
  }

  // Fallback 404 for unknown public URLs
  return render404Page(cleanPath, htmlTemplate);
}

function render404Page(pathname: string, htmlTemplate: string): SeoRenderResult {
  const title = 'Page Not Found (404) – AzraqTrips';
  const description =
    'The page you requested could not be found. Discover popular Asian travel destinations, visa requirements, flight schedules, and travel guides on AzraqTrips.';
  const canonical = `${SITE_URL}/404`;

  const bodySnippet = `
    <main class="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center">
      <span class="text-xs font-black text-blue-400 uppercase tracking-widest mb-2">404 Error</span>
      <h1 class="text-3xl sm:text-5xl font-black mb-4">Looks like you've wandered off the map!</h1>
      <p class="text-slate-300 max-w-md mb-8 text-sm sm:text-base">${escapeHtml(description)}</p>
      <div class="flex gap-4">
        <a href="/" class="px-6 py-3 rounded-xl bg-blue-600 text-white font-bold">Return Home</a>
        <a href="/destinations" class="px-6 py-3 rounded-xl bg-slate-800 text-white font-bold">Explore Destinations</a>
      </div>
    </main>
  `;

  const html = injectSeo(htmlTemplate, {
    title,
    description,
    canonical,
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    noindex: true,
    schemas: [],
    bodySnippet,
  });

  return { statusCode: 404, html };
}

interface InjectSeoParams {
  title: string;
  description: string;
  canonical: string;
  ogImage: string;
  ogType: string;
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  noindex?: boolean;
  schemas: any[];
  bodySnippet?: string;
}

function injectSeo(template: string, params: InjectSeoParams): string {
  const path = pageKey(new URL(params.canonical, SITE_URL).pathname);
  const entry = metadata[path];
  if (entry && !params.noindex) params = { ...params, title: entry[0], description: entry[1] };
  const notes = planningNotes[path];
  if (notes && params.bodySnippet && !params.noindex) {
    const [heading, ...paragraphs] = notes;
    params.bodySnippet += '<section><h2>' + escapeHtml(heading) + '</h2>' +
      paragraphs.map(p => '<p>' + escapeHtml(p) + '</p>').join('') + '</section>';
  }
  const robotsDirective = params.noindex
    ? '<meta name="robots" content="noindex, nofollow" />'
    : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />';

  const jsonLdScripts = params.schemas
    .filter(Boolean)
    .map((s) => `<script type="application/ld+json">\n${JSON.stringify(s, null, 2).replace(/</g, '\\u003c')}\n</script>`)
    .join('\n');

  const safeCanonical = escapeHtml(params.canonical);
  const safeOgImage = escapeHtml(params.ogImage);
  const safeOgType = escapeHtml(params.ogType);

  const metaHead = `
    <title>${escapeHtml(params.title)}</title>
    <meta name="description" content="${escapeHtml(params.description)}" />
    <link rel="canonical" href="${safeCanonical}" />
    ${robotsDirective}
    
    <!-- Open Graph -->
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:title" content="${escapeHtml(params.title)}" />
    <meta property="og:description" content="${escapeHtml(params.description)}" />
    <meta property="og:url" content="${safeCanonical}" />
    <meta property="og:type" content="${safeOgType}" />
    <meta property="og:image" content="${safeOgImage}" />
    <meta property="og:image:alt" content="${escapeHtml(params.title)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:locale" content="en_US" />

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content="@azraqtrips" />
    <meta name="twitter:title" content="${escapeHtml(params.title)}" />
    <meta name="twitter:description" content="${escapeHtml(params.description)}" />
    <meta name="twitter:image" content="${safeOgImage}" />

    ${params.publishedTime ? `<meta property="article:published_time" content="${escapeHtml(params.publishedTime)}" />` : ''}
    ${params.modifiedTime ? `<meta property="article:modified_time" content="${escapeHtml(params.modifiedTime)}" />` : ''}
    ${params.author ? `<meta name="author" content="${escapeHtml(params.author)}" />` : ''}

    ${jsonLdScripts}
  `;

  let result = template;

  // Clean out default title and canonical from template
  result = result.replace(/<title>.*?<\/title>/is, '');
  result = result.replace(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi, '');
  result = result.replace(/<meta\b[^>]*\b(?:name|property)=["'](?:description|robots|og:[^"']+|twitter:[^"']+)["'][^>]*>/gi, '');
  result = result.replace(/<script type="application\/ld\+json">.*?<\/script>/gis, '');

  result = result.replace('</head>', `${metaHead}\n</head>`);

  // Render semantic SSR HTML directly inside #root (not hidden in <noscript>) so Googlebot,
  // ChatGPT Search, Perplexity, Claude, and HTML crawlers read all pricing, visa rules, and
  // guides on the initial HTTP response. React replaces #root cleanly on client mount.
  if (params.bodySnippet) {
    result = result.replace(
      /<div id="root">\s*<\/div>/is,
      `<div id="root"><div class="azraq-ssr-shell" style="min-height:100vh;background:#E7F1F8;color:#071A33">${params.bodySnippet}</div></div>`
    );
  }

  return result;
}
