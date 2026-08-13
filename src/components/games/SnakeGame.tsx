import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RotateCcw, Play, Pause, Award, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Zap, Trophy, Shield } from 'lucide-react';
import { soundFx } from '../../utils/sound';

const GRID_SIZE = 20;
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type Position = { x: number; y: number };

interface SnakeGameProps {
  highScore: number;
  onUpdateScore: (score: number) => void;
}

export const SnakeGame: React.FC<SnakeGameProps> = ({ highScore, onUpdateScore }) => {
  const [snake, setSnake] = useState<Position[]>([
    { x: 10, y: 10 },
    { x: 10, y: 11 },
    { x: 10, y: 12 }
  ]);
  const [direction, setDirection] = useState<Direction>('UP');
  const [food, setFood] = useState<Position>({ x: 5, y: 5 });
  const [bonusFood, setBonusFood] = useState<(Position & { timer: number }) | null>(null);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [speed, setSpeed] = useState(110); // ms per tick

  const nextDirectionRef = useRef<Direction>('UP');

  const generateRandomFood = useCallback((currentSnake: Position[]): Position => {
    while (true) {
      const rx = Math.floor(Math.random() * GRID_SIZE);
      const ry = Math.floor(Math.random() * GRID_SIZE);
      const inSnake = currentSnake.some(s => s.x === rx && s.y === ry);
      if (!inSnake) return { x: rx, y: ry };
    }
  }, []);

  const resetGame = () => {
    soundFx.playClick();
    const initialSnake = [
      { x: 10, y: 10 },
      { x: 10, y: 11 },
      { x: 10, y: 12 }
    ];
    setSnake(initialSnake);
    setDirection('UP');
    nextDirectionRef.current = 'UP';
    setFood(generateRandomFood(initialSnake));
    setBonusFood(null);
    setScore(0);
    setSpeed(110);
    setGameOver(false);
    setIsPlaying(true);
  };

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (['ArrowUp', 'KeyW'].includes(e.code) && direction !== 'DOWN') {
      nextDirectionRef.current = 'UP';
    } else if (['ArrowDown', 'KeyS'].includes(e.code) && direction !== 'UP') {
      nextDirectionRef.current = 'DOWN';
    } else if (['ArrowLeft', 'KeyA'].includes(e.code) && direction !== 'RIGHT') {
      nextDirectionRef.current = 'LEFT';
    } else if (['ArrowRight', 'KeyD'].includes(e.code) && direction !== 'LEFT') {
      nextDirectionRef.current = 'RIGHT';
    } else if (e.code === 'Space') {
      setIsPlaying(prev => !prev);
    }
  }, [direction]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  // Main Game Loop
  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const timer = setTimeout(() => {
      setDirection(nextDirectionRef.current);
      const currentDir = nextDirectionRef.current;

      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };

        if (currentDir === 'UP') head.y -= 1;
        if (currentDir === 'DOWN') head.y += 1;
        if (currentDir === 'LEFT') head.x -= 1;
        if (currentDir === 'RIGHT') head.x += 1;

        // Wall collision check
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
          soundFx.playGameOver();
          setGameOver(true);
          setIsPlaying(false);
          return prevSnake;
        }

        // Self collision check
        if (prevSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
          soundFx.playGameOver();
          setGameOver(true);
          setIsPlaying(false);
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Eat regular food check
        if (head.x === food.x && head.y === food.y) {
          soundFx.playEatFood();
          const gained = 10;
          setScore(s => {
            const ns = s + gained;
            onUpdateScore(ns);
            return ns;
          });
          setFood(generateRandomFood(newSnake));

          // Speed increase slightly
          setSpeed(sp => Math.max(50, sp - 1.5));

          // 25% chance to spawn golden apple
          if (!bonusFood && Math.random() < 0.25) {
            const bPos = generateRandomFood(newSnake);
            setBonusFood({ ...bPos, timer: 15 });
          }
        } else {
          newSnake.pop(); // remove tail
        }

        // Eat bonus golden apple check
        if (bonusFood && head.x === bonusFood.x && head.y === bonusFood.y) {
          soundFx.playWin();
          const gained = 50;
          setScore(s => {
            const ns = s + gained;
            onUpdateScore(ns);
            return ns;
          });
          setBonusFood(null);
        }

        return newSnake;
      });

      // Handle bonus food timeout
      setBonusFood(prev => {
        if (!prev) return null;
        if (prev.timer <= 1) return null;
        return { ...prev, timer: prev.timer - 1 };
      });

    }, speed);

    return () => clearTimeout(timer);
  }, [isPlaying, gameOver, food, bonusFood, speed, generateRandomFood, onUpdateScore]);

  const changeDirection = (dir: Direction) => {
    soundFx.playClick();
    if (dir === 'UP' && direction !== 'DOWN') nextDirectionRef.current = 'UP';
    if (dir === 'DOWN' && direction !== 'UP') nextDirectionRef.current = 'DOWN';
    if (dir === 'LEFT' && direction !== 'RIGHT') nextDirectionRef.current = 'LEFT';
    if (dir === 'RIGHT' && direction !== 'LEFT') nextDirectionRef.current = 'RIGHT';
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-fadeIn" id="snake-game-container">
      
      {/* Header Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-4">
          <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 block font-medium">Счет</span>
            <span className="text-2xl font-black text-emerald-400 font-mono">{score}</span>
          </div>
          <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 block font-medium">Длина</span>
            <span className="text-2xl font-black text-cyan-400 font-mono">{snake.length}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-right">
            <span className="text-[10px] text-slate-400 block">Рекорд</span>
            <span className="text-sm font-black text-amber-400 font-mono">{highScore}</span>
          </div>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            disabled={gameOver}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition-colors disabled:opacity-50"
            id="snake-toggle-play-btn"
          >
            {isPlaying ? <Pause className="w-5 h-5 text-amber-400" /> : <Play className="w-5 h-5 text-emerald-400" />}
          </button>

          <button
            onClick={resetGame}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition-colors"
            title="Перезапустить"
            id="snake-reset-btn"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 20x20 Snake Game Canvas */}
      <div className="bg-slate-900/90 border-2 border-slate-800 p-3 sm:p-4 rounded-3xl shadow-2xl relative">
        
        <div
          className="grid gap-0.5 aspect-square max-w-md mx-auto bg-slate-950 rounded-2xl p-2 border border-slate-800 overflow-hidden"
          style={{
            gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
            const x = idx % GRID_SIZE;
            const y = Math.floor(idx / GRID_SIZE);

            const isHead = snake[0].x === x && snake[0].y === y;
            const isBody = !isHead && snake.some(s => s.x === x && s.y === y);
            const isFood = food.x === x && food.y === y;
            const isGoldenFood = bonusFood && bonusFood.x === x && bonusFood.y === y;

            return (
              <div
                key={idx}
                className={`rounded-sm transition-all aspect-square flex items-center justify-center ${
                  isHead
                    ? 'bg-emerald-400 shadow-md shadow-emerald-500/50 rounded-md z-10'
                    : isBody
                    ? 'bg-emerald-600/90 rounded-sm'
                    : isFood
                    ? 'bg-red-500 rounded-full animate-pulse shadow-md shadow-red-500/40'
                    : isGoldenFood
                    ? 'bg-amber-400 rounded-full animate-bounce shadow-md shadow-amber-400/60'
                    : 'bg-slate-900/30'
                }`}
              />
            );
          })}
        </div>

        {/* Start / Game Over Overlay */}
        {(!isPlaying || gameOver) && (
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm rounded-3xl flex flex-col items-center justify-center p-6 text-center space-y-4 animate-scaleIn z-20">
            <div className="text-4xl">{gameOver ? '💀' : '🐍'}</div>
            <h3 className="text-2xl font-black text-slate-100">
              {gameOver ? 'ИГРА ОКОНЧАНА' : 'ЗМЕЙКА КЛАССИЧЕСКАЯ'}
            </h3>
            <p className="text-xs text-slate-400 max-w-xs">
              Управляйте стрелками клавиатуры или кнопками на экране. Собирайте яблоки и избегайте столкновений со стенами!
            </p>

            <button
              onClick={resetGame}
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-sm rounded-2xl shadow-lg shadow-emerald-500/25 flex items-center gap-2 transition-all cursor-pointer"
              id="snake-start-btn"
            >
              <Play className="w-4 h-4 fill-white" /> {gameOver ? 'Играть снова' : 'Начать игру'}
            </button>
          </div>
        )}

      </div>

      {/* Mobile Touch / On-screen D-Pad Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl max-w-xs mx-auto space-y-2">
        <span className="text-[11px] text-slate-400 block text-center font-medium">Управление касанием / Джойстик:</span>
        <div className="grid grid-cols-3 gap-2 w-36 mx-auto">
          <div />
          <button
            onClick={() => changeDirection('UP')}
            className="p-3 bg-slate-800 hover:bg-slate-700 active:bg-emerald-600 text-slate-200 rounded-xl border border-slate-700 flex items-center justify-center shadow"
            id="dpad-up"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <div />

          <button
            onClick={() => changeDirection('LEFT')}
            className="p-3 bg-slate-800 hover:bg-slate-700 active:bg-emerald-600 text-slate-200 rounded-xl border border-slate-700 flex items-center justify-center shadow"
            id="dpad-left"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-center font-mono text-xs text-slate-500">
            🐍
          </div>
          <button
            onClick={() => changeDirection('RIGHT')}
            className="p-3 bg-slate-800 hover:bg-slate-700 active:bg-emerald-600 text-slate-200 rounded-xl border border-slate-700 flex items-center justify-center shadow"
            id="dpad-right"
          >
            <ArrowRight className="w-5 h-5" />
          </button>

          <div />
          <button
            onClick={() => changeDirection('DOWN')}
            className="p-3 bg-slate-800 hover:bg-slate-700 active:bg-emerald-600 text-slate-200 rounded-xl border border-slate-700 flex items-center justify-center shadow"
            id="dpad-down"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <div />
        </div>
      </div>

    </div>
  );
};
