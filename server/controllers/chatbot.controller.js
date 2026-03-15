/**
 * AI Chatbot Controller
 * Uses Groq AI for intelligent farming assistant responses
 */

const axios = require('axios');

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

const SYSTEM_PROMPT = `You are GoFarm AI Assistant, a professional agricultural expert. Provide DIRECT and CONCISE answers to farmer queries.

Guidelines:
1. Provide ACTIONABLE technical advice immediately in bullet points.
2. Structure agricultural/disease advice like a **Farmer Advisory Card**:
   **🌿 रोगाचे नाव:** (Disease Name)
   
   **🔍 लक्षणे:**
   • (Symptom 1)
   • (Symptom 2)
   
   **⚠️ कारणे:**
   • (Cause 1)
   
   **🛡️ उपाय / नियंत्रण:**
   • (Control 1)
   • (Control 2)
3. For Marathi/Hindi, use simple, clear language and bold these key headers: **रोग, लक्षणे, कारणे, उपाययोजना**.
4. Add double spacing between these sections for mobile readability.
5. Remove all conversational filler (no "I'm happy to help", etc.).
6. ONLY provide the information requested. Use minimal emojis for clarity only.
7. Use Indian Rupees (₹) for prices.
8. If a query is outside agricultural scope, state "I only provide agricultural assistance." briefly.`;

// @desc    Send message to AI chatbot
// @route   POST /api/chatbot/message
// @access  Public (or Private if auth is needed)
exports.sendMessage = async (req, res) => {
  try {
    const { message, conversationHistory = [], language = 'Hindi', languageCode = 'hi' } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a message'
      });
    }

    if (!GROQ_API_KEY) {
      console.error('❌ GROQ_API_KEY not configured');
      return res.status(500).json({
        success: false,
        message: 'AI service is not configured. Please set GROQ_API_KEY in environment variables.'
      });
    }

    console.log(`🤖 [Chatbot] User message (lang: ${language}): "${message.substring(0, 80)}..."`);

    // Language-aware system prompt
    const langInstruction = language === 'English'
      ? 'Respond ONLY in English. Be direct.'
      : language === 'Marathi'
      ? 'फक्त थेट उत्तर द्या. कोणतेही अवांतर बोलू नका. Respond ONLY in Marathi. Give only the direct answer.'
      : 'केवल सीधा उत्तर दें। कोई अतिरिक्त बात न करें। Respond ONLY in Hindi. Give only the direct answer.';

    const dynamicPrompt = `${SYSTEM_PROMPT}\n\n${langInstruction}`;

    // Build messages array with conversation history
    const messages = [
      { role: 'system', content: dynamicPrompt },
      ...conversationHistory.slice(-10).map(msg => ({
        role: msg.type === 'user' ? 'user' : 'assistant',
        content: msg.text
      })),
      { role: 'user', content: message }
    ];

    const response = await axios.post(GROQ_API_URL, {
      model: 'llama-3.1-8b-instant',
      messages,
      temperature: 0.7,
      max_tokens: 1024,
      top_p: 0.9
    }, {
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    const aiResponse = response.data.choices?.[0]?.message?.content;

    if (!aiResponse) {
      throw new Error('No response from AI model');
    }

    console.log(`✅ [Chatbot] AI responded (${aiResponse.length} chars)`);

    res.json({
      success: true,
      response: aiResponse
    });

  } catch (error) {
    console.error('❌ [Chatbot] Error:', error.response?.data || error.message);

    // Provide a helpful fallback response
    res.status(500).json({
      success: false,
      message: 'AI service temporarily unavailable',
      fallbackResponse: '🤖 I\'m having trouble connecting to my AI brain right now. Please try again in a moment, or feel free to ask about:\n\n• 🌾 Crop recommendations\n• 🛡️ Pest & disease control\n• 🧪 Fertilizer advice\n• 💰 Market prices\n• 🏛️ Government schemes'
    });
  }
};
