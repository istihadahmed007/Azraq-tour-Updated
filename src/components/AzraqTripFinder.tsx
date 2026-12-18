import { usePackages } from '../context/PackageContext';
import { validStay, isCalendarDay } from '../utils/hotelSearch';
import { tripDate } from '../utils/tripDates';
import React, { useState, useRef, useEffect } from 'react';
import {
  Plane,
  Building2,
  Package,
  FileCheck2,
  Sparkles,
  ArrowRightLeft,
  Calendar,
  Users,
  ChevronDown,
  Search,
  ArrowRight,
  MapPin,
  AlertCircle,
  ShieldCheck,
  Mic,
  Check,
} from 'lucide-react';
import {
  POPULAR_AIRPORTS,
  BANGLADESH_AIRPORTS,
  Airport,
  getAviasalesSearchKey,
  trackFlightSearchEvent,
} from '../data/flightsData';
import { AZRAQ_AGENCY_CONFIG, recordPartnerEvent } from '../data/agencyConfig';
import { AirportAutocompleteField } from './AirportAutocompleteField';
import { FlightDatepickerModal } from './FlightDatepickerModal';

export type TripFinderMode = 'flights' | 'hotels' | 'packages' | 'visa' | 'planner';

export interface FlightSearchParams {
  tripType: 'round' | 'oneway' | 'multi';
  origin: Airport;
  destination: Airport;
  departureDate: string;
  returnDate: string;
  adults: number;
  children: number;
  infants: number;
  cabinClass: 'Economy' | 'Premium Economy' | 'Business' | 'First';
  currency: string;
}

interface AzraqTripFinderProps {
  initialMode?: TripFinderMode;
  onSearchFlights: (params: FlightSearchParams) => void;
  onNavigateToView: (view: any, extra?: any) => void;
  onOpenVisaModal?: (country?: string) => void;
  onOpenQuoteModal?: () => void;
  onOpenVoiceModal?: (initialTranscript?: string) => void;
  className?: string;
}

