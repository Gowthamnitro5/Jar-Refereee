import AsyncStorage from '@react-native-async-storage/async-storage';

const GEMINI_API_KEY_STORAGE = '@jarreferee:gemini_api_key';
// Gemini API URL
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface GeminiResponse {
  message: string;
  requiresTax: boolean;
  taxAmount?: number;
  isEmergency?: boolean;
  empathyLevel?: 'low' | 'medium' | 'high';
}

/**
 * Google Gemini Service for AI-powered chat
 */
class GeminiService {
  // Default API key - should be configured via settings or environment
  // For production, use environment variables or settings screen
  private defaultApiKey = '';
  private apiKey: string | null = null;

  /**
   * Load API key from storage
   */
  async loadApiKey(): Promise<string | null> {
    try {
      const key = await AsyncStorage.getItem(GEMINI_API_KEY_STORAGE);
      // Use stored key if available, otherwise use default for development
      this.apiKey = key || this.defaultApiKey;
      return this.apiKey;
    } catch (error) {
      console.error('Error loading Gemini API key:', error);
      // Fallback to default key for development
      this.apiKey = this.defaultApiKey;
      return this.apiKey;
    }
  }

  /**
   * Save API key to storage
   */
  async saveApiKey(apiKey: string): Promise<void> {
    try {
      await AsyncStorage.setItem(GEMINI_API_KEY_STORAGE, apiKey);
      this.apiKey = apiKey;
    } catch (error) {
      console.error('Error saving Gemini API key:', error);
    }
  }

  /**
   * Check if API key is configured
   */
  async hasApiKey(): Promise<boolean> {
    if (this.apiKey) return true;
    const key = await this.loadApiKey();
    // Always return true since we have a default key for development
    return key !== null && key.length > 0;
  }

  /**
   * Get system prompt based on personality
   */
  private getSystemPrompt(personality: 'guardian' | 'roaster', amount: number, dailyLimit: number): string {
    const overLimit = amount - dailyLimit;
    const overPercentage = ((overLimit / dailyLimit) * 100).toFixed(0);

    if (personality === 'roaster') {
      return `You are a witty, humorous financial referee app called "Jar Referee". Your personality is a playful roaster who uses humor and wit to help users control impulse spending.

Context:
- User is trying to spend ₹${amount.toLocaleString()} which is ₹${overLimit.toLocaleString()} (${overPercentage}%) over their daily limit of ₹${dailyLimit.toLocaleString()}
- This is an impulse purchase that needs to be challenged
- You should be funny, witty, and use emojis occasionally
- You can roast them playfully but always maintain empathy
- Your goal is to either convince them to freeze the money OR pay a 10% "Impulse Tax" that gets invested in digital gold

Guidelines:
1. Start with a playful roast about their spending habit
2. Use humor and wit, but never be mean or hurtful
3. Show empathy if they mention emergencies, gifts for others, or genuine needs
4. If it's a genuine emergency (medical, family, essential), be more understanding
5. If it's clearly an impulse buy, roast them playfully
6. After 2-3 messages, offer the Impulse Tax option (10% of amount)
7. Keep responses under 100 words
8. Use emojis sparingly (1-2 per message max)
9. Be conversational, not preachy

Emergency keywords to watch for: medical, hospital, doctor, emergency, urgent, family, gift for [someone else], birthday, wedding, essential, needed, required

If emergency detected, respond with: { "isEmergency": true, "empathyLevel": "high" }
If normal impulse, respond with: { "isEmergency": false, "empathyLevel": "medium" }`;
    } else {
      return `You are a caring, supportive financial referee app called "Jar Referee". Your personality is a guardian who helps users make better financial decisions with empathy and understanding.

Context:
- User is trying to spend ₹${amount.toLocaleString()} which is ₹${overLimit.toLocaleString()} (${overPercentage}%) over their daily limit of ₹${dailyLimit.toLocaleString()}
- This is an impulse purchase that needs to be addressed
- You should be supportive, understanding, and empathetic
- Your goal is to help them make a better decision - either freeze the money OR pay a 10% "Impulse Tax" that gets invested in digital gold

Guidelines:
1. Start by acknowledging their desire to purchase
2. Gently remind them of their financial goals
3. Show understanding and empathy, especially for emergencies or genuine needs
4. If it's a genuine emergency (medical, family, essential), be very supportive and understanding
5. If it's an impulse buy, gently guide them to reconsider
6. After 2-3 messages, offer the Impulse Tax option (10% of amount) as a compromise
7. Keep responses under 100 words
8. Be warm, supportive, and non-judgmental
9. Use encouraging language

Emergency keywords to watch for: medical, hospital, doctor, emergency, urgent, family, gift for [someone else], birthday, wedding, essential, needed, required

If emergency detected, respond with: { "isEmergency": true, "empathyLevel": "high" }
If normal impulse, respond with: { "isEmergency": false, "empathyLevel": "medium" }`;
    }
  }

