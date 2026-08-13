import React, { useState, useEffect } from 'react';
import { RotateCcw, Users, Cpu, Trophy, Sparkles, Check, RefreshCw } from 'lucide-react';
import { soundFx } from '../../utils/sound';

type Player = 'X' | 'O';
type CellValue = Player | null;
type Mode = 'ai-easy' | 'ai-medium' | 'ai-hard' | 'pvp';

interface TicTacToeProps {
  highScore: number;
  onUpdateScore: (score: number) => void;
}

const WINNING_COMBOS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

export const TicTacToe: React.FC<TicTacToeProps> = ({ highScore, onUpdateScore }) => {
  const [board, setBoard] = useState<CellValue[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<Player>('X');
  const [mode, setMode] = useState<Mode>('ai-medium');
  const [userSide, setUserSide] = useState<Player>('X');
  const [winner, setWinner] = useState<Player | 'draw' | null>(null);
  const [winningCombo, setWinningCombo] = useState<number[] | null>(null);

  const [stats, setStats] = useState({ xWins: 0, oWins: 0, draws: 0 });

  const checkWinner = (currentBoard: CellValue[]): { winner: Player | 'draw' | null; combo: number[] | null } => {
    for (const combo of WINNING_COMBOS) {
      const [a, b, c] = combo;
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return { winner: currentBoard[a], combo };
      }
    }
    if (currentBoard.every(cell => cell !== null)) {
      return { winner: 'draw', combo: null };
    }
    return { winner: null, combo: null };
  };

  const resetGame = () => {
    soundFx.playClick();
    setBoard(Array(9).fill(null));
    setTurn('X');
    setWinner(null);
    setWinningCombo(null);
  };

  // Minimax Algorithm for Unbeatable AI ('ai-hard')
  const minimax = (tempBoard: CellValue[], depth: number, isMax: boolean, aiPlayer: Player): number => {
    const huPlayer: Player = aiPlayer === 'X' ? 'O' : 'X';
    const { winner: resWinner } = checkWinner(tempBoard);

    if (resWinner === aiPlayer) return 10 - depth;
    if (resWinner === huPlayer) return depth - 10;
    if (resWinner === 'draw') return 0;

    if (isMax) {
      let bestScore = -1000;
      for (let i = 0; i < 9; i++) {
        if (tempBoard[i] === null) {
          tempBoard[i] = aiPlayer;
          const score = minimax(tempBoard, depth + 1, false, aiPlayer);
          tempBoard[i] = null;
          bestScore = Math.max(bestScore, score);
        }
      }
      return bestScore;
    } else {
      let bestScore = 1000;
      for (let i = 0; i < 9; i++) {
        if (tempBoard[i] === null) {
          tempBoard[i] = huPlayer;
          const score = minimax(tempBoard, depth + 1, true, aiPlayer);
          tempBoard[i] = null;
          bestScore = Math.min(bestScore, score);
        }
      }
      return bestScore;
    }
  };

  const getBestMove = (tempBoard: CellValue[], aiPlayer: Player): number => {
    let bestScore = -1000;
    let move = -1;

    for (let i = 0; i < 9; i++) {
      if (tempBoard[i] === null) {
        tempBoard[i] = aiPlayer;
        const score = minimax(tempBoard, 0, false, aiPlayer);
        tempBoard[i] = null;
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  };

  // AI turn logic
  useEffect(() => {
    if (mode === 'pvp' || winner !== null) return;

    const aiSide: Player = userSide === 'X' ? 'O' : 'X';
    if (turn !== aiSide) return;

    const timer = setTimeout(() => {
      const availableMoves = board
        .map((cell, idx) => (cell === null ? idx : null))
        .filter((idx): idx is number => idx !== null);

      if (availableMoves.length === 0) return;

      let moveIndex = -1;

      if (mode === 'ai-easy') {
        moveIndex = availableMoves[Math.floor(Math.random() * availableMoves.length)];
      } else if (mode === 'ai-medium') {
        // 50% minimax, 50% random
        if (Math.random() < 0.5) {
          moveIndex = getBestMove([...board], aiSide);
        } else {
          moveIndex = availableMoves[Math.floor(Math.random() * availableMoves.length)];
        }
      } else {
        // Unbeatable Minimax
        moveIndex = getBestMove([...board], aiSide);
      }

      if (moveIndex !== -1 && moveIndex < 9) {
        makeMove(moveIndex, aiSide);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [board, turn, mode, userSide, winner]);

  const makeMove = (index: number, player: Player) => {
    if (board[index] !== null || winner !== null) return;

    soundFx.playBlockPlace();

    const newBoard = [...board];
    newBoard[index] = player;
    setBoard(newBoard);

    const result = checkWinner(newBoard);

    if (result.winner) {
      setWinner(result.winner);
      setWinningCombo(result.combo);

      if (result.winner === 'draw') {
        soundFx.playGameOver();
        setStats(s => ({ ...s, draws: s.draws + 1 }));
      } else {
        soundFx.playWin();
        if (result.winner === 'X') {
          setStats(s => ({ ...s, xWins: s.xWins + 1 }));
        } else {
          setStats(s => ({ ...s, oWins: s.oWins + 1 }));
        }

        if (mode.startsWith('ai') && result.winner === userSide) {
          const scoreGained = mode === 'ai-hard' ? 100 : mode === 'ai-medium' ? 50 : 25;
          onUpdateScore(scoreGained);
        }
      }
    } else {
      setTurn(player === 'X' ? 'O' : 'X');
    }
  };

  const handleCellClick = (index: number) => {
    if (winner !== null || board[index] !== null) return;
    if (mode !== 'pvp' && turn !== userSide) return;
    makeMove(index, turn);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-fadeIn" id="tic-tac-toe-container">
      
      {/* Header Info */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-400 flex items-center justify-center font-bold text-lg">
            ❌⭕
          </div>
          <div>
            <h3 className="font-bold text-slate-100 text-sm">Крестики-Нолики</h3>
            <p className="text-[11px] text-slate-400">Игра против ИИ или вдвоем</p>
          </div>
        </div>

        <button
          onClick={resetGame}
          className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition-colors"
          title="Сбросить поле"
          id="ttt-reset-btn"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </div>

      {/* Mode & Side Selectors */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: 'ai-easy', label: '🤖 Легкий ИИ' },
            { id: 'ai-medium', label: '⚡ Средний ИИ' },
            { id: 'ai-hard', label: '🧠 Непобедимый' },
            { id: 'pvp', label: '👥 Вдвоем' }
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => {
                soundFx.playClick();
                setMode(m.id as Mode);
                resetGame();
              }}
              className={`py-2 px-2.5 rounded-xl text-xs font-semibold transition-all ${
                mode === m.id
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20'
                  : 'bg-slate-950 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {mode !== 'pvp' && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
            <span className="text-slate-400">Ваша сторона:</span>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setUserSide('X');
                  resetGame();
                }}
                className={`px-3 py-1 rounded-lg font-bold ${
                  userSide === 'X' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500' : 'bg-slate-950 text-slate-500'
                }`}
              >
                ❌ Играть за X
              </button>
              <button
                onClick={() => {
                  setUserSide('O');
                  resetGame();
                }}
                className={`px-3 py-1 rounded-lg font-bold ${
                  userSide === 'O' ? 'bg-pink-500/20 text-pink-400 border border-pink-500' : 'bg-slate-950 text-slate-500'
                }`}
              >
                ⭕ Играть за O
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Stats Counter Bar */}
      <div className="grid grid-cols-3 gap-3 text-center text-xs">
        <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl">
          <span className="text-cyan-400 font-bold block text-sm">Победы X</span>
          <span className="font-mono text-lg font-black text-slate-100">{stats.xWins}</span>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl">
          <span className="text-slate-400 font-bold block text-sm">Ничьи</span>
          <span className="font-mono text-lg font-black text-slate-100">{stats.draws}</span>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl">
          <span className="text-pink-400 font-bold block text-sm">Победы O</span>
          <span className="font-mono text-lg font-black text-slate-100">{stats.oWins}</span>
        </div>
      </div>

      {/* 3x3 Tic-Tac-Toe Grid */}
      <div className="bg-slate-900/90 border-2 border-slate-800 p-4 rounded-3xl shadow-2xl relative">
        <div className="grid grid-cols-3 gap-3 aspect-square max-w-xs mx-auto">
          {board.map((cell, idx) => {
            const isWinningCell = winningCombo?.includes(idx);
            return (
              <button
                key={idx}
                onClick={() => handleCellClick(idx)}
                disabled={cell !== null || winner !== null}
                className={`rounded-2xl border-2 aspect-square flex items-center justify-center text-4xl sm:text-5xl font-black font-mono transition-all cursor-pointer ${
                  isWinningCell
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300 animate-bounce scale-105 shadow-lg shadow-amber-500/30'
                    : cell === 'X'
                    ? 'bg-slate-950 border-cyan-500/60 text-cyan-400'
                    : cell === 'O'
                    ? 'bg-slate-950 border-pink-500/60 text-pink-400'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-600 hover:bg-slate-900'
                }`}
              >
                {cell === 'X' ? '❌' : cell === 'O' ? '⭕' : ''}
              </button>
            );
          })}
        </div>

        {/* Winner Banner */}
        {winner && (
          <div className="mt-6 bg-slate-950 border border-slate-800 rounded-2xl p-4 text-center space-y-3 animate-scaleIn">
            <h4 className="text-lg font-black text-slate-100">
              {winner === 'draw'
                ? '🤝 НИЧЬЯ!'
                : `🏆 ПОБЕДИТЕЛЬ: ${winner === 'X' ? '❌ Х' : '⭕ О'}`}
            </h4>
            <button
              onClick={resetGame}
              className="px-6 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
              id="ttt-play-again-btn"
            >
              Сыграть еще раз
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
