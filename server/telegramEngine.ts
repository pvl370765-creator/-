import { dbManager } from './database.js';
import { generateAiResponse } from './aiService.js';

let isPolling = false;
let pollingTimeout: NodeJS.Timeout | null = null;
let lastUpdateId = 0;
let botUsername = 'Telegram AIBot';

export interface TelegramBotStatus {
  isPolling: boolean;
  botUsername: string;
  botInfo: any | null;
  lastError: string | null;
  lastUpdateAt: string | null;
}

let lastBotError: string | null = null;
let lastUpdateTimestamp: string | null = null;
let botInfoData: any = null;

async function telegramApiCall(token: string, method: string, payload: any = {}): Promise<any> {
  const url = `https://api.telegram.org/bot${token}/${method}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Telegram API HTTP ${res.status}: ${errText}`);
  }
  
  const data = await res.json();
  if (!data.ok) {
    throw new Error(data.description || `Telegram API error on ${method}`);
  }
  return data.result;
}

export async function checkBotToken(token: string): Promise<any> {
  if (!token || !token.includes(':')) {
    throw new Error('Укажите корректный токен бот-аккаунта Telegram вида 123456789:ABCdef...');
  }
  const result = await telegramApiCall(token, 'getMe');
  botInfoData = result;
  botUsername = result.username ? `@${result.username}` : result.first_name || 'AI Bot';
  lastBotError = null;
  return result;
}

async function sendTelegramMessage(token: string, chatId: number | string, text: string, buttons: string[] = []) {
  const replyMarkup = buttons && buttons.length > 0 ? {
    keyboard: [
      buttons.slice(0, 2).map(b => ({ text: b })),
      buttons.slice(2, 4).map(b => ({ text: b }))
    ].filter(row => row.length > 0),
    resize_keyboard: true,
    one_time_keyboard: false
  } : undefined;

  return telegramApiCall(token, 'sendMessage', {
    chat_id: chatId,
    text,
    parse_mode: 'Markdown',
    reply_markup: replyMarkup
  }).catch(async (err) => {
    // If Markdown parsing fails due to unescaped markdown symbols, fallback to plain text
    return telegramApiCall(token, 'sendMessage', {
      chat_id: chatId,
      text,
      reply_markup: replyMarkup
    });
  });
}

export async function processIncomingMessage(
  chatId: number | string,
  userId: number | string,
  username: string,
  firstName: string,
  messageText: string,
  source: 'telegram_live' | 'simulator' = 'telegram_live'
): Promise<{ botResponse: string; latencyMs: number; tokenCount: number; modelUsed: string }> {
  const config = dbManager.getConfig();

  // Handle /start command
  if (messageText.trim() === '/start') {
    const responseText = config.startWelcomeText || '👋 Привет! Чем я могу помочь тебе сегодня?';
    dbManager.addLog({
      chatId,
      userId,
      username: username || 'unknown',
      firstName: firstName || 'Пользователь',
      messageText,
      botResponse: responseText,
      systemContextUsed: config.systemContext,
      modelUsed: config.aiModel,
      latencyMs: 15,
      tokenCount: 20,
      source
    });
    return {
      botResponse: responseText,
      latencyMs: 15,
      tokenCount: 20,
      modelUsed: config.aiModel
    };
  }

  // Handle clear context command
  if (messageText.trim() === '🧹 Очистить контекст') {
    dbManager.clearChatHistory(chatId);
    const responseText = '🧹 История сообщений и контекст диалога очищены! О чем вы хотите поговорить?';
    dbManager.addLog({
      chatId,
      userId,
      username: username || 'unknown',
      firstName: firstName || 'Пользователь',
      messageText,
      botResponse: responseText,
      systemContextUsed: config.systemContext,
      modelUsed: config.aiModel,
      latencyMs: 10,
      tokenCount: 15,
      source
    });
    return {
      botResponse: responseText,
      latencyMs: 10,
      tokenCount: 15,
      modelUsed: config.aiModel
    };
  }

  // Fetch context history for this chat
  const history = dbManager.getChatHistory(chatId);

  // Generate AI Response
  const aiResult = await generateAiResponse(messageText, history, config);

  // Save new turn to context history
  history.push({ role: 'user', content: messageText });
  history.push({ role: 'assistant', content: aiResult.text });
  dbManager.saveChatHistory(chatId, history);

  // Log message to DB
  dbManager.addLog({
    chatId,
    userId,
    username: username || 'unknown',
    firstName: firstName || 'Пользователь',
    messageText,
    botResponse: aiResult.text,
    systemContextUsed: config.systemContext,
    modelUsed: aiResult.modelUsed,
    latencyMs: aiResult.latencyMs,
    tokenCount: aiResult.tokenCount,
    source
  });

  return {
    botResponse: aiResult.text,
    latencyMs: aiResult.latencyMs,
    tokenCount: aiResult.tokenCount,
    modelUsed: aiResult.modelUsed
  };
}

async function pollUpdates() {
  if (!isPolling) return;

  const config = dbManager.getConfig();
  if (!config.telegramToken) {
    lastBotError = 'Не указан Telegram Bot Token';
    isPolling = false;
    dbManager.saveConfig({ pollingActive: false });
    return;
  }

  try {
    const updates = await telegramApiCall(config.telegramToken, 'getUpdates', {
      offset: lastUpdateId + 1,
      timeout: 5,
      allowed_updates: ['message']
    });

    for (const update of updates) {
      lastUpdateId = Math.max(lastUpdateId, update.update_id);
      lastUpdateTimestamp = new Date().toISOString();

      if (update.message && update.message.text) {
        const msg = update.message;
        const chatId = msg.chat.id;
        const userId = msg.from?.id || chatId;
        const username = msg.from?.username || '';
        const firstName = msg.from?.first_name || 'Пользователь';
        const text = msg.text;

        // Process message and send back to Telegram
        const res = await processIncomingMessage(chatId, userId, username, firstName, text, 'telegram_live');
        await sendTelegramMessage(config.telegramToken, chatId, res.botResponse, config.keyboardButtons);
      }
    }
    lastBotError = null;
  } catch (err: any) {
    console.error('Polling error:', err.message);
    lastBotError = err.message;
  }

  if (isPolling) {
    pollingTimeout = setTimeout(pollUpdates, 1000);
  }
}

export const telegramEngine = {
  async startPolling(): Promise<boolean> {
    const config = dbManager.getConfig();
    if (!config.telegramToken) {
      throw new Error('Telegram Bot Token не настроен. Пожалуйста, укажите токен в настройках.');
    }

    await checkBotToken(config.telegramToken);

    isPolling = true;
    dbManager.saveConfig({ pollingActive: true });
    pollUpdates();
    return true;
  },

  stopPolling(): void {
    isPolling = false;
    if (pollingTimeout) {
      clearTimeout(pollingTimeout);
      pollingTimeout = null;
    }
    dbManager.saveConfig({ pollingActive: false });
  },

  getStatus(): TelegramBotStatus {
    const config = dbManager.getConfig();
    return {
      isPolling: isPolling || config.pollingActive,
      botUsername,
      botInfo: botInfoData,
      lastError: lastBotError,
      lastUpdateAt: lastUpdateTimestamp
    };
  }
};
