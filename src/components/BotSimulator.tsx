import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, RefreshCw, Trash2, Copy, Check, Sparkles, Clock, Cpu, Sliders, ChevronDown } from 'lucide-react';
import { BotConfig, ChatMessage } from '../types';

interface BotSimulatorProps {
  config: BotConfig | null;
  onSendMessage: (text: string) => Promise<{ botResponse: string; latencyMs: number; modelUsed: string }>;
  onClearHistory: () => void;
}

export const BotSimulator: React.FC<BotSimulatorProps> = ({
  config,
  onSendMessage,
  onClearHistory
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'bot',
      text: config?.startWelcomeText || '👋 Привет! Я твой ИИ-ассистент в Telegram на базе искусственного интеллекта.\n\nЗадавай мне любые вопросы в режиме реального времени, и я постараюсь дать подробный и точный ответ!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      buttons: config?.keyboardButtons || ['❓ Задать вопрос', '⚙️ О боте', '💡 Пример запроса', '🧹 Очистить контекст'],
      modelUsed: config?.aiModel || 'gemini-3.6-flash',
      latencyMs: 12
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showSystemInfo, setShowSystemInfo] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsTyping(true);

    try {
      const result = await onSendMessage(text.trim());
      
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: result.botResponse,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        latencyMs: result.latencyMs,
        modelUsed: result.modelUsed,
        buttons: text.trim() === '/start' ? config?.keyboardButtons : undefined
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `bot-err-${Date.now()}`,
        sender: 'bot',
        text: `⚠️ Ошибка ответа бота: ${err.message || 'Не удалось получить ответ'}` ,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRestart = () => {
    handleSend('/start');
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'bot',
        text: config?.startWelcomeText || '👋 Контекст очищен! Чем я могу помочь вам прямо сейчас?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        buttons: config?.keyboardButtons,
        modelUsed: config?.aiModel || 'gemini-3.6-flash'
      }
    ]);
    onClearHistory();
  };

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 sm:px-6 space-y-4" id="bot-simulator-container">
      
      {/* Top Banner & Context Info */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-blue-500/30">
            🤖
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-semibold text-slate-100 text-base">Интерактивный симулятор Telegram бота</h2>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <p className="text-xs text-slate-400">
              Тестируйте команду <code className="text-cyan-400 bg-slate-800 px-1 py-0.5 rounded">/start</code>, контекст диалога и вызовы ИИ в реальном времени
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={() => setShowSystemInfo(!showSystemInfo)}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1.5 transition-colors"
            id="toggle-system-prompt-btn"
          >
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            {showSystemInfo ? 'Скрыть контекст' : 'Показать контекст ИИ'}
          </button>
          <button
            onClick={handleRestart}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 border border-blue-500/30 flex items-center gap-1.5 transition-colors"
            id="sim-restart-start-btn"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            /start
          </button>
          <button
            onClick={handleClearChat}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 border border-slate-700 flex items-center gap-1.5 transition-colors"
            id="sim-clear-chat-btn"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Очистить
          </button>
        </div>
      </div>

      {/* System Instructions Dropdown */}
      {showSystemInfo && (
        <div className="bg-slate-900/90 border border-cyan-800/60 rounded-xl p-4 text-xs space-y-2 animate-fadeIn">
          <div className="flex items-center justify-between text-cyan-400 font-medium">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> Текущие настройки системного контекста (System Instructions)
            </span>
            <span className="text-slate-400">Модель: {config?.aiModel} ({config?.aiProvider})</span>
          </div>
          <p className="text-slate-300 bg-slate-950 p-2.5 rounded-lg border border-slate-800 font-mono leading-relaxed whitespace-pre-wrap">
            {config?.systemContext || 'Контекст не задан'}
          </p>
        </div>
      )}

      {/* Telegram Chat View Frame */}
      <div className="bg-[#0f172a] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[580px]" id="telegram-chat-window">
        
        {/* Chat Window Header */}
        <div className="bg-[#1e293b] px-4 py-3 border-b border-slate-700/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm shadow">
                AI
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-slate-900" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">ИИ Бот Telegram</h3>
              <p className="text-[11px] text-cyan-400 flex items-center gap-1">
                <span>bot • в сети</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full border border-slate-700">
              {config?.aiProvider === 'openai' ? 'OpenAI GPT' : 'Gemini 3.6'}
            </span>
          </div>
        </div>

        {/* Message Feed Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-slate-950/80 to-[#0b1329] bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]">
          
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} group`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] p-3.5 rounded-2xl shadow-md text-sm leading-relaxed relative ${
                    isUser
                      ? 'bg-blue-600 text-white rounded-br-none border border-blue-500/50'
                      : 'bg-slate-800/95 text-slate-100 rounded-bl-none border border-slate-700/80'
                  }`}
                >
                  {/* Sender Badge */}
                  {!isUser && (
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-cyan-400 mb-1.5 pb-1 border-b border-slate-700/60">
                      <span className="flex items-center gap-1">
                        <Bot className="w-3.5 h-3.5" /> Telegram AI Bot
                      </span>
                      {msg.modelUsed && (
                        <span className="text-[10px] text-slate-400 font-mono font-normal">
                          {msg.modelUsed}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Message Content */}
                  <div className="whitespace-pre-wrap font-sans break-words">
                    {msg.text}
                  </div>

                  {/* Bot Interactive Quick Keyboard Buttons */}
                  {msg.buttons && msg.buttons.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-700/80 grid grid-cols-2 gap-1.5">
                      {msg.buttons.map((btnText, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSend(btnText)}
                          className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-700/90 hover:bg-cyan-600 text-slate-200 hover:text-white transition-colors text-center truncate border border-slate-600/50 shadow-sm"
                        >
                          {btnText}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Message Footer Info */}
                  <div className={`mt-1.5 flex items-center justify-end gap-2 text-[10px] ${isUser ? 'text-blue-200' : 'text-slate-400'}`}>
                    {msg.latencyMs && (
                      <span className="flex items-center gap-0.5" title="Время генерации ответа">
                        <Clock className="w-2.5 h-2.5 text-slate-400" /> {msg.latencyMs}ms
                      </span>
                    )}
                    <span>{msg.timestamp}</span>

                    <button
                      onClick={() => handleCopyText(msg.id, msg.text)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:text-cyan-400"
                      title="Скопировать текст"
                    >
                      {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-start gap-2">
              <div className="bg-slate-800 text-slate-300 p-3 rounded-2xl rounded-bl-none border border-slate-700 flex items-center gap-2">
                <span className="text-xs font-medium text-cyan-400">ИИ генерирует ответ</span>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" />
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Preset Prompt Suggestion Chips */}
        <div className="bg-slate-900/90 px-3 py-2 border-t border-slate-800 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
          <span className="text-slate-400 whitespace-nowrap text-[11px] font-medium flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" /> Подсказки:
          </span>
          <button
            onClick={() => handleSend('Расскажи о себе в трех предложениях')}
            className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 whitespace-nowrap transition-colors text-[11px]"
          >
            💡 Кто ты?
          </button>
          <button
            onClick={() => handleSend('Как нарисовать график функций в Python?')}
            className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 whitespace-nowrap transition-colors text-[11px]"
          >
            🐍 Код Python
          </button>
          <button
            onClick={() => handleSend('Напиши план по изучению английского языка')}
            className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 whitespace-nowrap transition-colors text-[11px]"
          >
            🇬🇧 План английского
          </button>
        </div>

        {/* Input Controls Bar */}
        <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2">
          <button
            onClick={() => handleSend('/start')}
            disabled={isTyping}
            className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 transition-colors flex items-center gap-1 whitespace-nowrap"
            title="Запустить команду /start"
            id="sim-input-start-command-btn"
          >
            /start
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Задайте любой вопрос в режиме реального времени..."
            disabled={isTyping}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-cyan-500 placeholder-slate-500 transition-colors"
            id="sim-chat-input-field"
          />

          <button
            onClick={() => handleSend()}
            disabled={!inputText.trim() || isTyping}
            className="w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 text-white flex items-center justify-center transition-all shadow-md shadow-blue-600/30 shrink-0"
            id="sim-send-message-btn"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
