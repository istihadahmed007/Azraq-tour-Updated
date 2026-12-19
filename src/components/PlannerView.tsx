import './planner-dashboard.css';
import { tripDate } from '../utils/tripDates';
import { estimateRecommendedBudgetBDT } from '../utils/tripBudget';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChatMessage, Destination, Itinerary, Spot, BudgetTier, BUDGET_TIER_OPTIONS } from '../types';
import { useAuth } from '../context/AuthContext';
import { BudgetTracker } from './BudgetTracker';
import { InteractiveAsiaMap } from './InteractiveAsiaMap';
import { SEOHead } from './SEOHead';
import { PartnerQuickLinks } from './PartnerQuickLinks';
import {
  MapPin,
  Calendar,
  Sparkles,
  DollarSign,
  Compass,
  Luggage,
  Share2,
  Bookmark,
  BookmarkCheck,
  Send,
  Sliders,
  ChevronRight,
  Sun,
  Lightbulb,
  Clock,
  ChevronDown,
  ChevronUp,
  RotateCw,
  FileCheck2,
  Plane,
  ExternalLink,
  Globe,
  Mic,
  Navigation as NavigationIcon,
} from 'lucide-react';

interface PlannerViewProps {
  currentItinerary: Itinerary;
  onUpdateItinerary: (itinerary: Itinerary) => void;
  onSaveItinerary: (itinerary: Itinerary) => void;
  onViewOnMap?: (spot?: Spot) => void;
  isSaved: boolean;
  destinations?: Destination[];
  onSelectDestination?: (destination: Destination) => void;
  onQuickGenerateItinerary?: (destName: string) => void;
  onOpenVisaQuote?: (country?: string) => void;
  onOpenFlightQuote?: (dest?: string) => void;
  onOpenVoiceModal?: (initialTranscript?: string) => void;
  initialTab?: 'itinerary' | 'map' | 'budget';
}

function renderFormattedConciergeText(text: string) {
  return text.split('\n').map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <div key={lineIdx} className={line.trim() === '' ? 'h-1.5' : ''}>
        {parts.map((part, pIdx) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={pIdx} className="font-semibold text-[#071A33]">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <React.Fragment key={pIdx}>{part}</React.Fragment>
          )
        )}
      </div>
    );
  });
}

