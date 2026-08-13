import { GoogleGenAI } from '@google/genai';
import { BotConfig } from '../src/types.js';

let geminiAiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!geminiAiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    geminiAiClient = new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiAiClient;
}

export interface AIResponseResult {
  text: string;
  latencyMs: number;
  tokenCount: number;
  modelUsed: string;
}

export async function generateAiResponse(
  userPrompt: string,
  history: Array<{ role: 'user' | 'model' | 'assistant'; content: string }>,
  config: BotConfig
): Promise<AIResponseResult> {
  const startTime = Date.now();

  // 1. Try OpenAI if selected and API Key provided
  if (config.aiProvider === 'openai' && config.openaiApiKey) {
    try {
      const messages = [
        { role: 'system', content: config.systemContext || 'You are a helpful Telegram assistant.' },
        ...history.map(h => ({
          role: h.role === 'model' ? 'assistant' : h.role,
          content: h.content
        })),
        { role: 'user', content: userPrompt }
      ];

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.openaiApiKey.trim()}`
        },
        body: JSON.stringify({
          model: config.aiModel || 'gpt-4o-mini',
          messages,
          temperature: config.temperature ?? 0.7,
          max_tokens: config.maxTokens ?? 1000
        })
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson?.error?.message || `OpenAI API HTTP ${res.status}`);
      }

      const data = await res.json();
      const answer = data.choices?.[0]?.message?.content || 'К сожалению, ответ от OpenAI пуст.';
      const latencyMs = Date.now() - startTime;
      const tokens = data.usage?.total_tokens || Math.round((userPrompt.length + answer.length) / 4);

      return {
        text: answer,
        latencyMs,
        tokenCount: tokens,
        modelUsed: data.model || config.aiModel || 'gpt-4o-mini'
      };
    } catch (openAiErr: any) {
      console.warn('OpenAI call failed, falling back to Gemini:', openAiErr.message);
      // Fall through to Gemini API below
    }
  }

  // 2. Gemini API (Default & Fallback)
  try {
    const ai = getGeminiClient();
    const modelName = config.aiProvider === 'gemini' ? (config.aiModel || 'gemini-3.6-flash') : 'gemini-3.6-flash';

    // Format chat history for Gemini contents
    const contents: any[] = [];
    
    // Add history turns
    for (const item of history) {
      contents.push({
        role: item.role === 'assistant' ? 'model' : item.role,
        parts: [{ text: item.content }]
      });
    }

    // Add current user prompt
    contents.push({
      role: 'user',
      parts: [{ text: userPrompt }]
    });

    const response = await ai.models.generateContent({
      model: modelName,
      contents,
      config: {
        systemInstruction: config.systemContext || 'Ты — полезный Telegram ИИ-ассистент.',
        temperature: config.temperature ?? 0.7,
      }
    });

    const answer = response.text || 'К сожалению, не удалось сгенерировать ответ.';
    const latencyMs = Date.now() - startTime;
    const estimatedTokens = Math.round((userPrompt.length + answer.length) / 3.5);

    return {
      text: answer,
      latencyMs,
      tokenCount: estimatedTokens,
      modelUsed: modelName
    };
  } catch (geminiErr: any) {
    console.error('Gemini API error:', geminiErr);
    const latencyMs = Date.now() - startTime;
    return {
      text: `⚠️ Ошибка при обращении к ИИ: ${geminiErr.message || 'Неизвестная ошибка'}. Пожалуйста, проверьте конфигурацию или попробуйте позже.`,
      latencyMs,
      tokenCount: 0,
      modelUsed: config.aiModel || 'gemini-3.6-flash'
    };
  }
}
