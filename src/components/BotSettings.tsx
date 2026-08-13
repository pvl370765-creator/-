import React, { useState, useEffect } from 'react';
import { Settings, Key, Sliders, MessageSquare, Bot, Sparkles, Check, AlertCircle, Save, ExternalLink, RefreshCw, Cpu, Layers } from 'lucide-react';
import { BotConfig } from '../types';

interface BotSettingsProps {
  config: BotConfig | null;
  onSaveConfig: (newConfig: Partial<BotConfig>) => Promise<void>;
  onTestToken: (token: string) => Promise<any>;
}

const PRESET_SYSTEM_CONTEXTS = [
  {
    title: '🤖 Универсальный ассистент',
    context: 'Ты — вежливый и эрудированный ИИ-помощник в Telegram. Твоя задача — отвечать на вопросы пользователей любого уровня сложности. Используй эмодзи для наглядности, структурные списки и форматирование Telegram (жирный текст, моноширинный код).'
  },
  {
    title: '💻 Код & IT Эксперт',
    context: 'Ты — Senior Software Engineer и IT-консультант. Помогай пользователям писать код, находить баги и объяснять концепции программирования (Python, JS, Go, SQL). Приводи лаконичные, безопасные примеры кода с комментариями.'
  },
  {
    title: '🇬🇧 Преподаватель английского',
    context: 'Ты — интерактивный репетитор английского языка. Отвечай пользователю с объяснением правил, исправляй ошибки в его тексте и предлагай варианты улучшений (Vocabulary, Grammar). Разговаривай дружелюбно и подбадривающе.'
  },
  {
    title: '📞 Клиентская поддержка',
    context: 'Ты — заботливый специалист службы поддержки. Отвечай вежливо, кратко и четко. Помогай пользователям решать технические проблемы, направляй к нужным решениям и проявляй эмпатию.'
  }
];