export const AzraqTripFinder: React.FC<AzraqTripFinderProps> = ({
  initialMode = 'flights',
  onSearchFlights,
  onNavigateToView,
  onOpenVisaModal,
  onOpenQuoteModal,
  onOpenVoiceModal,
  className = '',
}) => {
  const [activeTab, setActiveTab] = useState<TripFinderMode>(initialMode);

  // Default dates: departure in 14 days, return in 21 days
  const todayStr = tripDate(0);
  const defaultDepDate = tripDate(14);
  const defaultRetDate = tripDate(21);

  // Flight search states
  const [tripType, setTripType] = useState<'round' | 'oneway' | 'multi'>('round');
  const [origin, setOrigin] = useState<Airport>(BANGLADESH_AIRPORTS[0]); // DAC
  const [destination, setDestination] = useState<Airport>(
    POPULAR_AIRPORTS.find((a) => a.code === 'BKK') || POPULAR_AIRPORTS[4]
  );
  const [departureDate, setDepartureDate] = useState<string>(defaultDepDate);
  const [returnDate, setReturnDate] = useState<string>(defaultRetDate);
  const [adults, setAdults] = useState<number>(1);
  const [children, setChildren] = useState<number>(0);
  const [infants, setInfants] = useState<number>(0);
  const [cabinClass, setCabinClass] = useState<'Economy' | 'Premium Economy' | 'Business' | 'First'>('Economy');
  const [currency, setCurrency] = useState<string>('BDT');
  const [directOnly, setDirectOnly] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Popover menus & loading state
  const [openTravelersMenu, setOpenTravelersMenu] = useState(false);
  const [openCabinMenu, setOpenCabinMenu] = useState(false);
  const [openCurrencyMenu, setOpenCurrencyMenu] = useState(false);
  const [openDatePicker, setOpenDatePicker] = useState<'departure' | 'return' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const travelersMenuRef = useRef<HTMLDivElement>(null);
  const cabinMenuRef = useRef<HTMLDivElement>(null);
  const currencyMenuRef = useRef<HTMLDivElement>(null);

  // Hotel search states
  const [hotelCity, setHotelCity] = useState('Bangkok, Thailand');
  const [hotelCheckIn, setHotelCheckIn] = useState(defaultDepDate);
  const [hotelCheckOut, setHotelCheckOut] = useState(defaultRetDate);
  const [hotelGuests, setHotelGuests] = useState(2);
  const [hotelRooms, setHotelRooms] = useState(1);
  const stayValid = !!hotelCity.split(',')[0].trim() && validStay(hotelCheckIn, hotelCheckOut, todayStr);
  const packages = usePackages();

  // Tour Package states
  const [packageCountry, setPackageCountry] = useState('All');
  const [packageDuration, setPackageDuration] = useState('All');

  // Visa states
  const [visaCountry, setVisaCountry] = useState('Thailand');
  const [passportType, setPassportType] = useState('Bangladeshi Regular E-Passport');

  // Custom trip prompt
  const [plannerPrompt, setPlannerPrompt] = useState('5-day family holiday in Bangkok & Phuket with private transfers');

  // Close menus on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (travelersMenuRef.current && !travelersMenuRef.current.contains(target)) {
        setOpenTravelersMenu(false);
      }
      if (cabinMenuRef.current && !cabinMenuRef.current.contains(target)) {
        setOpenCabinMenu(false);
      }
      if (currencyMenuRef.current && !currencyMenuRef.current.contains(target)) {
        setOpenCurrencyMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Airport selection with auto-swap prevention for same airport
  const handleSelectOrigin = (selected: Airport) => {
    if (selected.code.toUpperCase() === destination.code.toUpperCase()) {
      setDestination(origin);
    }
    setOrigin(selected);
    setValidationError(null);
  };

  const handleSelectDestination = (selected: Airport) => {
    if (selected.code.toUpperCase() === origin.code.toUpperCase()) {
      setOrigin(destination);
    }
    setDestination(selected);
    setValidationError(null);
  };

  const handleSwapAirports = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
    setValidationError(null);
  };

  // Date handlers
  const handleDepartureDateChange = (val: string) => {
    setDepartureDate(val);
    setValidationError(null);
    if (tripType === 'round' && returnDate && val > returnDate) {
      const depTime = new Date(val).getTime();
      const newRet = new Date(depTime + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      setReturnDate(newRet);
    }
  };

  const handleReturnDateChange = (val: string, departure = departureDate) => {
    if (departure && val < departure) {
      setValidationError('Return date cannot be earlier than departure date.');
      return;
    }
    setValidationError(null);
    setReturnDate(val);
  };

  // Format date for airline display (e.g. "Wed, 16 Sep")
  const formatFlightDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr + 'T00:00:00');
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const monthName = d.toLocaleDateString('en-US', { month: 'short' });
      const day = d.getDate();
      return `${dayName}, ${day} ${monthName}`;
    } catch {
      return dateStr;
    }
  };

  const adjustDateByDays = (dateStr: string, days: number): string => {
    try {
      const d = new Date(dateStr + 'T00:00:00');
      d.setDate(d.getDate() + days);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (d < today) return todayStr;
      return tripDate(days, dateStr);
    } catch {
      return dateStr;
    }
  };

  const handleFlightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCalendarDay(departureDate) || departureDate < tripDate(0) ||
        (tripType === 'round' && (!isCalendarDay(returnDate) || returnDate < departureDate))) {
      setValidationError('Choose a departure from today and a return on or after departure.');
      return;
    }
    if (origin.code === destination.code) {
      setValidationError('Origin and destination cannot be the same airport.');
      return;
    }

    setValidationError(null);
    setIsSubmitting(true);
    recordPartnerEvent('search');

    trackFlightSearchEvent('search_submitted', {
      origin: origin.code,
      destination: destination.code,
      tripType,
      departureDate,
      returnDate: tripType === 'round' ? returnDate : undefined,
      adults,
      children,
      infants,
      cabinClass,
      currency,
    });

    onSearchFlights({
      tripType,
      origin,
      destination,
      departureDate,
      returnDate: tripType === 'round' ? returnDate : departureDate,
      adults,
      children,
      infants,
      cabinClass,
      currency,
    });

    // Safety fallback to restore button state if navigation doesn't occur immediately
    setTimeout(() => {
      setIsSubmitting(false);
    }, 4000);
  };

  // Top quick routes from Dhaka
  const QUICK_ROUTES = [
    { code: 'BKK', city: 'Bangkok', country: 'Thailand', name: 'Suvarnabhumi Airport' },
    { code: 'DXB', city: 'Dubai', country: 'UAE', name: 'Dubai International Airport' },
    { code: 'KUL', city: 'Kuala Lumpur', country: 'Malaysia', name: 'Kuala Lumpur International Airport' },
    { code: 'SIN', city: 'Singapore', country: 'Singapore', name: 'Singapore Changi Airport' },
    { code: 'KTM', city: 'Kathmandu', country: 'Nepal', name: 'Tribhuvan International Airport' },
    { code: 'MLE', city: 'Male', country: 'Maldives', name: 'Velana International Airport' },
  ];

  const handleSelectQuickRoute = (r: typeof QUICK_ROUTES[0]) => {
    const dac = BANGLADESH_AIRPORTS[0];
    setOrigin(dac);
    setDestination({
      code: r.code,
      city: r.city,
      country: r.country,
      name: r.name,
    });
    setValidationError(null);
  };

  return (
    <div className={`w-full max-w-full ${className}`}>
      {/* 1. Mode Category Tabs */}
      <div className="flex items-center gap-1 sm:gap-2 pb-3">
        <div className="finder-tabs flex flex-wrap sm:inline-flex p-1.5 rounded-2xl bg-[#071A33]/68 backdrop-blur-xl border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_12px_28px_rgba(7,26,51,0.16)] gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('flights')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'flights'
                ? 'bg-white text-[#071A33] shadow-xs'
                : 'text-white/85 hover:text-white hover:bg-white/10'
            }`}
          >
            <Plane className={`w-4 h-4 ${activeTab === 'flights' ? 'text-[#086788]' : 'text-white/75'}`} />
            <span>Flights</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('packages')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'packages'
                ? 'bg-white text-[#071A33] shadow-xs'
                : 'text-white/85 hover:text-white hover:bg-white/10'
            }`}
          >
            <Package className={`w-4 h-4 ${activeTab === 'packages' ? 'text-[#086788]' : 'text-white/75'}`} />
            <span>Holiday Packages</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('visa')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'visa'
                ? 'bg-white text-[#071A33] shadow-xs'
                : 'text-white/85 hover:text-white hover:bg-white/10'
            }`}
          >
            <FileCheck2 className={`w-4 h-4 ${activeTab === 'visa' ? 'text-[#086788]' : 'text-white/75'}`} />
            <span>Visa Assistance</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('planner')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'planner'
                ? 'bg-white text-[#071A33] shadow-xs'
                : 'text-white/85 hover:text-white hover:bg-white/10'
            }`}
          >
            <Sparkles className={`w-4 h-4 ${activeTab === 'planner' ? 'text-[#086788]' : 'text-white/75'}`} />
            <span>AI Trip Planner</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('hotels')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'hotels'
                ? 'bg-white text-[#071A33] shadow-xs'
                : 'text-white/85 hover:text-white hover:bg-white/10'
            }`}
          >
            <Building2 className={`w-4 h-4 ${activeTab === 'hotels' ? 'text-[#086788]' : 'text-white/75'}`} />
            <span>Hotels</span>
          </button>
        </div>
      </div>

      {/* 2. Main Search Container */}
      <div className="w-full hero-liquid-glass rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6 text-[#071A33] relative z-20">

        {/* ================= MODE 1: FLIGHTS ================= */}
        {activeTab === 'flights' && (
          <form onSubmit={handleFlightSubmit} className="space-y-4 relative z-10">
            {/* Top Secondary Controls Row */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-[#071A33]/8">
              <div className="flex flex-wrap items-center gap-2">
                {/* Trip Type Segmented Control */}
                <div className="inline-flex p-1 rounded-xl bg-white/75 backdrop-blur-md border border-white/90 text-xs font-medium shadow-xs">
                  <button
                    type="button"
                    onClick={() => setTripType('round')}
                    className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                      tripType === 'round'
                        ? 'bg-[#071A33] text-white font-semibold'
                        : 'text-slate-600 hover:text-[#071A33] hover:bg-white/70'
                    }`}
                  >
                    Round-trip
                  </button>
                  <button
                    type="button"
                    onClick={() => setTripType('oneway')}
                    className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                      tripType === 'oneway'
                        ? 'bg-[#071A33] text-white font-semibold'
                        : 'text-slate-600 hover:text-[#071A33] hover:bg-white/70'
                    }`}
                  >
                    One-way
                  </button>

                </div>

                {/* Cabin Class Popover */}
                <div className="relative" ref={cabinMenuRef}>
                  <button
                    type="button"
                    onClick={() => setOpenCabinMenu(!openCabinMenu)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/75 hover:bg-white/95 backdrop-blur-md border border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] text-xs font-semibold text-[#071A33] transition-colors cursor-pointer"
                  >
                    <span>{cabinClass}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                  </button>
                  {openCabinMenu && (
                    <div className="absolute top-full left-0 mt-1.5 w-44 bg-white rounded-xl shadow-lg border border-[#071A33]/12 z-50 p-1 text-slate-800 space-y-0.5">
                      {(['Economy', 'Premium Economy', 'Business', 'First'] as const).map((cls) => (
                        <button
                          key={cls}
                          type="button"
                          onClick={() => {
                            setCabinClass(cls);
                            setOpenCabinMenu(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center justify-between ${
                            cabinClass === cls ? 'bg-[#071A33] text-white font-semibold' : 'hover:bg-[#FAF8F5] text-slate-700'
                          }`}
                        >
                          <span>{cls}</span>
                          {cabinClass === cls && <Check className="w-3.5 h-3.5 text-[#17BEBB]" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Passenger Selector Button & Popover */}
                <div className="relative" ref={travelersMenuRef}>
                  <button
                    type="button"
                    onClick={() => setOpenTravelersMenu(!openTravelersMenu)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/75 hover:bg-white/95 backdrop-blur-md border border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] text-xs font-semibold text-[#071A33] transition-colors cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5 text-[#086788]" />
                    <span>
                      {adults} {adults === 1 ? 'Adult' : 'Adults'}
                      {children > 0 ? `, ${children} Child` : ''}
                      {infants > 0 ? `, ${infants} Infant` : ''}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                  </button>

                  {openTravelersMenu && (
                    <div className="absolute top-full left-0 mt-1.5 w-68 bg-white rounded-2xl shadow-xl border border-[#071A33]/12 z-50 p-4 text-slate-900 space-y-3.5">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-xs font-semibold text-slate-600">
                          Travelers
                        </span>
                        <span className="text-xs font-semibold text-[#071A33] tabular-nums">
                          {adults + children + infants} Total
                        </span>
                      </div>

                      {/* Adults */}
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-slate-900">Adults</div>
                          <div className="text-[10px] text-slate-500">Age 12+</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={adults <= Math.max(1, infants)}
                            aria-label="Remove adult" onClick={() => setAdults(Math.max(1, adults - 1))}
                            className="w-11 h-11 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-bold disabled:opacity-30 cursor-pointer flex items-center justify-center"
                          >
                            -
                          </button>
                          <span className="w-4 text-center text-xs font-bold">{adults}</span>
                          <button
                            type="button"
                            disabled={adults + children >= 9}
                            aria-label="Add adult" onClick={() => setAdults(adults + 1)}
                            className="w-11 h-11 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-bold cursor-pointer flex items-center justify-center"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Children */}
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-slate-900">Children</div>
                          <div className="text-[10px] text-slate-500">Age 2-11</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={children <= 0}
                            aria-label="Remove child" onClick={() => setChildren(Math.max(0, children - 1))}
                            className="w-11 h-11 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-bold disabled:opacity-30 cursor-pointer flex items-center justify-center"
                          >
                            -
                          </button>
                          <span className="w-4 text-center text-xs font-bold">{children}</span>
                          <button
                            type="button"
                            disabled={adults + children >= 9}
                            aria-label="Add child" onClick={() => setChildren(children + 1)}
                            className="w-11 h-11 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-bold cursor-pointer flex items-center justify-center"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Infants */}
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-slate-900">Infants</div>
                          <div className="text-[10px] text-slate-500">Under 2 (on lap)</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={infants <= 0}
                            aria-label="Remove infant" onClick={() => setInfants(Math.max(0, infants - 1))}
                            className="w-11 h-11 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-bold disabled:opacity-30 cursor-pointer flex items-center justify-center"
                          >
                            -
                          </button>
                          <span className="w-4 text-center text-xs font-bold">{infants}</span>
                          <button
                            type="button"
                            disabled={infants >= adults}
                            aria-label="Add infant" onClick={() => setInfants(infants + 1)}
                            className="w-11 h-11 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-bold cursor-pointer flex items-center justify-center"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setOpenTravelersMenu(false)}
                        className="w-full py-2.5 rounded-xl bg-[#071A33] hover:bg-[#0B2545] text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        Done
                      </button>
                    </div>
                  )}
                </div>

                {/* Currency Selector Popover */}
                <div className="relative" ref={currencyMenuRef}>
                  <button
                    type="button"
                    onClick={() => setOpenCurrencyMenu(!openCurrencyMenu)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/75 hover:bg-white/95 backdrop-blur-md border border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] text-xs font-semibold text-[#071A33] transition-colors cursor-pointer"
                  >
                    <span className="font-mono text-[#086788] font-semibold">
                      {currency === 'BDT' ? '৳' : currency === 'USD' ? '$' : '€'}
                    </span>
                    <span>{currency}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                  </button>
                  {openCurrencyMenu && (
                    <div className="absolute top-full left-0 mt-1.5 w-32 bg-white rounded-xl shadow-lg border border-[#071A33]/12 z-50 p-1 text-slate-800 space-y-0.5">
                      {[
                        { code: 'BDT', symbol: '৳' },
                        { code: 'USD', symbol: '$' },
                        { code: 'EUR', symbol: '€' },
                      ].map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            setCurrency(c.code);
                            setOpenCurrencyMenu(false);
                          }}
                          className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center justify-between ${
                            currency === c.code ? 'bg-[#071A33] text-white font-semibold' : 'hover:bg-[#FAF8F5] text-slate-700'
                          }`}
                        >
                          <span>
                            {c.code} ({c.symbol})
                          </span>
                          {currency === c.code && <Check className="w-3.5 h-3.5 text-[#17BEBB]" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Direct Flights Only Toggle */}
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#071A33] hover:text-black cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={directOnly}
                  onChange={(e) => setDirectOnly(e.target.checked)}
                  className="w-4 h-4 rounded text-[#086788] border-[#071A33]/25 focus:ring-[#086788] cursor-pointer"
                />
                <span>Direct flights only</span>
              </label>
            </div>

            {/* Main Primary Search Row (Unified Flight Engine Grid) */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1.2fr)_auto] gap-2 sm:gap-2.5 items-stretch relative z-20">
              {/* Departure Airport (Origin) & Arrival Airport (Destination) with Dedicated Center Swap Button */}
              <div className="md:col-span-2 xl:col-span-1 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-1.5 h-full">
                {/* Departure (Origin) Field */}
                <div className="min-w-0">
                  <AirportAutocompleteField
                    label="Departure"
                    selectedAirport={origin}
                    onSelect={handleSelectOrigin}
                    otherAirportCode={destination.code}
                    placeholder="Where from? (DAC, LHR...)"
                    variant="hero"
                    icon={<Plane className="w-4 h-4 -rotate-45 text-[#086788]" />}
                  />
                </div>

                {/* Desktop Center Swap Button */}
                <div className="hidden sm:flex items-center justify-center shrink-0">
                  <button
                    type="button"
                    onClick={handleSwapAirports}
                    aria-label="Swap departure and arrival airports"
                    className="w-8 h-8 rounded-full bg-white/80 hover:bg-white backdrop-blur-md border border-white/90 text-[#071A33] hover:text-[#086788] shadow-xs transition-colors flex items-center justify-center cursor-pointer"
                    title="Swap origin and destination"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Mobile Swap Button */}
                <div className="flex sm:hidden justify-center -my-1 z-10">
                  <button
                    type="button"
                    onClick={handleSwapAirports}
                    aria-label="Swap departure and arrival airports"
                    className="px-3 py-1 rounded-full bg-white/80 hover:bg-white backdrop-blur-md border border-white/90 text-xs font-medium text-[#071A33] flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5 text-[#086788]" />
                    <span>Swap cities</span>
                  </button>
                </div>

                {/* Arrival (Destination) Field */}
                <div className="min-w-0">
                  <AirportAutocompleteField
                    label="Arrival"
                    selectedAirport={destination}
                    onSelect={handleSelectDestination}
                    otherAirportCode={origin.code}
                    placeholder="Where to? (BKK, DXB...)"
                    variant="hero"
                    icon={<Plane className="w-4 h-4 rotate-45 text-[#086788]" />}
                  />
                </div>
              </div>

              {/* Departure & Return Dates Container */}
              <div className="md:col-span-2 xl:col-span-1 relative grid grid-cols-1 sm:grid-cols-2 gap-2 h-full">
                {/* Departure Date Card */}
                <div className="min-w-0">
                  <div
                    onClick={() => setOpenDatePicker('departure')}
                    className={`w-full h-[76px] min-h-[76px] p-3 sm:px-3.5 sm:py-2.5 backdrop-blur-md rounded-2xl border ${
                      openDatePicker === 'departure'
                        ? 'border-[#086788] ring-2 ring-[#086788]/20 bg-white/95'
                        : 'bg-white/74 hover:bg-white/92 border-white/85 hover:border-[#086788]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]'
                    } flex items-center justify-between cursor-pointer transition-colors relative group select-none`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-1 flex-1">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#086788]/10 text-[#086788] flex items-center justify-center shrink-0">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[11px] font-medium text-slate-500 block whitespace-nowrap">
                          Departure
                        </span>
                        <span className="text-sm sm:text-base font-semibold text-[#071A33] block leading-tight mt-0.5 whitespace-nowrap tabular-nums">
                          {formatFlightDate(departureDate)}
                        </span>
                        <span className="text-xs text-slate-600 block mt-0.5 whitespace-nowrap truncate">
                          {tripType === 'round' ? 'Outbound flight' : 'One-way departure'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center shrink-0 text-slate-400 group-hover:text-[#071A33] transition-colors">
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Return Date Card */}
                <div className="min-w-0">
                  <div
                    onClick={() => {
                      if (tripType === 'oneway') {
                        setTripType('round');
                      }
                      setOpenDatePicker('return');
                    }}
                    className={`w-full h-[76px] min-h-[76px] p-3 sm:px-3.5 sm:py-2.5 backdrop-blur-md rounded-2xl border flex items-center justify-between cursor-pointer transition-colors relative group select-none ${
                      openDatePicker === 'return'
                        ? 'border-[#086788] ring-2 ring-[#086788]/20 bg-white/95'
                        : tripType === 'oneway'
                        ? 'bg-white/55 hover:bg-white/85 border-dashed border-[#071A33]/25 text-slate-600'
                        : 'bg-white/74 hover:bg-white/92 border-white/85 hover:border-[#086788]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-1 flex-1">
                      <div
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          tripType === 'oneway'
                            ? 'bg-slate-200/70 text-slate-500'
                            : 'bg-[#086788]/10 text-[#086788]'
                        }`}
                      >
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[11px] font-medium text-slate-500 block whitespace-nowrap">
                          Return
                        </span>
                        <span className="text-sm sm:text-base font-semibold text-[#071A33] block leading-tight mt-0.5 whitespace-nowrap tabular-nums">
                          {tripType === 'oneway' ? 'Add return' : formatFlightDate(returnDate)}
                        </span>
                        <span className="text-xs text-slate-600 block mt-0.5 whitespace-nowrap truncate">
                          {tripType === 'oneway' ? 'Click for round-trip' : 'Return flight'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center shrink-0 text-slate-400 group-hover:text-[#071A33] transition-colors">
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Interactive Calendar Popover */}
                <FlightDatepickerModal
                  isOpen={openDatePicker !== null}
                  onClose={() => setOpenDatePicker(null)}
                  activeField={openDatePicker || 'departure'}
                  onSelectActiveField={(field) => setOpenDatePicker(field)}
                  departureDate={departureDate}
                  returnDate={returnDate}
                  tripType={tripType}
                  onDepartureDateChange={handleDepartureDateChange}
                  onReturnDateChange={handleReturnDateChange}
                  onTripTypeChange={setTripType}
                />
              </div>

              {/* Primary Search CTA Button with Voice Search Option */}
              <div className="md:col-span-2 xl:col-span-1 flex items-center gap-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 h-[56px] sm:h-[76px] min-h-[56px] px-5 sm:px-6 rounded-2xl bg-[#071A33] hover:bg-[#086788] text-white font-semibold text-sm sm:text-base transition-colors flex items-center justify-center gap-2 cursor-pointer group disabled:px-1"
                >
                  {isSubmitting ? (
                    <>
                      <span role="status" className="flex items-center gap-2 rounded-xl bg-white px-3 text-[#071A33]">
                        {origin.code}
                        <img src="/images/flight-journey.svg" width="96" height="32" alt="Finding flights to" />
                        {destination.code}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="whitespace-nowrap">Search Flights</span>
                      <ArrowRight className="w-5 h-5 text-[#17BEBB] shrink-0" />
                    </>
                  )}
                </button>
                {onOpenVoiceModal && (
                  <button
                    type="button"
                    onClick={() => onOpenVoiceModal()}
                    className="w-[56px] sm:w-[76px] h-[56px] sm:h-[76px] rounded-2xl bg-white/75 hover:bg-white/95 backdrop-blur-md border border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] text-[#071A33] transition-colors flex items-center justify-center cursor-pointer shrink-0"
                    title="Voice Flight Search"
                    aria-label="Voice Flight Search"
                  >
                    <Mic className="w-5 h-5 text-[#086788]" />
                  </button>
                )}
              </div>
            </div>

            {tripType !== 'multi' && origin.code !== destination.code && departureDate >= todayStr &&
              (tripType !== 'round' || returnDate >= departureDate) && (
              <a className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#075a68] underline underline-offset-4"
                href={'https://www.aviasales.com/search/' + getAviasalesSearchKey({
                  origin: origin.code, destination: destination.code, departDate: departureDate,
                  returnDate, tripType, adults, children, infants, cabin: cabinClass,
                }) + '?marker=765415&trs=565363&currency=bdt&locale=en'}
                onClick={() => recordPartnerEvent('fallback')} target="_blank" rel="noopener sponsored">
                Compare on Aviasales ↗
              </a>
            )}

            <p className="text-sm text-slate-700">Book and pay with your chosen seller. Check the final fare, baggage and cancellation rules before paying.</p>
            {/* Validation Error Message */}
            {validationError && (
              <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Quick Route Shortcuts & Trust Strip */}
            <div className="pt-3 border-t border-[#071A33]/8 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#071A33] text-xs">
                  Direct from Dhaka:
                </span>
                {QUICK_ROUTES.map((r) => {
                  const isCurrent = origin.code === 'DAC' && destination.code === r.code;
                  return (
                    <button
                      key={r.code}
                      type="button"
                      onClick={() => handleSelectQuickRoute(r)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-[#071A33] text-white'
                          : 'bg-white/65 hover:bg-white text-[#071A33] border border-white/90 shadow-xs'
                      }`}
                    >
                      DAC → {r.city} ({r.code})
                    </button>
                  );
                })}
              </div>
              <div className="hidden md:flex items-center gap-3 text-xs text-slate-600 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#086788]" />
                  Partner Airline Fares
                </span>
                <span>·</span>
                <span>Priced in {currency}</span>
              </div>
            </div>
          </form>
        )}

        {/* ================= MODE 2: STAYS & HOTELS ================= */}
        {activeTab === 'hotels' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 sm:gap-2.5 items-center">
              {/* Destination Input */}
              <div className="sm:col-span-2 lg:col-span-4 relative">
                <div className="w-full h-[54px] px-3 py-1.5 bg-[#FAF8F5] hover:bg-white rounded-xl border border-[#071A33]/12 focus-within:border-[#086788] flex items-center gap-2 transition-colors">
                  <MapPin className="w-4 h-4 text-[#086788] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <label className="text-[11px] font-medium text-slate-500 block">
                      Where are you going?
                    </label>
                    <input
                      type="text"
                      aria-label="Hotel destination" value={hotelCity}
                      onChange={(e) => setHotelCity(e.target.value)}
                      placeholder="e.g. Bangkok, Dubai, Maldives, Singapore..."
                      className="w-full text-xs font-semibold text-slate-900 bg-transparent border-none p-0 focus:outline-none placeholder-slate-400 truncate"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:col-span-2 lg:col-span-4">
                <label className="min-w-0 rounded-xl bg-white px-2 py-1.5 text-xs text-slate-600">
                  Check-in
                  <input type="date" min={todayStr} value={hotelCheckIn}
                    className="block w-full min-w-0 text-xs font-semibold text-slate-900"
                    onChange={e => {
                      const date = e.target.value;
                      setHotelCheckIn(date);
                      if (date && date >= hotelCheckOut) setHotelCheckOut(tripDate(1, date));
                    }} />
                </label>
                <label className="min-w-0 rounded-xl bg-white px-2 py-1.5 text-xs text-slate-600">
                  Check-out
                  <input type="date" min={tripDate(1, hotelCheckIn || todayStr)} value={hotelCheckOut}
                    className="block w-full min-w-0 text-xs font-semibold text-slate-900"
                    onChange={e => setHotelCheckOut(e.target.value)} />
                </label>
              </div>
              <div className="flex gap-1 lg:col-span-2 bg-white h-[54px] rounded-xl px-1 text-xs text-slate-900">
                <select aria-label="Guests" className="min-w-0 flex-1" value={hotelGuests} onChange={e => { setHotelGuests(Number(e.target.value)); setHotelRooms(Math.min(hotelRooms, Number(e.target.value))); }}>
                  {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} Guest{n > 1 && 's'}</option>)}
                </select>
                <select aria-label="Rooms" className="min-w-0 flex-1" value={hotelRooms} onChange={e => setHotelRooms(Number(e.target.value))}>
                  {[1,2,3,4].slice(0, hotelGuests).map(n => <option key={n} value={n}>{n} Room{n > 1 && 's'}</option>)}
                </select>
              </div>

              {/* Search Stays Button */}
              <div className="sm:col-span-1 lg:col-span-2">
                <button
                  type="button"
                  disabled={!stayValid}
                  onClick={() => onNavigateToView('hotels', { hotel: {
                    city: hotelCity.split(',')[0].trim(), checkIn: hotelCheckIn, checkOut: hotelCheckOut,
                    guests: hotelGuests, rooms: hotelRooms,
                  } })}
                  className="w-full h-[54px] px-4 rounded-xl bg-[#086788] hover:bg-[#075672] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]"
                >
                  <Search className="w-4 h-4" />
                  <span>Search Stays</span>
                </button>
              </div>
            </div>
            <div className="pt-2 border-t border-[#071A33]/8 text-xs text-slate-600">
              {stayValid ? 'Curated hotels across Asian and Middle East hubs with transparent booking options.' : 'Enter a destination and choose a valid check-in and later check-out.'}
            </div>
          </div>
        )}

        {/* ================= MODE 3: TOUR PACKAGES ================= */}
        {activeTab === 'packages' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 sm:gap-2.5 items-center">
              {/* Destination Country */}
              <div className="sm:col-span-2 lg:col-span-5 relative">
                <div className="w-full h-[54px] px-3 py-1.5 bg-[#FAF8F5] hover:bg-white rounded-xl border border-[#071A33]/12 focus-within:border-[#086788] flex items-center gap-2 transition-colors">
                  <Package className="w-4 h-4 text-[#086788] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <label className="text-[11px] font-medium text-slate-500 block">
                      Destination Country
                    </label>
                    <select
                      value={packageCountry}
                      onChange={(e) => setPackageCountry(e.target.value)}
                      className="w-full text-xs font-semibold text-slate-900 bg-transparent border-none p-0 focus:outline-none cursor-pointer"
                    >
                      <option value="All">All countries</option>
                      {packages.allCountries.map(country => <option key={country}>{country}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Package Type */}
              <div className="sm:col-span-1 lg:col-span-4 relative">
                <div className="w-full h-[54px] px-3 py-1.5 bg-[#FAF8F5] hover:bg-white rounded-xl border border-[#071A33]/12 focus-within:border-[#086788] flex items-center gap-2 transition-colors">
                  <ShieldCheck className="w-4 h-4 text-[#086788] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <label className="text-[11px] font-medium text-slate-500 block">
                      Duration
                    </label>
                    <select
                      value={packageDuration}
                      onChange={(e) => setPackageDuration(e.target.value)}
                      className="w-full text-xs font-semibold text-slate-900 bg-transparent border-none p-0 focus:outline-none cursor-pointer"
                    >
                      <option value="All">All durations</option>
                      {['Short (1-3 Days)', 'Medium (4-6 Days)', 'Long (7+ Days)'].map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Search Packages Button */}
              <div className="sm:col-span-1 lg:col-span-3">
                <button
                  type="button"
                  onClick={() => {
                    packages.setSearchQuery('');
                    packages.setSelectedDestinationId('All');
                    packages.setMaxPriceFilter(100000);
                    packages.setSelectedCountry(packageCountry);
                    packages.setSelectedDuration(packageDuration);
                    onNavigateToView('packages');
                  }}
                  className="w-full h-[54px] px-4 rounded-xl bg-[#086788] hover:bg-[#075672] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]"
                >
                  <span>Explore Packages</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="pt-2 border-t border-[#071A33]/8 text-xs text-slate-600">
              Handcrafted multi-day packages priced in BDT with Dhaka desk support.
            </div>
          </div>
        )}

        {/* ================= MODE 4: VISA ASSISTANCE ================= */}
        {activeTab === 'visa' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 sm:gap-2.5 items-center">
              {/* Destination Country */}
              <div className="sm:col-span-2 lg:col-span-5 relative">
                <div className="w-full h-[54px] px-3 py-1.5 bg-[#FAF8F5] hover:bg-white rounded-xl border border-[#071A33]/12 focus-within:border-[#086788] flex items-center gap-2 transition-colors">
                  <FileCheck2 className="w-4 h-4 text-[#086788] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <label className="text-[11px] font-medium text-slate-500 block">
                      Destination Embassy
                    </label>
                    <select
                      value={visaCountry}
                      onChange={(e) => setVisaCountry(e.target.value)}
                      className="w-full text-xs font-semibold text-slate-900 bg-transparent border-none p-0 focus:outline-none cursor-pointer"
                    >
                      <option value="Thailand">Thailand (Tourist / Sticker Visa)</option>
                      <option value="Malaysia">Malaysia (eVisa &amp; Single Entry)</option>
                      <option value="Singapore">Singapore (e-Visa via Dhaka Desk)</option>
                      <option value="UAE">United Arab Emirates (30/60 Days)</option>
                      <option value="Nepal">Nepal (On Arrival / Gratis Entry)</option>
                      <option value="Maldives">Maldives (30-Day Tourist Entry)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Passport Type */}
              <div className="sm:col-span-1 lg:col-span-4 relative">
                <div className="w-full h-[54px] px-3 py-1.5 bg-[#FAF8F5] hover:bg-white rounded-xl border border-[#071A33]/12 focus-within:border-[#086788] flex items-center gap-2 transition-colors">
                  <ShieldCheck className="w-4 h-4 text-[#086788] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <label className="text-[11px] font-medium text-slate-500 block">
                      Passport Type
                    </label>
                    <select
                      value={passportType}
                      onChange={(e) => setPassportType(e.target.value)}
                      className="w-full text-xs font-semibold text-slate-900 bg-transparent border-none p-0 focus:outline-none cursor-pointer"
                    >
                      <option value="Bangladeshi Regular E-Passport">Bangladeshi Regular E-Passport</option>
                      <option value="Bangladeshi MRP Passport">Bangladeshi MRP Passport</option>
                      <option value="Official / Diplomatic Passport">Official / Diplomatic Passport</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Check Visa Button */}
              <div className="sm:col-span-1 lg:col-span-3">
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenVisaModal) onOpenVisaModal(visaCountry);
                    else onNavigateToView('visa');
                  }}
                  className="w-full h-[54px] px-4 rounded-xl bg-[#086788] hover:bg-[#075672] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]"
                >
                  <span>Check Visa Info</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="pt-2 border-t border-[#071A33]/8 text-xs text-slate-600">
              Document checklists, NOC templates, and application review at our Dhaka desk.
            </div>
          </div>
        )}

        {/* ================= MODE 5: AI TRIP PLANNER ================= */}
        {activeTab === 'planner' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 sm:gap-2.5 items-center">
              {/* Trip Dream & Prompt */}
              <div className="sm:col-span-2 lg:col-span-9 relative">
                <div className="w-full h-[54px] px-3 py-1.5 bg-[#FAF8F5] hover:bg-white rounded-xl border border-[#071A33]/12 focus-within:border-[#086788] flex items-center gap-2 transition-colors">
                  <Sparkles className="w-4 h-4 text-[#086788] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <label className="text-[11px] font-medium text-slate-500 block">
                      Describe your trip (day-by-day BDT itinerary)
                    </label>
                    <input
                      type="text"
                      value={plannerPrompt}
                      onChange={(e) => setPlannerPrompt(e.target.value)}
                      placeholder="e.g., 5-day family trip in Bangkok & Pattaya"
                      className="w-full text-xs font-semibold text-slate-900 bg-transparent border-none p-0 focus:outline-none placeholder:text-slate-400"
                    />
                  </div>
                </div>
              </div>

              {/* Generate Button */}
              <div className="sm:col-span-2 lg:col-span-3">
                <button
                  type="button"
                  disabled={!plannerPrompt.trim()}
                  onClick={() => onNavigateToView('planner', { prompt: plannerPrompt.trim() })}
                  className="w-full h-[54px] px-4 rounded-xl bg-[#071A33] hover:bg-[#086788] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]"
                >
                  <Sparkles className="w-4 h-4 text-[#17BEBB]" />
                  <span>Plan with AI</span>
                </button>
              </div>
            </div>

            {/* Quick Prompt Ideas */}
            <div className="pt-2 border-t border-[#071A33]/8 flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
              <span className="text-xs font-medium text-slate-500">Popular ideas:</span>
              {[
                '4-Day Bangkok Foodie & Shopping',
                '7-Day Bali Island Honeymoon',
                '5-Day Dubai Desert & City Tour',
                '6-Day Maldives Island Resort',
              ].map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => {
                    setPlannerPrompt(idea);
                    onNavigateToView('planner', { destination: idea });
                  }}
                  className="text-xs px-2.5 py-1 rounded-full bg-[#FAF8F5] hover:bg-[#086788]/10 text-[#071A33] font-medium border border-[#071A33]/12 transition-colors cursor-pointer"
                >
                  {idea}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
