import React, { useState, useEffect } from 'react';
import { RotateCcw, Target, Award, ArrowUp, ArrowDown, HelpCircle, Check, Flame, Snowflake, Sparkles } from 'lucide-react';
import { soundFx } from '../../utils/sound';

interface GuessNumberProps {
  highScore: number;
  onUpdateScore: (score: number) => void;
}

type Difficulty = 'easy' | 'medium' | 'hard';

interface DifficultyConfig {
  max: number;
  maxAttempts: number;
  label: string;
}

const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  easy: { max: 50, maxAttempts: 10, label: 'Легкий (1-50)' },
  medium: { max: 100, maxAttempts: 8, label: 'Средний (1-100)' },
  hard: { max: 500, maxAttempts: 12, label: 'Хардкор (1-500)' }
};

interface HistoryEntry {
  guess: number;
  feedback: 'higher' | 'lower' | 'correct';
  temp: 'hot' | 'warm' | 'cold';
}

export const GuessNumber: React.FC<GuessNumberProps> = ({ highScore, onUpdateScore }) => {
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [targetNumber, setTargetNumber] = useState<number>(1);
  const [userGuess, setUserGuess] = useState<string>('');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [minBound, setMinBound] = useState<number>(1);
  const [maxBound, setMaxBound] = useState<number>(100);
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [lastFeedback, setLastFeedback] = useState<{ text: string; icon: string; color: string } | null>(null);

  const config = DIFFICULTIES[difficulty];

  const startNewGame = (diff: Difficulty = difficulty) => {
    soundFx.playClick();
    const conf = DIFFICULTIES[diff];
    const secret = Math.floor(Math.random() * conf.max) + 1;
    setTargetNumber(secret);
    setUserGuess('');
    setHistory([]);
    setMinBound(1);
    setMaxBound(conf.max);
    setGameStatus('playing');
    setLastFeedback(null);
  };

  useEffect(() => {
    startNewGame(difficulty);
  }, [difficulty]);

  const handleGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(userGuess.trim(), 10);
    if (isNaN(num) || num < 1 || num > config.max || gameStatus !== 'playing') return;

    soundFx.playClick();
    const diffDistance = Math.abs(num - targetNumber);

    let temp: 'hot' | 'warm' | 'cold' = 'cold';
    if (diffDistance <= Math.max(2, Math.round(config.max * 0.05))) {
      temp = 'hot';
    } else if (diffDistance <= Math.max(10, Math.round(config.max * 0.15))) {
      temp = 'warm';
    }

    let feedbackType: 'higher' | 'lower' | 'correct';

    if (num === targetNumber) {
      feedbackType = 'correct';
      soundFx.playWin();
      setGameStatus('won');
      const scoreGained = Math.max(100, (config.maxAttempts - history.length) * 100 + config.max);
      onUpdateScore(scoreGained);
      setLastFeedback({
        text: `🎉 УГАДАНО! Загаданное число: ${targetNumber}`,
        icon: '🎯',
        color: 'text-emerald-400 bg-emerald-950/80 border-emerald-500'
      });
    } else if (num < targetNumber) {
      feedbackType = 'higher';
      setMinBound(prev => Math.max(prev, num + 1));
      setLastFeedback({
        text: `Загаданное число БОЛЬШЕ чем ${num}`,
        icon: '⬆️',
        color: temp === 'hot' ? 'text-amber-400 bg-amber-950/80 border-amber-500' : 'text-cyan-400 bg-cyan-950/80 border-cyan-500'
      });
    } else {
      feedbackType = 'lower';
      setMaxBound(prev => Math.min(prev, num - 1));
      setLastFeedback({
        text: `Загаданное число МЕНЬШЕ чем ${num}`,
        icon: '⬇️',
        color: temp === 'hot' ? 'text-amber-400 bg-amber-950/80 border-amber-500' : 'text-cyan-400 bg-cyan-950/80 border-cyan-500'
      });
    }

    const newHistory: HistoryEntry[] = [{ guess: num, feedback: feedbackType, temp }, ...history];
    setHistory(newHistory);
    setUserGuess('');

    if (num !== targetNumber && newHistory.length >= config.maxAttempts) {
      soundFx.playGameOver();
      setGameStatus('lost');
    }
  };

  const remainingAttempts = config.maxAttempts - history.length;

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-fadeIn" id="guess-number-container">
      
      {/* Header Info */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-2">
          <Target className="w-6 h-6 text-cyan-400" />
          <div>
            <h3 className="font-bold text-slate-100 text-sm">Угадай число</h3>
            <p className="text-[11px] text-slate-400">Найдите загаданное число за минимум попыток</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-right">
            <span className="text-[10px] text-slate-400 block">Рекорд</span>
            <span className="text-sm font-black text-amber-400 font-mono">{highScore}</span>
          </div>
          <button
            onClick={() => startNewGame(difficulty)}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition-colors"
            title="Новая игра"
            id="guess-number-reset-btn"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Difficulty Switcher */}
      <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-950 border border-slate-800 rounded-2xl">
        {(Object.keys(DIFFICULTIES) as Difficulty[]).map((d) => (
          <button
            key={d}
            onClick={() => setDifficulty(d)}
            className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
              difficulty === d
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            {DIFFICULTIES[d].label}
          </button>
        ))}
      </div>

      {/* Range Progress Visual Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
        <div className="flex justify-between items-center text-xs text-slate-400">
          <span>Диапазон: <strong className="text-cyan-400 font-mono">{minBound}</strong> — <strong className="text-cyan-400 font-mono">{maxBound}</strong></span>
          <span>Попыток осталось: <strong className="text-amber-400 font-mono">{remainingAttempts} / {config.maxAttempts}</strong></span>
        </div>

        <div className="relative w-full h-4 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
          <div
            className="absolute top-0 bottom-0 bg-gradient-to-r from-cyan-500 to-blue-600 transition-all duration-300 rounded-full"
            style={{
              left: `${((minBound - 1) / config.max) * 100}%`,
              right: `${100 - (maxBound / config.max) * 100}%`
            }}
          />
        </div>
      </div>

      {/* Interactive Feedback Message */}
      {lastFeedback && (
        <div className={`p-4 rounded-2xl border text-center font-bold text-sm shadow-xl flex items-center justify-center gap-2 animate-fadeIn ${lastFeedback.color}`}>
          <span>{lastFeedback.icon}</span>
          <span>{lastFeedback.text}</span>
        </div>
      )}

      {/* Input Form or Victory/Loss Screen */}
      {gameStatus === 'playing' ? (
        <form onSubmit={handleGuess} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <label className="text-xs font-medium text-slate-300 block text-center">
            Введите ваше число от {minBound} до {maxBound}:
          </label>

          <div className="flex gap-3 max-w-xs mx-auto">
            <input
              type="number"
              min={1}
              max={config.max}
              value={userGuess}
              onChange={(e) => setUserGuess(e.target.value)}
              placeholder="Например: 50"
              autoFocus
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-center text-xl font-bold font-mono text-slate-100 focus:outline-none focus:border-cyan-500"
              id="guess-input-field"
            />
            <button
              type="submit"
              disabled={!userGuess.trim()}
              className="px-5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg shadow-cyan-500/20 transition-all"
              id="submit-guess-btn"
            >
              Проверить
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-4 shadow-2xl animate-scaleIn">
          <div className="text-4xl">{gameStatus === 'won' ? '🎉' : '💀'}</div>
          <h3 className="text-xl font-bold text-slate-100">
            {gameStatus === 'won' ? 'ПОБЕДА! ВЫ УГАДАЛИ ЧИСЛО!' : 'ПОПЫТКИ ЗАКОНЧИЛИСЬ'}
          </h3>
          <p className="text-xs text-slate-400">
            Загаданное число было: <strong className="text-cyan-400 font-mono text-base">{targetNumber}</strong>
          </p>

          <button
            onClick={() => startNewGame(difficulty)}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 text-white font-bold text-sm rounded-xl shadow-lg transition-all"
            id="guess-play-again-btn"
          >
            Сыграть еще раз
          </button>
        </div>
      )}

      {/* Attempts History */}
      {history.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
          <h4 className="text-xs font-bold text-slate-300">История попыток ({history.length}):</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
            {history.map((h, idx) => (
              <div
                key={idx}
                className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between text-xs"
              >
                <span className="font-mono font-bold text-slate-200">#{history.length - idx}: {h.guess}</span>
                <span className="flex items-center gap-1">
                  {h.temp === 'hot' && <Flame className="w-3.5 h-3.5 text-amber-500" title="Горячо!" />}
                  {h.feedback === 'higher' ? (
                    <ArrowUp className="w-3.5 h-3.5 text-cyan-400" />
                  ) : h.feedback === 'lower' ? (
                    <ArrowDown className="w-3.5 h-3.5 text-purple-400" />
                  ) : (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
