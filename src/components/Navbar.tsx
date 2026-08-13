import React from 'react';
import { Gamepad2, Volume2, VolumeX, Trophy, Award, Sparkles, Grid, Hash, Flame, CircleDot } from 'lucide-react';
import { GameId, GameInfo } from '../types';
import { soundFx } from '../utils/sound';

interface NavbarProps {
  activeGame: GameId | 'hub';
  setActiveGame: (game: GameId | 'hub') => void;
  games: GameInfo[];
  totalScore: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenAchievements: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeGame,
  setActiveGame,
  games,
  totalScore,
  soundEnabled,
  onToggleSound,
  onOpenAchievements
}) => {
  return (
    <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        
        {/* Brand Logo */}
        <div
          onClick={() => {
            soundFx.playClick();
            setActiveGame('hub');
          }}
          className="flex items-center gap-2.5 cursor-pointer group"
          id="brand-logo-btn"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 p-0.5 shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-cyan-400">
              <Gamepad2 className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h1 className="font-black text-slate-100 text-base leading-none tracking-tight flex items-center gap-1.5">
              Arcade Hub <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 uppercase">4 в 1</span>
            </h1>
            <p className="text-[11px] text-slate-400">Сборник мини-игр</p>
          </div>
        </div>

        {/* Quick Nav Game Tabs */}
        <nav className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-2xl overflow-x-auto no-scrollbar max-w-full">
          <button
            onClick={() => {
              soundFx.playClick();
              setActiveGame('hub');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeGame === 'hub'
                ? 'bg-slate-800 text-slate-100 shadow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-950/60'
            }`}
            id="nav-hub-tab"
          >
            <Grid className="w-3.5 h-3.5 text-cyan-400" /> Главная
          </button>

          {games.map((g) => (
            <button
              key={g.id}
              onClick={() => {
                soundFx.playClick();
                setActiveGame(g.id);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeGame === g.id
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-950/60'
              }`}
              id={`nav-tab-${g.id}`}
            >
              <span>{g.icon}</span>
              <span>{g.titleRu}</span>
            </button>
          ))}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Achievements Launcher */}
          <button
            onClick={onOpenAchievements}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-bold text-amber-400 flex items-center gap-1.5 shadow transition-colors cursor-pointer"
            id="open-achievements-btn"
          >
            <Trophy className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Достижения</span>
          </button>

          {/* Mute/Sound Toggle */}
          <button
            onClick={onToggleSound}
            className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-300 transition-colors cursor-pointer"
            title={soundEnabled ? 'Выключить звук' : 'Включить звук'}
            id="toggle-sound-btn"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-cyan-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" />
            )}
          </button>

          {/* Total Score Badge */}
          <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs font-mono font-black text-slate-100">{totalScore}</span>
          </div>
        </div>

      </div>
    </header>
  );
};
