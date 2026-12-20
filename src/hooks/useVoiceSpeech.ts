import { androidWebView } from '../lib/androidWebView';
import { useState, useEffect, useRef, useCallback } from 'react';

// SpeechRecognition type declarations for browser compatibility
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: ((this: SpeechRecognitionInstance, ev: Event) => any) | null;
  onend: ((this: SpeechRecognitionInstance, ev: Event) => any) | null;
  onerror: ((this: SpeechRecognitionInstance, ev: SpeechRecognitionErrorEvent) => any) | null;
  onresult: ((this: SpeechRecognitionInstance, ev: SpeechRecognitionEvent) => any) | null;
}

export type MicInitState =
  | 'idle'
  | 'requesting'
  | 'ready'
  | 'listening'
  | 'error'
  | 'denied'
  | 'unsupported';

export interface SpeechEventLog {
  id: string;
  timestamp: string;
  type: 'onstart' | 'onresult' | 'onerror' | 'onend' | 'restart' | 'tts' | 'recording';
  message: string;
  details?: string;
  isError?: boolean;
}

export interface VoiceAudioPayload {
  transcript: string;
  audioBase64?: string;
  mimeType?: string;
}

export interface UseVoiceSpeechReturn {
  isSupported: boolean;
  isListening: boolean;
  isWebSpeechSupported: boolean;
  micInitState: MicInitState;
  micDeviceName: string;
  audioStreamActive: boolean;
  audioLevel: number;
  rawDecibels: number;
  speechEngineState: string;
  hasMicPermission: boolean | null;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  lastEvent: string;
  eventLogs: SpeechEventLog[];
  selectedLang: string;
  isSpeaking: boolean;
  recordedAudioBase64: string | null;
  recordedMimeType: string;
  startListening: (options?: {
    lang?: string;
    singleTurn?: boolean;
    recorderOnly?: boolean;
    onComplete?: (payload: VoiceAudioPayload) => void;
  }) => Promise<boolean>;
  stopListening: () => Promise<VoiceAudioPayload>;
  resetTranscript: () => void;
  setTranscriptManual: (text: string) => void;
  testMicrophone: () => Promise<boolean>;
  clearEventLogs: () => void;
  setSelectedLang: (lang: string) => void;
  speakText: (text: string, langOverride?: string) => void;
  playAudioBase64: (base64: string, mimeType?: string) => Promise<boolean>;
  stopSpeaking: () => void;
}

