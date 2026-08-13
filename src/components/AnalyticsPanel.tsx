import React from 'react';
import { Activity, MessageSquare, Users, Clock, ShieldCheck, Zap, Cpu, Sparkles, TrendingUp } from 'lucide-react';
import { BotStats, BotConfig } from '../types';
import { TelegramBotStatus } from '../../server/telegramEngine';

interface AnalyticsPanelProps {
  stats: BotStats | null;
  config: BotConfig | null;
  botStatus: TelegramBotStatus | null;
}

export const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({
  stats,
  config,
  botStatus
}) => {
  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 space-y-8" id="analytics-panel-container">
      
      {/* Title */}
      <div className="border-b border-slate-800 pb-5">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <Activity className="w-5 h-5 text-cyan-400" /> Аналитика и статистика работы ИИ Бота
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Мониторинг обращений пользователей, времени ответа нейросети и состояния интеграций
        </p>
      </div>

      {/* Key Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Всего сообщений</span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-100">{stats?.totalMessages || 0}</div>
          <p className="text-[11px] text-slate-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-emerald-400" /> Логировано в базе данных
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Уникальные пользователи</span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-100">{stats?.uniqueUsers || 0}</div>
          <p className="text-[11px] text-slate-400">Активных чатов в Telegram</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Средняя задержка ИИ</span>
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-100">{stats?.avgLatencyMs || 0} <span className="text-sm font-normal text-slate-400">ms</span></div>
          <p className="text-[11px] text-emerald-400 flex items-center gap-1">
            <Zap className="w-3 h-3" /> Высокая скорость ответа
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Успешность генерации</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-100">{stats?.successRate || 100}%</div>
          <p className="text-[11px] text-slate-400">Без ошибок API</p>
        </div>

      </div>

      {/* System Status Details & Config Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Telegram Engine Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="font-bold text-slate-100 text-base flex items-center gap-2 border-b border-slate-800 pb-3">
            <Zap className="w-5 h-5 text-amber-400" /> Статус Telegram Polling Сервера
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-slate-400">Состояние Polling:</span>
              <span className={`font-bold px-2.5 py-0.5 rounded-full ${botStatus?.isPolling ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-amber-950 text-amber-400 border border-amber-800'}`}>
                {botStatus?.isPolling ? 'АКТИВЕН' : 'ОСТАНОВЛЕН'}
              </span>
            </div>

            <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-slate-400">Имя бота Telegram:</span>
              <span className="font-mono text-cyan-400 font-semibold">{botStatus?.botUsername || 'Не подключен'}</span>
            </div>

            <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-slate-400">Последнее обновление:</span>
              <span className="font-mono text-slate-300">
                {botStatus?.lastUpdateAt ? new Date(botStatus.lastUpdateAt).toLocaleTimeString() : '—'}
              </span>
            </div>

            {botStatus?.lastError && (
              <div className="p-3 bg-red-950/40 border border-red-800/60 rounded-xl text-red-300">
                <strong>Последняя ошибка:</strong> {botStatus.lastError}
              </div>
            )}
          </div>
        </div>

        {/* AI Model Engine Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="font-bold text-slate-100 text-base flex items-center gap-2 border-b border-slate-800 pb-3">
            <Cpu className="w-5 h-5 text-purple-400" /> Конфигурация Нейросети
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-slate-400">Провайдер ИИ:</span>
              <span className="font-bold text-purple-400 uppercase">{config?.aiProvider || 'gemini'}</span>
            </div>

            <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-slate-400">Активная модель:</span>
              <span className="font-mono text-cyan-400 font-semibold">{config?.aiModel || 'gemini-3.6-flash'}</span>
            </div>

            <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-slate-400">Температура генерации:</span>
              <span className="font-mono text-slate-200 font-bold">{config?.temperature ?? 0.7}</span>
            </div>

            <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-slate-400">Память контекста диалога:</span>
              <span className="font-mono text-slate-200 font-bold">{config?.historyLimit ?? 10} сообщений</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
