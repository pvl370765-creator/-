import React from 'react';
import { X, Trophy, CheckCircle, Lock, Sparkles } from 'lucide-react';
import { Achievement } from '../types';
import { soundFx } from '../utils/sound';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  achievements: Achievement[];
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  isOpen,
  onClose,
  achievements
}) => {
  if (!isOpen) return null;

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative animate-scaleIn">
        
        {/* Close button */}
        <button
          onClick={() => {
            soundFx.playClick();
            onClose();
          }}
          className="absolute top-5 right-5 p-2 bg-slate-950 text-slate-400 hover:text-slate-100 rounded-xl border border-slate-800 transition-colors"
          id="close-achievements-modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center font-bold text-2xl">
            🏆
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              Достижения <span className="text-xs bg-amber-500/20 text-amber-400 border border-amber-500/30 font-mono font-bold px-2 py-0.5 rounded-full">{unlockedCount} / {achievements.length}</span>
            </h3>
            <p className="text-xs text-slate-400">Награды за успехи в мини-играх</p>
          </div>
        </div>

        {/* Achievement Items Grid */}
        <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`p-4 rounded-2xl border flex items-center gap-4 transition-all ${
                ach.unlocked
                  ? 'bg-slate-950/90 border-amber-500/40 text-slate-100'
                  : 'bg-slate-950/40 border-slate-800/80 text-slate-500 opacity-60'
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl font-bold ${
                ach.unlocked ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' : 'bg-slate-900 border border-slate-800 text-slate-600'
              }`}>
                {ach.icon}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold">{ach.title}</h4>
                  {ach.unlocked ? (
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-800 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Получено
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-500 font-bold flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Заблокировано
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{ach.description}</p>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={() => {
            soundFx.playClick();
            onClose();
          }}
          className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-2xl border border-slate-700 transition-colors"
          id="achievements-ok-btn"
        >
          Закрыть
        </button>

      </div>
    </div>
  );
};
