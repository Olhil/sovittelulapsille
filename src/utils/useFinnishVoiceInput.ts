import { useCallback, useEffect, useRef, useState } from 'react';
import { stopSpeech } from './speech';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  readonly length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike {
  readonly error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as WindowWithSpeechRecognition;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function isVoiceInputSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function appendVoiceTranscript(
  current: string,
  spoken: string,
  maxLength?: number
): string {
  const cleanSpoken = spoken.trim();
  if (!cleanSpoken) return current;
  const base = current.trimEnd();
  const joined = base ? `${base} ${cleanSpoken}` : cleanSpoken;
  return typeof maxLength === 'number' ? joined.slice(0, maxLength) : joined;
}

function mapRecognitionError(code: string): string | null {
  switch (code) {
    case 'aborted':
      return null;
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Anna selaimelle lupa käyttää mikrofonia.';
    case 'audio-capture':
      return 'Mikrofonia ei löytynyt. Voit myös kirjoittaa.';
    case 'no-speech':
      return 'Puhetta ei kuulunut. Kokeile puhua lähempänä mikrofonia.';
    case 'network':
      return 'Puheen tunnistus ei ole nyt käytettävissä. Voit myös kirjoittaa.';
    default:
      return 'Puheen tunnistus ei onnistunut. Voit myös kirjoittaa.';
  }
}

interface FinnishVoiceInputController {
  supported: boolean;
  listeningKey: string | null;
  interimText: string;
  errorKey: string | null;
  errorMessage: string | null;
  toggleListening: (
    key: string,
    onFinalTranscript: (transcript: string) => void
  ) => void;
  stopListening: () => void;
  clearError: () => void;
}

export function useFinnishVoiceInput(): FinnishVoiceInputController {
  const supported = isVoiceInputSupported();
  const [listeningKey, setListeningKey] = useState<string | null>(null);
  const [interimText, setInterimText] = useState('');
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const sessionTokenRef = useRef(0);

  const clearError = useCallback(() => {
    setErrorKey(null);
    setErrorMessage(null);
  }, []);

  const stopListening = useCallback(() => {
    sessionTokenRef.current += 1;
    const active = recognitionRef.current;
    recognitionRef.current = null;
    if (active) {
      active.onresult = null;
      active.onerror = null;
      active.onend = null;
      try {
        active.stop();
      } catch {
        try {
          active.abort();
        } catch {
          // Ignore already-stopped recognition errors
        }
      }
    }
    setListeningKey(null);
    setInterimText('');
  }, []);

  const toggleListening = useCallback(
    (key: string, onFinalTranscript: (transcript: string) => void) => {
      if (listeningKey === key) {
        stopListening();
        return;
      }

      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) return;

      stopSpeech();
      stopListening();
      setErrorKey(null);
      setErrorMessage(null);

      const token = sessionTokenRef.current + 1;
      sessionTokenRef.current = token;

      try {
        const recognition = new Ctor();
        recognition.lang = 'fi-FI';
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event) => {
          if (token !== sessionTokenRef.current) return;

          let finalChunk = '';
          let interimChunk = '';

          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const result = event.results[i];
            const text = result?.[0]?.transcript ?? '';
            if (result?.isFinal) {
              finalChunk += `${text} `;
            } else {
              interimChunk += text;
            }
          }

          if (finalChunk.trim()) {
            onFinalTranscript(finalChunk.trim());
          }
          setInterimText(interimChunk.trim());
        };

        recognition.onerror = (event) => {
          if (token !== sessionTokenRef.current) return;
          const friendly = mapRecognitionError(event.error);
          if (friendly) {
            setErrorKey(key);
            setErrorMessage(friendly);
          }
          recognitionRef.current = null;
          setListeningKey(null);
          setInterimText('');
        };

        recognition.onend = () => {
          if (token !== sessionTokenRef.current) return;
          recognitionRef.current = null;
          setListeningKey(null);
          setInterimText('');
        };

        recognitionRef.current = recognition;
        setListeningKey(key);
        setInterimText('');
        recognition.start();
      } catch {
        recognitionRef.current = null;
        setListeningKey(null);
        setInterimText('');
        setErrorKey(key);
        setErrorMessage(
          'Puheen tunnistus ei onnistunut. Voit myös kirjoittaa.'
        );
      }
    },
    [listeningKey, stopListening]
  );

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return {
    supported,
    listeningKey,
    interimText,
    errorKey,
    errorMessage,
    toggleListening,
    stopListening,
    clearError,
  };
}
