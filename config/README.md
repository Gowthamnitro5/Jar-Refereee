# Environment Configuration

This directory contains environment configuration for API keys and other sensitive data.

## Setup Instructions

1. **Copy the example file:**
   ```bash
   cp config/env.example.ts config/env.ts
   ```

2. **Add your API keys:**
   - Open `config/env.ts`
   - Replace `your_gemini_api_key_here` with your actual Google Gemini API key
   - Get your Gemini API key from: https://makersuite.google.com/app/apikey

3. **Security:**
   - The `config/env.ts` file is gitignored and will NOT be committed to version control
   - Never commit API keys to the repository
   - The `config/env.example.ts` file is safe to commit (it contains no real keys)

## Current Configuration

- **Gemini API Key**: Configured in `config/env.ts`
- **API URL**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent`
- **Model**: Gemini 1.5 Flash (fast and cost-effective)

## Usage

The API keys are automatically loaded by the service:
- `GeminiService` reads from `config/env.ts`
- Falls back to user-entered keys from Settings if available
- User-entered keys take precedence over environment keys

