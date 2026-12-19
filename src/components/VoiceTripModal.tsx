import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Sparkles,
  X,
  Volume2,
  VolumeX,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Compass,
  Plane,
  Send,
  MessageCircle,
  Calendar,
  Users,
  Wallet,
} from 'lucide-react';
import { useVoiceSpeech } from '../hooks/useVoiceSpeech';
import { FlightSearchParams } from './AzraqTripFinder';
import { POPULAR_AIRPORTS, BANGLADESH_AIRPORTS, Airport, buildWhiteLabelSearchUrl } from '../data/flightsData';

export interface StructuredVoiceTripData {
  isFlightIntent?: boolean;
  transcription?: string;
  destination: string;
  durationDays: number;
  startDate: string;
  endDate: string;
  vibes: string[];
  travelerCount: number;
  travelStyle: string;
  budgetLevel: string;
  targetBudget?: number;
  structuredPrompt: string;
  spokenSummary: string;
  flightParams?: {
    originCode: string;
    originCity: string;
    originName: string;
    originCountry: string;
    destinationCode: string;
    destinationCity: string;
    destinationName: string;
    destinationCountry: string;
    tripType: 'round' | 'oneway';
    departureDate: string;
    returnDate: string;
    adults: number;
    children: number;
    infants: number;
    cabinClass: 'Economy' | 'Premium Economy' | 'Business' | 'First';
    preferredAirline?: string;
  };
}

interface VoiceTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmPlan: (data: StructuredVoiceTripData) => void;
  onSearchFlights?: (params: FlightSearchParams) => void;
  initialTranscript?: string;
  initialMode?: 'talk' | 'itinerary' | 'flight';
}

interface ConversationMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  suggestedAction?: {
    type: 'plan' | 'flight' | 'visa';
    label: string;
    destination?: string;
    country?: string;
  };
}

const STARTER_PROMPTS = {
  talk: [
    '5-day Dubai trip budget from Dhaka for 2 people?',
    'ব্যাংকক যেতে কত খরচ হবে এবং ভিসা কিভাবে করবো?',
    'Best Maldives vs Bali trip for honeymoon?',
    '3-day Sylhet & Ratargul family plan',
  ],
  itinerary: [
    '5-day family holiday in Bangkok with halal food for 3 people',
    '4-day Dubai Burj Khalifa & Desert Safari trip for 2 adults',
    '5-day Bali Ubud & Nusa Penida couple itinerary under 1.8 lakh',
    '3-day Cox’s Bazar & Inani Beach weekend trip for 2',
  ],
  flight: [
    'Round trip flights from Dhaka to Bangkok next week for 2 adults',
    'One-way flight Dhaka to Dubai in Business class',
    'Dhaka to Kuala Lumpur round trip for 1 adult',
    'Direct flights Dhaka to Maldives for 2 travelers',
  ],
};

function renderFormattedText(text: string) {
  return text.split('\n').map((line, i) => {
    if (!line.trim()) return <div key={i} className="h-1.5" />;
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <div key={i} className="leading-relaxed">
        {parts.map((part, idx) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={idx} className="font-semibold text-[#071A33]">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <React.Fragment key={idx}>{part}</React.Fragment>
          )
        )}
      </div>
    );
  });
}

