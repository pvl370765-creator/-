import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Navbar } from './components/Navbar';
import { ArcadeHub } from './components/ArcadeHub';
import { BlockBlast } from './components/games/BlockBlast';
import { GuessNumber } from './components/games/GuessNumber';
import { SnakeGame } from './components/games/SnakeGame';
import { TicTacToe } from './components/games/TicTacToe';
import { AchievementsModal } from './components/AchievementsModal';
import { GameId, GameInfo, GameScore, Achievement } from './types';
import { soundFx } from './utils/sound';

const GAMES: GameInfo[] = [
  {
    id: 'block-blast',
    title: 'Block Blast',
    titleRu: 'Блок Бласт',
    description: 'Расставляйте цветные блоки на поле 8x8, очищайте ряды и столбцы и набирайте рекорды!',
    icon: '🧩',
    color: 'bg-indigo-500/20 border border-indigo-500/40 text-indigo-400',
    accentColor: 'indigo',
    badge: 'Головоломка'
  },
  {
    id: 'guess-number',
    title: 'Guess the Number',
    titleRu: 'Угадай число',
    description: 'Логическая игра с подсказками "Больше/Меньше" и индикатором теплоты!',
    icon: '🔢',
    color: 'bg-cyan-500/20 border border-cyan-500/40 text-cyan-400',
    accentColor: 'cyan',
    badge: 'Логика'
  },
  {
    id: 'snake',
    title: 'Classic Snake',
    titleRu: 'Змейка',
    description: 'Легендарная змейка с золотыми яблоками, ускорением и удобным d-pad управлением!',
    icon: '🐍',
    color: 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400',
    accentColor: 'emerald',
    badge: 'Аркада'
  },
  {
    id: 'tic-tac-toe',
    title: 'Tic-Tac-Toe',
    titleRu: 'Крестики-Нолики',
    description: 'Сразитесь с интеллектуальным ИИ (от легкого до непобедимого) или сыграйте с другом!',
    icon: '❌',
    color: 'bg-purple-500/20 border border-purple-500/40 text-purple-400',
    accentColor: 'purple',
    badge: 'Стратегия'
  }
];

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-game',
    title: 'Первые шаги',
    description: 'Сыграйте в любую мини-игру',
    icon: '🎮',
    unlocked: false
  },
  {
    id: 'block-master',
    title: 'Мастер Блоков',
    description: 'Наберите 200+ очков в Блок Бласт',
    icon: '🧩',
    unlocked: false
  },
  {
    id: 'snake-charmer',
    title: 'Длинный хвост',
    description: 'Наберите 100+ очков в Змейке',
    icon: '🐍',
    unlocked: false
  },
  {
    id: 'number-sniper',
    title: 'Числовой Снайпер',
    description: 'Наберите 150+ очков в игре Угадай число',
    icon: '🎯',
    unlocked: false
  },
  {
    id: 'grandmaster',
    title: 'Стратег',
    description: 'Наберите 100+ очков в Крестики-Нолики',
    icon: '🏆',
    unlocked: false
  }
];

