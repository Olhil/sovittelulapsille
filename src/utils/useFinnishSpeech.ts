import { useEffect, useState } from 'react';
import { hasFinnishVoice, subscribeSpeechVoices } from './speech';

/**
 * React hook returning true only when the browser's Web Speech API
 * provides a Finnish (fi / fi-FI) speech synthesis voice.
 */
export function useFinnishSpeechAvailable(): boolean {
  const [available, setAvailable] = useState<boolean>(() => hasFinnishVoice());

  useEffect(() => {
    setAvailable(hasFinnishVoice());
    return subscribeSpeechVoices(() => {
      setAvailable(hasFinnishVoice());
    });
  }, []);

  return available;
}
