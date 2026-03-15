/**
 * VoiceAuthHelper
 * Small voice assistant for Login & Register pages.
 * Farmer can speak their name or phone number to fill the form fields.
 */

import { useState, useEffect, useRef } from 'react';
import speechEngine from '../utils/voice/speechEngine';

const VoiceAuthHelper = ({ onName, onPhone, mode = 'login' }) => {
  const [listening, setListening] = useState(false);
  const [hint, setHint] = useState('');
  const [fieldTarget, setFieldTarget] = useState(null); // 'name' | 'phone'
  const hintTimer = useRef(null);

  const showHint = (msg) => {
    setHint(msg);
    clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setHint(''), 3000);
  };

  useEffect(() => {
    speechEngine.onTranscript((data) => {
      if (data.type === 'error') {
        setListening(false);
        showHint('❌ Mic error. Please try again.');
        return;
      }

      if (!data.isFinal) return;

      const text = data.transcript.trim();
      if (!text) {
        setListening(false);
        showHint('🔇 No speech heard. Try again.');
        return;
      }

      setListening(false);

      if (fieldTarget === 'phone') {
        // Extract digits only
        const digits = text.replace(/\D/g, '').slice(0, 10);
        if (digits.length >= 10) {
          onPhone && onPhone(digits);
          showHint(`✅ Phone: ${digits}`);
        } else {
          showHint(`⚠️ Got "${text}" — Please say clearly: "My number is 98765 43210"`);
        }
      } else if (fieldTarget === 'name') {
        onName && onName(text);
        showHint(`✅ Name: ${text}`);
      }
    });

    return () => speechEngine.removeListener();
  }, [fieldTarget, onName, onPhone]);

  const startVoice = (field) => {
    setFieldTarget(field);
    setListening(true);
    speechEngine.setLanguage('hi-IN');
    speechEngine.start();

    if (field === 'phone') {
      // Speak the prompt
      speechEngine.speak('अपना फोन नंबर बोलें', 'hi-IN');
    } else {
      speechEngine.speak('अपना नाम बोलें', 'hi-IN');
    }
  };

  const stopVoice = () => {
    speechEngine.stop();
    setListening(false);
  };

  return (
    <div className="space-y-2">
      {/* Voice buttons row */}
      <div className="flex items-center gap-2 flex-wrap">
        {mode === 'register' && onName && (
          <button
            type="button"
            onClick={() => listening ? stopVoice() : startVoice('name')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border-2 ${
              listening && fieldTarget === 'name'
                ? 'bg-red-500 border-red-500 text-white animate-pulse'
                : 'bg-green-50 border-green-300 text-green-700 hover:bg-green-100'
            }`}
          >
            <i className={`fas ${listening && fieldTarget === 'name' ? 'fa-stop' : 'fa-microphone'} text-xs`}></i>
            {listening && fieldTarget === 'name' ? 'सुन रहा...' : '🎤 नाम बोलें'}
          </button>
        )}

        {onPhone && (
          <button
            type="button"
            onClick={() => listening ? stopVoice() : startVoice('phone')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border-2 ${
              listening && fieldTarget === 'phone'
                ? 'bg-red-500 border-red-500 text-white animate-pulse'
                : 'bg-green-50 border-green-300 text-green-700 hover:bg-green-100'
            }`}
          >
            <i className={`fas ${listening && fieldTarget === 'phone' ? 'fa-stop' : 'fa-microphone'} text-xs`}></i>
            {listening && fieldTarget === 'phone' ? 'सुन रहा...' : '🎤 नंबर बोलें'}
          </button>
        )}

        <span className="text-xs text-gray-400 italic">बोलकर भरें (Voice input)</span>
      </div>

      {/* Feedback hint */}
      {hint && (
        <div className="text-xs bg-green-50 border border-green-200 text-green-800 rounded-xl px-3 py-2 animate-fade-in notranslate" translate="no">
          {hint}
        </div>
      )}
    </div>
  );
};

export default VoiceAuthHelper;