export const PlannerView: React.FC<PlannerViewProps> = ({
  currentItinerary,
  onUpdateItinerary,
  onSaveItinerary,
  onViewOnMap,
  isSaved,
  destinations = [],
  onSelectDestination,
  onQuickGenerateItinerary,
  onOpenVisaQuote,
  onOpenFlightQuote,
  onOpenVoiceModal,
  initialTab = 'itinerary',
}) => {
  const { showToast } = useAuth();

  // Tab state (Itinerary timeline vs Interactive Route Map vs Budget & Expense tracker)
  const [activeTab, setActiveTab] = useState<'itinerary' | 'map' | 'budget'>(initialTab);
  const [focusedSpot, setFocusedSpot] = useState<Spot | null>(null);

  // Sync initialTab when it changes
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'ai',
      text: 'I can help you plan a trip, find family-friendly spots across Asia, calculate estimated travel budgets, or suggest packing lists.',
      timestamp: 'Just now',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Parameters state
  const request = currentItinerary.request;
  const [travelers, setTravelers] = useState(String(request?.travelerCount ?? 2));
  const [limit, setLimit] = useState(String(request?.targetBudget ?? ''));
  const [destinationInput, setDestinationInput] = useState(currentItinerary.destination || 'Kyoto, Japan');
  const [startDate, setStartDate] = useState(() => request?.startDate || tripDate(7));
  const [endDate, setEndDate] = useState(() => request?.endDate || tripDate(13));
  const [selectedVibes, setSelectedVibes] = useState<string[]>(request?.vibes || ['Culture', 'Food', 'Nature']);
  const [selectedBudgetTier, setSelectedBudgetTier] = useState<BudgetTier>('economy');
  const [customVibeInput, setCustomVibeInput] = useState('');
  const [showAddVibe, setShowAddVibe] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Packing list state
  const [isPackingOpen, setIsPackingOpen] = useState(true);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  // Expanded days state
  const [expandedDays, setExpandedDays] = useState<Record<number, boolean>>({ 1: true, 2: true });

  // Update destinationInput when currentItinerary changes
  useEffect(() => {
    if (currentItinerary.destination) {
      setDestinationInput(currentItinerary.destination);
    }
    setCheckedItems({});
    if (request) {
      setStartDate(request.startDate);
      setEndDate(request.endDate);
      setTravelers(String(request.travelerCount));
      setLimit(String(request.targetBudget ?? ''));
      setSelectedVibes(request.vibes);
    }
  }, [currentItinerary.id]);

  // Keep sidebar budget input synced when BudgetTracker updates totalBudget
  useEffect(() => {
    if (currentItinerary.budget?.totalBudget && currentItinerary.budget.currency === 'BDT') {
      setLimit(String(currentItinerary.budget.totalBudget));
    }
  }, [currentItinerary.budget?.totalBudget, currentItinerary.budget?.currency]);

  const toggleVibe = (vibe: string) => {
    if (selectedVibes.includes(vibe)) {
      setSelectedVibes(selectedVibes.filter((v) => v !== vibe));
    } else {
      setSelectedVibes([...selectedVibes, vibe]);
    }
  };

  const handleAddCustomVibe = () => {
    if (customVibeInput.trim() && !selectedVibes.includes(customVibeInput.trim())) {
      setSelectedVibes([...selectedVibes, customVibeInput.trim()]);
      setCustomVibeInput('');
      setShowAddVibe(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: chatInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    const textToSend = chatInput;
    setChatInput('');
    setIsChatLoading(true);

    try {
      // Pass maps grounding flag
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: chatMessages.slice(1).slice(-10).map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'model',
            message: msg.text,
          })),
        }),
      });
      const data = await response.json();

      if (!response.ok || !data.response) throw new Error('Chat unavailable');
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: data.response,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        places: data.places || undefined,
        isMapsGrounded: data.isMapsGrounded || false,
      };
      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: 'Sorry, I had trouble reaching the concierge server. Please check your network and try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleGenerateItinerary = async (targetDest?: string) => {
    const dest = (targetDest || destinationInput).trim();
    if (!dest || isGenerating) return;
    const span = Date.parse(endDate) - Date.parse(startDate);
    if (!Number.isFinite(span) || span < 0 || span >= 30 * 86400000) {
      showToast('Choose dates for a trip of 1 to 30 days.', 'error');
      return;
    }
    const travelerCount = Number(travelers);
    const targetBudget = limit ? Number(limit) : undefined;
    if (!Number.isInteger(travelerCount) || travelerCount < 1 || travelerCount > 20 ||
        (targetBudget !== undefined && (!Number.isInteger(targetBudget) || targetBudget < 1 || targetBudget > 999999999))) {
      showToast('Enter 1–20 travelers and a positive whole budget in BDT.', 'error');
      return;
    }
    const settings = { startDate, endDate, travelerCount, targetBudget, vibes: selectedVibes, origin: request?.origin, notes: request?.notes };
    setIsGenerating(true);

    try {
      const response = await fetch('/api/ai/itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination: dest,
          ...settings,
          budgetTier: selectedBudgetTier,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data?.title || !data.days?.length) throw new Error('Invalid itinerary');
      {
        const newItinerary: Itinerary = {
          id: Date.now().toString(),
          request: { ...settings, fallback: !!data.fallback },
          title: data.title,
          destination: data.destination || dest,
          durationDays: data.durationDays || 5,
          weatherSummary: data.weatherSummary || '24°C – 28°C · Seasonal Guide',
          aiSummary: data.aiSummary || 'Curated custom itinerary.',
          days: data.days || [],
          packingList: data.packingList || [],
          budget: data.budget || undefined,
          savedAt: new Date().toISOString(),
        };

        onUpdateItinerary(newItinerary);
        setFocusedSpot(null);
        setActiveTab('itinerary');

        // Auto expand all days
        const expanded: Record<number, boolean> = {};
        newItinerary.days.forEach((d) => {
          expanded[d.dayNumber] = true;
        });
        setExpandedDays(expanded);
      }
    } catch (err) {
      console.error('Itinerary generation error:', err);
      showToast('Failed to generate itinerary. Please check your connection and try again.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleMapQuickGenerate = (destName: string) => {
    setDestinationInput(destName);
    if (onQuickGenerateItinerary) {
      onQuickGenerateItinerary(destName);
    } else {
      handleGenerateItinerary(destName);
    }
  };

  const handleSpotViewOnMap = (spot?: Spot) => {
    if (spot) {
      setFocusedSpot({ ...spot });
    }
    if (onViewOnMap) {
      onViewOnMap(spot);
    }
    setActiveTab('map');
  };

  const togglePackingCheck = (itemKey: string) => {
    setCheckedItems((prev) => ({
      ...prev,
      [itemKey]: !prev[itemKey],
    }));
  };

  const toggleDayExpand = (dayNum: number) => {
    setExpandedDays((prev) => ({
      ...prev,
      [dayNum]: !prev[dayNum],
    }));
  };

  const city = currentItinerary.destination.split(',')[0].trim();
  const matchedCatalogDest = destinations.find(
    (d) =>
      d.name.toLowerCase() === city.toLowerCase() ||
      currentItinerary.destination.toLowerCase().includes(d.name.toLowerCase())
  );
  const photo = ['bali', 'bangkok', 'dubai', 'kyoto'].includes(city.toLowerCase())
    ? '/images/planner/' + city.toLowerCase() + '.webp'
    : currentItinerary.days?.[0]?.spots?.[0]?.imageUrl || matchedCatalogDest?.imageUrl || '/images/hero/azraq-hero-skyline.webp';

  const currentSpanDays = Math.max(
    1,
    Math.min(30, Math.round((Date.parse(endDate) - Date.parse(startDate)) / 86400000) + 1 || currentItinerary.days.length || 5)
  );
  const currentPaxCount = Math.max(1, Math.min(20, Number(travelers) || 2));

  return (
    <div className="studio-page">
      <SEOHead title="Interactive Trip Planner & Asia Map" noindex={true} />
      <header className="studio-title">
        <div>
          <div className="studio-label"><Sparkles size={16}/> AZRAQ TRIPS</div>
          <h1>AI Travel Planner</h1>
        </div>
        <div className="flex items-center gap-2">
          {onOpenVoiceModal && (
            <button
              type="button"
              onClick={() => onOpenVoiceModal(`Help me customize my ${currentItinerary.days.length}-day ${city} trip`)}
              className="voice-trip min-h-11"
            >
              <Mic size={16} /> Talk to AI
            </button>
          )}
          <a className="voice-trip min-h-11" href="#trip-details"><Sliders size={16}/> Edit trip</a>
        </div>
      </header>
      <div className="studio-timeline">
      <section className="min-w-0 flex flex-col gap-5">
        {photo && <div className="studio-photo">
          <img src={photo} alt=""/>
          <div><span><MapPin size={16}/>{currentItinerary.destination}</span>
          <h2>{city}</h2><span><Calendar size={16}/>{currentItinerary.days.length} days</span></div>
        </div>}
        {/* Parameters Widget */}
        <div id="trip-details" className="scroll-mt-28 bg-white rounded-2xl p-5 flex flex-col gap-4 shadow-studio border border-line backdrop-blur-md">
          <h3 className="text-lg text-ink flex items-center gap-2 font-bold font-sans">
            <Sliders className="w-4 h-4" />
            <span>Trip details</span>
          </h3>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-ink font-semibold">Destination</label>
            <div className="relative">
              <input
                type="text"
                value={destinationInput}
                onChange={(e) => setDestinationInput(e.target.value)}
                placeholder="Enter city or country (e.g. Maldives, Bangkok, Dubai)"
                className="p-2.5 text-xs md:text-sm text-ink rounded-xl w-full bg-mist border border-line focus:outline-none focus:border-blue-500 pl-8"
              />
              <MapPin className="w-4 h-4 text-sea absolute left-2.5 top-3" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-ink font-semibold">Dates</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                aria-label="Departure" type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="p-2 text-xs text-ink rounded-xl bg-mist border border-line focus:outline-none focus:border-blue-500"
              />
              <input
                aria-label="Return" type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="p-2 text-xs text-ink rounded-xl bg-mist border border-line focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs text-muted">
            <label>Travelers<input type="number" min={1} max={20} value={travelers} onChange={e=>setTravelers(e.target.value)} className="mt-2 w-full p-3 bg-mist rounded-xl"/></label>
            <label>Total budget (BDT)<input type="number" min={1} placeholder="Auto" value={limit} onChange={e=>setLimit(e.target.value)} className="mt-2 w-full p-3 bg-mist rounded-xl"/></label>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs text-muted font-medium">Interests</label>
            <div className="flex flex-wrap gap-1.5">
              {['Culture', 'Food', 'Nature', 'Beach', 'Luxury', 'Adventure', 'Shopping'].map((vibe) => {
                const active = selectedVibes.includes(vibe);
                return (
                  <button
                    key={vibe}
                    type="button"
                    onClick={() => toggleVibe(vibe)}
                    className={`text-xs px-3 py-1 rounded-full border transition-all cursor-pointer ${
                      active
                        ? 'bg-teal-50 text-sea border-teal-600 font-semibold'
                        : 'bg-white text-muted border-line hover:text-sea'
                    }`}
                  >
                    {vibe}
                  </button>
                );
              })}

              {!showAddVibe ? (
                <button
                  type="button"
                  onClick={() => setShowAddVibe(true)}
                  className="text-xs px-2.5 py-1 rounded-full bg-mist text-muted border border-line hover:text-ink cursor-pointer"
                >
                  + Add
                </button>
              ) : (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={customVibeInput}
                    onChange={(e) => setCustomVibeInput(e.target.value)}
                    placeholder="Custom vibe"
                    className="text-xs px-2 py-0.5 rounded-lg w-24 text-ink bg-mist border border-line"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomVibe}
                    className="text-xs px-2 py-0.5 rounded-lg bg-sea text-white font-medium cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs text-muted font-medium flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-sea" />
                <span>Travel style</span>
              </label>
              <span className="text-xs text-sea">Per person</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {BUDGET_TIER_OPTIONS.map((tier) => {
                const active = selectedBudgetTier === tier.id;
                const shortTitle =
                  tier.id === 'backpacker'
                    ? 'Pocket-Friendly'
                    : tier.id === 'economy'
                    ? 'Smart Economy'
                    : tier.id === 'moderate'
                    ? 'Comfort & Family'
                    : 'Luxury & VIP';
                const tierEstimateBDT = estimateRecommendedBudgetBDT(
                  destinationInput || currentItinerary.destination,
                  currentSpanDays,
                  currentPaxCount,
                  tier.id
                );

                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => {
                      setSelectedBudgetTier(tier.id);
                      setLimit(String(tierEstimateBDT));
                    }}
                    className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-1 min-w-0 overflow-hidden ${
                      active
                        ? 'bg-teal-50 border-teal-600 shadow-sm ring-1 ring-teal-600'
                        : 'bg-white border-line hover:border-line'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-ink min-w-0 w-full">
                      <span className="flex items-center gap-1.5 min-w-0 overflow-hidden">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#17BEBB] shrink-0"></span>
                        <span className="truncate text-xs font-semibold">{shortTitle}</span>
                      </span>
                      {active && <span className="w-1.5 h-1.5 rounded-full bg-[#086788] shrink-0 ml-1"></span>}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-amber-700 truncate tabular-nums">
                        ৳{tierEstimateBDT.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[11px] text-muted truncate tabular-nums">
                        ৳{Math.round(tierEstimateBDT / currentPaxCount).toLocaleString('en-IN')}/person
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => handleGenerateItinerary()}
            disabled={isGenerating}
            className="w-full min-h-[52px] bg-sea hover:bg-teal-800 text-white py-3 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2 mt-2 disabled:opacity-50 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <RotateCw className="w-4 h-4 animate-spin" />
                <span>Generating Itinerary...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-sea" />
                <span>Update itinerary</span>
              </>
            )}
          </button>
        </div>

        {/* AI Chat Box */}
        <div className="bg-white rounded-2xl p-4 flex flex-col gap-3 border border-line">
          <h3 className="font-bold text-lg text-ink">Travel concierge</h3>
          <div className="max-h-52 overflow-y-auto hide-scrollbar flex flex-col gap-3 pr-1">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 items-start ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.sender === 'ai' && (
                  <div className="w-7 h-7 rounded-full bg-blue-600/30 border border-blue-400/40 flex items-center justify-center shrink-0 mt-0.5 text-sea">
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] p-3 rounded-xl text-xs md:text-sm font-normal leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-sea text-white rounded-tr-none'
                      : 'bg-mist text-muted border border-line rounded-tl-none'
                  }`}
                >
                  {msg.isMapsGrounded && (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-sea mb-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#17BEBB]" />
                      <span>Google Maps Grounded</span>
                    </div>
                  )}

                  <div className="space-y-0.5">
                    {msg.sender === 'ai' ? renderFormattedConciergeText(msg.text) : msg.text}
                  </div>

                  {/* Render Grounded Places Cards if available */}
                  {msg.places && msg.places.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-line flex flex-col gap-1.5">
                      <div className="text-xs font-bold text-sea uppercase tracking-wider flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-sea" />
                        <span>Verified Google Maps Locations</span>
                      </div>
                      <div className="grid grid-cols-1 gap-1.5">
                        {msg.places.map((place, pIdx) => (
                          <a
                            key={pIdx}
                            href={place.uri}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-lg bg-white hover:bg-teal-50 border border-line hover:border-sky-500/50 transition-all flex items-center justify-between gap-2 group/place text-left no-underline"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-ink group-hover/place:text-sea transition-colors flex items-center gap-1">
                                <span>{place.title}</span>
                                <ExternalLink className="w-3 h-3 text-muted group-hover/place:text-sea" />
                              </div>
                              {place.reviewSnippets && place.reviewSnippets.length > 0 && (
                                <p className="text-xs text-muted line-clamp-1 italic mt-0.5">
                                  "{place.reviewSnippets[0]}"
                                </p>
                              )}
                            </div>
                            <span className="text-xs text-sea group-hover/place:underline shrink-0 font-medium">
                              Open Maps
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isChatLoading && (
              <div className="flex gap-2 items-center text-xs text-sea animate-pulse">
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
                <span>Generating advice...</span>
              </div>
            )}
          </div>

          <form onSubmit={handleSendChat} className="relative mt-1">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="e.g., Best family-friendly spots in Bali or Dubai"
              className="w-full bg-mist text-xs md:text-sm text-ink py-2.5 pl-3 pr-10 rounded-xl border border-line focus:outline-none focus:border-blue-500 placeholder:text-muted"
            />
            <button
              type="submit"
              disabled={isChatLoading}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-sea hover:text-sea transition-colors p-1 cursor-pointer disabled:opacity-40"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Smart Packing List Accordion */}
        <div className="bg-white rounded-2xl p-4 flex flex-col gap-3 shadow-studio border border-line">
          <div
            onClick={() => setIsPackingOpen(!isPackingOpen)}
            className="flex justify-between items-center cursor-pointer select-none"
          >
            <h3 className="text-sm font-bold text-sea flex items-center gap-2 font-sans">
              <Luggage className="w-4 h-4" />
              <span>Smart Packing List</span>
            </h3>
            {isPackingOpen ? (
              <ChevronUp className="w-4 h-4 text-muted" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted" />
            )}
          </div>

          <p className="text-xs text-muted">
            Auto-generated for {currentItinerary.destination} ({request?.fallback ? 'Sample plan' : currentItinerary.weatherSummary}).
          </p>

          {isPackingOpen && (
            <div className="flex flex-col gap-3 pt-2 border-t border-line">
              {currentItinerary.packingList?.map((catGroup, cIdx) => (
                <div key={cIdx} className="flex flex-col gap-1.5">
                  <h4 className="text-xs font-bold text-sea uppercase tracking-wider">
                    {catGroup.category}
                  </h4>
                  <div className="flex flex-col gap-1">
                    {catGroup.items.map((item, iIdx) => {
                      const itemKey = `${cIdx}-${iIdx}`;
                      const isChecked = checkedItems[itemKey] || false;
                      return (
                        <label
                          key={iIdx}
                          className="flex items-center gap-2 text-xs text-muted cursor-pointer hover:text-ink"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => togglePackingCheck(itemKey)}
                            className="rounded border-line bg-mist text-blue-600 focus:ring-0"
                          />
                          <span className={isChecked ? 'line-through text-slate-500' : ''}>
                            {item}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Right Panel: Immersive Itinerary, Interactive Map, & Budget Views */}
      <section className="w-full min-w-0 flex flex-col gap-6 relative">
        <div className="bg-white rounded-2xl p-4 md:p-7 border border-line relative flex flex-col">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-line pb-6">
            <div>
              <span className="text-xs text-sea font-medium flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                <span>{currentItinerary.destination}</span>
              </span>
              <h2 className="text-2xl md:text-3xl text-ink font-semibold mt-1 tracking-tight font-sans">
                {currentItinerary.title}
              </h2>
              <p className="text-xs md:text-sm text-muted flex flex-wrap items-center gap-3 mt-2">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-muted" />
                  <span>{request ? request.startDate + ' – ' + request.endDate : currentItinerary.days.length + ' days'}</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-amber-700">
                  <Sun className="w-3.5 h-3.5" />
                  <span>{currentItinerary.weatherSummary}</span>
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  try {
                    navigator.clipboard.writeText(window.location.href);
                    showToast('Trip itinerary link copied to clipboard!', 'success');
                  } catch {
                    showToast('Failed to copy link', 'error');
                  }
                }}
                className="w-11 h-11 rounded-xl bg-mist flex items-center justify-center text-muted hover:text-ink hover:bg-teal-50 transition-colors border border-line cursor-pointer"
                title="Share Itinerary"
              >
                <Share2 className="w-4 h-4" />
              </button>

              <button
                onClick={() => onSaveItinerary(currentItinerary)}
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors border cursor-pointer ${
                  isSaved
                    ? 'bg-sea text-white border-[#17BEBB]'
                    : 'bg-mist text-muted border-line hover:bg-teal-50 hover:text-ink'
                }`}
                title={isSaved ? 'Saved to Profile' : 'Save Itinerary'}
              >
                {isSaved ? (
                  <BookmarkCheck className="w-4 h-4 text-white" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {request && <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5 text-muted text-xs">
            {[
              ['Duration', currentItinerary.days.length + ' days'],
              ['Travelers', request.travelerCount],
              ['Stops', currentItinerary.days.reduce((n,d)=>n+d.spots.length,0)],
              ['Budget', '৳' + (currentItinerary.budget?.totalBudget ?? request.targetBudget ?? 0).toLocaleString('en-IN')]
            ].map(([name,value])=><div key={name} className="rounded-xl bg-mist p-3">{name}<strong className="block text-ink mt-1 text-base">{value}</strong></div>)}
          </div>}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-mist mb-5">
            {([
              ['itinerary', 'Itinerary', Calendar],
              ['map', 'Map', NavigationIcon],
              ['budget', 'Budget', DollarSign],
            ] as const).map(([id, label, Icon]) => (
              <button key={id} aria-pressed={activeTab === id} onClick={() => setActiveTab(id)}
                className={`flex items-center justify-center gap-1.5 min-h-11 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${activeTab === id ? 'bg-sea text-white' : 'text-muted hover:bg-teal-50'}`}>
                <Icon className="hidden sm:block" size={16}/>{label}
              </button>
            ))}
          </div>



          {/* Conditional Content Rendering */}
          {activeTab === 'map' ? (
            /* TAB 2: INTERACTIVE ASIA & ROUTE MAP VIEW */
            <div className="flex flex-col gap-5 flex-1">
              {/* Map Info Bar */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 p-4 rounded-xl bg-mist border border-line">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sea flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-ink">
                      Corridor Map: {currentItinerary.destination || 'Asian Escapes'}
                    </h4>
                    <p className="text-xs text-muted">
                      Explore flight paths from Dhaka HQ, visa classifications, and tourist spots.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {onOpenVisaQuote && (
                    <button
                      onClick={() => onOpenVisaQuote(currentItinerary.destination)}
                      className="flex-1 sm:flex-initial px-3 py-1.5 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-700 border border-emerald-500/40 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <FileCheck2 className="w-3.5 h-3.5" />
                      <span>Visa Quote</span>
                    </button>
                  )}
                  {onOpenFlightQuote && (
                    <button
                      onClick={() => onOpenFlightQuote(currentItinerary.destination)}
                      className="flex-1 sm:flex-initial px-3 py-1.5 rounded-lg bg-amber-600/30 hover:bg-amber-600/50 text-amber-700 border border-amber-500/40 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Plane className="w-3.5 h-3.5" />
                      <span>Flight Quote</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Leaflet Interactive Asia & Trip Route Map */}
              <div className="w-full">
                <InteractiveAsiaMap
                  destinations={destinations}
                  itinerary={currentItinerary}
                  focusedSpot={focusedSpot}
                  onSelectDestination={(dest) => {
                    if (onSelectDestination) {
                      onSelectDestination(dest);
                    } else {
                      setDestinationInput(dest.name);
                    }
                  }}
                  onOpenQuotation={(name) => {
                    if (onOpenVisaQuote) onOpenVisaQuote(name);
                  }}
                  onQuickGenerateItinerary={(name) => {
                    handleMapQuickGenerate(name);
                  }}
                />
              </div>
            </div>
          ) : activeTab === 'budget' ? (
            /* TAB 3: BUDGET TRACKER VIEW */
            <BudgetTracker key={currentItinerary.id}
              itinerary={currentItinerary}
              onUpdateItinerary={onUpdateItinerary}
            />
          ) : (
            /* TAB 1: ITINERARY TIMELINE VIEW */
            <>
              {/* AI Overview Summary */}
              {currentItinerary.aiSummary && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  className="bg-mist border border-line rounded-xl p-4 mb-8 flex gap-3 items-start"
                >
                  <Sparkles className="w-5 h-5 text-sea shrink-0 mt-0.5" />
                  <p className="text-xs md:text-sm text-muted leading-relaxed">
                    {currentItinerary.aiSummary}
                  </p>
                </motion.div>
              )}

              {/* Daily Timeline */}
              <div className="relative pl-6 border-l-2 border-line ml-2 space-y-10">
                {currentItinerary.days?.map((day, dayIndex) => {
                  const isExpanded = expandedDays[day.dayNumber] !== false;

                  return (
                    <motion.div
                      key={day.dayNumber}
                      initial={{ opacity: 0, y: 28, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        duration: 0.45,
                        delay: Math.min(dayIndex * 0.08, 0.6),
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="relative group"
                    >
                      {/* Timeline Dot */}
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.3, delay: Math.min(dayIndex * 0.08, 0.6) + 0.1 }}
                        className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-sea border-[3px] border-line group-hover:scale-125 transition-transform"
                      />

                      {/* Day Title & Toggle */}
                      <div
                        onClick={() => toggleDayExpand(day.dayNumber)}
                        className="flex items-center justify-between cursor-pointer select-none mb-3"
                      >
                        <h4 className="text-lg md:text-xl text-ink font-bold hover:text-sea transition-colors font-sans">
                          {day.title}
                        </h4>

                        <span className="text-xs text-muted font-medium hover:text-ink flex items-center gap-1">
                          {isExpanded ? 'Collapse' : 'Expand'}
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </span>
                      </div>

                      <AnimatePresence initial={false} mode="wait">
                        {isExpanded ? (
                          <motion.div
                            key={`expanded-${day.dayNumber}`}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden flex flex-col gap-4"
                          >
                            {day.summary && (
                              <p className="text-xs text-muted font-normal">
                                {day.summary}
                              </p>
                            )}

                            {/* Spots */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {day.spots?.map((spot, sIdx) => (
                                <motion.div
                                  key={sIdx}
                                  initial={{ opacity: 0, y: 14, scale: 0.97 }}
                                  animate={{ opacity: 1, y: 0, scale: 1 }}
                                  whileHover={{ y: -3 }}
                                  transition={{
                                    duration: 0.35,
                                    delay: sIdx * 0.06,
                                    ease: 'easeOut',
                                  }}
                                  onClick={() => handleSpotViewOnMap(spot)}
                                  className="studio-day-card bg-mist border border-line rounded-xl overflow-hidden hover:bg-teal-50 hover:border-sky-500/50 transition-colors group/card cursor-pointer shadow-studio"
                                >
                                  {spot.imageUrl && (
                                    <div className="h-32 w-full relative overflow-hidden bg-white">
                                      <img
                                        src={spot.imageUrl}
                                        alt={spot.name}
                                        className="w-full h-full object-cover group-hover/card:scale-105 transition-transform duration-500"
                                      />
                                      <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] text-sky-300 font-semibold flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        <span>{spot.timeSlot}</span>
                                      </div>
                                      <div className="absolute top-2 right-2 bg-sea backdrop-blur-md px-2 py-0.5 rounded-full text-xs text-white font-semibold flex items-center gap-1 opacity-0 group-hover/card:opacity-100 transition-opacity">
                                        <Compass className="w-3 h-3" />
                                        <span>View on Map</span>
                                      </div>
                                    </div>
                                  )}

                                  <div className="p-3.5 flex flex-col gap-1.5">
                                    {!spot.imageUrl && (
                                      <div className="text-xs text-sea font-semibold flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        <span>{spot.timeSlot}</span>
                                      </div>
                                    )}

                                    <h5 className="text-sm md:text-base text-ink font-bold group-hover/card:text-sea transition-colors font-sans">
                                      {spot.name}
                                    </h5>

                                    {spot.formattedAddress && (
                                      <div className="text-xs text-muted flex items-center gap-1 font-mono">
                                        <MapPin className="w-3 h-3 text-sea shrink-0" />
                                        <span className="truncate">{spot.formattedAddress}</span>
                                      </div>
                                    )}

                                    <p className="text-xs text-muted line-clamp-2 leading-relaxed">
                                      {spot.description}
                                    </p>

                                    {spot.aiTip && (
                                      <div className="mt-1 pt-2 border-t border-line text-xs text-sea flex items-start gap-1">
                                        <Lightbulb className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                                        <span>{spot.aiTip}</span>
                                      </div>
                                    )}

                                    {/* Action Bar */}
                                    <div className="mt-2 pt-2 border-t border-line flex items-center justify-between gap-2 text-xs">
                                      <a
                                        href={
                                          spot.googleMapsUrl ||
                                          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                            spot.name + ' ' + (currentItinerary.destination || '')
                                          )}`
                                        }
                                        target="_blank"
                                        rel="noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        className="text-emerald-700 hover:text-emerald-700 flex items-center gap-1 font-medium hover:underline cursor-pointer"
                                      >
                                        <ExternalLink className="w-3 h-3" />
                                        <span>Google Maps</span>
                                      </a>

                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleSpotViewOnMap(spot);
                                        }}
                                        className="text-sea hover:text-sea flex items-center gap-1 font-medium hover:underline cursor-pointer"
                                      >
                                        <Compass className="w-3 h-3" />
                                        <span>Focus Map</span>
                                      </button>
                                    </div>
                                  </div>
                                </motion.div>
                              ))}

                              {/* AI Insight Box */}
                              {day.aiInsight && (
                                <motion.div
                                  initial={{ opacity: 0, scale: 0.96 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ duration: 0.35, delay: (day.spots?.length || 0) * 0.06 }}
                                  className="bg-mist border border-line rounded-xl p-4 flex flex-col justify-center gap-2 relative overflow-hidden"
                                >
                                  <div className="flex items-center gap-1.5 text-sea font-semibold text-xs">
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>AI Insight</span>
                                  </div>
                                  <p className="text-xs text-muted leading-relaxed">
                                    {day.aiInsight}
                                  </p>
                                </motion.div>
                              )}
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key={`collapsed-${day.dayNumber}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => toggleDayExpand(day.dayNumber)}
                            className="bg-mist p-3 text-center text-xs text-muted rounded-xl border border-dashed border-line hover:border-sky-400/50 cursor-pointer"
                          >
                            Click to expand Day {day.dayNumber} itinerary ({day.spots?.length || 0} spots)
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>

              {/* Floating Map Button to switch to Map tab */}
              <button
                onClick={() => setActiveTab('map')}
                className="mx-auto mt-6 bg-sea text-white hover:bg-teal-800 font-semibold text-xs md:text-sm px-5 py-3 rounded-full flex items-center gap-2 shadow-studio border border-line z-30 cursor-pointer transition-colors"
              >
                <Compass className="w-4 h-4 text-sea" />
                <span>View on Map</span>
              </button>
            </>
          )}
          <PartnerQuickLinks placement="planner_quick_links" title="Find services for your trip" className="mt-6" />
        </div>
      </section>
      </div>
    </div>
  );
};
