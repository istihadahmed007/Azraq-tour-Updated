import { LiveHotelSearch } from './LiveHotelSearch';
import { getAffiliateLink, trackAffiliateClick } from '../data/agencyConfig';
import { showCardPlaceholder } from '../utils/cardImage';
import { stayNights, validStay, type HotelSearch } from '../utils/hotelSearch';
import { tripDate } from '../utils/tripDates';
import { reportEnquiry } from '../services/nexus';
import React, { useState, useMemo } from 'react';
import { SEOHead } from './SEOHead';
import { Breadcrumbs } from './Breadcrumbs';
import { SITE_URL, getBreadcrumbSchema } from '../lib/seo';
import { hotelService, HotelQuoteRequest } from '../services/hotelService';
import { useAuth } from '../context/AuthContext';
import { KlookActivitiesWidget, KlookWidgetFallbackCard } from './KlookActivitiesWidget';
import { ErrorBoundary } from './shared/ErrorBoundary';
import {
  Building2,
  Search,
  MapPin,
  Calendar,
  Users,
  Star,
  Filter,
  Grid,
  List,
  CheckCircle2,
  ExternalLink,
  PhoneCall,
  Sparkles,
  Wifi,
  Coffee,
  Utensils,
  Car,
  Tv,
  Waves,
  ShieldCheck,
  ArrowRight,
  Info,
  DollarSign,
  X,
  MessageCircle,
} from 'lucide-react';

export interface HotelItem {
  id: string;
  name: string;
  destination: string;
  city: string;
  country: string;
  stars: number;
  ratingScore: number;
  reviewCount: number;
  reviewLabel: string;
  pricePerNightBDT: number;
  originalPriceBDT: number;
  roomType: string;
  imageUrl: string;
  amenities: string[];
  propertyType: 'Luxury Resort' | 'City Hotel' | 'Boutique Hotel' | 'Family Suite' | 'Villa';
  featuredTag?: string;
  halalCertified?: boolean;
  breakfastIncluded?: boolean;
  freeCancellation?: boolean;
  distanceToCenter?: string;
}