export default function App() {
  const [activeGame, setActiveGame] = useState<GameId | 'hub'>('hub');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);

  // Scores state loaded from localStorage
  const [scores, setScores] = useState<Record<GameId, GameScore>>(() => {
    const saved = localStorage.getItem('arcade_hub_scores');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return {
      'block-blast': { gameId: 'block-blast', score: 0, highScore: 0, gamesPlayed: 0, wins: 0, lastPlayedAt: '' },
      'guess-number': { gameId: 'guess-number', score: 0, highScore: 0, gamesPlayed: 0, wins: 0, lastPlayedAt: '' },
      'snake': { gameId: 'snake', score: 0, highScore: 0, gamesPlayed: 0, wins: 0, lastPlayedAt: '' },
      'tic-tac-toe': { gameId: 'tic-tac-toe', score: 0, highScore: 0, gamesPlayed: 0, wins: 0, lastPlayedAt: '' }
    };
  });

  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    const saved = localStorage.getItem('arcade_hub_achievements');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return INITIAL_ACHIEVEMENTS;
  });

  useEffect(() => {
    localStorage.setItem('arcade_hub_scores', JSON.stringify(scores));
  }, [scores]);

  useEffect(() => {
    localStorage.setItem('arcade_hub_achievements', JSON.stringify(achievements));
  }, [achievements]);

  const totalScore = Object.values(scores).reduce((sum, s) => sum + s.highScore, 0);

  const handleUpdateScore = (gameId: GameId, currentScore: number) => {
    setScores(prev => {
      const current = prev[gameId] || { gameId, score: 0, highScore: 0, gamesPlayed: 0, wins: 0, lastPlayedAt: '' };
      const newHighScore = Math.max(current.highScore, currentScore);
      return {
        ...prev,
        [gameId]: {
          ...current,
          score: currentScore,
          highScore: newHighScore,
          lastPlayedAt: new Date().toISOString()
        }
      };
    });

    // Check achievements
    setAchievements(prev => prev.map(ach => {
      if (ach.unlocked) return ach;
      if (ach.id === 'first-game') return { ...ach, unlocked: true };
      if (ach.id === 'block-master' && gameId === 'block-blast' && currentScore >= 200) return { ...ach, unlocked: true };
      if (ach.id === 'snake-charmer' && gameId === 'snake' && currentScore >= 100) return { ...ach, unlocked: true };
      if (ach.id === 'number-sniper' && gameId === 'guess-number' && currentScore >= 150) return { ...ach, unlocked: true };
      if (ach.id === 'grandmaster' && gameId === 'tic-tac-toe' && currentScore >= 100) return { ...ach, unlocked: true };
      return ach;
    }));
  };

  const handleSelectGame = (gameId: GameId) => {
    setActiveGame(gameId);
    setScores(prev => ({
      ...prev,
      [gameId]: {
        ...prev[gameId],
        gamesPlayed: (prev[gameId]?.gamesPlayed || 0) + 1
      }
    }));
  };

  const handleToggleSound = () => {
    const newState = soundFx.toggleSound();
    setSoundEnabled(newState);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-cyan-500 selection:text-slate-950 flex flex-col">
      <Navbar
        activeGame={activeGame}
        setActiveGame={setActiveGame}
        games={GAMES}
        totalScore={totalScore}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenAchievements={() => setIsAchievementsOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 pb-16">
        <AnimatePresence mode="wait">
          {activeGame === 'hub' && (
            <motion.div
              key="hub"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ArcadeHub
                games={GAMES}
                scores={scores}
                onSelectGame={handleSelectGame}
                totalScore={totalScore}
              />
            </motion.div>
          )}

          {activeGame === 'block-blast' && (
            <motion.div
              key="block-blast"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <BlockBlast
                highScore={scores['block-blast']?.highScore || 0}
                onUpdateScore={(s) => handleUpdateScore('block-blast', s)}
              />
            </motion.div>
          )}

          {activeGame === 'guess-number' && (
            <motion.div
              key="guess-number"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <GuessNumber
                highScore={scores['guess-number']?.highScore || 0}
                onUpdateScore={(s) => handleUpdateScore('guess-number', s)}
              />
            </motion.div>
          )}

          {activeGame === 'snake' && (
            <motion.div
              key="snake"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <SnakeGame
                highScore={scores['snake']?.highScore || 0}
                onUpdateScore={(s) => handleUpdateScore('snake', s)}
              />
            </motion.div>
          )}

          {activeGame === 'tic-tac-toe' && (
            <motion.div
              key="tic-tac-toe"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <TicTacToe
                highScore={scores['tic-tac-toe']?.highScore || 0}
                onUpdateScore={(s) => handleUpdateScore('tic-tac-toe', s)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Achievements Modal */}
      <AchievementsModal
        isOpen={isAchievementsOpen}
        onClose={() => setIsAchievementsOpen(false)}
        achievements={achievements}
      />
    </div>
  );
}