export function useVoiceSpeech(): UseVoiceSpeechReturn {
  const [isSupported, setIsSupported] = useState<boolean>(true);
  const [isWebSpeechSupported, setIsWebSpeechSupported] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [micInitState, setMicInitState] = useState<MicInitState>('idle');
  const [micDeviceName, setMicDeviceName] = useState<string>('Default Microphone');
  const [audioStreamActive, setAudioStreamActive] = useState<boolean>(false);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [rawDecibels, setRawDecibels] = useState<number>(-100);
  const [speechEngineState, setSpeechEngineState] = useState<string>('idle');
  const [hasMicPermission, setHasMicPermission] = useState<boolean | null>(null);
  const [transcript, setTranscript] = useState<string>('');
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [recordedAudioBase64, setRecordedAudioBase64] = useState<string | null>(null);
  const [recordedMimeType, setRecordedMimeType] = useState<string>('audio/webm');
  const [error, setError] = useState<string | null>(null);
  const [lastEvent, setLastEvent] = useState<string>('Ready');
  const [eventLogs, setEventLogs] = useState<SpeechEventLog[]>([]);
  const [selectedLang, setSelectedLang] = useState<string>('en-US');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const isExplicitlyListeningRef = useRef<boolean>(false);
  const isStartingRef = useRef<boolean>(false);
  const transcriptRef = useRef<string>('');
  const interimRef = useRef<string>('');
  const langRef = useRef<string>('en-US');
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const captureId = useRef(0);
  const microphoneStreamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const playbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const onCompleteRef = useRef<((payload: VoiceAudioPayload) => void) | null>(null);
  const singleTurnModeRef = useRef<boolean>(false);
  const completedTurnRef = useRef<boolean>(false);

  // Sync refs
  useEffect(() => {
    langRef.current = selectedLang;
  }, [selectedLang]);

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  const addEventLog = useCallback(
    (type: SpeechEventLog['type'], message: string, details?: string, isError?: boolean) => {
      const time =
        new Date().toLocaleTimeString([], {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }) +
        '.' +
        String(new Date().getMilliseconds()).padStart(3, '0');
      const log: SpeechEventLog = {
        id: Math.random().toString(36).substring(2, 9),
        timestamp: time,
        type,
        message,
        details,
        isError,
      };
      setLastEvent(`${type.toUpperCase()}: ${message}`);
      setEventLogs((prev) => [log, ...prev].slice(0, 30));
    },
    []
  );

  // Check browser support and permissions on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognitionConstructor =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const hasWebSpeech = Boolean(SpeechRecognitionConstructor);
      const hasMedia = Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

      setIsWebSpeechSupported(hasWebSpeech);
      setIsSupported(hasWebSpeech || hasMedia);

      if (!hasWebSpeech && !hasMedia) {
        setMicInitState('unsupported');
      } else {
        setMicInitState('ready');
      }

      // Check permission if navigator.permissions is available
      if (navigator.permissions && navigator.permissions.query) {
        navigator.permissions
          .query({ name: 'microphone' as PermissionName })
          .then((permissionStatus) => {
            if (permissionStatus.state === 'granted') {
              setHasMicPermission(true);
              setMicInitState('ready');
            } else if (permissionStatus.state === 'denied') {
              setHasMicPermission(false);
              setMicInitState('denied');
            }
            permissionStatus.onchange = () => {
              if (permissionStatus.state === 'granted') {
                setHasMicPermission(true);
                setMicInitState('ready');
                setError(null);
              } else if (permissionStatus.state === 'denied') {
                setHasMicPermission(false);
                setMicInitState('denied');
              }
            };
          })
          .catch(() => {});
      }
    }
  }, []);

  // Gracefully stop audio hardware and visualizer
  const stopAudioHardware = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (microphoneStreamRef.current) {
      try {
        microphoneStreamRef.current.getTracks().forEach((track) => track.stop());
      } catch {}
      microphoneStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      try {
        audioContextRef.current.close().catch(() => {});
      } catch {}
      audioContextRef.current = null;
    }
    setAudioStreamActive(false);
    setAudioLevel(0);
    setRawDecibels(-100);
  }, []);

  // Connect Web Audio API Analyser for real-time live volume & decibels
  const startAudioVisualizer = useCallback((stream: MediaStream) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const audioCtx = new AudioCtx();
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.4;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const checkVolume = () => {
        if (!isExplicitlyListeningRef.current) return;
        analyser.getByteFrequencyData(dataArray);

        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const average = sum / dataArray.length;
        const normalized = Math.min(100, Math.round((average / 128) * 100));

        // Decibels calculation
        const db = average > 0 ? Math.round(20 * Math.log10(average / 255)) : -100;

        setAudioLevel(normalized);
        setRawDecibels(db);

        animationFrameRef.current = requestAnimationFrame(checkVolume);
      };

      animationFrameRef.current = requestAnimationFrame(checkVolume);
    } catch (e) {
      console.warn('AudioContext visualizer initialization notice:', e);
    }
  }, []);

  // Test microphone explicitly
  const testMicrophone = useCallback(async (): Promise<boolean> => {
    try {
      setMicInitState('requesting');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setMicInitState('unsupported');
        return false;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const tracks = stream.getAudioTracks();
      if (tracks.length > 0) {
        if (tracks[0].label) {
          setMicDeviceName(tracks[0].label);
        }
        setHasMicPermission(true);
        setMicInitState('ready');
        setError(null);
        tracks.forEach((t) => t.stop());
        return true;
      }
      setMicInitState('error');
      return false;
    } catch (err: any) {
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setHasMicPermission(false);
        setMicInitState('denied');
        setError('Microphone access denied. Please click the lock icon in your browser address bar to allow microphone access.');
      } else {
        setMicInitState('error');
        setError('Could not connect to microphone. Please check your mic connection.');
      }
      return false;
    }
  }, []);

  const clearEventLogs = useCallback(() => {
    setEventLogs([]);
    setLastEvent('Cleared');
  }, []);

  // Convert Blob to Base64 string
  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        resolve(result);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  // Start listening — single-turn natural utterance capture when singleTurn=true (no duplicate restart loops!)
  const startListening = useCallback(
    async (options?: {
      lang?: string;
      singleTurn?: boolean;
      recorderOnly?: boolean;
      onComplete?: (payload: VoiceAudioPayload) => void;
    }): Promise<boolean> => {
      if (typeof window === 'undefined') return false;
      if (isStartingRef.current || isExplicitlyListeningRef.current) return true;

      const attempt = ++captureId.current;
      isStartingRef.current = true;
      completedTurnRef.current = false;
      singleTurnModeRef.current = Boolean(options?.singleTurn);
      onCompleteRef.current = options?.onComplete || null;

      setError(null);
      setTranscript('');
      transcriptRef.current = '';
      setInterimTranscript('');
      interimRef.current = '';
      setRecordedAudioBase64(null);
      audioChunksRef.current = [];

      const targetLang = options?.lang || langRef.current || 'en-US';
      if (options?.lang) {
        langRef.current = options.lang;
        setSelectedLang(options.lang);
      }

      const SpeechRecognitionConstructor =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      try {
        setMicInitState('requesting');

        if (SpeechRecognitionConstructor && !options?.recorderOnly) {
          if (recognitionRef.current) {
            try {
              recognitionRef.current.abort();
            } catch {}
            recognitionRef.current = null;
          }

          const recognition: SpeechRecognitionInstance = new SpeechRecognitionConstructor();
          recognition.continuous = !singleTurnModeRef.current;
          recognition.interimResults = true;
          recognition.lang = targetLang;
          recognition.maxAlternatives = 1;

          recognition.onstart = () => {
            if (attempt !== captureId.current) return;
            setAudioStreamActive(true);
            setHasMicPermission(true);
            setMicInitState('listening');
            setSpeechEngineState('active');
            setAudioLevel(35);
            addEventLog('onstart', 'Live speech recognition started', `lang: ${recognition.lang}`);
          };

          recognition.onresult = (event: SpeechRecognitionEvent) => {
            if (attempt !== captureId.current) return;
            // Reconstruct full transcript deterministically from event.results to avoid duplicate words
            let finalText = '';
            let interimText = '';
            for (let i = 0; i < event.results.length; i++) {
              const res = event.results[i];
              const chunk = res[0]?.transcript || '';
              if (res.isFinal) {
                finalText += chunk + ' ';
              } else {
                interimText += chunk;
              }
            }

            const cleanFinal = finalText.replace(/\s+/g, ' ').trim();
            const cleanInterim = interimText.replace(/\s+/g, ' ').trim();

            transcriptRef.current = cleanFinal;
            interimRef.current = cleanInterim;
            setTranscript(cleanFinal);
            setInterimTranscript(cleanInterim);
            setAudioLevel(cleanInterim ? 72 : 48);
            setError(null);
          };

          recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
            if (attempt !== captureId.current) return;
            addEventLog('onerror', `Code: ${event.error}`, event.message, event.error !== 'no-speech');
            if (event.error === 'aborted') {
              return;
            }
            if (event.error === 'no-speech') {
              if (singleTurnModeRef.current) {
                isExplicitlyListeningRef.current = false;
                setIsListening(false);
                setAudioStreamActive(false);
                setMicInitState('ready');
                setAudioLevel(0);
              }
              return;
            }
            isExplicitlyListeningRef.current = false;
            setIsListening(false);
            setAudioStreamActive(false);
            setAudioLevel(0);
            if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
              setHasMicPermission(false);
              setMicInitState('denied');
              setError('Microphone permission blocked. Allow mic access in your browser bar or type below.');
            } else if (event.error === 'network') {
              setError(targetLang === 'bn-BD' ? 'ব্রাউজার কথা ধরতে পারেনি। ডিভাইস মাইক চালু করে দেখুন।' : 'Browser speech failed. Try Device mic or type below.');
            } else if (event.error === 'audio-capture') {
              setError(targetLang === 'bn-BD' ? 'ব্রাউজার কথা ধরতে পারেনি। ডিভাইস মাইক চালু করে দেখুন।' : 'Browser speech failed. Try Device mic or type below.');
            }
          };

          recognition.onend = () => {
            if (attempt !== captureId.current) return;
            if (singleTurnModeRef.current) {
              isExplicitlyListeningRef.current = false;
              setIsListening(false);
              setSpeechEngineState('idle');
              setMicInitState('ready');
              setAudioStreamActive(false);
              setAudioLevel(0);
              recognitionRef.current = null;

              const finalCombined = [transcriptRef.current, interimRef.current]
                .filter(Boolean)
                .join(' ')
                .replace(/\s+/g, ' ')
                .trim();
              interimRef.current = '';
              setInterimTranscript('');
              if (finalCombined) {
                transcriptRef.current = finalCombined;
                setTranscript(finalCombined);
                if (!completedTurnRef.current && onCompleteRef.current) {
                  completedTurnRef.current = true;
                  onCompleteRef.current({ transcript: finalCombined });
                }
              }
              return;
            }

            if (isExplicitlyListeningRef.current && recognitionRef.current) {
              setTimeout(() => {
                if (isExplicitlyListeningRef.current && recognitionRef.current) {
                  try {
                    recognition.start();
                  } catch {}
                }
              }, 160);
            } else {
              setAudioStreamActive(false);
              setAudioLevel(0);
            }
          };

          isExplicitlyListeningRef.current = true;
          setIsListening(true);
          setSpeechEngineState('active');
          setMicInitState('listening');
          recognitionRef.current = recognition;
          recognition.start();
          isStartingRef.current = false;
          return true;
        }

        // Fallback path when Web Speech API is unavailable: direct MediaRecorder audio capture
        if (navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined") {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
          if (attempt !== captureId.current) {
            stream.getTracks().forEach(track => track.stop());
            return false;
          }
          microphoneStreamRef.current = stream;
          setAudioStreamActive(true);
          setHasMicPermission(true);

          const tracks = stream.getAudioTracks();
          if (tracks.length > 0 && tracks[0].label) {
            setMicDeviceName(tracks[0].label);
          }



          let mime = 'audio/webm';
          if (typeof MediaRecorder !== 'undefined') {
            if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
              mime = 'audio/webm;codecs=opus';
            } else if (MediaRecorder.isTypeSupported('audio/webm')) {
              mime = 'audio/webm';
            } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
              mime = 'audio/mp4';
            } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
              mime = 'audio/ogg';
            }

            setRecordedMimeType(mime);
            const recorder = new MediaRecorder(stream, { mimeType: mime });
            recorder.ondataavailable = (e) => {
              if (e.data && e.data.size > 0) {
                audioChunksRef.current.push(e.data);
              }
            };
            mediaRecorderRef.current = recorder;
            recorder.start();
            addEventLog('recording', 'Audio recorder started', `MIME: ${mime}`);
          }

          isExplicitlyListeningRef.current = true;
          startAudioVisualizer(stream);
          setIsListening(true);
          setSpeechEngineState('active');
          setMicInitState('listening');
          isStartingRef.current = false;
          return true;
        }

        setMicInitState('unsupported');
        setError('Voice recording is not supported in this browser. Please type your request below.');
        isStartingRef.current = false;
        return false;
      } catch (err: any) {
        isStartingRef.current = false;
        isExplicitlyListeningRef.current = false;
        setIsListening(false);
        stopAudioHardware();

        if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
          setHasMicPermission(false);
          setMicInitState('denied');
          setError(androidWebView
            ? (targetLang === 'bn-BD' ? 'ফোনের সেটিংস → অ্যাপস → Azraq Trips → অনুমতি → মাইক্রোফোন চালু করুন।' : 'Allow the microphone in Settings → Apps → Azraq Trips → Permissions.')
            : 'Microphone access was denied. Allow mic permissions in your browser or type your message below.');
        } else {
          setMicInitState('error');
          setError('Could not access microphone. You can type your request or tap a suggestion below.');
        }
        return false;
      }
    },
    [addEventLog, startAudioVisualizer, stopAudioHardware]
  );

  // Stop listening and finalize audio/transcript payload (preserving any interim speech!)
  const stopListening = useCallback(async (): Promise<VoiceAudioPayload> => {
    captureId.current++;
    isExplicitlyListeningRef.current = false;
    isStartingRef.current = false;
    setIsListening(false);
    setSpeechEngineState('idle');
    setMicInitState('ready');

    const capturedCombined = [transcriptRef.current, interimRef.current]
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (capturedCombined) {
      transcriptRef.current = capturedCombined;
      setTranscript(capturedCombined);
    }
    interimRef.current = '';
    setInterimTranscript('');

    // Ignore late end callbacks after a manual stop or a closed modal.
    if (recognitionRef.current && capturedCombined) completedTurnRef.current = true;
    // 1. Stop SpeechRecognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }

    // 2. Stop MediaRecorder and extract recorded audio
    let audioBase64: string | undefined = undefined;
    const mime = mediaRecorderRef.current?.mimeType || recordedMimeType || 'audio/webm';

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        await new Promise<void>((resolve) => {
          if (!mediaRecorderRef.current) return resolve();
          mediaRecorderRef.current.onstop = () => resolve();
          mediaRecorderRef.current.stop();
        });

        if (audioChunksRef.current.length > 0) {
          const audioBlob = new Blob(audioChunksRef.current, { type: mime });
          if (audioBlob.size > 200) {
            const base64 = await blobToBase64(audioBlob);
            audioBase64 = base64;
            setRecordedAudioBase64(base64);
            addEventLog('recording', `Audio captured (${Math.round(audioBlob.size / 1024)} KB)`);
          }
        }
      } catch (e) {
        console.warn('Error finalizing recorded audio:', e);
      }
      mediaRecorderRef.current = null;
    }

    stopAudioHardware();

    return {
      transcript: capturedCombined,
      audioBase64,
      mimeType: mime,
    };
  }, [addEventLog, recordedMimeType, stopAudioHardware]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    transcriptRef.current = '';
    interimRef.current = '';
    setRecordedAudioBase64(null);
    audioChunksRef.current = [];
    setError(null);
  }, []);

  const setTranscriptManual = useCallback((text: string) => {
    setTranscript(text);
    transcriptRef.current = text;
  }, []);

  const stopSpeaking = useCallback(() => {
    if (playbackAudioRef.current) {
      try {
        playbackAudioRef.current.pause();
        playbackAudioRef.current.currentTime = 0;
      } catch {}
      playbackAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    setIsSpeaking(false);
  }, []);

  // Play the server-generated WAV.
  const playAudioBase64 = useCallback(
    async (base64: string, mimeType: string = 'audio/wav'): Promise<boolean> => {
      if (typeof window === 'undefined' || !base64) return false;
      stopSpeaking();
      try {
        const src = base64.startsWith('data:') ? base64 : `data:${mimeType};base64,${base64}`;
        const audio = new Audio(src);
        playbackAudioRef.current = audio;
        setIsSpeaking(true);

        audio.onended = () => {
          if (playbackAudioRef.current === audio) playbackAudioRef.current = null;
          setIsSpeaking(false);
        };
        audio.onerror = () => {
          if (playbackAudioRef.current === audio) playbackAudioRef.current = null;
          setIsSpeaking(false);
        };

        await audio.play();
        return true;
      } catch (err) {
        console.warn('Neural audio playback fallback notice:', err);
        setIsSpeaking(false);
        return false;
      }
    },
    [stopSpeaking]
  );

  // Pick the highest-quality natural/neural browser voice available for English or Bangla
  const speakText = useCallback(
    (rawText: string, langOverride?: string) => {
      if (typeof window === 'undefined' || !window.speechSynthesis) return;
      const clean = rawText.replace(/[*•#`_~]/g, '').replace(/\s+/g, ' ').trim();
      if (!clean) return;

      stopSpeaking();
      try {
        const isBanglaText = /[\u0980-\u09FF]/.test(clean);
        const targetLang = langOverride || (isBanglaText ? 'bn-BD' : langRef.current || 'en-US');
        const langPrefix = targetLang.split('-')[0].toLowerCase();

        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = targetLang;
        utterance.rate = 0.98;
        utterance.pitch = 1.0;

        const voices = window.speechSynthesis.getVoices() || [];
        if (voices.length > 0) {
          const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
          const preferred =
            matching.find((v) => /natural|neural|online|google|aria|jenny|nabanita|tanishaa/i.test(v.name)) ||
            matching.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
            matching[0];
          if (preferred) {
            utterance.voice = preferred;
          } else if (isBanglaText) {
            setError('বাংলা ভয়েস পাওয়া যায়নি। ডিভাইসে বাংলা ভয়েস চালু করুন।');
            setIsSpeaking(false);
            return;
          }
        }

        utterance.onstart = () => {
          setIsSpeaking(true);
          addEventLog('tts', `Speaking: "${clean.slice(0, 40)}..."`);
        };
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn('Speech synthesis notice:', err);
        setIsSpeaking(false);
      }
    },
    [addEventLog, stopSpeaking]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      captureId.current++;
      isExplicitlyListeningRef.current = false;
      isStartingRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
      stopAudioHardware();
    if (playbackAudioRef.current) {
      try {
        playbackAudioRef.current.pause();
      } catch {}
      playbackAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    };
  }, [stopAudioHardware]);

  return {
    isSupported,
    isWebSpeechSupported,
    isListening,
    micInitState,
    micDeviceName,
    audioStreamActive,
    audioLevel,
    rawDecibels,
    speechEngineState,
    hasMicPermission,
    transcript,
    interimTranscript,
    error,
    lastEvent,
    eventLogs,
    selectedLang,
    isSpeaking,
    recordedAudioBase64,
    recordedMimeType,
    startListening,
    stopListening,
    resetTranscript,
    setTranscriptManual,
    testMicrophone,
    clearEventLogs,
    setSelectedLang,
    speakText,
    playAudioBase64,
    stopSpeaking,
  };
}
