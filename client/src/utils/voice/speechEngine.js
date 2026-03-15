/**
 * Speech Recognition Engine
 * Core module for handling speech-to-text conversion
 * Uses browser-native Web Speech API
 *
 * FIX: replace listener pattern with a single callback to avoid duplicates
 */

class SpeechEngine {
  constructor() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.error('[Voice] Speech Recognition not supported in this browser');
      this.supported = false;
      return;
    }

    this.supported = true;
    this.isListening = false;
    this.transcript = '';
    this.language = 'hi-IN'; // Default: Hindi (India)
    this.recognition = null;
    this._transcriptCallback = null; // Single callback — no accumulation

    this._createRecognition(SpeechRecognition);
  }

  _createRecognition(SpeechRecognition) {
    this.recognition = new SpeechRecognition();

    // Single-command mode: fires once then ends
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.lang = this.language;
    this.recognition.maxAlternatives = 1;

    this.recognition.onstart = () => {
      this.isListening = true;
      console.log('[Voice] 🎤 Listening started... (lang:', this.language + ')');
      this._notify({ type: 'start', transcript: '', isFinal: false });
    };

    this.recognition.onresult = (event) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += text;
        } else {
          interim += text;
        }
      }

      if (final.trim()) {
        this.transcript = final.trim();
        console.log('[Voice] ✅ Final transcript:', this.transcript);
        this._notify({ type: 'result', transcript: this.transcript, isFinal: true, interim: '' });
      } else if (interim) {
        this._notify({ type: 'result', transcript: '', isFinal: false, interim });
      }
    };

    this.recognition.onend = () => {
      this.isListening = false;
      console.log('[Voice] 🏁 Listening ended');
      console.log('[Voice] Final transcript at end:', this.transcript || '(empty)');
      this._notify({ type: 'end', transcript: this.transcript, isFinal: true });
    };

    this.recognition.onerror = (event) => {
      this.isListening = false;
      console.error('[Voice] ❌ ERROR:', event.error);
      this._notify({ type: 'error', error: event.error, transcript: this.transcript });
    };
  }

  _notify(data) {
    if (this._transcriptCallback) {
      try {
        this._transcriptCallback(data);
      } catch (err) {
        console.error('[Voice] Callback error:', err);
      }
    }
  }

  /**
   * Register a single transcript callback.
   * Calling this again REPLACES the previous callback — no duplicates.
   */
  onTranscript(callback) {
    this._transcriptCallback = callback;
  }

  removeListener() {
    this._transcriptCallback = null;
  }

  start() {
    if (!this.supported) return;
    this.transcript = '';
    this.recognition.lang = this.language;
    try {
      this.recognition.start();
    } catch (e) {
      console.warn('[Voice] Could not start recognition:', e.message);
    }
  }

  stop() {
    if (!this.supported) return;
    try {
      this.recognition.stop();
    } catch (e) {
      // ignore
    }
  }

  abort() {
    if (!this.supported) return;
    try {
      this.recognition.abort();
    } catch (e) {
      // ignore
    }
  }

  setLanguage(lang) {
    this.language = lang;
    console.log('[Voice] Language set to:', lang);
  }

  getTranscript() {
    return this.transcript;
  }

  getIsListening() {
    return this.isListening;
  }

  isSupported() {
    return this.supported;
  }

  /**
   * Helper to find a female voice for a specific language
   */
  _getFemaleVoice(lang) {
    if (!this.supported) return null;
    
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    const langCode = lang.substring(0, 2).toLowerCase(); // e.g. 'mr', 'en', 'hi'

    // 1. Exact match with female in name/URI
    let femaleVoice = voices.find(v => 
      v.lang.toLowerCase().startsWith(langCode) && 
      (v.name.toLowerCase().includes('female') || v.voiceURI.toLowerCase().includes('female'))
    );

    // 2. Known female voices
    if (!femaleVoice) {
      femaleVoice = voices.find(v => 
        v.lang.toLowerCase().startsWith(langCode) && 
        (v.name.includes('Zira') || v.name.includes('Aarti') || v.name.includes('Swara') || v.name.includes('Google हिन्दी'))
      );
    }

    // 3. Fallback to ANY voice matching the exact language tag (e.g., 'mr-IN')
    if (!femaleVoice) {
      femaleVoice = voices.find(v => v.lang.toLowerCase() === lang.toLowerCase());
    }

    // 4. Fallback to ANY voice matching just the 2-letter language code (e.g., 'mr')
    if (!femaleVoice) {
      femaleVoice = voices.find(v => v.lang.toLowerCase().startsWith(langCode));
    }
    
    // 5. Ultimate Fallback: Just return a default Hindi or English female voice if the browser has literally NOTHING for that language
    if (!femaleVoice) {
      femaleVoice = voices.find(v => v.name.includes('Aarti') || v.name.includes('Zira') || v.name.toLowerCase().includes('female'));
    }

    return femaleVoice || voices[0]; // If everything fails, just return the first voice so it at least SPEAKS
  }

  /**
   * Text-to-Speech
   */
  speak(text, lang = 'hi-IN') {
    if (!window.speechSynthesis || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    
    // Find and set a female voice
    const voice = this._getFemaleVoice(lang);
    if (voice) {
      utter.voice = voice;
    }

    utter.rate = 0.9;
    
    // Pitch up if not explicitly female
    const isExplicitlyFemale = voice && (voice.name.toLowerCase().includes('female') || voice.name.includes('Zira') || voice.name.includes('Aarti') || voice.name.includes('Swara'));
    utter.pitch = isExplicitlyFemale ? 1.0 : 1.2;
    
    utter.volume = 1;
    window.speechSynthesis.speak(utter);
    return utter;
  }
}

const speechEngine = new SpeechEngine();
export default speechEngine;
