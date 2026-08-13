import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { dbManager } from './server/database.js';
import { telegramEngine, checkBotToken, processIncomingMessage } from './server/telegramEngine.js';

async function startServer() {
  const app = express();
  app.use(express.json());

  const PORT = 3000;

  // API Endpoints
  app.get('/api/config', (req, res) => {
    res.json(dbManager.getConfig());
  });

  app.post('/api/config', async (req, res) => {
    try {
      const updated = dbManager.saveConfig(req.body);
      if (req.body.telegramToken && req.body.telegramToken.trim().length > 0) {
        try {
          await checkBotToken(req.body.telegramToken);
        } catch (tokErr: any) {
          console.warn('Telegram token validation error:', tokErr.message);
        }
      }
      res.json(updated);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get('/api/bot/status', (req, res) => {
    res.json(telegramEngine.getStatus());
  });

  app.post('/api/bot/toggle', async (req, res) => {
    try {
      const { active } = req.body;
      if (active) {
        await telegramEngine.startPolling();
      } else {
        telegramEngine.stopPolling();
      }
      res.json(telegramEngine.getStatus());
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Не удалось изменить статус бота' });
    }
  });

  app.get('/api/logs', (req, res) => {
    const logs = dbManager.getLogs();
    res.json(logs);
  });

  app.delete('/api/logs', (req, res) => {
    dbManager.clearLogs();
    res.json({ success: true, message: 'История сообщений успешно очищена' });
  });

  app.get('/api/stats', (req, res) => {
    res.json(dbManager.getStats());
  });

  app.post('/api/chat/simulate', async (req, res) => {
    try {
      const { text, chatId, username, firstName } = req.body;
      if (!text) {
        return res.status(400).json({ error: 'Текст сообщения обязателен' });
      }
      const simChatId = chatId || '777000';
      const simUserId = '10001';
      const simUsername = username || 'telegram_user';
      const simFirstName = firstName || 'Пользователь';

      const result = await processIncomingMessage(simChatId, simUserId, simUsername, simFirstName, text, 'simulator');
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Ошибка обработки запроса симулятора' });
    }
  });

  // Vite Middleware handling
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