export const BotSettings: React.FC<BotSettingsProps> = ({
  config,
  onSaveConfig,
  onTestToken
}) => {
  const [formData, setFormData] = useState<BotConfig>({
    telegramToken: '',
    openaiApiKey: '',
    aiProvider: 'gemini',
    aiModel: 'gemini-3.6-flash',
    systemContext: '',
    startWelcomeText: '',
    temperature: 0.7,
    maxTokens: 1000,
    historyLimit: 10,
    keyboardButtons: [],
    pollingActive: false,
    autoLogging: true
  });

  const [buttonInput, setButtonInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [tokenTesting, setTokenTesting] = useState(false);
  const [tokenBotInfo, setTokenBotInfo] = useState<any>(null);
  const [tokenError, setTokenError] = useState<string | null>(null);

  useEffect(() => {
    if (config) {
      setFormData(config);
      setButtonInput((config.keyboardButtons || []).join(', '));
    }
  }, [config]);

  const handleChange = (field: keyof BotConfig, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleTestTelegramToken = async () => {
    if (!formData.telegramToken) {
      setTokenError('Введите Telegram Bot Token для проверки');
      return;
    }
    setTokenTesting(true);
    setTokenError(null);
    setTokenBotInfo(null);
    try {
      const res = await onTestToken(formData.telegramToken);
      setTokenBotInfo(res);
    } catch (err: any) {
      setTokenError(err.message || 'Неверный токен бота');
    } finally {
      setTokenTesting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    // Parse buttons from comma separated input
    const parsedButtons = buttonInput
      .split(',')
      .map(b => b.trim())
      .filter(b => b.length > 0);

    const updatedConfig = {
      ...formData,
      keyboardButtons: parsedButtons
    };

    try {
      await onSaveConfig(updatedConfig);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save config:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 sm:px-6 space-y-8" id="bot-settings-container">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Settings className="w-5 h-5 text-cyan-400" /> Настройка контекста диалога и параметров бота
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Настройте токен Telegram, системные инструкции ИИ, приветственную команду /start и параметры генерации
          </p>
        </div>

        {saveSuccess && (
          <div className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 animate-fadeIn">
            <Check className="w-4 h-4 text-emerald-400" /> Настройки успешно сохранены!
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* SECTION 1: Telegram Bot Token Setup */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-100 text-base flex items-center gap-2">
              <Bot className="w-5 h-5 text-cyan-400" /> Telegram Bot API Token
            </h3>
            <a
              href="https://t.me/BotFather"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 underline underline-offset-4"
            >
              Получить токен у @BotFather <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-300 block">
              Bot Token (из Telegram BotFather)
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                value={formData.telegramToken}
                onChange={(e) => handleChange('telegramToken', e.target.value)}
                placeholder="например: 123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-sm font-mono focus:outline-none focus:border-cyan-500 transition-colors"
                id="telegram-token-input"
              />
              <button
                type="button"
                onClick={handleTestTelegramToken}
                disabled={tokenTesting || !formData.telegramToken}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors disabled:opacity-50"
                id="test-telegram-token-btn"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${tokenTesting ? 'animate-spin' : ''}`} />
                {tokenTesting ? 'Проверка...' : 'Проверить'}
              </button>
            </div>

            {tokenBotInfo && (
              <div className="p-3 bg-emerald-950/50 border border-emerald-800/60 rounded-xl text-xs text-emerald-300 flex items-center gap-2 mt-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  <strong>Токен активен!</strong> Бот: {tokenBotInfo.first_name} (@{tokenBotInfo.username})
                </span>
              </div>
            )}

            {tokenError && (
              <div className="p-3 bg-red-950/50 border border-red-800/60 rounded-xl text-xs text-red-300 flex items-center gap-2 mt-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{tokenError}</span>
              </div>
            )}
          </div>
        </div>

        {/* SECTION 2: Dialog Context Settings (Системный контекст диалога) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="font-semibold text-slate-100 text-base flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" /> Настройка контекста диалога (System Prompt)
              </h3>
              <p className="text-xs text-slate-400">
                Задайте роль, поведение, тон ответов и правила, которым ИИ должен строго следовать в каждом сообщении
              </p>
            </div>
          </div>

          {/* Preset Context Templates */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-400 block">Быстрые шаблоны контекста:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {PRESET_SYSTEM_CONTEXTS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleChange('systemContext', preset.context)}
                  className="p-3 bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 rounded-xl text-left transition-all text-xs space-y-1 group"
                >
                  <div className="font-semibold text-slate-200 group-hover:text-cyan-400">{preset.title}</div>
                  <div className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{preset.context}</div>
                </button>
              ))}
            </div>
          </div>

          {/* System Context Editor */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-300 block">
              Инструкция контекста бота (System Instruction)
            </label>
            <textarea
              rows={5}
              value={formData.systemContext}
              onChange={(e) => handleChange('systemContext', e.target.value)}
              placeholder="Опишите роль ИИ бота, стиль общения, требования к ответу..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-slate-100 text-sm focus:outline-none focus:border-cyan-500 font-sans leading-relaxed transition-colors"
              id="system-context-textarea"
            />
          </div>
        </div>

        {/* SECTION 3: /start Command & Welcome Keyboard */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <h3 className="font-semibold text-slate-100 text-base flex items-center gap-2 border-b border-slate-800 pb-3">
            <MessageSquare className="w-5 h-5 text-blue-400" /> Команда /start и кнопки меню
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Welcome message */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300 block">
                Приветственное сообщение при отправке /start
              </label>
              <textarea
                rows={4}
                value={formData.startWelcomeText}
                onChange={(e) => handleChange('startWelcomeText', e.target.value)}
                placeholder="👋 Привет! Я твой ИИ-ассистент..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                id="start-welcome-text-input"
              />
            </div>

            {/* Reply Keyboard Buttons */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300 block">
                Кнопки клавиатуры Telegram (через запятую)
              </label>
              <input
                type="text"
                value={buttonInput}
                onChange={(e) => setButtonInput(e.target.value)}
                placeholder="❓ Задать вопрос, ⚙️ О боте, 💡 Пример, 🧹 Очистить контекст"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                id="keyboard-buttons-input"
              />
              <p className="text-[11px] text-slate-400">
                Отображаются пользователям внизу чата Telegram для быстрого клика
              </p>

              {/* Preview Chips */}
              <div className="mt-3 flex flex-wrap gap-1.5 pt-2">
                {buttonInput.split(',').filter(b => b.trim()).map((btn, i) => (
                  <span key={i} className="px-2.5 py-1 bg-slate-800 text-cyan-300 text-xs font-medium rounded-lg border border-slate-700">
                    {btn.trim()}
                  </span>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* SECTION 4: AI Model & Provider Configuration */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <h3 className="font-semibold text-slate-100 text-base flex items-center gap-2 border-b border-slate-800 pb-3">
            <Cpu className="w-5 h-5 text-purple-400" /> Выбор нейросети и параметры генерации
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* AI Provider Switcher */}
            <div className="space-y-3">
              <label className="text-xs font-medium text-slate-300 block">Провайдер ИИ:</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    handleChange('aiProvider', 'gemini');
                    handleChange('aiModel', 'gemini-3.6-flash');
                  }}
                  className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    formData.aiProvider === 'gemini'
                      ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg shadow-blue-500/10'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                  id="select-provider-gemini"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-cyan-400">Google Gemini</span>
                    {formData.aiProvider === 'gemini' && <Check className="w-4 h-4 text-cyan-400" />}
                  </div>
                  <span className="text-[11px] text-slate-400 mt-2">Встроенный быстрый движок (Gemini 3.6 Flash)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleChange('aiProvider', 'openai');
                    handleChange('aiModel', 'gpt-4o-mini');
                  }}
                  className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    formData.aiProvider === 'openai'
                      ? 'bg-purple-600/20 border-purple-500 text-white shadow-lg shadow-purple-500/10'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                  id="select-provider-openai"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-purple-400">OpenAI API</span>
                    {formData.aiProvider === 'openai' && <Check className="w-4 h-4 text-purple-400" />}
                  </div>
                  <span className="text-[11px] text-slate-400 mt-2">Модели GPT-4o / GPT-4o-mini / GPT-3.5</span>
                </button>
              </div>
            </div>

            {/* Model Selection */}
            <div className="space-y-3">
              <label className="text-xs font-medium text-slate-300 block">Модель ИИ:</label>
              {formData.aiProvider === 'gemini' ? (
                <select
                  value={formData.aiModel}
                  onChange={(e) => handleChange('aiModel', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                  id="select-gemini-model"
                >
                  <option value="gemini-3.6-flash">gemini-3.6-flash (Быстрый умный ответ - Рекомендуется)</option>
                  <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview (Сложный анализ и код)</option>
                </select>
              ) : (
                <select
                  value={formData.aiModel}
                  onChange={(e) => handleChange('aiModel', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                  id="select-openai-model"
                >
                  <option value="gpt-4o-mini">gpt-4o-mini (Оптимальная скорость и качество)</option>
                  <option value="gpt-4o">gpt-4o (Флагманская модель)</option>
                  <option value="gpt-3.5-turbo">gpt-3.5-turbo (Классическая модель)</option>
                </select>
              )}

              {/* OpenAI API Key if OpenAI provider selected */}
              {formData.aiProvider === 'openai' && (
                <div className="pt-2 space-y-1">
                  <label className="text-xs font-medium text-slate-300 block">OpenAI API Key:</label>
                  <input
                    type="password"
                    value={formData.openaiApiKey}
                    onChange={(e) => handleChange('openaiApiKey', e.target.value)}
                    placeholder="sk-proj-..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-slate-100 text-xs font-mono focus:outline-none focus:border-purple-500"
                    id="openai-api-key-input"
                  />
                  <p className="text-[11px] text-slate-400">
                    Если ключ не указан, приложение автоматически использует быстрый серверный Gemini API
                  </p>
                </div>
              )}
            </div>

          </div>

          {/* Sliders: Temperature & Context Window Memory */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-800">
            
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium text-slate-300">
                <span>Температура креативности (Temperature):</span>
                <span className="text-cyan-400 font-mono font-bold">{formData.temperature}</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="1.0"
                step="0.05"
                value={formData.temperature}
                onChange={(e) => handleChange('temperature', parseFloat(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
                id="temperature-slider"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>0.0 (Строгий & Точный)</span>
                <span>1.0 (Креативный)</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium text-slate-300">
                <span>Глубина памяти контекста (сообщений):</span>
                <span className="text-cyan-400 font-mono font-bold">{formData.historyLimit} реплик</span>
              </div>
              <input
                type="range"
                min="2"
                max="30"
                step="2"
                value={formData.historyLimit}
                onChange={(e) => handleChange('historyLimit', parseInt(e.target.value, 10))}
                className="w-full accent-cyan-500 cursor-pointer"
                id="history-limit-slider"
              />
              <p className="text-[10px] text-slate-500">
                Количество предыдущих реплик, которые бот помнит в рамках одной беседы
              </p>
            </div>

          </div>
        </div>

        {/* Submit Save Button */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-500/25 flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            id="save-settings-submit-btn"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Сохранение...' : 'Сохранить все настройки'}
          </button>
        </div>

      </form>
    </div>
  );
};