export const CURATED_HOTELS: HotelItem[] = [
  {
    id: 'htl-bkk-landmark',
    name: 'The Landmark Bangkok Sukhumvit',
    destination: 'Bangkok',
    city: 'Bangkok',
    country: 'Thailand',
    stars: 5,
    ratingScore: 9.1,
    reviewCount: 2840,
    reviewLabel: 'Exceptional',
    pricePerNightBDT: 14500,
    originalPriceBDT: 18900,
    roomType: 'Premium King Room (City Skyline View)',
    imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
    amenities: ['Halal Breakfast', 'Swimming Pool', 'Free High-Speed WiFi', 'Airport Shuttle', 'Fitness Center', 'Spa'],
    propertyType: 'Luxury Resort',
    featuredTag: 'Bestseller for BD Travelers',
    halalCertified: true,
    breakfastIncluded: true,
    freeCancellation: true,
    distanceToCenter: '50m from Nana BTS Station',
  },
  {
    id: 'htl-bkk-amari-watergate',
    name: 'Amari Bangkok Pratunam',
    destination: 'Bangkok',
    city: 'Bangkok',
    country: 'Thailand',
    stars: 5,
    ratingScore: 8.9,
    reviewCount: 3120,
    reviewLabel: 'Excellent',
    pricePerNightBDT: 12800,
    originalPriceBDT: 16500,
    roomType: 'Deluxe City View Twin/King',
    imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
    amenities: ['Halal Dining', 'Rooftop Pool', 'Free WiFi', 'Pratunam Market Walking Distance', 'Spa'],
    propertyType: 'City Hotel',
    featuredTag: 'Shopping Hub',
    halalCertified: true,
    breakfastIncluded: true,
    freeCancellation: true,
    distanceToCenter: 'Pratunam Market Opposite',
  },
  {
    id: 'htl-kl-traders',
    name: 'Traders Hotel by Shangri-La Kuala Lumpur',
    destination: 'Kuala Lumpur',
    city: 'Kuala Lumpur',
    country: 'Malaysia',
    stars: 5,
    ratingScore: 9.3,
    reviewCount: 4210,
    reviewLabel: 'Superb',
    pricePerNightBDT: 11900,
    originalPriceBDT: 15200,
    roomType: 'Deluxe Twin Room (Direct Petronas Towers View)',
    imageUrl: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=800&q=80',
    amenities: ['Twin Towers View', 'Halal Certified Kitchen', 'SkyBar Pool', 'Free WiFi', 'KLCC Buggy Service'],
    propertyType: 'City Hotel',
    featuredTag: 'Iconic View',
    halalCertified: true,
    breakfastIncluded: true,
    freeCancellation: true,
    distanceToCenter: 'Direct access to KLCC Park',
  },
  {
    id: 'htl-kl-swiss-garden',
    name: 'Swiss-Garden Hotel & Residences Bukit Bintang',
    destination: 'Kuala Lumpur',
    city: 'Kuala Lumpur',
    country: 'Malaysia',
    stars: 4,
    ratingScore: 8.6,
    reviewCount: 2450,
    reviewLabel: 'Very Good',
    pricePerNightBDT: 6800,
    originalPriceBDT: 8900,
    roomType: 'Executive Deluxe Room',
    imageUrl: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80',
    amenities: ['Outdoor Pool', 'Free WiFi', 'Breakfast Buffet', 'Jalan Alor Street Food Access'],
    propertyType: 'Family Suite',
    featuredTag: 'Best Value',
    halalCertified: true,
    breakfastIncluded: true,
    freeCancellation: true,
    distanceToCenter: '5 mins to Bukit Bintang MRT',
  },
  {
    id: 'htl-sg-mbs',
    name: 'Marina Bay Sands Singapore',
    destination: 'Singapore',
    city: 'Singapore',
    country: 'Singapore',
    stars: 5,
    ratingScore: 9.4,
    reviewCount: 6540,
    reviewLabel: 'World Icon',
    pricePerNightBDT: 68000,
    originalPriceBDT: 79000,
    roomType: 'Sands Premier Room (Gardens View)',
    imageUrl: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80',
    amenities: ['World-Famous Infinity Pool', 'Banyan Tree Spa', 'Skypark Access', 'Free WiFi', 'Fine Dining'],
    propertyType: 'Luxury Resort',
    featuredTag: 'Ultra Luxury',
    halalCertified: false,
    breakfastIncluded: true,
    freeCancellation: true,
    distanceToCenter: 'Bayfront MRT Connected',
  },
  {
    id: 'htl-sg-v-hotel-lavender',
    name: 'V Hotel Lavender Singapore',
    destination: 'Singapore',
    city: 'Singapore',
    country: 'Singapore',
    stars: 4,
    ratingScore: 8.4,
    reviewCount: 5120,
    reviewLabel: 'Convenient Hub',
    pricePerNightBDT: 14200,
    originalPriceBDT: 17500,
    roomType: 'Superior Queen Room',
    imageUrl: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80',
    amenities: ['Direct MRT Station Access', 'Outdoor Pool', 'Free WiFi', 'Halal Food Nearby'],
    propertyType: 'City Hotel',
    featuredTag: 'Top Pick for Transit',
    halalCertified: true,
    breakfastIncluded: false,
    freeCancellation: true,
    distanceToCenter: 'Directly Above Lavender MRT',
  },
  {
    id: 'htl-bali-ayana',
    name: 'AYANA Resort and Spa Jimbaran',
    destination: 'Bali',
    city: 'Bali',
    country: 'Indonesia',
    stars: 5,
    ratingScore: 9.5,
    reviewCount: 3890,
    reviewLabel: 'Paradise Luxury',
    pricePerNightBDT: 34000,
    originalPriceBDT: 42000,
    roomType: 'Resort View King Suite with Ocean Breeze',
    imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80',
    amenities: ['Private Beach', '12 Swimming Pools', 'Rock Bar Priority Access', 'Thalassotherapy Spa', 'Free WiFi'],
    propertyType: 'Luxury Resort',
    featuredTag: 'Honeymoon Favorite',
    halalCertified: true,
    breakfastIncluded: true,
    freeCancellation: true,
    distanceToCenter: 'Private Cliffside Jimbaran',
  },
  {
    id: 'htl-bali-anvaya',
    name: 'The Anvaya Beach Resort Kuta',
    destination: 'Bali',
    city: 'Bali',
    country: 'Indonesia',
    stars: 5,
    ratingScore: 9.0,
    reviewCount: 2950,
    reviewLabel: 'Beachfront Gem',
    pricePerNightBDT: 13500,
    originalPriceBDT: 17800,
    roomType: 'Deluxe Pool Access Room',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    amenities: ['Direct Beachfront', '5 Lagoon Pools', 'Halal Dining Options', 'Kids Club', 'Free Airport Shuttle'],
    propertyType: 'Luxury Resort',
    featuredTag: 'Direct Beach',
    halalCertified: true,
    breakfastIncluded: true,
    freeCancellation: true,
    distanceToCenter: '500m to Waterbom Bali',
  },
  {
    id: 'htl-dxb-atlantis',
    name: 'Atlantis, The Palm Dubai',
    destination: 'Dubai',
    city: 'Dubai',
    country: 'UAE',
    stars: 5,
    ratingScore: 9.3,
    reviewCount: 7890,
    reviewLabel: 'Iconic Resort',
    pricePerNightBDT: 52000,
    originalPriceBDT: 65000,
    roomType: 'Ocean King Room (Arabian Sea View)',
    imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
    amenities: ['Aquaventure Waterpark Included', 'Lost Chambers Aquarium', 'Private Beach', 'Halal Dining', 'Spa'],
    propertyType: 'Luxury Resort',
    featuredTag: 'Theme Park Included',
    halalCertified: true,
    breakfastIncluded: true,
    freeCancellation: true,
    distanceToCenter: 'Palm Jumeirah Crescent',
  },
  {
    id: 'htl-dxb-rovee-downtown',
    name: 'Rove Downtown Dubai',
    destination: 'Dubai',
    city: 'Dubai',
    country: 'UAE',
    stars: 4,
    ratingScore: 9.1,
    reviewCount: 4620,
    reviewLabel: 'Superb Value',
    pricePerNightBDT: 11500,
    originalPriceBDT: 14800,
    roomType: 'Rover Room (Burj Khalifa View)',
    imageUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80',
    amenities: ['Burj Khalifa View Pool', 'Free High-Speed WiFi', '24/7 Supermarket', 'Laundromat', 'Cinema'],
    propertyType: 'City Hotel',
    featuredTag: 'Burj Khalifa View',
    halalCertified: true,
    breakfastIncluded: false,
    freeCancellation: true,
    distanceToCenter: '5 mins to Dubai Mall',
  },
  {
    id: 'htl-cxb-sayeman',
    name: "Sayeman Beach Resort Cox's Bazar",
    destination: "Cox's Bazar",
    city: "Cox's Bazar",
    country: 'Bangladesh',
    stars: 5,
    ratingScore: 9.2,
    reviewCount: 3180,
    reviewLabel: 'Beachfront Premium',
    pricePerNightBDT: 10500,
    originalPriceBDT: 13500,
    roomType: 'Infinity Sea View Room with Private Balcony',
    imageUrl: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=800&q=80',
    amenities: ['Direct Kolatoli Beach', 'Infinity Ocean Pool', 'Halal Buffet Breakfast', 'Gym', 'Free WiFi'],
    propertyType: 'Luxury Resort',
    featuredTag: 'Top Pick BD',
    halalCertified: true,
    breakfastIncluded: true,
    freeCancellation: true,
    distanceToCenter: 'Marine Drive Kolatoli',
  },
  {
    id: 'htl-sylhet-grand-sultan',
    name: 'Grand Sultan Tea Resort & Golf Sreemangal',
    destination: 'Sylhet',
    city: 'Sreemangal',
    country: 'Bangladesh',
    stars: 5,
    ratingScore: 9.4,
    reviewCount: 2190,
    reviewLabel: 'Nature Luxury',
    pricePerNightBDT: 13800,
    originalPriceBDT: 17200,
    roomType: 'King Deluxe Tea Garden View',
    imageUrl: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=800&q=80',
    amenities: ['9-Hole Golf Course', '3 Temperature-Controlled Pools', 'Halal Dining', 'Spa', 'Tea Garden Trails'],
    propertyType: 'Luxury Resort',
    featuredTag: 'Nature Retreat',
    halalCertified: true,
    breakfastIncluded: true,
    freeCancellation: true,
    distanceToCenter: 'Radhanagar, Sreemangal',
  },
];

