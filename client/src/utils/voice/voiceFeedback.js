/**
 * Voice Feedback
 * Text-to-Speech responses after performing actions
 * Uses browser SpeechSynthesis API
 */

import { getResponse, UNKNOWN_RESPONSES } from './farmerCommandMap';

class VoiceFeedback {
  constructor() {
    this.isSupported = !!window.speechSynthesis;
    this.currentLang = 'en-IN';
    this.isSpeaking = false;
  }

  /**
   * Set the current language for TTS responses
   * @param {string} lang - Language code
   */
  setLanguage(lang) {
    this.currentLang = lang;
  }

  /**
   * Speak a response for a given action
   * @param {string} actionKey - Groq action keyword
   * @param {string} lang - Optional language override
   */
  speakAction(actionKey, lang = null) {
    const language = lang || this.currentLang;
    const text = getResponse(actionKey, language);
    this.speak(text, language);
  }

  /**
   * Speak the "unknown command" error message
   * @param {string} lang - Optional language override
   */
  speakUnknown(lang = null) {
    const language = lang || this.currentLang;
    const text = UNKNOWN_RESPONSES[language] || UNKNOWN_RESPONSES['en-IN'];
    this.speak(text, language);
  }

  /**
   * Helper to find a female voice for a specific language
   */
  _getFemaleVoice(lang) {
    if (!this.isSupported) return null;
    
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    const langCode = lang.substring(0, 2).toLowerCase(); // e.g. 'mr', 'en', 'hi'

    // 1. Try to find a voice matching the exact language with "female" in name/uri
    let femaleVoice = voices.find(v => 
      v.lang.toLowerCase().startsWith(langCode) && 
      (v.name.toLowerCase().includes('female') || v.voiceURI.toLowerCase().includes('female'))
    );

    // 2. Try to find Microsoft / Google specific known female voices for the language
    if (!femaleVoice) {
      femaleVoice = voices.find(v => 
        v.lang.toLowerCase().startsWith(langCode) && 
        (v.name.includes('Zira') || v.name.includes('Aarti') || v.name.includes('Swara') || v.name.includes('Google हिन्दी')) // Known female voices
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

    return femaleVoice || voices[0];
  }

  /**
   * Speak any text in any language
   * @param {string} text - Text to speak
   * @param {string} lang - Language code
   */
  speak(text, lang = null) {
    if (!this.isSupported || !text) return;

    const language = lang || this.currentLang;

    // Cancel ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    
    // Find and set a female voice
    const voice = this._getFemaleVoice(language);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.rate = 0.9;  // Slightly slower – easier for farmers
    
    // If we couldn't explicitly find a "female" voice by name, pitch it up slightly to feminize
    const isExplicitlyFemale = voice && (voice.name.toLowerCase().includes('female') || voice.name.includes('Zira') || voice.name.includes('Aarti') || voice.name.includes('Swara'));
    utterance.pitch = isExplicitlyFemale ? 1.0 : 1.2; 
    
    utterance.volume = 1.0;

    utterance.onstart = () => { this.isSpeaking = true; };
    utterance.onend = () => { this.isSpeaking = false; };
    utterance.onerror = (e) => {
      console.error('[VoiceFeedback] TTS Error:', e);
      this.isSpeaking = false;
    };

    window.speechSynthesis.speak(utterance);
    console.log(`[VoiceFeedback] Speaking (${language}): "${text}"`);
  }

  /**
   * Speak listening started feedback
   * @param {string} lang
   */
  speakListeningStarted(lang = null) {
    const language = lang || this.currentLang;
    const messages = {
      'hi-IN': 'बोलिए',
      'mr-IN': 'बोला',
      'pa-IN': 'ਬੋਲੋ',
      'gu-IN': 'બોલો',
      'ta-IN': 'பேசுங்கள்',
      'te-IN': 'మాట్లాడండి',
      'kn-IN': 'ಮಾತನಾಡಿ',
      'bn-IN': 'বলুন',
      'ml-IN': 'സംസാരിക്കുക',
      'ur-IN': 'بولیے',
      'en-IN': 'Listening',
    };
    this.speak(messages[language] || messages['en-IN'], language);
  }

  /**
   * Cancel any current speech
   */
  cancel() {
    if (this.isSupported) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
    }
  }
}

const voiceFeedback = new VoiceFeedback();
export default voiceFeedback;
