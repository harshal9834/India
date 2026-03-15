import React, { useState, useEffect, useRef, useCallback } from 'react';
import speechEngine from '../utils/voice/speechEngine';
import languageSupport from '../utils/voice/languageSupport';
import { detectIntent } from '../utils/voice/groqIntentEngine';
import { getCommand, UNKNOWN_RESPONSES } from '../utils/voice/farmerCommandMap';
import voiceFeedback from '../utils/voice/voiceFeedback';

/**
 * VoiceButton — AI-Powered Voice Assistant for GoFarm
 *
 * Features:
 * - Large farmer-friendly mic button
 * - Groq LLM intent detection (with local fallback)
 * - Hindi / Marathi / English support
 * - TTS voice responses
 * - 3 visual states: idle / listening / processing
 */
const VoiceButton = ({ navigate }) => {
  // ── State ───────────────────────────────────────────────────────────────────
  const [uiState, setUiState] = useState('idle'); // 'idle' | 'listening' | 'processing'
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [error, setError] = useState(null);
  const [selectedLang, setSelectedLang] = useState('hi-IN');
  const [showLangMenu, setShowLangMenu] = useState(false);

  const langMenuRef = useRef(null);
  const finalTranscriptRef = useRef('');

  const LANGUAGES = [
    { code: 'hi-IN', label: 'हिं', name: 'हिंदी' },
    { code: 'mr-IN', label: 'म', name: 'मराठी' },
    { code: 'pa-IN', label: 'ਪੰ', name: 'ਪੰਜਾਬੀ' },
    { code: 'gu-IN', label: 'ગુ', name: 'ગુજરાતી' },
    { code: 'ta-IN', label: 'த', name: 'தமிழ்' },
    { code: 'te-IN', label: 'తె', name: 'తెలుగు' },
    { code: 'kn-IN', label: 'ಕ', name: 'ಕನ್ನಡ' },
    { code: 'bn-IN', label: 'বা', name: 'বাংলা' },
    { code: 'ml-IN', label: 'മ', name: 'മലയാളം' },
    { code: 'ur-IN', label: 'ار', name: 'اردو' },
    { code: 'en-IN', label: 'EN', name: 'English' },
  ];

  // ── Speech engine setup ──────────────────────────────────────────────────────
  useEffect(() => {
    const handleTranscript = (data) => {
      // ---------- error ----------
      if (data.type === 'error') {
        const msg = data.error === 'not-allowed'
          ? 'Microphone permission denied'
          : data.error === 'no-speech'
          ? 'No speech detected. Please try again.'
          : 'Microphone error. Please try again.';
        setError(msg);
        setUiState('idle');
        return;
      }

      // ---------- interim (show while speaking) ----------
      if (!data.isFinal && data.interim) {
        setInterimTranscript(data.interim);
        return;
      }

      // ---------- end event with no transcript → reset ----------
      if (data.type === 'end' && !data.transcript) {
        setUiState('idle');
        setInterimTranscript('');
        setFeedbackText('');
        return;
      }

      // ---------- final transcript arrived ----------
      if (data.isFinal && data.transcript) {
        finalTranscriptRef.current = data.transcript;
        setTranscript(data.transcript);
        setInterimTranscript('');
        processVoiceCommand(data.transcript);
      }
    };

    speechEngine.onTranscript(handleTranscript);

    return () => {
      speechEngine.removeListener();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLang, navigate]);

  // ── Process command with Groq ────────────────────────────────────────────────
  const processVoiceCommand = useCallback(async (text) => {
    if (!text || !text.trim()) return;

    setUiState('processing');
    setFeedbackText('AI सोच रहा है... / Processing...');
    voiceFeedback.cancel();

    try {
      const action = await detectIntent(text);
      console.log('[VoiceButton] Action detected:', action);

      const command = getCommand(action);

      if (command && action !== 'unknown') {
        // Get response text in current language
        const responseText = command.responses[selectedLang] || command.responses['en-IN'];
        setFeedbackText(`✅ ${responseText}`);

        // Speak the response
        voiceFeedback.speak(responseText, selectedLang);

        // Navigate after a brief pause for TTS
        setTimeout(() => {
          if (navigate) {
            navigate(command.route);
          } else {
            window.location.href = command.route;
          }
          setTimeout(() => {
            setUiState('idle');
            setFeedbackText('');
            setTranscript('');
          }, 1500);
        }, 1200);
      } else {
        // Unknown command
        const unknownMsg = UNKNOWN_RESPONSES[selectedLang] || UNKNOWN_RESPONSES['en-IN'];
        setFeedbackText(`❓ ${unknownMsg}`);
        voiceFeedback.speak(unknownMsg, selectedLang);
        setTimeout(() => {
          setUiState('idle');
          setFeedbackText('');
          setTranscript('');
        }, 3000);
      }
    } catch (err) {
      console.error('[VoiceButton] Error processing command:', err);
      const errorMsg = 'Error processing. Try again.';
      setFeedbackText(`❌ ${errorMsg}`);
      voiceFeedback.speak(errorMsg, selectedLang);
      setUiState('idle');
      setTimeout(() => setFeedbackText(''), 2500);
    }
  }, [selectedLang, navigate]);

  // ── Handlers ──────────────────────────────────────────────────────────────────
  const startListening = () => {
    if (!speechEngine.recognition) {
      setError('Speech recognition not supported in this browser');
      return;
    }
    setError(null);
    setTranscript('');
    setInterimTranscript('');
    finalTranscriptRef.current = '';
    setFeedbackText('');
    setUiState('listening');

    speechEngine.setLanguage(selectedLang);
    languageSupport.setLanguage(selectedLang);
    voiceFeedback.setLanguage(selectedLang);
    speechEngine.start();

    // Auto-stop after 8 seconds
    setTimeout(() => {
      if (speechEngine.isListening) {
        speechEngine.stop();
        setUiState(prev => prev === 'listening' ? 'processing' : prev);
      }
    }, 8000);
  };

  const stopListening = () => {
    speechEngine.stop();
    setUiState('processing');
  };

  const handleMicClick = () => {
    if (uiState === 'idle') {
      startListening();
    } else if (uiState === 'listening') {
      stopListening();
    }
    // Do nothing while processing
  };

  const changeLanguage = (code) => {
    setSelectedLang(code);
    setShowLangMenu(false);
  };

  // Close lang menu on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target)) {
        setShowLangMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // ── Computed visualizations ───────────────────────────────────────────────────
  const currentLangLabel = LANGUAGES.find(l => l.code === selectedLang)?.label || 'HI';

  const getMicStyle = () => {
    switch (uiState) {
      case 'listening':
        return 'bg-red-500 shadow-[0_0_0_8px_rgba(239,68,68,0.2),0_0_0_16px_rgba(239,68,68,0.1)] scale-110';
      case 'processing':
        return 'bg-amber-500 shadow-[0_0_0_8px_rgba(245,158,11,0.2)]';
      default:
        return 'bg-gradient-to-br from-green-500 to-green-700 shadow-[0_0_0_6px_rgba(34,197,94,0.15)] hover:scale-105 hover:shadow-[0_0_0_10px_rgba(34,197,94,0.2)]';
    }
  };

  return (
    <div className="fixed bottom-6 right-5 z-[999] flex flex-col items-end gap-3 notranslate" translate="no">


      {/* ── Speech bubble (transcript / feedback) ── */}
      {(transcript || interimTranscript || feedbackText) && (
        <div className="max-w-[220px] animate-fade-in notranslate" translate="no">
          <div className="bg-gray-900/95 backdrop-blur-sm text-white rounded-2xl rounded-br-sm px-4 py-3 shadow-2xl border border-white/10">
            {feedbackText ? (
              <p className="text-sm font-medium leading-snug">{feedbackText}</p>
            ) : (
              <>
                {transcript && (
                  <p className="text-sm font-medium leading-snug text-white">{transcript}</p>
                )}
                {interimTranscript && !transcript && (
                  <p className="text-sm italic text-gray-400">{interimTranscript}…</p>
                )}
              </>
            )}
          </div>
          {/* Bubble tail */}
          <div className="w-3 h-3 bg-gray-900/95 ml-auto mr-5 rotate-45 -mt-1.5 border-r border-b border-white/10" />
        </div>
      )}

      {/* ── Error toast ── */}
      {error && (
        <div className="bg-red-600 text-white text-xs px-3 py-2 rounded-xl shadow-lg max-w-[200px]">
          {error}
        </div>
      )}

      {/* ── Language selector menu ── */}
      {showLangMenu && (
        <div
          ref={langMenuRef}
          className="bg-white border border-gray-100 rounded-2xl shadow-2xl p-2 space-y-1 min-w-[130px]"
        >
          {LANGUAGES.map(lang => (
            <button
              key={lang.code}
              onClick={() => changeLanguage(lang.code)}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                selectedLang === lang.code
                  ? 'bg-green-500 text-white'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              {lang.name}
            </button>
          ))}
        </div>
      )}

      {/* ── Button row ── */}
      <div className="flex items-end gap-2">

        {/* Language toggle */}
        <button
          onClick={() => setShowLangMenu(v => !v)}
          className="w-10 h-10 rounded-2xl bg-white shadow-lg border border-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-50 transition-all flex items-center justify-center"
          title="Change language"
        >
          {currentLangLabel}
        </button>

        {/* Main mic button */}
        <div className="flex flex-col items-center gap-1">
          <button
            onClick={handleMicClick}
            disabled={uiState === 'processing'}
            className={`w-16 h-16 rounded-3xl text-white transition-all duration-300 flex items-center justify-center disabled:opacity-80 disabled:cursor-not-allowed ${getMicStyle()}`}
            title={uiState === 'idle' ? 'Click to speak' : uiState === 'listening' ? 'Click to stop' : 'Processing...'}
          >
            {uiState === 'processing' ? (
              /* Spinner */
              <svg className="w-7 h-7 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            ) : uiState === 'listening' ? (
              /* Stop / Waveform */
              <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24">
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
            ) : (
              /* Microphone */
              <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 1a4 4 0 0 0-4 4v7a4 4 0 0 0 8 0V5a4 4 0 0 0-4-4Z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2H3v2a9 9 0 0 0 8 8.94V23h2v-2.06A9 9 0 0 0 21 12v-2h-2Z" />
              </svg>
            )}
          </button>

          {/* Label under button */}
          <span className="text-[10px] font-semibold text-gray-500 bg-white/80 px-2 py-0.5 rounded-full">
            {uiState === 'idle' ? 'बोलें' : uiState === 'listening' ? 'सुन रहा...' : 'सोच रहा...'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default VoiceButton;
