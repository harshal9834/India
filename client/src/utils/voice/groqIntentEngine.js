/**
 * Groq Intent Engine
 * Uses Groq LLM (llama3-8b-8192) to detect farmer intent from natural language
 * Supports Hindi, Marathi, and English commands
 *
 * PERFORMANCE STRATEGY:
 * 1. Local keyword matching runs FIRST (instant, ~0ms) — covers 95% of commands
 * 2. Groq is only called as fallback with a 2-second hard timeout
 * 3. If Groq times out or fails → local result or unknown
 */

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_API_KEY = process.env.REACT_APP_GROQ_API_KEY;
const GROQ_TIMEOUT_MS = 2000;

/**
 * Available action keywords
 */
export const ACTION_KEYWORDS = {
  OPEN_WEATHER: 'open_weather',
  OPEN_MARKET: 'open_market',
  OPEN_DISEASE: 'open_disease',
  OPEN_PRODUCTS: 'open_products',
  OPEN_EXCHANGE: 'open_exchange',
  OPEN_LABOUR: 'open_labour',
  OPEN_CHATBOT: 'open_chatbot',
  OPEN_CROP_RECOMMENDATION: 'open_crop_recommendation',
  OPEN_YIELD_PREDICTION: 'open_yield_prediction',
  OPEN_SCHEMES: 'open_schemes',
  OPEN_RETAILERS: 'open_retailers',
  UNKNOWN: 'unknown',
};

const SYSTEM_PROMPT = `You are an AI assistant for GoFarm, an Indian farming platform.
Understand farmer commands in any Indian language (Hindi, Marathi, Punjabi, Gujarati, Tamil, Telugu, Kannada, Bengali, Malayalam, Urdu, English) and return ONLY one action keyword.

Actions: open_weather, open_market, open_disease, open_products, open_exchange, open_labour, open_chatbot, open_crop_recommendation, open_yield_prediction, open_schemes, open_retailers, unknown

Return ONLY the keyword. No explanation.`;

/**
 * Extended local keyword patterns — covers most Hindi/Marathi/English commands instantly
 */
const LOCAL_PATTERNS = {
  [ACTION_KEYWORDS.OPEN_WEATHER]: [
    // Hindi
    'मौसम', 'बारिश', 'वर्षा', 'तापमान', 'ठंड', 'धूप', 'बाढ़', 'आंधी',
    // Marathi
    'हवामान', 'पाऊस', 'ऊन', 'थंडी', 'वादळ',
    // English
    'weather', 'forecast', 'temperature', 'rain', 'cloud', 'wind', 'humidity',
  ],
  [ACTION_KEYWORDS.OPEN_MARKET]: [
    // Hindi
    'मंडी', 'भाव', 'बाजार', 'दाम', 'कीमत', 'रेट', 'मूल्य', 'मंडि',
    // Marathi
    'बाजारभाव', 'किंमत', 'दर', 'मंडई', 'बाजारात',
    // English
    'market', 'price', 'rate', 'mandi', 'commodity', 'sell price',
  ],
  [ACTION_KEYWORDS.OPEN_DISEASE]: [
    // Hindi
    'बीमारी', 'रोग', 'कीड़ा', 'कीड़े', 'फंगस', 'संक्रमण', 'पत्ती', 'जांचो',
    // Marathi
    'रोग', 'कीड', 'बुरशी', 'तपासणी',
    // English
    'disease', 'detect', 'detection', 'fungus', 'pest', 'infection', 'scan crop',
  ],
  [ACTION_KEYWORDS.OPEN_PRODUCTS]: [
    // Hindi
    'बेचना', 'बेचनी', 'उत्पाद', 'सामान', 'अनाज', 'सब्जी', 'फल',
    // Marathi
    'विकायची', 'विक्री', 'माल', 'उत्पादन',
    // English
    'product', 'sell', 'listing', 'my products', 'farm product',
  ],
  [ACTION_KEYWORDS.OPEN_EXCHANGE]: [
    // Hindi
    'अदला-बदली', 'अदला', 'बदली', 'एक्सचेंज', 'बदलना',
    // Marathi
    'देवाण-घेवाण', 'देवाण', 'घेवाण', 'अदलाबदल',
    // English
    'exchange', 'barter', 'swap', 'trade',
  ],
  [ACTION_KEYWORDS.OPEN_LABOUR]: [
    // Hindi
    'मजदूर', 'मजदूरी', 'काम', 'कामगार', 'मेहनत', 'खेत में काम',
    // Marathi
    'मजूर', 'कामगार', 'मजुरी', 'शेतकाम',
    // English
    'labour', 'labor', 'worker', 'farm worker', 'helper',
  ],
  [ACTION_KEYWORDS.OPEN_CHATBOT]: [
    // Hindi
    'मदद', 'सहायता', 'पूछना', 'बताओ', 'सवाल', 'चैट बॉट',
    // Marathi
    'मदत', 'सांगा', 'विचारणे', 'चॅट बॉट',
    // English
    'help', 'chatbot', 'assistant', 'ai', 'chat', 'bot', 'question', 'ask', 'chat bot',
  ],
  [ACTION_KEYWORDS.OPEN_CROP_RECOMMENDATION]: [
    // Hindi
    'कौन सी फसल', 'कौनसी फसल', 'फसल चुनें', 'कौन सा', 'सुझाव', 'सलाह', 'फसल सिफारिश',
    // Marathi
    'कोणती पिके', 'कोणते पिक', 'पिके सुचवा', 'पीक शिफारस',
    // English
    'recommend', 'which crop', 'suggest crop', 'best crop', 'what to grow', 'crop recommendation',
  ],
  [ACTION_KEYWORDS.OPEN_YIELD_PREDICTION]: [
    // Hindi
    'उत्पादन', 'कितना होगा', 'पैदावार', 'खेती', 'अनुमान',
    // Marathi
    'उत्पन्न', 'किती होईल',
    // English
    'yield', 'harvest', 'production', 'predict yield', 'output estimate',
  ],
  [ACTION_KEYWORDS.OPEN_SCHEMES]: [
    // Hindi
    'सरकारी', 'योजना', 'स्कीम', 'सब्सिडी', 'अनुदान', 'किसान योजना',
    // Marathi
    'सरकारी योजना', 'अनुदान', 'सवलत',
    // English
    'scheme', 'subsidy', 'government', 'policy', 'benefit', 'kjsy', 'pm kisan',
  ],
  [ACTION_KEYWORDS.OPEN_RETAILERS]: [
    // Hindi
    'खरीदार', 'व्यापारी', 'दुकानदार', 'रिटेलर', 'थोक',
    // Marathi
    'खरेदीदार', 'व्यापारी',
    // English
    'retailer', 'buyer', 'wholesale', 'contact buyer', 'seller',
  ],
};

