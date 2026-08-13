import fs from 'fs';
import path from 'path';
import { BotConfig, MessageLog, BotStats } from '../src/types.js';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'bot_database.json');

interface DatabaseSchema {
  config: BotConfig;
  logs: MessageLog[];
  chatContexts: Record<string, Array<{ role: 'user' | 'model' | 'assistant'; content: string }>>;
}

const DEFAULT_CONFIG: BotConfig = {
  telegramToken: process.env.TELEGRAM_BOT_TOKEN || '',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  aiProvider: 'gemini',
  aiModel: 'gemini-3.6-flash',
  systemContext: 'Ты — умный и вежливый ИИ-ассистент в Telegram. Отвечай кратко, грамотно и по делу на русском языке. Используй форматирование Telegram (эмодзи, жирный шрифт, списки), если это делает ответ удобнее.',
  startWelcomeText: '👋 Привет! Я твой ИИ-ассистент в Telegram на базе искусственного интеллекта.\n\nЗадавай мне любые вопросы в режиме реального времени, и я постараюсь дать подробный и точный ответ!\n\nВыбери быструю команду ниже или просто напиши мне сообщение.',
  temperature: 0.7,
  maxTokens: 1000,
  historyLimit: 10,
  keyboardButtons: ['❓ Задать вопрос', '⚙️ О боте', '💡 Пример запроса', '🧹 Очистить контекст'],
  pollingActive: false,
  autoLogging: true,
};

// Initial database setup
function ensureDbExists(): DatabaseSchema {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (!fs.existsSync(DB_FILE)) {
      const initialDb: DatabaseSchema = {
        config: DEFAULT_CONFIG,
        logs: [
          {
            id: 'log-demo-1',
            chatId: '777000',
            userId: '10001',
            username: 'demo_user',
            firstName: 'Алексей',
            messageText: '/start',
            botResponse: DEFAULT_CONFIG.startWelcomeText,
            systemContextUsed: DEFAULT_CONFIG.systemContext,
            modelUsed: DEFAULT_CONFIG.aiModel,
            timestamp: new Date().toISOString(),
            latencyMs: 120,
            tokenCount: 42,
            source: 'simulator'
          },
          {
            id: 'log-demo-2',
            chatId: '777000',
            userId: '10001',
            username: 'demo_user',
            firstName: 'Алексей',
            messageText: 'Как работает квантовый компьютер?',
            botResponse: '⚛️ **Квантовый компьютер** использует кубиты вместо обычных битов.\n\nВ отличие от классического бита (0 или 1), кубит может находиться в состоянии **суперпозиции** — то есть быть и 0, и 1 одновременно. Это позволяет решать сложные математические задачи и моделировать физические системы в миллионы раз быстрее!',
            systemContextUsed: DEFAULT_CONFIG.systemContext,
            modelUsed: DEFAULT_CONFIG.aiModel,
            timestamp: new Date(Date.now() - 300000).toISOString(),
            latencyMs: 840,
            tokenCount: 185,
            source: 'simulator'
          }
        ],
        chatContexts: {}
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
      return initialDb;
    }

    const data = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(data) as DatabaseSchema;
    
    // Fill in default fields if new fields are added
    parsed.config = { ...DEFAULT_CONFIG, ...parsed.config };
    if (!Array.isArray(parsed.logs)) parsed.logs = [];
    if (!parsed.chatContexts) parsed.chatContexts = {};

    return parsed;
  } catch (err) {
    console.error('Database read error, restoring defaults:', err);
    return {
      config: DEFAULT_CONFIG,
      logs: [],
      chatContexts: {}
    };
  }
}

function saveDb(db: DatabaseSchema) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing database:', err);
  }
}

export const dbManager = {
  getConfig(): BotConfig {
    const db = ensureDbExists();
    return db.config;
  },

  saveConfig(newConfig: Partial<BotConfig>): BotConfig {
    const db = ensureDbExists();
    db.config = { ...db.config, ...newConfig };
    saveDb(db);
    return db.config;
  },

  getLogs(): MessageLog[] {
    const db = ensureDbExists();
    return db.logs;
  },

  addLog(logData: Omit<MessageLog, 'id' | 'timestamp'>): MessageLog {
    const db = ensureDbExists();
    const newLog: MessageLog = {
      ...logData,
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString()
    };
    db.logs.unshift(newLog);
    // Keep max 1000 logs
    if (db.logs.length > 1000) {
      db.logs = db.logs.slice(0, 1000);
    }
    saveDb(db);
    return newLog;
  },

  clearLogs(): void {
    const db = ensureDbExists();
    db.logs = [];
    saveDb(db);
  },

  getChatHistory(chatId: string | number): Array<{ role: 'user' | 'model' | 'assistant'; content: string }> {
    const db = ensureDbExists();
    const key = String(chatId);
    return db.chatContexts[key] || [];
  },

  saveChatHistory(chatId: string | number, history: Array<{ role: 'user' | 'model' | 'assistant'; content: string }>): void {
    const db = ensureDbExists();
    const key = String(chatId);
    const limit = db.config.historyLimit || 10;
    db.chatContexts[key] = history.slice(-limit * 2);
    saveDb(db);
  },

  clearChatHistory(chatId: string | number): void {
    const db = ensureDbExists();
    const key = String(chatId);
    delete db.chatContexts[key];
    saveDb(db);
  },

  getStats(): BotStats {
    const db = ensureDbExists();
    const logs = db.logs;
    const totalMessages = logs.length;
    const uniqueUsersSet = new Set(logs.map(l => String(l.chatId)));
    const uniqueUsers = uniqueUsersSet.size;

    const totalLatency = logs.reduce((acc, l) => acc + (l.latencyMs || 0), 0);
    const avgLatencyMs = totalMessages > 0 ? Math.round(totalLatency / totalMessages) : 0;
    const successful = logs.filter(l => !l.botResponse.startsWith('⚠️')).length;
    const successRate = totalMessages > 0 ? Math.round((successful / totalMessages) * 100) : 100;

    const lastMessageAt = logs.length > 0 ? logs[0].timestamp : null;

    return {
      totalMessages,
      uniqueUsers,
      avgLatencyMs,
      successRate,
      lastMessageAt
    };
  }
};
