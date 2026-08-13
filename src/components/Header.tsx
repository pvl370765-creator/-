import React from 'react';
import { Bot, MessageSquare, Settings, Database, Activity, Sparkles, Zap, ShieldCheck } from 'lucide-react';
import { BotConfig } from '../types';
import { TelegramBotStatus } from '../../server/telegramEngine';

interface HeaderProps {
  activeTab: 'simulator' | 'settings' | 'logs' | 'analytics';
  setActiveTab: (tab: 'simulator' | 'settings' | 'logs' | 'analytics') => void;
  config: BotConfig | null;
  botStatus: TelegramBotStatus | null;
  onTogglePolling: () => void;
  isLoadingToggle: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  config,
  botStatus,
  onTogglePolling,
  isLoadingToggle
}) => {
  const isPolling = botStatus?.isPolling || false;

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-50 backdrop-blur-md bg-opacity-95 shadow-lg" id="app-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-lg tracking-tight text-slate-100">Telegram AI Bot</h1>
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800/50 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> v2.5
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                {config?.aiProvider === 'openai' ? 'OpenAI GPT' : 'Gemini 3.6 Flash'} • Telegram API Real-time Engine
              </p>
            </div>
          </div>

          {/* Quick Bot Live Status Toggle */}
          <div className="hidden md:flex items-center gap-3 bg-slate-800/80 p-1.5 px-3 rounded-xl border border-slate-700/60">
            <div className="flex items-center gap-2 text-xs">
              <span className={`w-2.5 h-2.5 rounded-full ${isPolling ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <span className="font-medium text-slate-300">
                {isPolling ? `Бот активен (${botStatus?.botUsername || '@bot'})` : 'Telegram Polling выключен'}
              </span>
            </div>
            <button
              onClick={onTogglePolling}
              disabled={isLoadingToggle || !config?.telegramToken}
              title={!config?.telegramToken ? 'Укажите Telegram Bot Token в настройках' : ''}
              className={`px-3 py-1 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 ${
                isPolling
                  ? 'bg-red-500/20 text-red-300 hover:bg-red-500/30 border border-red-500/30'
                  : 'bg-emerald-500 text-slate-950 font-semibold hover:bg-emerald-400 shadow-sm'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
              id="bot-polling-toggle-btn"
            >
              <Zap className="w-3.5 h-3.5" />
              {isLoadingToggle ? 'Загрузка...' : isPolling ? 'Остановить' : 'Запустить live'}
            </button>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800" id="main-navigation">
            <button
              onClick={() => setActiveTab('simulator')}
              className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'simulator'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
              id="nav-tab-simulator"
            >
              <MessageSquare className="w-4 h-4" />
              <span className="hidden sm:inline">Симулятор</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'settings'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
              id="nav-tab-settings"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Контекст & Бот</span>
            </button>

            <button
              onClick={() => setActiveTab('logs')}
              className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'logs'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
              id="nav-tab-logs"
            >
              <Database className="w-4 h-4" />
              <span className="hidden sm:inline">База логов</span>
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'analytics'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
              id="nav-tab-analytics"
            >
              <Activity className="w-4 h-4" />
              <span className="hidden sm:inline">Аналитика</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};
