/**
 * Farmer Command Map
 * Maps Groq action keywords → GoFarm routes + multilingual voice responses
 */

import { ACTION_KEYWORDS } from './groqIntentEngine';

export const COMMAND_MAP = {
  [ACTION_KEYWORDS.OPEN_WEATHER]: {
    route: '/farmer/weather',
    label: 'Weather Forecast',
    responses: {
      'hi-IN': 'आज का मौसम जानकारी खुल रही है',
      'mr-IN': 'आजचे हवामान उघडत आहे',
      'en-IN': 'Opening today\'s weather forecast',
    },
  },
  [ACTION_KEYWORDS.OPEN_MARKET]: {
    route: '/farmer/market-intelligence',
    label: 'Market Intelligence',
    responses: {
      'hi-IN': 'आज का मंडी भाव खुल रहा है',
      'mr-IN': 'आजचे बाजारभाव उघडत आहे',
      'en-IN': 'Opening today\'s market prices',
    },
  },
  [ACTION_KEYWORDS.OPEN_DISEASE]: {
    route: '/farmer/disease-detection',
    label: 'Crop Disease Detection',
    responses: {
      'hi-IN': 'फसल की बीमारी जांचने के लिए कैमरा खुल रहा है',
      'mr-IN': 'पिकाचा रोग तपासण्यासाठी कॅमेरा उघडत आहे',
      'en-IN': 'Opening crop disease detection camera',
    },
  },
  [ACTION_KEYWORDS.OPEN_PRODUCTS]: {
    route: '/farmer/products',
    label: 'Farm Products',
    responses: {
      'hi-IN': 'अपनी फसल और उत्पाद देखें',
      'mr-IN': 'आपले उत्पादन पहा',
      'en-IN': 'Opening your farm products',
    },
  },
  [ACTION_KEYWORDS.OPEN_EXCHANGE]: {
    route: '/farmer/exchange',
    label: 'Barter Exchange',
    responses: {
      'hi-IN': 'बार्टर एक्सचेंज खुल रहा है',
      'mr-IN': 'बार्टर एक्सचेंज उघडत आहे',
      'en-IN': 'Opening barter exchange',
    },
  },
  [ACTION_KEYWORDS.OPEN_LABOUR]: {
    route: '/farmer/find-labour',
    label: 'Find Labour',
    responses: {
      'hi-IN': 'मजदूर खोजने का पेज खुल रहा है',
      'mr-IN': 'मजूर शोधण्याचे पान उघडत आहे',
      'en-IN': 'Opening farm labour finder',
    },
  },
  [ACTION_KEYWORDS.OPEN_CHATBOT]: {
    route: '/farmer/chatbot',
    label: 'AI Assistant',
    responses: {
      'hi-IN': 'आपका AI सहायक तैयार है',
      'mr-IN': 'तुमचा AI सहाय्यक तयार आहे',
      'en-IN': 'Opening your AI farming assistant',
    },
  },
  [ACTION_KEYWORDS.OPEN_CROP_RECOMMENDATION]: {
    route: '/farmer/crop-recommendation',
    label: 'Crop Recommendation',
    responses: {
      'hi-IN': 'आपके लिए सबसे अच्छी फसल की जानकारी खुल रही है',
      'mr-IN': 'सर्वोत्तम पीक शिफारस उघडत आहे',
      'en-IN': 'Opening crop recommendations for you',
    },
  },
  [ACTION_KEYWORDS.OPEN_YIELD_PREDICTION]: {
    route: '/farmer/yield-prediction',
    label: 'Yield Prediction',
    responses: {
      'hi-IN': 'फसल उत्पादन अनुमान खुल रहा है',
      'mr-IN': 'पीक उत्पादन अंदाज उघडत आहे',
      'en-IN': 'Opening crop yield prediction',
    },
  },
  [ACTION_KEYWORDS.OPEN_SCHEMES]: {
    route: '/farmer/schemes',
    label: 'Government Schemes',
    responses: {
      'hi-IN': 'सरकारी योजनाएं खुल रही हैं',
      'mr-IN': 'सरकारी योजना उघडत आहे',
      'en-IN': 'Opening government schemes',
    },
  },
  [ACTION_KEYWORDS.OPEN_RETAILERS]: {
    route: '/farmer/retailers',
    label: 'Contact Retailers',
    responses: {
      'hi-IN': 'खरीदारों से संपर्क करने का पेज खुल रहा है',
      'mr-IN': 'खरेदीदारांशी संपर्क करण्याचे पान उघडत आहे',
      'en-IN': 'Opening retailer contact page',
    },
  },
};

export const UNKNOWN_RESPONSES = {
  'hi-IN': 'मुझे समझ नहीं आया, कृपया फिर से बोलें',
  'mr-IN': 'मला समजले नाही, कृपया पुन्हा बोला',
  'pa-IN': 'ਮੈਨੂੰ ਸਮਝ ਨਹੀਂ ਆਇਆ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  'gu-IN': 'મને સમજાયું નહીં. કૃપા કરીને ફરી બોલો.',
  'ta-IN': 'எனக்கு புரியவில்லை. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.',
  'te-IN': 'నాకు అర్థం కాలేదు. దయచేసి మళ్ళీ ప్రయత్నించండి.',
  'kn-IN': 'ನನಗೆ ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  'bn-IN': 'আমি বুঝতে পারিনি। আবার বলুন।',
  'ml-IN': 'എനിക്ക് മനസ്സിലായില്ല. ദയവായി വീണ്ടും പറയുക.',
  'ur-IN': 'مجھے سمجھ نہیں آیا۔ براہ کرم دوبارہ کوشش کریں۔',
  'en-IN': 'I couldn\'t understand. Please try again.',
};

/**
 * Get command details for an action keyword
 * @param {string} actionKey
 * @returns {object|null}
 */
export function getCommand(actionKey) {
  return COMMAND_MAP[actionKey] || null;
}

/**
 * Get multilingual response for an action
 * @param {string} actionKey
 * @param {string} lang - Language code (hi-IN, mr-IN, en-IN)
 * @returns {string}
 */
export function getResponse(actionKey, lang = 'en-IN') {
  const command = COMMAND_MAP[actionKey];
  if (!command) return UNKNOWN_RESPONSES[lang] || UNKNOWN_RESPONSES['en-IN'];
  return command.responses[lang] || command.responses['en-IN'];
}

const commandMapModule = { COMMAND_MAP, getCommand, getResponse, UNKNOWN_RESPONSES };
export default commandMapModule;