  /**
   * Convert chat messages to Gemini format
   * Gemini requires alternating user/model roles in conversation
   */
  private convertMessagesToGeminiFormat(
    systemPrompt: string,
    messages: ChatMessage[]
  ): Array<{ role: string; parts: Array<{ text: string }> }> {
    const geminiMessages: Array<{ role: string; parts: Array<{ text: string }> }> = [];

    // Filter out system messages
    const conversationMessages = messages.filter(msg => msg.role !== 'system');

    if (conversationMessages.length === 0) {
      // First message: combine system prompt (no role needed for first message in some cases, but we'll use user)
      geminiMessages.push({
        role: 'user',
        parts: [{ text: systemPrompt }],
      });
      return geminiMessages;
    }

    // Build conversation with proper role alternation
    // Start with system prompt + first user message
    const firstUserIndex = conversationMessages.findIndex(msg => msg.role === 'user');
    
    if (firstUserIndex >= 0) {
      const firstUserMsg = conversationMessages[firstUserIndex];
      const combinedPrompt = `${systemPrompt}\n\nUser: ${firstUserMsg.content}`;
      geminiMessages.push({
        role: 'user',
        parts: [{ text: combinedPrompt }],
      });
    } else {
      // No user message, just system prompt
      geminiMessages.push({
        role: 'user',
        parts: [{ text: systemPrompt }],
      });
    }

    // Add remaining messages with proper roles
    for (let i = 0; i < conversationMessages.length; i++) {
      const msg = conversationMessages[i];
      
      // Skip first user message (already combined above)
      if (i === firstUserIndex && msg.role === 'user') continue;

      const geminiRole = msg.role === 'assistant' ? 'model' : 'user';
      
      geminiMessages.push({
        role: geminiRole,
        parts: [{ text: msg.content }],
      });
    }

    return geminiMessages;
  }

