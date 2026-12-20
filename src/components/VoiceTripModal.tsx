import {readVoiceResponse} from '../lib/voiceResponse';
import { nativeAndroid, androidWebView } from '../lib/androidWebView';
import { deviceSpeech } from '../lib/deviceSpeech';
import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  X,
  Volume2,
  VolumeX,
  ArrowRight,
  Send,
  Sparkles,
  Plane,
  AlertCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useVoiceSpeech } from '../hooks/useVoiceSpeech';
import { FlightSearchParams } from './AzraqTripFinder';
import {
  POPULAR_AIRPORTS,
  BANGLADESH_AIRPORTS,
  Airport,
  buildWhiteLabelSearchUrl,
} from '../data/flightsData';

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

interface VoiceAction {
  type: 'plan' | 'flight' | 'visa';
  label: string;
}

const WAVE_BARS = [0.45, 0.85, 1.0, 0.78, 0.5];

export const VoiceTripModal: React.FC<VoiceTripModalProps> = ({
  isOpen,
  onClose,
  onConfirmPlan,
  onSearchFlights,
  initialTranscript = '',
}) => {
  const {
    isListening,
    transcript,
    interimTranscript,
    audioLevel,
    error: speechError,
    selectedLang,
    isSpeaking,
    startListening,
    stopListening,
    resetTranscript,
    setSelectedLang,
    speakText,
    playAudioBase64,
    stopSpeaking,
  } = useVoiceSpeech();

  const [typedInput, setTypedInput] = useState('');
  const [lastHeard, setLastHeard] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [aiAction, setAiAction] = useState<VoiceAction | null>(null);
  const [parsedTrip, setParsedTrip] = useState<StructuredVoiceTripData | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [deviceMode, setDeviceMode] = useState(androidWebView);
  const [converting, setConverting] = useState(false);
  const [notice, setNotice] = useState('');
  const bn = selectedLang === 'bn-BD';
  const muted = useRef(false);
  const turn = useRef<AbortController | null>(null);
  const [audio, setAudio] = useState('');
  const [limited, setLimited] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const replay = async (wav: string) => {
    const played = await playAudioBase64(wav, 'audio/wav');
    setBlocked(!played);
  };

  const historyRef = useRef<Array<{ role: 'user' | 'model'; message: string }>>([]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopListening();
        stopSpeaking();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, stopListening, stopSpeaking]);

  // Reset cleanly on open/close
  useEffect(() => {
    if (isOpen) {
      setNotice('');
      setConverting(false);
      setAudio('');
      setIsThinking(false);
      setTypedInput('');
      setLastHeard('');
      setAiReply('');
      setAiAction(null);
      setParsedTrip(null);
      historyRef.current = [];
      resetTranscript();
      if (initialTranscript.trim()) {
        runVoiceTurn({ text: initialTranscript.trim() });
      }
    } else {
      stopListening();
      stopSpeaking();
    }
    return () => {
      turn.current?.abort();
      turn.current = null;
    };
  }, [isOpen, initialTranscript]);

  const runVoiceTurn = async (opts: {
    text?: string;
    audioBase64?: string;
    mimeType?: string;
  }) => {
    const clean = (opts.text || '').trim();
    if (!clean && !opts.audioBase64) return;

    stopSpeaking();
    turn.current?.abort();
    const controller = new AbortController();
    turn.current = controller;
    setAudio('');
    setBlocked(false);
    setLimited(false);
    setAiAction(null);
    setAiReply('');
    setIsThinking(true);
    if (clean) setLastHeard(clean);

    try {
      const res = await fetch('/api/ai/voice-turn', {
        signal: controller.signal,
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
        body: JSON.stringify({
          text: clean,
          audioBase64: opts.audioBase64,
          mimeType: opts.mimeType,
          lang: selectedLang,
          history: historyRef.current.slice(-6),
          wantAudio: !muted.current,
        }),
      });

      const data = await readVoiceResponse(res, text => {
        if (!controller.signal.aborted) setAiReply(text);
      });
      if (controller.signal.aborted) return;
      if (!res.ok) throw new Error('Voice unavailable');
      setLimited(Boolean(data.fallback));
      setAudio(data.audioBase64 || '');
      const reply =
        data?.replyText ||
        (selectedLang === 'bn-BD'
          ? 'দুঃখিত, আবার একটু বলবেন?'
          : 'Sorry, could you say that again?');

      if (data?.transcription && !clean) {
        setLastHeard(data.transcription);
      }
      setAiReply(reply);
      setAiAction(data?.action || null);
      setParsedTrip(data?.parsed || null);

      historyRef.current = [
        ...historyRef.current.slice(-4),
        { role: 'user', message: clean || data?.transcription || 'Voice query' },
        { role: 'model', message: reply },
      ];

      if (!muted.current) {
        if (data.audioBase64) await replay(data.audioBase64);
        else speakText(reply, selectedLang);
      }
    } catch {
      if (controller.signal.aborted) return;
      setAiReply(
        selectedLang === 'bn-BD'
          ? 'নেটওয়ার্ক সমস্যা হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন।'
          : 'Connection hiccup — please tap the orb and try again.'
      );
    } finally {
      if (!controller.signal.aborted) setIsThinking(false);
    }
  };

  const [phoneSpeech, setPhoneSpeech] = useState(nativeAndroid);
  useEffect(() => {
    if (!nativeAndroid || !isOpen) return;
    function receive(ev: Event) {
      const { text, unavailable } = (ev as CustomEvent).detail;
      if (unavailable) {
        setPhoneSpeech(false);
        setNotice(bn ? 'ফোনের ভয়েস সার্ভিস নেই। ডিভাইস মাইক ব্যবহার করুন।' : 'Phone speech unavailable. Try Device mic.');
      } else if (typeof text === 'string' && text.trim()) {
        setTypedInput(prev => [prev, text.trim()].filter(Boolean).join(' '));
        setNotice(bn ? 'লেখা দেখে পাঠান।' : 'Review your message below and press Send.');
        requestAnimationFrame(() => document.getElementById('voice-text-fallback-input')?.scrollIntoView({block:'nearest'}));
      } else setNotice(bn ? 'আবার চেষ্টা করুন।' : 'Try speaking again.');
    }
    window.addEventListener('azraq-dictation', receive);
    return () => window.removeEventListener('azraq-dictation', receive);
  }, [isOpen,bn]);

  const handleOrbTap = async () => {
    if (isThinking) return;

    if (isSpeaking) {
      stopSpeaking();
      return;
    }

    if (phoneSpeech && !isListening) {
      setNotice('');
      window.location.assign(bn ? 'azraqvoice://bn' : 'azraqvoice://en');
      return;
    }

    if (isListening) {
      if (deviceMode) {
        turn.current?.abort();
        const controller = new AbortController();
        turn.current = controller;
        setConverting(true);
        setIsThinking(true);
        try {
          const { audioBase64 } = await stopListening();
          if (controller.signal.aborted) return;
          const text = audioBase64 ? await deviceSpeech(audioBase64, selectedLang, controller.signal) : '';
          if (controller.signal.aborted) return;
          if (text) {
            setTypedInput(prev => [prev, text].filter(Boolean).join(' '));
            setNotice(bn ? 'লেখা দেখে পাঠান।' : 'Review your message below and press Send.');
            requestAnimationFrame(() => document.getElementById('voice-text-fallback-input')?.scrollIntoView({block:'nearest'}));
          } else setNotice(bn ? 'কথা শোনা যায়নি। আবার বলুন।' : 'No speech detected. Try again.');
        } catch {
          if (!controller.signal.aborted) setNotice(bn ? 'কথা থেকে লেখা তৈরি হয়নি। টাইপ করুন।' : 'Device transcription failed. Try typing instead.');
        } finally {
          if (!controller.signal.aborted) {
            setIsThinking(false);
            setConverting(false);
          }
        }
        return;
      }
      const payload = await stopListening();
      if (payload.transcript || payload.audioBase64) {
        runVoiceTurn({
          text: payload.transcript,
          audioBase64: payload.audioBase64,
          mimeType: payload.mimeType,
        });
      }
      return;
    }

    resetTranscript();
    setNotice('');
    await startListening({
      recorderOnly: deviceMode,
      lang: selectedLang,
      singleTurn: true,
      onComplete: (payload) => {
        if (payload.transcript || payload.audioBase64) {
          runVoiceTurn({
            text: payload.transcript,
            audioBase64: payload.audioBase64,
            mimeType: payload.mimeType,
          });
        }
      },
    });
  };

  useEffect(() => {
    if (!isOpen || !deviceMode || !isListening) return;
    const timer = window.setTimeout(handleOrbTap, 30000);
    return () => window.clearTimeout(timer);
  }, [isOpen, deviceMode, isListening]);

  const resolveAirport = (
    code: string,
    fallbackCity: string,
    fallbackCountry: string
  ): Airport => {
    const all = [...BANGLADESH_AIRPORTS, ...POPULAR_AIRPORTS];
    const matched = all.find(
      (a) => a.code.toUpperCase() === (code || '').toUpperCase()
    );
    if (matched) return matched;
    return {
      code: (code || 'BKK').toUpperCase(),
      city: fallbackCity || 'Bangkok',
      name: `${fallbackCity || 'Bangkok'} International Airport`,
      country: fallbackCountry || 'Thailand',
    };
  };

  const handleActionClick = () => {
    if (!aiAction || !parsedTrip) return;
    stopListening();
    stopSpeaking();

    if (aiAction.type === 'flight') {
      const fp = parsedTrip.flightParams;
      const depDate =
        fp?.departureDate ||
        new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0];
      const retDate =
        fp?.returnDate ||
        new Date(Date.now() + 19 * 86400000).toISOString().split('T')[0];
      const origin = resolveAirport(
        fp?.originCode || 'DAC',
        fp?.originCity || 'Dhaka',
        fp?.originCountry || 'Bangladesh'
      );
      const destination = resolveAirport(
        fp?.destinationCode || 'BKK',
        fp?.destinationCity || parsedTrip.destination,
        fp?.destinationCountry || 'Thailand'
      );
      const params: FlightSearchParams = {
        origin,
        destination,
        tripType: fp?.tripType || 'round',
        departureDate: depDate,
        returnDate: retDate,
        adults: fp?.adults || parsedTrip.travelerCount || 2,
        children: fp?.children || 0,
        infants: fp?.infants || 0,
        cabinClass: (fp?.cabinClass as any) || 'Economy',
        currency: 'BDT',
      };
      if (onSearchFlights) {
        onSearchFlights(params);
      } else {
        const url = buildWhiteLabelSearchUrl({
          origin: origin.code,
          destination: destination.code,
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
      return;
    }

    onConfirmPlan(parsedTrip);
    onClose();
  };

  if (!isOpen) return null;

  const orbState: 'idle' | 'listening' | 'thinking' | 'speaking' = isListening
    ? 'listening'
    : isThinking
    ? 'thinking'
    : isSpeaking
    ? 'speaking'
    : 'idle';

  const liveCaption = isListening
    ? [transcript, interimTranscript].filter(Boolean).join(' ')
    : lastHeard;

  const statusText =
    orbState === 'listening'
      ? selectedLang === 'bn-BD'
        ? 'শুনছি...'
        : 'Listening...'
      : orbState === 'thinking' && aiReply && !converting
      ? (bn ? 'উত্তর প্রস্তুত' : 'Answer ready')
      : orbState === 'thinking'
      ? selectedLang === 'bn-BD'
        ? 'ভাবছি...'
        : 'Thinking...'
      : orbState === 'speaking'
      ? selectedLang === 'bn-BD'
        ? 'বলছি · থামাতে ট্যাপ করুন'
        : 'Speaking · tap to pause'
      : selectedLang === 'bn-BD'
      ? 'কথা বলতে ট্যাপ করুন'
      : 'Tap to speak';

  return (
    <div
      id="voice-trip-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Azraq Voice"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071A33]/40 backdrop-blur-md animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopListening();
          stopSpeaking();
          onClose();
        }
      }}
    >
      {/* One Simple, Minimal Dynamic AI Voice Card */}
      <div
        id="voice-trip-modal-container"
        className="w-full max-w-[430px] rounded-[30px] bg-white/95 backdrop-blur-2xl border border-white shadow-[0_28px_72px_-16px_rgba(7,26,51,0.34),0_0_0_1px_rgba(7,26,51,0.06)] max-h-[90dvh] overflow-y-auto overscroll-contain flex flex-col"
      >
        {/* Minimal Header */}
        <div className="px-5 pt-4 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full transition-colors ${
                orbState === 'listening'
                  ? 'bg-rose-500 animate-ping'
                  : orbState === 'speaking' || orbState === 'thinking'
                  ? 'bg-[#17BEBB]'
                  : 'bg-[#086788]'
              }`}
            />
            <span className="text-sm font-bold text-[#111322] tracking-[-0.015em]">
              Azraq Voice
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="inline-flex items-center p-0.5 rounded-full bg-[#eef5f9] border border-[#d8e5ed]">
              <button
                type="button"
                onClick={() => setSelectedLang('en-US')}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer min-h-[28px] ${
                  selectedLang === 'en-US'
                    ? 'bg-white text-[#071A33] shadow-xs'
                    : 'text-[#40576c]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setSelectedLang('bn-BD')}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer min-h-[28px] ${
                  selectedLang === 'bn-BD'
                    ? 'bg-white text-[#071A33] shadow-xs'
                    : 'text-[#40576c]'
                }`}
              >
                বাংলা
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!isMuted) stopSpeaking();
                muted.current = !isMuted;
                setIsMuted(!isMuted);
              }}
              aria-label={isMuted ? 'Unmute voice' : 'Mute voice'}
              className="w-8 h-8 rounded-full bg-[#eef5f9] hover:bg-[#e1eff6] text-[#071A33] flex items-center justify-center transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-[#40576c]" /> : <Volume2 className="w-4 h-4 text-[#086788]" />}
            </button>

            <button
              id="voice-modal-close-btn"
              type="button"
              onClick={() => {
                stopListening();
                stopSpeaking();
                onClose();
              }}
              aria-label="Close voice assistant"
              className="w-8 h-8 rounded-full bg-[#eef5f9] hover:bg-[#e1eff6] text-[#071A33] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center Dynamic Voice Orb Stage */}
        <div className="px-6 pt-5 pb-6 flex flex-col items-center text-center">
          <div className="relative w-40 h-40 flex items-center justify-center my-2">
            {/* Ambient Outer Breathing / Reactive Halos */}
            <motion.div
              aria-hidden="true"
              animate={
                orbState === 'listening'
                  ? { scale: [1, 1.24, 1.06], opacity: [0.35, 0.14, 0.35] }
                  : orbState === 'speaking'
                  ? { scale: [1, 1.18, 0.98, 1.14, 1], opacity: [0.3, 0.16, 0.28, 0.14, 0.3] }
                  : orbState === 'thinking'
                  ? { scale: [1, 1.12, 1], opacity: [0.28, 0.14, 0.28], rotate: 360 }
                  : { scale: [1, 1.08, 1], opacity: [0.18, 0.08, 0.18] }
              }
              transition={{
                duration: orbState === 'listening' ? 1.4 : orbState === 'speaking' ? 1.6 : 3.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background:
                  orbState === 'listening'
                    ? 'radial-gradient(circle, rgba(23,190,187,0.42) 0%, rgba(8,103,136,0.14) 55%, transparent 75%)'
                    : 'radial-gradient(circle, rgba(8,103,136,0.34) 0%, rgba(23,190,187,0.12) 55%, transparent 75%)',
              }}
            />

            {/* Main Interactive Liquid Glass Voice Orb */}
            <motion.button
              id="voice-mic-toggle-btn"
              type="button"
              onClick={handleOrbTap}
              whileTap={{ scale: 0.95 }}
              animate={
                orbState === 'listening'
                  ? { scale: 1 + Math.min(0.08, (audioLevel || 25) / 900) }
                  : orbState === 'speaking'
                  ? { scale: [1, 1.04, 0.98, 1.03, 1] }
                  : { scale: 1 }
              }
              transition={
                orbState === 'speaking'
                  ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.18 }
              }
              aria-label={isListening ? 'Stop listening' : 'Tap to speak'}
              className="relative z-10 w-28 h-28 rounded-full flex items-center justify-center cursor-pointer shadow-[0_18px_40px_-10px_rgba(8,103,136,0.55),inset_0_2px_8px_rgba(255,255,255,0.45)] border border-white/40"
              style={{
                background:
                  orbState === 'listening'
                    ? 'radial-gradient(circle at 30% 25%, #2dd4bf 0%, #086788 65%, #063954 100%)'
                    : orbState === 'thinking'
                    ? 'radial-gradient(circle at 35% 30%, #38bdf8 0%, #086788 60%, #071A33 100%)'
                    : 'radial-gradient(circle at 30% 25%, #17BEBB 0%, #086788 62%, #053550 100%)',
              }}
            >
              {orbState === 'idle' ? (
                <Mic className="w-9 h-9 text-white drop-shadow-xs" strokeWidth={1.85} />
              ) : (
                /* Dynamic Live Equalizer Bars */
                <div className="flex items-center justify-center gap-1.5 h-10">
                  {WAVE_BARS.map((factor, idx) => (
                    <motion.span
                      key={idx}
                      className="w-1.5 rounded-full bg-white"
                      animate={
                        orbState === 'thinking'
                          ? { height: [10, 22, 10], opacity: [0.55, 1, 0.55] }
                          : {
                              height: [
                                Math.round(10 * factor),
                                Math.round(
                                  (orbState === 'listening'
                                    ? Math.max(22, Math.min(38, 18 + audioLevel * 0.25))
                                    : 34) * factor
                                ),
                                Math.round(12 * factor),
                              ],
                            }
                      }
                      transition={{
                        duration: orbState === 'thinking' ? 0.9 : 0.65 + idx * 0.08,
                        delay: idx * 0.08,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                  ))}
                </div>
              )}
            </motion.button>
          </div>

          {/* Crisp Single Status Line */}
          <p className="text-sm font-semibold text-[#111322] mt-1">{converting ? (bn ? 'কথা থেকে লেখা তৈরি হচ্ছে…' : 'Converting speech to text…') : deviceMode && isListening ? (bn ? 'শেষ করতে আবার চাপুন' : 'Tap again to finish') : statusText}</p>
          {nativeAndroid && <button type="button" className="mt-1 min-h-11 rounded-xl px-3 text-sm font-semibold text-sky-900 bg-sky-50"
            disabled={isListening || isThinking || isSpeaking} onClick={() => {setPhoneSpeech(!phoneSpeech); setNotice('');}}>
            {phoneSpeech ? (bn ? 'বিকল্প ডিভাইস মাইক · ৬৫ এমবি' : 'Try Device mic · 65 MB') : (bn ? 'ফোনের ভয়েস সার্ভিস' : 'Use phone speech')}
          </button>}
          {phoneSpeech ? null : androidWebView ? (
            <p className="mt-2 text-sm text-sky-900" id="android-mic-note">
              {bn ? 'ডিভাইস মাইক · প্রথমবার প্রায় ৬৫ এমবি। কথা শেষ হলে আবার চাপুন।' : 'Device mic · ~65 MB first use. Tap again to finish.'}
            </p>
          ) : <button id="voice-device-mode" type="button" aria-pressed={deviceMode}
            disabled={isThinking || isSpeaking || isListening}
            onClick={() => {setDeviceMode(!deviceMode); setNotice(''); resetTranscript();}}
            className="mt-2 rounded-full px-4 min-h-11 text-sm font-semibold bg-sky-50 text-sky-900 aria-pressed:bg-sky-800 aria-pressed:text-white">
            {deviceMode ? (bn ? '✓ ডিভাইস মাইক চালু' : '✓ Device mic on') : (bn ? 'ডিভাইস মাইক · প্রথমবার ৬৫ এমবি' : 'Device mic · ~65 MB first use')}
          </button>}
          {notice && <p role="status" className="text-sm text-sky-900">{notice}</p>}

          {/* Subtle Live Spoken Caption */}
          {liveCaption && (
            <p className="mt-1.5 text-xs text-[#40576c] max-w-[340px] line-clamp-2">
              “{liveCaption}”
            </p>
          )}

          {/* Error Notice (only if mic blocked/unavailable) */}
          {speechError && (
            <div className="mt-3 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-1.5 text-left">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>{speechError}</span>
            </div>
          )}

          {/* Clean Short AI Reply + Single Optional Action */}
          {aiReply && isThinking && !converting && (
            <div role="status" className="mt-4 rounded-2xl bg-sky-50 p-4 text-left text-sm text-slate-900">
              <p>{aiReply}</p>
              <p className="mt-2 text-xs text-sky-800">{bn ? 'অডিও তৈরি হচ্ছে…' : 'Preparing audio…'}</p>
            </div>
          )}
          {aiReply && !isThinking && (
            <div className="mt-4 w-full rounded-[20px] bg-[#f4f9fc] border border-[#d8e5ed] p-4 text-left space-y-3 animate-fadeIn">
              <p className="text-sm text-[#111322] leading-relaxed font-medium">
                {aiReply}
              </p>

              {limited && <p className="text-xs text-slate-600">
                {selectedLang === 'bn-BD' ? 'সীমিত সেবা · স্বয়ংক্রিয় উত্তর' : 'Limited service · offline reply'}
              </p>}
              {audio && !isMuted && !isListening && (
                <button type="button" className="flex items-center gap-2 min-h-11 px-3 rounded-xl bg-white text-sea font-semibold text-sm"
                  onClick={() => isSpeaking ? stopSpeaking() : replay(audio)}>
                  <Volume2 size={18} />
                  {selectedLang === 'bn-BD'
                    ? (isSpeaking ? 'থামান' : blocked ? 'শুনতে ট্যাপ করুন' : 'আবার শুনুন')
                    : (isSpeaking ? 'Stop audio' : blocked ? 'Tap to listen' : 'Replay answer')}
                </button>
              )}
              {aiAction && parsedTrip && (
                <button
                  type="button"
                  onClick={handleActionClick}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-[14px] bg-[#086788] hover:bg-[#054d69] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {aiAction.type === 'flight' ? (
                    <Plane className="w-4 h-4" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-[#17BEBB]" />
                  )}
                  <span>{aiAction.label}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Clean Minimal Bottom Type-Instead Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (typedInput.trim() && !isThinking && !isListening) {
              setNotice('');
              const q = typedInput.trim();
              setTypedInput('');
              runVoiceTurn({ text: q });
            }
          }}
          className="px-4 pb-4 pt-2 border-t border-[#e5eef4] bg-[#f9fcfe] flex items-center gap-2"
        >
          <input
            id="voice-text-fallback-input"
            type="text"
            value={typedInput}
            onChange={(e) => setTypedInput(e.target.value)}
            placeholder={
              selectedLang === 'bn-BD'
                ? 'অথবা এখানে লিখুন...'
                : 'Or ask by typing...'
            }
            className="flex-1 min-h-[44px] px-4 rounded-full bg-white border border-[#d8e5ed] text-sm text-[#111322] placeholder:text-[#40576c]/70 focus:outline-none focus:border-[#086788]"
          />
          <button
            type="submit"
            disabled={!typedInput.trim() || isThinking || isListening}
            aria-label="Send"
            className="w-11 h-11 rounded-full bg-[#086788] hover:bg-[#054d69] disabled:bg-slate-200 disabled:text-slate-400 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
