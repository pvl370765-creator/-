import React from 'react';
import { Play, Trophy, Sparkles, Zap, Flame, Award, Gamepad2, ArrowRight } from 'lucide-react';
import { GameId, GameInfo, GameScore } from '../types';
import { soundFx } from '../utils/sound';

interface ArcadeHubProps {
  games: GameInfo[];
  scores: Record<GameId, GameScore>;
  onSelectGame: (gameId: GameId) => void;
  totalScore: number;
}

export const ArcadeHub: React.FC<ArcadeHubProps> = ({
  games,
  scores,
  onSelectGame,
  totalScore
}) => {
  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fadeIn" id="arcade-hub-container">
      
      {/* Hero Banner Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/80 border border-slate-800 p-8 shadow-2xl">
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-xs font-bold inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Лучшая игротека 2026
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-100 tracking-tight leading-tight">
            Сборник легендарных мини-игр
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Погрузитесь в увлекательные головоломки, классическую змейку, угадывание чисел и состязания в крестики-нолики с умным ИИ!
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => {
                soundFx.playClick();
                onSelectGame('block-blast');
              }}
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm rounded-2xl shadow-lg shadow-cyan-500/25 flex items-center gap-2 transition-all cursor-pointer"
              id="hero-play-block-blast"
            >
              <Play className="w-4 h-4 fill-white" /> Играть в Block Blast
            </button>

            <div className="bg-slate-950/80 border border-slate-800 px-4 py-2.5 rounded-2xl flex items-center gap-3">
              <Trophy className="w-5 h-5 text-amber-400" />
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Общие очки</span>
                <span className="text-lg font-black text-slate-100 font-mono">{totalScore}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative Background Elements */}
        <div className="absolute right-[-40px] top-[-40px] w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="absolute right-20 bottom-0 text-9xl opacity-10 select-none pointer-events-none hidden lg:block">
          🎮
        </div>
      </div>

      {/* Game Cards Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-cyan-400" /> Выберите игру ({games.length})
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {games.map((game) => {
            const scoreData = scores[game.id] || { highScore: 0, gamesPlayed: 0 };
            return (
              <div
                key={game.id}
                onClick={() => {
                  soundFx.playClick();
                  onSelectGame(game.id);
                }}
                className="group bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 rounded-3xl p-6 shadow-xl transition-all hover:-translate-y-1 cursor-pointer flex flex-col justify-between space-y-6 relative overflow-hidden"
                id={`game-card-${game.id}`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl font-bold shadow-lg ${game.color}`}>
                        {game.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xl font-bold text-slate-100 group-hover:text-cyan-400 transition-colors">
                            {game.titleRu}
                          </h4>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-950 text-slate-300 border border-slate-800">
                            {game.badge}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{game.description}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer Info */}
                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-4 text-slate-400">
                    <div>
                      <span>Рекорд: </span>
                      <strong className="text-cyan-400 font-mono text-sm">{scoreData.highScore}</strong>
                    </div>
                    <div>
                      <span>Сыграно: </span>
                      <strong className="text-slate-200 font-mono">{scoreData.gamesPlayed}</strong>
                    </div>
                  </div>

                  <div className="px-4 py-2 bg-slate-950 group-hover:bg-cyan-500 group-hover:text-slate-950 text-cyan-400 font-bold rounded-xl border border-slate-800 group-hover:border-cyan-400 flex items-center gap-1.5 transition-all">
                    <span>Запустить</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