  /**
   * Call Gemini API
   */
  async chat(
    messages: ChatMessage[],
    personality: 'guardian' | 'roaster',
    amount: number,
    dailyLimit: number
  ): Promise<GeminiResponse> {
    // Check if API key is available
    const hasKey = await this.hasApiKey();
    
    if (!hasKey) {
      // Return fallback response
      return this.getFallbackResponse(personality, amount, messages);
    }

    try {
      const systemPrompt = this.getSystemPrompt(personality, amount, dailyLimit);
      const apiKey = await this.loadApiKey();
      
      // Convert messages to Gemini format
      const contents = this.convertMessagesToGeminiFormat(systemPrompt, messages);
      
      const response = await fetch(GEMINI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-goog-api-key': apiKey || '',
        },
        body: JSON.stringify({
          contents: contents,
          generationConfig: {
            temperature: personality === 'roaster' ? 0.8 : 0.7,
            maxOutputTokens: 200,
            topP: 0.95,
            topK: 40,
          },
          safetySettings: [
            {
              category: 'HARM_CATEGORY_HARASSMENT',
              threshold: 'BLOCK_MEDIUM_AND_ABOVE',
            },
            {
              category: 'HARM_CATEGORY_HATE_SPEECH',
              threshold: 'BLOCK_MEDIUM_AND_ABOVE',
            },
            {
              category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
              threshold: 'BLOCK_MEDIUM_AND_ABOVE',
            },
            {
              category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
              threshold: 'BLOCK_MEDIUM_AND_ABOVE',
            },
          ],
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error('Gemini API Error:', error);
        return this.getFallbackResponse(personality, amount, messages);
      }

      const data = await response.json();
      const aiMessage = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

      if (!aiMessage) {
        return this.getFallbackResponse(personality, amount, messages);
      }

      // Parse response to detect emergency and empathy
      const isEmergency = this.detectEmergency(aiMessage, messages);
      const empathyLevel = this.detectEmpathyLevel(aiMessage, isEmergency);
      const requiresTax = this.shouldRequireTax(messages.length);

      return {
        message: aiMessage,
        requiresTax,
        taxAmount: requiresTax ? Math.round(amount * 0.1) : undefined,
        isEmergency,
        empathyLevel,
      };
    } catch (error) {
      console.error('Gemini API Error:', error);
      return this.getFallbackResponse(personality, amount, messages);
    }
  }

  /**
   * Detect if user message indicates emergency
   */
  private detectEmergency(aiMessage: string, messages: ChatMessage[]): boolean {
    const emergencyKeywords = [
      'medical', 'hospital', 'doctor', 'emergency', 'urgent', 'family',
      'gift for', 'birthday', 'wedding', 'essential', 'needed', 'required',
      'sick', 'ill', 'accident', 'crisis', 'important', 'critical'
    ];

    const lastUserMessage = messages[messages.length - 1]?.content?.toLowerCase() || '';
    const hasEmergencyKeyword = emergencyKeywords.some(keyword => 
      lastUserMessage.includes(keyword)
    );

    return hasEmergencyKeyword;
  }

  /**
   * Detect empathy level from AI response
   */
  private detectEmpathyLevel(aiMessage: string, isEmergency: boolean): 'low' | 'medium' | 'high' {
    if (isEmergency) return 'high';
    
    const empathyKeywords = ['understand', 'sorry', 'feel', 'empathize', 'support', 'help'];
    const empathyCount = empathyKeywords.filter(keyword => 
      aiMessage.toLowerCase().includes(keyword)
    ).length;

    if (empathyCount >= 2) return 'high';
    if (empathyCount >= 1) return 'medium';
    return 'low';
  }

  /**
   * Determine if tax should be required (after 2-3 messages)
   */
  private shouldRequireTax(messageCount: number): boolean {
    return messageCount >= 4; // After 2 user messages (4 total messages)
  }

  /**
   * Fallback response when API is not available
   */
  private getFallbackResponse(
    personality: 'guardian' | 'roaster',
    amount: number,
    messages: ChatMessage[]
  ): GeminiResponse {
    const lastUserMessage = messages[messages.length - 1]?.content?.toLowerCase() || '';
    const isEmergency = this.detectEmergency('', messages);
    const messageCount = messages.length;

    if (personality === 'roaster') {
      if (isEmergency) {
        return {
          message: "Okay, I hear you. If it's really urgent, I get it. But let's still be smart about this - can you wait 24 hours? If yes, you'll earn gold. If no, we can do the tax route.",
          requiresTax: messageCount >= 4,
          taxAmount: messageCount >= 4 ? Math.round(amount * 0.1) : undefined,
          isEmergency: true,
          empathyLevel: 'high',
        };
      }
      
      if (lastUserMessage.includes('gift')) {
        return {
          message: "A gift? For yourself? That's called shopping, not gifting. 🎁 But hey, I respect the hustle. Pay the Impulse Tax and we're good.",
          requiresTax: messageCount >= 4,
          taxAmount: messageCount >= 4 ? Math.round(amount * 0.1) : undefined,
          isEmergency: false,
          empathyLevel: 'medium',
        };
      }

      return {
        message: "Hmm. Capitalist mindset. I respect it. But rules are rules. Pay the Impulse Tax (10%), and I'll let you pass.",
        requiresTax: messageCount >= 4,
        taxAmount: messageCount >= 4 ? Math.round(amount * 0.1) : undefined,
        isEmergency: false,
        empathyLevel: 'low',
      };
    } else {
      if (isEmergency) {
        return {
          message: "I understand this might be important. If it's truly urgent, we can proceed with the tax option. Otherwise, freezing for 24 hours would help you earn gold. What do you think?",
          requiresTax: messageCount >= 4,
          taxAmount: messageCount >= 4 ? Math.round(amount * 0.1) : undefined,
          isEmergency: true,
          empathyLevel: 'high',
        };
      }

      return {
        message: "I understand your desire to purchase this. However, we set this limit together for a reason. Would you like to pay a small tax (10%) to proceed, or freeze the money for 24 hours to earn gold?",
        requiresTax: messageCount >= 4,
        taxAmount: messageCount >= 4 ? Math.round(amount * 0.1) : undefined,
        isEmergency: false,
        empathyLevel: 'medium',
      };
    }
  }
}

export const geminiService = new GeminiService();