interface HotelsViewProps {
  initialSearch?: HotelSearch;
  onNavigateToView?: (view: string) => void;
}

export const HotelsView: React.FC<HotelsViewProps> = ({ onNavigateToView, initialSearch }) => {
  const { user, showToast } = useAuth();

  const [quotes, setQuotes] = useState(false);
  // Search & Filter State
  const city = initialSearch?.city || '';
  const destination = CURATED_HOTELS.find(h => h.destination.toLowerCase() === city.toLowerCase())?.destination;
  const [searchDestination, setSearchDestination] = useState(destination || 'All');
  const [searchKeyword, setSearchKeyword] = useState(destination ? '' : city);
  const [checkInDate, setCheckInDate] = useState(initialSearch?.checkIn || tripDate(7));
  const [checkOutDate, setCheckOutDate] = useState(initialSearch?.checkOut || tripDate(11));
  const [guestCount, setGuestCount] = useState(initialSearch?.guests || 2);
  const [roomCount, setRoomCount] = useState(initialSearch?.rooms || 1);
  const stayValid = validStay(checkInDate, checkOutDate, tripDate(0));
  const nights = stayNights(checkInDate, checkOutDate);
  const [selectedStar, setSelectedStar] = useState<number | 'All'>('All');
  const [selectedPropertyType, setSelectedPropertyType] = useState<string>('All');
  const [halalOnly, setHalalOnly] = useState<boolean>(false);
  const [breakfastOnly, setBreakfastOnly] = useState<boolean>(false);
  const [maxPrice, setMaxPrice] = useState<number>(75000);
  const [sortBy, setSortBy] = useState<'recommended' | 'priceAsc' | 'priceDesc' | 'rating'>('recommended');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Hotel Quotation Modal
  const [activeHotelQuote, setActiveHotelQuote] = useState<HotelItem | null>(null);
  const submitting = React.useRef(false);
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);
  const [quoteForm, setQuoteForm] = useState({
    name: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    specialNotes: '',
  });

  const destinationsList = useMemo(() => {
    return ['All', 'Bangkok', 'Kuala Lumpur', 'Singapore', 'Bali', 'Dubai', "Cox's Bazar", 'Sylhet'];
  }, []);

  const filteredHotels = useMemo(() => {
    return CURATED_HOTELS.filter((hotel) => {
      const matchDest =
        searchDestination === 'All' ||
        hotel.destination.toLowerCase().includes(searchDestination.toLowerCase()) ||
        hotel.country.toLowerCase().includes(searchDestination.toLowerCase());

      const matchKeyword =
        !searchKeyword.trim() ||
        hotel.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        hotel.destination.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        hotel.country.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        hotel.amenities.some((a) => a.toLowerCase().includes(searchKeyword.toLowerCase()));

      const matchStar = selectedStar === 'All' || hotel.stars === selectedStar;
      const matchType = selectedPropertyType === 'All' || hotel.propertyType === selectedPropertyType;
      const matchHalal = !halalOnly || hotel.halalCertified;
      const matchBreakfast = !breakfastOnly || hotel.breakfastIncluded;
      const matchPrice = hotel.pricePerNightBDT <= maxPrice;

      return matchDest && matchKeyword && matchStar && matchType && matchHalal && matchBreakfast && matchPrice;
    }).sort((a, b) => {
      if (sortBy === 'priceAsc') return a.pricePerNightBDT - b.pricePerNightBDT;
      if (sortBy === 'priceDesc') return b.pricePerNightBDT - a.pricePerNightBDT;
      if (sortBy === 'rating') return b.ratingScore - a.ratingScore;
      return 0; // Default recommended
    });
  }, [
    searchDestination,
    searchKeyword,
    selectedStar,
    selectedPropertyType,
    halalOnly,
    breakfastOnly,
    maxPrice,
    sortBy,
  ]);

  const handleOpenHotelQuote = (hotel: HotelItem) => {
    if (!stayValid) return showToast('Choose a valid check-in and later check-out.', 'error');
    setActiveHotelQuote(hotel);
    setQuoteForm({
      name: user?.fullName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      specialNotes: '',
    });
  };

  const handleSubmitHotelQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeHotelQuote || isSubmittingQuote) return;

    if (!quoteForm.name.trim() || !quoteForm.phone.trim()) {
      showToast('Please provide your name and contact phone number.', 'error');
      return;
    }

    if (quoteForm.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(quoteForm.email.trim())) {
      showToast('Please enter a valid email address or leave blank for WhatsApp inquiry.', 'error');
      return;
    }

    if (submitting.current) return;
    submitting.current = true;
    setIsSubmittingQuote(true);
    try {
      const res = await hotelService.requestHotelQuote({
        customerName: quoteForm.name.trim(),
        email: quoteForm.email.trim() || undefined,
        phone: quoteForm.phone.trim(),
        destination: activeHotelQuote.destination,
        hotelName: activeHotelQuote.name,
        checkInDate,
        checkOutDate,
        roomType: activeHotelQuote.roomType,
        guestsCount: guestCount,
        roomsCount: roomCount,
        budgetBDT: activeHotelQuote.pricePerNightBDT,
        specialRequests: quoteForm.specialNotes,
      });

      reportEnquiry('hotel', res, { name: quoteForm.name, phone: quoteForm.phone, email: quoteForm.email });
      const genuineId = res.id || res.quote?.id || 'SUBMITTED';
      showToast(`Hotel quote request for ${activeHotelQuote.name} submitted! Reference ID: ${genuineId}. Our Dhaka desk will contact you via WhatsApp.`, 'success');
      setActiveHotelQuote(null);
    } catch (err: any) {
      showToast(err.message || 'Could not submit quote. Please contact +880 1851-172032 directly.', 'error');
    } finally {
      submitting.current = false;
      setIsSubmittingQuote(false);
    }
  };

  const canonicalUrl = `${SITE_URL}/hotels`;
  const structuredData = [
    getBreadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'Hotels & Resorts', url: '/hotels' },
    ]),
  ];

  return (
    <div className="w-full bg-transparent min-h-screen pb-24 text-slate-900">
      <SEOHead
        title="Hotels & Resorts for Bangladeshi Travelers – AzraqTrips"
        description="Search live hotel rates by destination, dates and guests. Compare rooms and cancellation terms with Azraq Trips on Nuitée, or request a quote from our Dhaka team."
        canonical={canonicalUrl}
        keywords={[
          'Bangkok hotels for Bangladeshi',
          'Kuala Lumpur hotels BDT',
          'Singapore hotels halal breakfast',
          'Bali luxury resorts Dhaka',
          'Dubai hotels Burj view',
          'Coxs Bazar 5 star hotel booking',
        ]}
        structuredData={structuredData}
      />

      {/* Hero Search Section */}
      <section className="bg-transparent text-ink pt-8 pb-12 px-4 sm:px-6 lg:px-8 border-b border-line">
        <div className="max-w-7xl mx-auto space-y-6">
          <Breadcrumbs
            items={[
              { name: 'Home', onClick: () => onNavigateToView && onNavigateToView('discover') },
              { name: 'Hotels & Resorts' },
            ]}
            className="text-muted"
          />

          <div className="rounded-3xl bg-cover bg-center p-4 sm:p-9 shadow-lg" style={{backgroundImage:"linear-gradient(105deg,rgba(4,27,52,.85),rgba(6,55,73,.34)),url('/images/hero/coast.webp')"}}>
            <p className="text-xs font-bold tracking-[.16em] uppercase !text-white">Azraq Trips · Hotels &amp; Resorts</p>
            <h1 className="mt-2 mb-6 text-3xl sm:text-5xl tracking-tight font-manrope font-bold !text-white">Where will you stay?</h1>
            <div className="rounded-2xl bg-white/95 backdrop-blur-md p-4 sm:p-6">
              <LiveHotelSearch initial={initialSearch}/>
            </div>
          </div>
          <button type="button" aria-expanded={quotes} onClick={()=>setQuotes(!quotes)} className="inline-flex min-h-12 items-center gap-2 bg-white rounded-xl px-5 font-semibold text-[#075672] shadow-sm">
            <Building2 size={18}/>{quotes ? 'Hide hotel quotes' : 'Request a quote from our Dhaka team'}
          </button>
        </div>
      </section>
      <div hidden={!quotes}>
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="p-4 rounded-xl bg-white text-slate-800">
            <h2 className="text-xl font-bold">Hotel quote estimates</h2>
            <p>These sample rates are estimates per room. A quote does not reserve a room.</p>
          </div>
          {/* Unified Hotel Search Bar */}
          <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-[0_12px_32px_rgba(7,26,51,0.16)] border border-[#071A33]/12 text-slate-900 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Destination Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#071A33] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#086788]" />
                  <span>Destination / City</span>
                </label>
                <select
                  aria-label="Destination" value={searchDestination}
                  onChange={(e) => setSearchDestination(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-xs sm:text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:border-[#086788]"
                >
                  {destinationsList.map((d) => (
                    <option key={d} value={d}>
                      {d === 'All' ? 'All Popular Destinations' : `${d}`}
                    </option>
                  ))}
                </select>
              </div>

              {/* Check-In / Check-Out */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#071A33] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#086788]" />
                  <span>Check-In &amp; Check-Out</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date" aria-label="Check-in"
                    min={tripDate(0)} value={checkInDate}
                    onChange={(e) => { const day = e.target.value; setCheckInDate(day);
                      if (day && day >= checkOutDate) setCheckOutDate(tripDate(1, day)); }}
                    className="w-full px-2.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:border-[#086788]"
                  />
                  <input
                    type="date" aria-label="Check-out"
                    min={tripDate(1, checkInDate)} value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="w-full px-2.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:border-[#086788]"
                  />
                </div>
              </div>

              {!stayValid && <p role="alert">Choose a check-in from today and a later check-out.</p>}
              {/* Guests & Rooms */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#071A33] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#086788]" />
                  <span>Guests &amp; Rooms</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="Guests" value={guestCount}
                    onChange={(e) => { setGuestCount(Number(e.target.value)); setRoomCount(Math.min(roomCount, Number(e.target.value))); }}
                    className="w-full px-2.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6].map((num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Rooms" value={roomCount}
                    onChange={(e) => setRoomCount(Number(e.target.value))}
                    className="w-full px-2.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none"
                  >
                    {[1, 2, 3, 4].slice(0, guestCount).map((num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? 'Room' : 'Rooms'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Keyword Search */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#071A33] flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5 text-[#086788]" />
                  <span>Hotel Name / Amenity</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    aria-label="Hotel name or amenity" value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    placeholder="e.g. Sukhumvit, Pool..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-xs sm:text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:border-[#086788]"
                  />
                  {searchKeyword && (
                    <button
                      type="button"
                      onClick={() => setSearchKeyword('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Filter Chips */}
            <div className="pt-2 border-t border-[#071A33]/8 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-600">Quick Filters:</span>

                <button
                  type="button"
                  onClick={() => setHalalOnly(!halalOnly)}
                  className={`px-3 py-1.5 rounded-full font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                    halalOnly
                      ? 'bg-[#086788] text-white'
                      : 'bg-[#FAF8F5] hover:bg-slate-100 text-[#071A33] border border-[#071A33]/12'
                  }`}
                >
                  <Utensils className="w-3 h-3" />
                  <span>Halal Certified</span>
                </button>

                <button
                  type="button"
                  onClick={() => setBreakfastOnly(!breakfastOnly)}
                  className={`px-3 py-1.5 rounded-full font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                    breakfastOnly
                      ? 'bg-[#086788] text-white'
                      : 'bg-[#FAF8F5] hover:bg-slate-100 text-[#071A33] border border-[#071A33]/12'
                  }`}
                >
                  <Coffee className="w-3 h-3" />
                  <span>Breakfast Included</span>
                </button>

                <div className="flex items-center gap-1">
                  {[5, 4, 3].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setSelectedStar(selectedStar === star ? 'All' : star)}
                      className={`px-2.5 py-1.5 rounded-full font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                        selectedStar === star
                          ? 'bg-[#071A33] text-white'
                          : 'bg-[#FAF8F5] hover:bg-slate-100 text-[#071A33] border border-[#071A33]/12'
                      }`}
                    >
                      <span>{star}</span>
                      <Star className="w-3 h-3 fill-current" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-slate-600 font-medium tabular-nums">
                  Showing <strong className="text-[#071A33]">{filteredHotels.length}</strong> properties
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content & Listings */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Controls Bar: Sort and View Mode */}
        <div className="bg-white p-4 rounded-2xl border border-[#071A33]/10 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-slate-600">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-xs font-semibold text-[#071A33] focus:outline-none focus:bg-white"
            >
              <option value="recommended">Recommended by Azraq</option>
              <option value="priceAsc">Price: Low to High (৳)</option>
              <option value="priceDesc">Price: High to Low (৳)</option>
              <option value="rating">Highest Guest Rating</option>
            </select>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span className="text-xs font-medium text-slate-500 mr-1">View:</span>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-2 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#071A33] text-white border-[#071A33]'
                  : 'bg-[#FAF8F5] text-slate-600 border-[#071A33]/12 hover:bg-slate-100'
              }`}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-2 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#071A33] text-white border-[#071A33]'
                  : 'bg-[#FAF8F5] text-slate-600 border-[#071A33]/12 hover:bg-slate-100'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        <aside aria-label="KKday travel partner" className="my-5 flex flex-col gap-4 rounded-2xl border border-sky-200 bg-sky-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <h2 className="text-lg font-bold text-[#071A33]">Explore more of your trip with KKday</h2>
            <p className="mt-1 text-sm text-slate-700">Opens the KKday homepage in a new tab. Enter your destination and dates there to see available options.</p>
            <p className="mt-2 text-xs text-slate-600">We may earn a commission on eligible bookings at no extra cost to you.</p>
          </div>
          <a href={getAffiliateLink('kkday')} target="_blank" rel="noopener sponsored"
            onClick={() => trackAffiliateClick('kkday', 'hotels')}
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#075672] px-5 text-sm font-bold text-white hover:bg-[#071A33]">
            Explore KKday <ExternalLink aria-hidden="true" className="h-4 w-4" />
          </a>
        </aside>

        {/* Empty State */}
        {filteredHotels.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-[#071A33]/10 shadow-xs max-w-xl mx-auto space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#FAF8F5] text-[#086788] flex items-center justify-center mx-auto border border-[#071A33]/10">
              <Building2 className="w-7 h-7" strokeWidth={1.5} />
            </div>
            <h3 className="text-lg font-semibold text-[#071A33]">No hotels match your filters</h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              Try adjusting your destination, budget filter, or clearing the star rating filter to see more options.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchDestination('All');
                setSearchKeyword('');
                setSelectedStar('All');
                setSelectedPropertyType('All');
                setHalalOnly(false);
                setBreakfastOnly(false);
                setMaxPrice(75000);
              }}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#071A33] text-white text-xs font-semibold hover:bg-[#086788] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          /* Hotel Listings (Grid / List) */
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                : 'space-y-6'
            }
          >
            {filteredHotels.map((hotel) => (
              <div
                key={hotel.id}
                className={`catalog-card flex flex-col justify-between group ${
                  viewMode === 'list' ? 'md:flex-row' : ''
                }`}
              >
                {/* Image Section */}
                <div
                  className={`relative overflow-hidden bg-slate-900 ${
                    viewMode === 'list' ? 'md:w-80 h-56 md:h-auto shrink-0' : 'h-52 w-full'
                  }`}
                >
                  <img
                    onError={showCardPlaceholder}
                    src={hotel.imageUrl}
                    alt={hotel.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071A33]/80 via-transparent to-transparent" />

                  {/* Destination Badge */}
                  <div className="absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#071A33]/90 text-white border border-white/15">
                      {hotel.city}, {hotel.country}
                    </span>

                    {/* Featured Tag */}
                    {hotel.featuredTag && (
                      <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-white text-[#071A33] border border-[#071A33]/12">
                        {hotel.featuredTag}
                      </span>
                    )}
                  </div>

                  {/* Rating Overlay */}
                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-white">
                    <span className="px-2 py-0.5 rounded-lg bg-[#086788] text-white text-xs font-semibold tabular-nums">
                      {hotel.ratingScore}
                    </span>
                    <span className="text-xs font-medium text-white">{hotel.reviewLabel}</span>
                    <span className="text-[11px] text-slate-200 tabular-nums">({hotel.reviewCount})</span>
                  </div>
                </div>

                {/* Info Section */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    {/* Stars and Property Type */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-amber-500">
                        {Array.from({ length: hotel.stars }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        ))}
                        <span className="text-slate-500 ml-1 font-semibold">{hotel.propertyType}</span>
                      </div>

                      {hotel.distanceToCenter && (
                        <span className="text-[11px] text-slate-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#0759B8]" />
                          <span>{hotel.distanceToCenter}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="catalog-title">
                      {hotel.name}
                    </h3>

                    <p className="text-xs text-slate-600 font-medium">{hotel.roomType}</p>

                    {/* Amenities Badges */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                      {hotel.halalCertified && (
                        <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#FAF8F5] text-[#086788] border border-[#071A33]/10 flex items-center gap-1">
                          <Utensils className="w-3 h-3" />
                          <span>Halal Certified</span>
                        </span>
                      )}
                      {hotel.breakfastIncluded && (
                        <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#FAF8F5] text-[#071A33] border border-[#071A33]/10 flex items-center gap-1">
                          <Coffee className="w-3 h-3 text-[#086788]" />
                          <span>Breakfast Included</span>
                        </span>
                      )}
                      {hotel.amenities.slice(0, 2).map((amenity, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-lg text-[11px] font-medium bg-[#FAF8F5] text-slate-700"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Price & Action Area */}
                  <div className="catalog-actions">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg sm:text-xl font-semibold text-[#071A33] font-manrope tabular-nums">
                          ৳{hotel.pricePerNightBDT.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium">/ night</span>
                      </div>
                      {stayValid && <p className="mt-1 text-sm font-semibold text-sky-900">
                        Est. ৳{(hotel.pricePerNightBDT * nights * roomCount).toLocaleString('en-US')} · {nights} night{nights !== 1 && 's'} · {roomCount} room{roomCount !== 1 && 's'}
                      </p>}

                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenHotelQuote(hotel)}
                        className="flex-1 justify-center min-h-[44px] px-3 py-2 rounded-xl bg-[#071A33] hover:bg-[#086788] text-white font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <Building2 className="w-3.5 h-3.5 text-[#17BEBB]" />
                        <span>Request Quote</span>
                      </button>


                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pt-4">
          <ErrorBoundary fallback={<KlookWidgetFallbackCard />}>
            <KlookActivitiesWidget />
          </ErrorBoundary>
        </div>
      </div>

      {/* Hotel Quote Modal */}
      {activeHotelQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071A33]/70">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-xl border border-[#071A33]/12 space-y-5 relative">
            <button
              type="button"
              onClick={() => setActiveHotelQuote(null)}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#0759B8]">
                <Building2 className="w-3.5 h-3.5" />
                <span>Azraq Hotel Concierge</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 font-poppins">
                Request a quote for {activeHotelQuote.name}
              </h3>
              <p className="text-xs text-slate-500">
                {activeHotelQuote.city}, {activeHotelQuote.country} • {activeHotelQuote.roomType}
              </p>
            </div>

            {/* Price Preview Card */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-500 block">Indicative Room Rate:</span>
                <span className="font-bold text-[#0759B8] text-base">
                  ৳{activeHotelQuote.pricePerNightBDT.toLocaleString()} / night
                </span>
              </div>
              <div className="text-right">
                <span className="text-slate-500 block">Dates:</span>
                <span className="font-bold text-slate-800">
                  {checkInDate} → {checkOutDate}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmitHotelQuote} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={quoteForm.name}
                  onChange={(e) => setQuoteForm({ ...quoteForm, name: e.target.value })}
                  placeholder="e.g. Istihad Ahmed"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0759B8]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">WhatsApp Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={quoteForm.phone}
                    onChange={(e) => setQuoteForm({ ...quoteForm, phone: e.target.value })}
                    placeholder="+880 1851-172032"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0759B8]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Email Address</label>
                  <input
                    type="email"
                    value={quoteForm.email}
                    onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })}
                    placeholder="name@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0759B8]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Special Requests (e.g. Twin beds, Early check-in, Airport pickup)
                </label>
                <textarea
                  rows={2}
                  value={quoteForm.specialNotes}
                  onChange={(e) => setQuoteForm({ ...quoteForm, specialNotes: e.target.value })}
                  placeholder="Mention any specific room or meal preferences..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0759B8]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveHotelQuote(null)}
                  className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingQuote}
                  className="px-6 py-2.5 rounded-xl bg-[#0759B8] hover:bg-blue-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{isSubmittingQuote ? 'Submitting...' : 'Request quote'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
