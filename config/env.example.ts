/**
 * Environment Configuration Example
 * 
 * Copy this file to env.ts and add your actual API keys.
 * The env.ts file is gitignored for security.
 */

// Google Gemini API Key
// Get your API key from: https://makersuite.google.com/app/apikey
export const GEMINI_API_KEY = 'your_gemini_api_key_here';

// OpenAI API Key (if needed)
export const OPENAI_API_KEY = 'your_openai_api_key_here';

// API Configuration
export const API_CONFIG = {
  GEMINI_API_KEY: GEMINI_API_KEY,
  GEMINI_API_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
  OPENAI_API_KEY: OPENAI_API_KEY,
  OPENAI_API_URL: 'https://api.openai.com/v1/chat/completions',
} as const;

