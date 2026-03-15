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
    utterance.rate = 0.9;  // Slightly slower – easier for farmers
    utterance.pitch = 1.0;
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
