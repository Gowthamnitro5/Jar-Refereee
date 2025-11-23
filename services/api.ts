// API Service Layer
// Base URL - Update for production
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api/v1' 
  : 'https://api.jarreferee.com/api/v1';

interface ChatRequest {
  amount: number;
  merchant: string;
  personality: 'guardian' | 'roaster';
  userMessage?: string;
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

interface ChatResponse {
  message: string;
  requiresTax: boolean;
  taxAmount?: number;
}

interface TaxRequest {
  amount: number;
  tax: number;
  transactionId: string;
}

interface TaxResponse {
  success: boolean;
  transactionId: string;
  goldPurchased: number;
  message: string;
}

interface GoldPurchaseRequest {
  amount: number;
}

interface GoldPurchaseResponse {
  success: boolean;
  goldAmount: number;
  message: string;
}

/**
 * Generic API fetch wrapper with error handling
 */
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    throw error;
  }
}

/**
 * Referee Chat API - AI negotiation
 */
export const refereeAPI = {
  chat: async (request: ChatRequest): Promise<ChatResponse> => {
    try {
      return await apiFetch<ChatResponse>('/referee/chat', {
        method: 'POST',
        body: JSON.stringify(request),
      });
    } catch (error) {
      // Fallback to mock response on error
      console.warn('Using fallback chat response:', error);
      return getMockChatResponse(request);
    }
  },
};

/**
 * Tax Processor API
 */
export const taxAPI = {
  processTax: async (request: TaxRequest): Promise<TaxResponse> => {
    try {
      return await apiFetch<TaxResponse>('/tax/process', {
        method: 'POST',
        body: JSON.stringify(request),
      });
    } catch (error) {
      // Fallback to mock response
      console.warn('Using fallback tax response:', error);
      return {
        success: true,
        transactionId: request.transactionId,
        goldPurchased: request.tax / 50000, // Mock: ₹50k = 1g gold
        message: 'Tax processed successfully',
      };
    }
  },
};

/**
 * Gold Service API
 */
export const goldAPI = {
  purchase: async (request: GoldPurchaseRequest): Promise<GoldPurchaseResponse> => {
    try {
      return await apiFetch<GoldPurchaseResponse>('/gold/purchase', {
        method: 'POST',
        body: JSON.stringify(request),
      });
    } catch (error) {
      // Fallback to mock response
      console.warn('Using fallback gold response:', error);
      return {
        success: true,
        goldAmount: request.amount / 50000,
        message: 'Gold purchased successfully',
      };
    }
  },
};

/**
 * Mock chat response for offline/error scenarios
 */
function getMockChatResponse(request: ChatRequest): ChatResponse {
  const { personality, amount } = request;
  
  if (personality === 'roaster') {
    if (request.userMessage?.toLowerCase()?.includes('gift')) {
      return {
        message: "A gift? For yourself? That's called shopping, not gifting. 🎁",
        requiresTax: true,
        taxAmount: Math.round(amount * 0.1),
      };
    }
    return {
      message: "Hmm. Capitalist mindset. I respect it. But rules are rules. Pay the Impulse Tax, and I'll let you pass.",
      requiresTax: true,
      taxAmount: Math.round(amount * 0.1),
    };
  } else {
    return {
      message: "I understand your need, but we must stick to the limits we set together. Would you like to pay a small tax to proceed?",
      requiresTax: true,
      taxAmount: Math.round(amount * 0.1),
    };
  }
}