export const VoiceTripModal: React.FC<VoiceTripModalProps> = ({
  isOpen,
  onClose,
  onConfirmPlan,
  onSearchFlights,
  initialTranscript = '',
  initialMode = 'talk',
}) => {
  const {
    isListening,
    transcript,
    interimTranscript,
    error: speechError,
    selectedLang,
    isSpeaking,
    startListening,
    stopListening,
    resetTranscript,
    setTranscriptManual,
    setSelectedLang,
    speakText,
    stopSpeaking,
  } = useVoiceSpeech();

  const [activeTab, setActiveTab] = useState<'talk' | 'itinerary' | 'flight'>(initialMode);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(true);
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const [parsedData, setParsedData] = useState<StructuredVoiceTripData | null>(null);
  const [messages, setMessages] = useState<ConversationMessage[]>([
    {
      id: 'welcome',
      role: 'ai',
      text: 'Hi! Tap the mic or type below in **English** or **বাংলা** — ask me about budgets, visas, flights from Dhaka, or let me craft your day-by-day trip.',
    },
  ]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isBusy]);

  // Keyboard Escape close
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopListening();
        stopSpeaking();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose, stopListening, stopSpeaking]);

  useEffect(() => {
    if (isOpen) {
      setParsedData(null);
      setActiveTab(initialMode);
      if (initialTranscript.trim()) {
        setTranscriptManual(initialTranscript.trim());
        handleSubmitQuery({ spokenText: initialTranscript.trim() });
      } else {
        resetTranscript();
      }
    } else {
      stopListening();
      stopSpeaking();
    }
  }, [isOpen, initialTranscript, initialMode]);

  const liveInputValue = isListening
    ? [transcript, interimTranscript].filter(Boolean).join(' ')
    : transcript;

  const resolveAirport = (code: string, fallbackCity: string, fallbackCountry: string): Airport => {
    const allAirports = [...BANGLADESH_AIRPORTS, ...POPULAR_AIRPORTS];
    const matched = allAirports.find((a) => a.code.toUpperCase() === (code || '').toUpperCase());
    if (matched) return matched;
    return {
      code: code ? code.toUpperCase() : 'BKK',
      city: fallbackCity || 'Bangkok',
      name: `${fallbackCity || 'Bangkok'} International Airport`,
      country: fallbackCountry || 'Thailand',
    };
  };

  const handleSubmitQuery = async (opts: {
    spokenText?: string;
    audioBase64?: string;
    mimeType?: string;
    modeOverride?: 'talk' | 'itinerary' | 'flight';
  }) => {
    const text = (opts.spokenText || '').trim();
    if (!text && !opts.audioBase64) return;
    const mode = opts.modeOverride || activeTab;

    setIsBusy(true);

    if (mode === 'talk' && !opts.audioBase64) {
      const userMsg: ConversationMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text,
      };
      setMessages((prev) => [...prev, userMsg]);
      setTranscriptManual('');

      try {
        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            history: messages.slice(1).slice(-8).map((m) => ({
              role: m.role === 'user' ? 'user' : 'model',
              message: m.text,
            })),
          }),
        });
        const data = await res.json();
        const replyText =
          data?.response ||
          'I can help plan your trip, estimate BDT budgets, or search flights from Dhaka. Try mentioning your destination and days!';
        const aiMsg: ConversationMessage = {
          id: `a-${Date.now()}`,
          role: 'ai',
          text: replyText,
          suggestedAction: data?.suggestedAction,
        };
        setMessages((prev) => [...prev, aiMsg]);
        if (autoSpeak) {
          const cleanSpoken = replyText.replace(/\*\*/g, '').replace(/•/g, '').slice(0, 260);
          speakText(cleanSpoken);
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'ai',
            text: 'Could not reach the Azraq AI assistant right now. Please try again in a moment.',
          },
        ]);
      } finally {
        setIsBusy(false);
      }
      return;
    }

    // Structured Voice/Text Trip or Flight Parser
    try {
      const res = await fetch('/api/ai/parse-voice-trip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: text,
          audioBase64: opts.audioBase64,
          mimeType: opts.mimeType,
        }),
      });
      const json = await res.json();
      if (json?.data) {
        const data: StructuredVoiceTripData = json.data;
        setParsedData(data);
        if (data.transcription && !text) {
          setTranscriptManual(data.transcription);
        }
        if (mode === 'talk' && data.transcription) {
          // Audio-only fallback in Talk mode: send transcribed words into chat
          setIsBusy(false);
          handleSubmitQuery({ spokenText: data.transcription, modeOverride: 'talk' });
          return;
        }
        if (autoSpeak && data.spokenSummary) {
          speakText(data.spokenSummary);
        }
      }
    } catch (err) {
      console.warn('Voice parse notice:', err);
    } finally {
      setIsBusy(false);
    }
  };

  const handleToggleMic = async () => {
    if (isListening) {
      const payload = await stopListening();
      const spoken = payload.transcript?.trim() || transcript.trim();
      if (spoken || payload.audioBase64) {
        handleSubmitQuery({
          spokenText: spoken,
          audioBase64: payload.audioBase64,
          mimeType: payload.mimeType,
        });
      }
    } else {
      stopSpeaking();
      resetTranscript();
      await startListening({ lang: selectedLang });
    }
  };

  const handleLaunchFlights = (data?: StructuredVoiceTripData | null, overrideDest?: string) => {
    const fp = data?.flightParams;
    const depDate = fp?.departureDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0];
    const retDate = fp?.returnDate || new Date(Date.now() + 19 * 86400000).toISOString().split('T')[0];
    const originAirport = resolveAirport(fp?.originCode || 'DAC', fp?.originCity || 'Dhaka', fp?.originCountry || 'Bangladesh');
    const destinationAirport = fp
      ? resolveAirport(fp.destinationCode, fp.destinationCity, fp.destinationCountry)
      : resolveAirport('BKK', overrideDest || 'Bangkok', 'Thailand');

    const params: FlightSearchParams = {
      origin: originAirport,
      destination: destinationAirport,
      tripType: fp?.tripType || 'round',
      departureDate: depDate,
      returnDate: retDate,
      adults: fp?.adults || 2,
      children: fp?.children || 0,
      infants: fp?.infants || 0,
      cabinClass: (fp?.cabinClass as any) || 'Economy',
      currency: 'BDT',
    };

    if (onSearchFlights) {
      onSearchFlights(params);
    } else {
      const url = buildWhiteLabelSearchUrl({
        origin: originAirport.code,
        destination: destinationAirport.code,
        departDate: params.departureDate,
        returnDate: params.tripType === 'round' ? params.returnDate : undefined,
        adults: params.adults,
        children: params.children,
        infants: params.infants,
        cabin: params.cabinClass,
        tripType: params.tripType,
      });
      window.location.assign(url);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      id="voice-trip-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Azraq AI Travel Assistant"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#071A33]/45 backdrop-blur-md animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopListening();
          stopSpeaking();
          onClose();
        }
      }}
    >
      <div
        id="voice-trip-modal-container"
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-[26px] bg-white/94 backdrop-blur-2xl border border-white shadow-[0_24px_70px_-16px_rgba(7,26,51,0.34),0_0_0_1px_rgba(7,26,51,0.06)] overflow-hidden"
      >
        {/* Clean Translucent Glass Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#eef7fa]/90 via-white/90 to-[#e8f6f7]/90 border-b border-[#d8e5ed] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[14px] bg-[#086788] text-white flex items-center justify-center shadow-[0_6px_18px_-6px_rgba(8,103,136,0.5)] shrink-0">
              <Sparkles className="w-5 h-5 text-[#17BEBB]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-[#111322] tracking-[-0.02em] leading-tight truncate">
                Azraq AI Assistant
              </h2>
              <p className="text-xs text-[#40576c] truncate">
                Speak or chat in English or বাংলা · Instant plans, budgets &amp; flights
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Language Toggle */}
            <div className="inline-flex items-center p-0.5 rounded-xl bg-[#eef5f9] border border-[#d8e5ed]">
              <button
                type="button"
                onClick={() => setSelectedLang('en-US')}
                className={`px-2.5 py-1 rounded-[10px] text-xs font-semibold transition-all cursor-pointer min-h-[32px] ${
                  selectedLang === 'en-US'
                    ? 'bg-white text-[#071A33] shadow-xs'
                    : 'text-[#40576c] hover:text-[#071A33]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setSelectedLang('bn-BD')}
                className={`px-2.5 py-1 rounded-[10px] text-xs font-semibold transition-all cursor-pointer min-h-[32px] ${
                  selectedLang === 'bn-BD'
                    ? 'bg-white text-[#071A33] shadow-xs'
                    : 'text-[#40576c] hover:text-[#071A33]'
                }`}
              >
                বাংলা
              </button>
            </div>

            {/* Voice Reply (TTS) Toggle */}
            <button
              type="button"
              onClick={() => {
                if (isSpeaking) stopSpeaking();
                setAutoSpeak((v) => !v);
              }}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                autoSpeak
                  ? 'bg-[#eaf7f8] border-[#086788]/30 text-[#086788]'
                  : 'bg-white border-[#d8e5ed] text-[#40576c]'
              }`}
              title={autoSpeak ? 'Voice replies ON (click to mute)' : 'Voice replies muted'}
              aria-label="Toggle voice replies"
            >
              {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Visible High-Contrast Close Button */}
            <button
              id="voice-modal-close-btn"
              type="button"
              onClick={() => {
                stopListening();
                stopSpeaking();
                onClose();
              }}
              aria-label="Close AI Assistant"
              className="w-9 h-9 rounded-xl bg-white hover:bg-[#eef5f9] border border-[#d8e5ed] text-[#071A33] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean 3-Mode Pill Switcher */}
        <div className="px-5 sm:px-6 pt-3 pb-3 bg-[#f7fbfd] border-b border-[#d8e5ed]">
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[16px] bg-[#eaf3f8] border border-[#d8e5ed]">
            {(
              [
                { id: 'talk', label: 'Talk to AI', icon: MessageCircle },
                { id: 'itinerary', label: 'Plan Trip', icon: Compass },
                { id: 'flight', label: 'Find Flights', icon: Plane },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  setParsedData(null);
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 min-h-[40px] rounded-[12px] text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === id
                    ? 'bg-[#086788] text-white shadow-xs'
                    : 'text-[#071A33]/80 hover:bg-white/75 hover:text-[#071A33]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Scrollable Stage */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-4">
          {speechError && (
            <div className="p-3 rounded-[14px] bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{speechError}</span>
            </div>
          )}

          {/* MODE 1: CONVERSATIONAL TALK TO AI */}
          {activeTab === 'talk' && (
            <div className="space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-[18px] px-4 py-3 text-sm ${
                      msg.role === 'user'
                        ? 'bg-[#086788] text-white rounded-br-md shadow-xs'
                        : 'bg-[#f4f9fc] text-[#40576c] border border-[#d8e5ed] rounded-bl-md'
                    }`}
                  >
                    {msg.role === 'ai' ? renderFormattedText(msg.text) : <div>{msg.text}</div>}

                    {msg.role === 'ai' && msg.suggestedAction && (
                      <div className="mt-3 pt-2.5 border-t border-[#d8e5ed] flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (msg.suggestedAction?.type === 'flight') {
                              handleLaunchFlights(null, msg.suggestedAction.destination);
                            } else {
                              onConfirmPlan({
                                destination: msg.suggestedAction?.destination || 'Bangkok, Thailand',
                                durationDays: 5,
                                startDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
                                endDate: new Date(Date.now() + 18 * 86400000).toISOString().split('T')[0],
                                vibes: ['Culture', 'Food', 'Sightseeing'],
                                travelerCount: 2,
                                travelStyle: 'Curated Holiday',
                                budgetLevel: 'Moderate / Value',
                                structuredPrompt: msg.suggestedAction?.destination || 'Bangkok, Thailand',
                                spokenSummary: '',
                              });
                              onClose();
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#086788] hover:bg-[#054d69] text-white text-xs font-semibold transition-colors cursor-pointer min-h-[36px]"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#17BEBB]" />
                          <span>{msg.suggestedAction.label}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isBusy && (
                <div className="flex justify-start">
                  <div className="px-4 py-3 rounded-[18px] bg-[#f4f9fc] border border-[#d8e5ed] text-xs font-medium text-[#086788] flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Thinking...</span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>
          )}

          {/* MODE 2 & 3: STRUCTURED TRIP OR FLIGHT PARSER VIEW */}
          {activeTab !== 'talk' && (
            <div className="space-y-4">
              {isBusy && (
                <div className="p-6 rounded-[18px] bg-[#f4f9fc] border border-[#d8e5ed] flex flex-col items-center justify-center gap-2.5 text-center">
                  <RefreshCw className="w-6 h-6 text-[#086788] animate-spin" />
                  <p className="text-sm font-semibold text-[#111322]">Analyzing your travel request...</p>
                  <p className="text-xs text-[#40576c]">Extracting destination, dates, travelers &amp; BDT budget</p>
                </div>
              )}

              {!isBusy && parsedData && (
                <div className="p-4 sm:p-5 rounded-[20px] bg-[#f7fbfd] border border-[#d8e5ed] space-y-4">
                  {parsedData.spokenSummary && (
                    <div className="p-3.5 rounded-[14px] bg-white border border-[#d8e5ed] flex items-start gap-2.5">
                      <Sparkles className="w-4 h-4 text-[#086788] shrink-0 mt-0.5" />
                      <p className="text-xs sm:text-sm text-[#071A33] font-medium leading-relaxed">
                        {parsedData.spokenSummary}
                      </p>
                    </div>
                  )}

                  {activeTab === 'flight' ? (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-[14px] bg-white border border-[#d8e5ed]">
                          <span className="text-[11px] font-semibold text-[#40576c] uppercase">From</span>
                          <div className="text-lg font-bold text-[#111322] mt-0.5">
                            {parsedData.flightParams?.originCode || 'DAC'}
                          </div>
                          <div className="text-xs text-[#40576c]">
                            {parsedData.flightParams?.originCity || 'Dhaka'}, Bangladesh
                          </div>
                        </div>
                        <div className="p-3.5 rounded-[14px] bg-white border border-[#d8e5ed]">
                          <span className="text-[11px] font-semibold text-[#40576c] uppercase">To</span>
                          <div className="text-lg font-bold text-[#086788] mt-0.5">
                            {parsedData.flightParams?.destinationCode || 'BKK'}
                          </div>
                          <div className="text-xs text-[#40576c]">
                            {parsedData.flightParams?.destinationCity || parsedData.destination}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="p-2.5 rounded-xl bg-white border border-[#d8e5ed]">
                          <span className="text-[10px] text-[#40576c] block">Departure</span>
                          <strong className="text-[#111322]">{parsedData.flightParams?.departureDate || parsedData.startDate}</strong>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white border border-[#d8e5ed]">
                          <span className="text-[10px] text-[#40576c] block">Passengers</span>
                          <strong className="text-[#111322]">{parsedData.flightParams?.adults || parsedData.travelerCount} Adult(s)</strong>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white border border-[#d8e5ed]">
                          <span className="text-[10px] text-[#40576c] block">Cabin</span>
                          <strong className="text-[#111322]">{parsedData.flightParams?.cabinClass || 'Economy'}</strong>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleLaunchFlights(parsedData)}
                        className="w-full min-h-[46px] px-4 py-3 rounded-[14px] bg-[#086788] hover:bg-[#054d69] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Plane className="w-4 h-4" />
                        <span>Search Live Flights on Azraq Engine</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                        <div className="p-3 rounded-xl bg-white border border-[#d8e5ed]">
                          <span className="text-[10px] text-[#40576c] block">Destination</span>
                          <strong className="text-[#111322] truncate block mt-0.5">{parsedData.destination}</strong>
                        </div>
                        <div className="p-3 rounded-xl bg-white border border-[#d8e5ed]">
                          <span className="text-[10px] text-[#40576c] flex items-center gap-1"><Calendar className="w-3 h-3" /> Duration</span>
                          <strong className="text-[#111322] block mt-0.5">{parsedData.durationDays} Days</strong>
                        </div>
                        <div className="p-3 rounded-xl bg-white border border-[#d8e5ed]">
                          <span className="text-[10px] text-[#40576c] flex items-center gap-1"><Users className="w-3 h-3" /> Travelers</span>
                          <strong className="text-[#111322] block mt-0.5">{parsedData.travelerCount} Person(s)</strong>
                        </div>
                        <div className="p-3 rounded-xl bg-white border border-[#d8e5ed]">
                          <span className="text-[10px] text-[#40576c] flex items-center gap-1"><Wallet className="w-3 h-3" /> Budget</span>
                          <strong className="text-[#086788] block mt-0.5">
                            {parsedData.targetBudget ? `৳${parsedData.targetBudget.toLocaleString('en-IN')}` : parsedData.budgetLevel}
                          </strong>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onConfirmPlan(parsedData);
                          onClose();
                        }}
                        className="w-full min-h-[46px] px-4 py-3 rounded-[14px] bg-[#086788] hover:bg-[#054d69] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-[#17BEBB]" />
                        <span>Generate Full Day-by-Day Itinerary</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              )}

              {!isBusy && !parsedData && (
                <div className="p-5 rounded-[18px] bg-[#f7fbfd] border border-[#d8e5ed] text-center space-y-1.5">
                  <p className="text-sm font-semibold text-[#111322]">
                    {activeTab === 'flight'
                      ? 'Speak or type your flight route from Dhaka'
                      : 'Describe your ideal trip — city, days, travelers & budget'}
                  </p>
                  <p className="text-xs text-[#40576c]">
                    Tap the microphone button below, type your own request, or pick a quick suggestion.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Quick Suggestion Chips */}
          <div className="space-y-2 pt-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#40576c]">
              Quick Prompts
            </p>
            <div className="flex flex-wrap gap-1.5">
              {STARTER_PROMPTS[activeTab].map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    stopListening();
                    setTranscriptManual(sample);
                    handleSubmitQuery({ spokenText: sample });
                  }}
                  className="text-left px-3 py-1.5 rounded-full bg-white hover:bg-[#eaf7f8] border border-[#d8e5ed] hover:border-[#086788]/40 text-xs font-medium text-[#071A33] transition-colors cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Interactive Voice + Text Composer Dock */}
        <div className="p-4 sm:p-5 bg-white/95 border-t border-[#d8e5ed] space-y-2.5">
          {isListening && (
            <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                <span>Listening ({selectedLang === 'bn-BD' ? 'বাংলা' : 'English'}) — tap Stop when done</span>
              </span>
              <button
                type="button"
                onClick={handleToggleMic}
                className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
              >
                Stop &amp; Send
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (liveInputValue.trim() && !isBusy) {
                if (isListening) stopListening();
                handleSubmitQuery({ spokenText: liveInputValue.trim() });
              }
            }}
            className="flex items-center gap-2"
          >
            {/* Primary Voice Mic Button */}
            <button
              id="voice-mic-toggle-btn"
              type="button"
              onClick={handleToggleMic}
              aria-label={isListening ? 'Stop listening' : 'Start speaking'}
              title={isListening ? 'Stop listening & send' : 'Tap to speak'}
              className={`w-12 h-12 rounded-[16px] flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                isListening
                  ? 'bg-rose-600 hover:bg-rose-700 text-white ring-4 ring-rose-500/20'
                  : 'bg-[#086788] hover:bg-[#054d69] text-white shadow-[0_6px_16px_-4px_rgba(8,103,136,0.45)]'
              }`}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            {/* Input Field */}
            <input
              id="voice-text-fallback-input"
              type="text"
              value={liveInputValue}
              onChange={(e) => setTranscriptManual(e.target.value)}
              placeholder={
                selectedLang === 'bn-BD'
                  ? 'মাইকে বলুন অথবা লিখুন... (যেমন: ৫ দিনের দুবাই প্ল্যান)'
                  : activeTab === 'flight'
                  ? 'Speak or type route... (e.g. Dhaka to Bangkok for 2 adults)'
                  : 'Speak or type your travel question or trip idea...'
              }
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-[14px] bg-[#f4f9fc] border border-[#d8e5ed] text-sm text-[#111322] placeholder:text-[#40576c]/70 focus:bg-white focus:outline-none focus:border-[#086788]"
            />

            {/* Send Button */}
            <button
              type="submit"
              disabled={!liveInputValue.trim() || isBusy}
              aria-label="Send message"
              className="min-h-[48px] px-4 rounded-[14px] bg-[#071A33] hover:bg-[#086788] disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              {isBusy ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