/**
 * Local fast intent matching — runs in <1ms
 * @param {string} text - Speech text
 * @returns {string} action keyword or UNKNOWN
 */
function localIntentMatch(text) {
  const lower = text.toLowerCase();
  for (const [action, keywords] of Object.entries(LOCAL_PATTERNS)) {
    if (keywords.some(kw => lower.includes(kw.toLowerCase()))) {
      return action;
    }
  }
  return ACTION_KEYWORDS.UNKNOWN;
}

/**
 * Fetch with a hard timeout
 */
function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer));
}

/**
 * Detect intent from farmer's voice command
 * Local match is tried first; Groq API is fallback with 2s timeout.
 *
 * @param {string} speechText
 * @returns {Promise<string>} action keyword
 */
export async function detectIntent(speechText) {
  if (!speechText || speechText.trim().length === 0) {
    return ACTION_KEYWORDS.UNKNOWN;
  }

  // ── 1. Local instant match ──────────────────────────
  const localMatch = localIntentMatch(speechText);
  if (localMatch !== ACTION_KEYWORDS.UNKNOWN) {
    console.log('[GroqIntent] ⚡ Local match:', localMatch);
    return localMatch;
  }

  // ── 2. Groq fallback (max 2 seconds) ───────────────
  if (!GROQ_API_KEY || GROQ_API_KEY === 'your_groq_api_key_here') {
    console.warn('[GroqIntent] No Groq key configured. Using local result.');
    return ACTION_KEYWORDS.UNKNOWN;
  }

  try {
    console.log('[GroqIntent] 🤖 Calling Groq (2s timeout) for:', speechText);
    const response = await fetchWithTimeout(
      GROQ_API_URL,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'llama3-8b-8192',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: `"${speechText}"` },
          ],
          max_tokens: 10,
          temperature: 0,
        }),
      },
      GROQ_TIMEOUT_MS
    );

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    const action = data.choices?.[0]?.message?.content?.trim().toLowerCase().replace(/[^a-z_]/g, '');

    if (action && Object.values(ACTION_KEYWORDS).includes(action)) {
      console.log('[GroqIntent] ✅ Groq action:', action);
      return action;
    }
  } catch (err) {
    if (err.name === 'AbortError') {
      console.warn('[GroqIntent] ⏱️ Groq timed out, using local fallback');
    } else {
      console.error('[GroqIntent] ❌ Error:', err.message);
    }
  }

  return ACTION_KEYWORDS.UNKNOWN;
}

const engineControls = { detectIntent, ACTION_KEYWORDS };
export default engineControls;
