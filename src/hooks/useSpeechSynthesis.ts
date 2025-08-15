import { useState, useCallback, useEffect } from 'react';

export const useSpeechSynthesis = () => {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(
    typeof window !== 'undefined' && 'speechSynthesis' in window
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!supported) return;

    const loadVoices = () => {
      if (typeof window === 'undefined') return;
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      console.log('Loaded voices:', availableVoices.map(v => `${v.name} (${v.lang})`));
    };

    loadVoices();

    if (typeof window !== 'undefined') {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, [supported]);

  const speak = useCallback((text: string, lang: string = 'en-US') => {
    if (!supported || !text.trim()) return;

    if (typeof window === 'undefined') return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    // Try exact match first
    let matchedVoice = voices.find(voice => voice.lang.toLowerCase() === lang.toLowerCase());

    // Fallback to startsWith match (e.g. 'hi' matches 'hi-IN')
    if (!matchedVoice) {
      matchedVoice = voices.find(voice => voice.lang.toLowerCase().startsWith(lang.toLowerCase()));
    }

    if (matchedVoice) {
      utterance.voice = matchedVoice;
      console.log(`Using voice: ${matchedVoice.name} (${matchedVoice.lang})`);
    } else {
      console.warn(`No voice found for language: ${lang}, using default voice.`);
    }

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, [supported, voices]);

  const stop = useCallback(() => {
    if (!supported || typeof window === 'undefined') return;

    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  return { speak, stop, speaking, supported };
};
