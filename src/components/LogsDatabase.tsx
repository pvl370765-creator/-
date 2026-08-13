import React, { useState } from 'react';
import { Database, Search, Download, Trash2, Eye, Filter, Clock, Cpu, User, Copy, Check, FileText, ArrowUpDown, ChevronRight, X } from 'lucide-react';
import { MessageLog } from '../types';

interface LogsDatabaseProps {
  logs: MessageLog[];
  onClearLogs: () => Promise<void>;
  onRefreshLogs: () => void;
}

export const LogsDatabase: React.FC<LogsDatabaseProps> = ({
  logs,
  onClearLogs,
  onRefreshLogs
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'telegram_live' | 'simulator'>('all');
  const [selectedLog, setSelectedLog] = useState<MessageLog | null>(null);
  const [copiedRaw, setCopiedRaw] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  // Filter logs
  const filteredLogs = logs.filter(log => {
    const matchesSearch =
      log.messageText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.botResponse.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(log.chatId).includes(searchTerm);

    const matchesSource = sourceFilter === 'all' || log.source === sourceFilter;

    return matchesSearch && matchesSource;
  });

  const handleExportJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `telegram_bot_logs_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'Timestamp', 'Chat ID', 'Username', 'Source', 'User Message', 'Bot Response', 'Latency Ms', 'Model'];
    const rows = logs.map(l => [
      l.id,
      l.timestamp,
      l.chatId,
      l.username,
      l.source,
      `"${(l.messageText || '').replace(/"/g, '""')}"`,
      `"${(l.botResponse || '').replace(/"/g, '""')}"`,
      l.latencyMs,
      l.modelUsed
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `telegram_bot_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleClear = async () => {
    if (window.confirm('Вы уверены, что хотите полностью очистить логи сообщений из базы данных?')) {
      setIsClearing(true);
      try {
        await onClearLogs();
      } finally {
        setIsClearing(false);
      }
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedRaw(true);
    setTimeout(() => setCopiedRaw(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 space-y-6" id="logs-database-container">
      
      {/* Header & Export Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Database className="w-5 h-5 text-cyan-400" /> База данных истории сообщений ({logs.length})
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Все запросы пользователей Telegram и ответы ИИ логируются в реальном времени с точными задержками и контекстом
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportJson}
            disabled={logs.length === 0}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors disabled:opacity-50"
            id="export-json-btn"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" /> Экспорт JSON
          </button>
          <button
            onClick={handleExportCsv}
            disabled={logs.length === 0}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors disabled:opacity-50"
            id="export-csv-btn"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-400" /> Экспорт CSV
          </button>
          <button
            onClick={handleClear}
            disabled={logs.length === 0 || isClearing}
            className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-medium rounded-xl flex items-center gap-1.5 transition-colors disabled:opacity-50"
            id="clear-logs-btn"
          >
            <Trash2 className="w-3.5 h-3.5" /> {isClearing ? 'Очистка...' : 'Очистить базу'}
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Search Field */}
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Поиск по вопросу, ответу, пользователю..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-slate-100 text-xs focus:outline-none focus:border-cyan-500 transition-colors"
            id="logs-search-input"
          />
        </div>

        {/* Source Filter Tabs */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto text-xs">
          <button
            onClick={() => setSourceFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              sourceFilter === 'all' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Все ({logs.length})
          </button>
          <button
            onClick={() => setSourceFilter('telegram_live')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              sourceFilter === 'telegram_live' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Real Telegram ({logs.filter(l => l.source === 'telegram_live').length})
          </button>
          <button
            onClick={() => setSourceFilter('simulator')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              sourceFilter === 'simulator' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Симулятор ({logs.filter(l => l.source === 'simulator').length})
          </button>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs" id="logs-data-table">
            <thead>
              <tr className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Время</th>
                <th className="py-3 px-4">Пользователь / Chat ID</th>
                <th className="py-3 px-4">Запрос пользователя</th>
                <th className="py-3 px-4">Ответ ИИ бота</th>
                <th className="py-3 px-4">Задержка</th>
                <th className="py-3 px-4">Источник</th>
                <th className="py-3 px-4 text-right">Детали</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500">
                    <Database className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    Записи в базе данных не найдены
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    onClick={() => setSelectedLog(log)}
                    className="hover:bg-slate-800/50 cursor-pointer transition-colors group"
                  >
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString('ru-RU', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </td>

                    <td className="py-3 px-4 font-medium whitespace-nowrap">
                      <div className="text-slate-200">{log.firstName || log.username || 'User'}</div>
                      <div className="text-[10px] text-slate-500 font-mono">@{log.username || 'id'}:{log.chatId}</div>
                    </td>

                    <td className="py-3 px-4 max-w-xs truncate font-medium text-slate-100">
                      {log.messageText}
                    </td>

                    <td className="py-3 px-4 max-w-md truncate text-slate-300">
                      {log.botResponse}
                    </td>

                    <td className="py-3 px-4 font-mono text-[11px] whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-slate-950 text-cyan-400 border border-slate-800">
                        {log.latencyMs} ms
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      {log.source === 'telegram_live' ? (
                        <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800/50">
                          Live Telegram
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-blue-950 text-blue-400 border border-blue-800/50">
                          Simulator
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedLog(log);
                        }}
                        className="p-1 rounded-lg bg-slate-800 group-hover:bg-cyan-600 text-slate-400 group-hover:text-white transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Inspector Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl p-6 space-y-6 animate-scaleIn">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-cyan-400" />
                <h3 className="font-bold text-slate-100 text-base">Инспектор записи лога DB</h3>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Metadata Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Chat ID:</span>
                <span className="font-mono font-bold text-slate-200">{selectedLog.chatId}</span>
              </div>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Задержка ИИ:</span>
                <span className="font-mono font-bold text-cyan-400">{selectedLog.latencyMs} ms</span>
              </div>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Модель:</span>
                <span className="font-mono font-bold text-purple-400 truncate block">{selectedLog.modelUsed}</span>
              </div>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Токены (прибл):</span>
                <span className="font-mono font-bold text-emerald-400">{selectedLog.tokenCount}</span>
              </div>
            </div>

            {/* User prompt & Bot response */}
            <div className="space-y-4 text-xs">
              <div>
                <span className="text-slate-400 font-semibold mb-1 block">Запрос пользователя:</span>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 font-sans leading-relaxed">
                  {selectedLog.messageText}
                </div>
              </div>

              <div>
                <span className="text-cyan-400 font-semibold mb-1 block">Ответ ИИ Бота:</span>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 font-sans leading-relaxed whitespace-pre-wrap">
                  {selectedLog.botResponse}
                </div>
              </div>

              <div>
                <span className="text-slate-400 font-semibold mb-1 block">Системный контекст (System Instruction):</span>
                <div className="p-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-slate-400 font-mono text-[11px]">
                  {selectedLog.systemContextUsed || 'По умолчанию'}
                </div>
              </div>
            </div>

            {/* Raw JSON viewer */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono">Raw JSON Payload</span>
                <button
                  onClick={() => copyToClipboard(JSON.stringify(selectedLog, null, 2))}
                  className="text-cyan-400 hover:underline flex items-center gap-1 text-[11px]"
                >
                  {copiedRaw ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedRaw ? 'Скопировано' : 'Скопировать JSON'}
                </button>
              </div>
              <pre className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[10px] text-slate-400 font-mono overflow-x-auto max-h-40">
                {JSON.stringify(selectedLog, null, 2)}
              </pre>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
