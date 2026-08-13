import React, { useState, useEffect } from 'react';
import { RotateCcw, Award, Zap, HelpCircle, Trophy, Sparkles } from 'lucide-react';
import { soundFx } from '../../utils/sound';

const GRID_SIZE = 8;

interface BlockPiece {
  id: string;
  matrix: number[][];
  color: string;
  bgColor: string;
  borderColor: string;
}

const BLOCK_SHAPES: Omit<BlockPiece, 'id'>[] = [
  { matrix: [[1]], color: 'bg-indigo-500', bgColor: '#6366f1', borderColor: '#4f46e5' },
  { matrix: [[1, 1]], color: 'bg-cyan-500', bgColor: '#06b6d4', borderColor: '#0891b2' },
  { matrix: [[1], [1]], color: 'bg-cyan-500', bgColor: '#06b6d4', borderColor: '#0891b2' },
  { matrix: [[1, 1, 1]], color: 'bg-amber-500', bgColor: '#f59e0b', borderColor: '#d97706' },
  { matrix: [[1], [1], [1]], color: 'bg-amber-500', bgColor: '#f59e0b', borderColor: '#d97706' },
  { matrix: [[1, 1, 1, 1]], color: 'bg-emerald-500', bgColor: '#10b981', borderColor: '#059669' },
  { matrix: [[1], [1], [1], [1]], color: 'bg-emerald-500', bgColor: '#10b981', borderColor: '#059669' },
  { matrix: [[1, 1], [1, 1]], color: 'bg-purple-500', bgColor: '#a855f7', borderColor: '#9333ea' },
  { matrix: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], color: 'bg-pink-500', bgColor: '#ec4899', borderColor: '#db2777' },
  { matrix: [[1, 0], [1, 0], [1, 1]], color: 'bg-rose-500', bgColor: '#f43f5e', borderColor: '#e11d48' },
  { matrix: [[1, 1, 1], [0, 1, 0]], color: 'bg-blue-500', bgColor: '#3b82f6', borderColor: '#2563eb' },
  { matrix: [[0, 1, 0], [1, 1, 1]], color: 'bg-blue-500', bgColor: '#3b82f6', borderColor: '#2563eb' },
  { matrix: [[1, 1], [0, 1]], color: 'bg-orange-500', bgColor: '#f97316', borderColor: '#ea580c' },
];

function getRandomPieces(): BlockPiece[] {
  const pieces: BlockPiece[] = [];
  for (let i = 0; i < 3; i++) {
    const randomTemplate = BLOCK_SHAPES[Math.floor(Math.random() * BLOCK_SHAPES.length)];
    pieces.push({
      ...randomTemplate,
      id: `piece-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 4)}`
    });
  }
  return pieces;
}

interface BlockBlastProps {
  highScore: number;
  onUpdateScore: (score: number) => void;
}

export const BlockBlast: React.FC<BlockBlastProps> = ({ highScore, onUpdateScore }) => {
  const [grid, setGrid] = useState<string[][]>(() =>
    Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(''))
  );
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [availablePieces, setAvailablePieces] = useState<BlockPiece[]>(() => getRandomPieces());
  const [selectedPieceIndex, setSelectedPieceIndex] = useState<number | null>(null);
  const [hoverPos, setHoverPos] = useState<{ r: number; c: number } | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [clearedLinesNotice, setClearedLinesNotice] = useState<string | null>(null);

  // Check if piece fits at r,c
  const canPlacePiece = (board: string[][], piece: BlockPiece, r: number, c: number): boolean => {
    const rows = piece.matrix.length;
    const cols = piece.matrix[0].length;

    for (let pr = 0; pr < rows; pr++) {
      for (let pc = 0; pc < cols; pc++) {
        if (piece.matrix[pr][pc] === 1) {
          const gr = r + pr;
          const gc = c + pc;
          if (gr < 0 || gr >= GRID_SIZE || gc < 0 || gc >= GRID_SIZE) {
            return false;
          }
          if (board[gr][gc] !== '') {
            return false;
          }
        }
      }
    }
    return true;
  };

  // Check if any piece can be placed anywhere
  const checkGameOver = (board: string[][], pieces: BlockPiece[]) => {
    for (const piece of pieces) {
      if (!piece) continue;
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          if (canPlacePiece(board, piece, r, c)) {
            return false; // at least one move possible
          }
        }
      }
    }
    return pieces.length > 0; // if pieces remaining and none can fit, game over
  };

  const placePiece = (r: number, c: number, pieceIndex: number) => {
    const piece = availablePieces[pieceIndex];
    if (!piece) return;

    if (!canPlacePiece(grid, piece, r, c)) {
      return;
    }

    soundFx.playBlockPlace();

    // Create new grid
    const newGrid = grid.map(row => [...row]);
    let placedCellsCount = 0;

    for (let pr = 0; pr < piece.matrix.length; pr++) {
      for (let pc = 0; pc < piece.matrix[0].length; pc++) {
        if (piece.matrix[pr][pc] === 1) {
          newGrid[r + pr][c + pc] = piece.bgColor;
          placedCellsCount++;
        }
      }
    }

    // Check rows and columns to clear
    const fullRows: number[] = [];
    const fullCols: number[] = [];

    for (let row = 0; row < GRID_SIZE; row++) {
      if (newGrid[row].every(cell => cell !== '')) {
        fullRows.push(row);
      }
    }

    for (let col = 0; col < GRID_SIZE; col++) {
      let isFull = true;
      for (let row = 0; row < GRID_SIZE; row++) {
        if (newGrid[row][col] === '') {
          isFull = false;
          break;
        }
      }
      if (isFull) fullCols.push(col);
    }

    // Clear cells
    const totalLines = fullRows.length + fullCols.length;
    if (totalLines > 0) {
      soundFx.playClearLine();
      fullRows.forEach(row => {
        for (let col = 0; col < GRID_SIZE; col++) {
          newGrid[row][col] = '';
        }
      });
      fullCols.forEach(col => {
        for (let row = 0; row < GRID_SIZE; row++) {
          newGrid[row][col] = '';
        }
      });

      const newCombo = combo + 1;
      setCombo(newCombo);
      const points = totalLines * 10 * newCombo + placedCellsCount * 2;
      const newScore = score + points;
      setScore(newScore);
      onUpdateScore(newScore);

      setClearedLinesNotice(`${totalLines > 1 ? '🔥 СУПЕР КОМБО!' : '✨ ЛИНИЯ ОЧИЩЕНА!'} +${points}`);
      setTimeout(() => setClearedLinesNotice(null), 1500);
    } else {
      setCombo(0);
      const newScore = score + placedCellsCount * 2;
      setScore(newScore);
      onUpdateScore(newScore);
    }

    // Update remaining pieces
    const remaining = availablePieces.filter((_, idx) => idx !== pieceIndex);
    let updatedPieces = remaining;

    if (remaining.length === 0) {
      updatedPieces = getRandomPieces();
    }

    setGrid(newGrid);
    setAvailablePieces(updatedPieces);
    setSelectedPieceIndex(null);
    setHoverPos(null);

    if (checkGameOver(newGrid, updatedPieces)) {
      soundFx.playGameOver();
      setGameOver(true);
    }
  };

  const handleCellClick = (r: number, c: number) => {
    if (gameOver) return;
    if (selectedPieceIndex === null) return;
    placePiece(r, c, selectedPieceIndex);
  };

  const resetGame = () => {
    soundFx.playClick();
    setGrid(Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill('')));
    setScore(0);
    setCombo(0);
    const newPieces = getRandomPieces();
    setAvailablePieces(newPieces);
    setSelectedPieceIndex(null);
    setHoverPos(null);
    setGameOver(false);
    setClearedLinesNotice(null);
  };

  // Preview overlay calculation
  const getPreviewGrid = () => {
    if (selectedPieceIndex === null || !hoverPos) return null;
    const piece = availablePieces[selectedPieceIndex];
    if (!piece) return null;

    const isValid = canPlacePiece(grid, piece, hoverPos.r, hoverPos.c);
    return { piece, isValid };
  };

  const previewInfo = getPreviewGrid();

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn" id="block-blast-game-container">
      
      {/* Header Info Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-4">
          <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium block">Счет</span>
            <span className="text-2xl font-black text-amber-400 font-mono">{score}</span>
          </div>
          <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium block">Рекорд</span>
            <span className="text-2xl font-black text-cyan-400 font-mono">{highScore}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {combo > 1 && (
            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 text-xs font-bold animate-pulse flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" /> Комбо x{combo}
            </span>
          )}

          <button
            onClick={resetGame}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition-colors"
            title="Перезапустить игру"
            id="block-blast-reset-btn"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Combo / Line Clear Floating Alert */}
      {clearedLinesNotice && (
        <div className="text-center py-2 bg-gradient-to-r from-amber-500/20 via-cyan-500/20 to-purple-500/20 border border-cyan-500/40 rounded-xl text-cyan-300 font-bold text-sm animate-bounce shadow-lg">
          {clearedLinesNotice}
        </div>
      )}

      {/* Main 8x8 Grid Canvas */}
      <div className="bg-slate-900/90 border-2 border-slate-800 p-3 sm:p-4 rounded-3xl shadow-2xl relative">
        
        <div className="grid grid-cols-8 gap-1.5 sm:gap-2 aspect-square max-w-md mx-auto">
          {grid.map((row, r) =>
            row.map((cellBg, c) => {
              let isPreviewCell = false;
              let isPreviewValid = false;
              let previewColor = '';

              if (previewInfo && selectedPieceIndex !== null && hoverPos) {
                const piece = previewInfo.piece;
                const pr = r - hoverPos.r;
                const pc = c - hoverPos.c;
                if (
                  pr >= 0 &&
                  pr < piece.matrix.length &&
                  pc >= 0 &&
                  pc < piece.matrix[0].length &&
                  piece.matrix[pr][pc] === 1
                ) {
                  isPreviewCell = true;
                  isPreviewValid = previewInfo.isValid;
                  previewColor = piece.bgColor;
                }
              }

              return (
                <div
                  key={`${r}-${c}`}
                  onClick={() => handleCellClick(r, c)}
                  onMouseEnter={() => setHoverPos({ r, c })}
                  className={`rounded-lg sm:rounded-xl border transition-all aspect-square flex items-center justify-center cursor-pointer relative overflow-hidden ${
                    cellBg
                      ? 'border-white/20 shadow-inner'
                      : isPreviewCell
                      ? isPreviewValid
                        ? 'border-emerald-400 opacity-80 scale-95'
                        : 'border-red-500 bg-red-500/30'
                      : 'bg-slate-950/80 border-slate-800/80 hover:border-slate-700'
                  }`}
                  style={{
                    backgroundColor: cellBg ? cellBg : isPreviewCell && isPreviewValid ? previewColor : undefined
                  }}
                >
                  {cellBg && (
                    <div className="w-full h-full bg-white/10 rounded-lg inset-0 absolute pointer-events-none" />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Game Over Modal Overlay */}
        {gameOver && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center p-6 text-center space-y-4 animate-scaleIn z-20">
            <div className="w-16 h-16 rounded-full bg-red-500/20 text-red-400 border border-red-500/40 flex items-center justify-center font-bold text-2xl">
              💥
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-100">ИГРА ОКОНЧАНА</h3>
              <p className="text-xs text-slate-400 mt-1">
                На поле больше нет места для оставшихся фигур!
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl w-full max-w-xs space-y-2">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Итоговый счет:</span>
                <span className="font-mono font-bold text-amber-400 text-sm">{score}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>Лучший результат:</span>
                <span className="font-mono font-bold text-cyan-400 text-sm">{highScore}</span>
              </div>
            </div>

            <button
              onClick={resetGame}
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm rounded-2xl shadow-lg shadow-cyan-500/25 flex items-center gap-2 transition-all cursor-pointer"
              id="block-blast-play-again-btn"
            >
              <RotateCcw className="w-4 h-4" /> Играть снова
            </button>
          </div>
        )}

      </div>

      {/* Available Block Pieces Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
          <span className="flex items-center gap-1.5 text-slate-200">
            <Sparkles className="w-4 h-4 text-cyan-400" /> Выберите фигуру и нажмите на поле:
          </span>
          {selectedPieceIndex !== null && (
            <span className="text-cyan-400">Фигура #{selectedPieceIndex + 1} выбрана</span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 min-h-[110px]">
          {availablePieces.map((piece, idx) => {
            const isSelected = selectedPieceIndex === idx;
            return (
              <div
                key={piece.id}
                onClick={() => {
                  soundFx.playClick();
                  setSelectedPieceIndex(isSelected ? null : idx);
                }}
                className={`p-3 rounded-2xl border flex items-center justify-center cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-slate-800 border-cyan-400 ring-2 ring-cyan-500/40 scale-105 shadow-lg'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                }`}
              >
                <div
                  className="grid gap-1"
                  style={{
                    gridTemplateRows: `repeat(${piece.matrix.length}, minmax(0, 1fr))`,
                    gridTemplateColumns: `repeat(${piece.matrix[0].length}, minmax(0, 1fr))`
                  }}
                >
                  {piece.matrix.map((row, pr) =>
                    row.map((cell, pc) => (
                      <div
                        key={`${pr}-${pc}`}
                        className={`w-4 h-4 sm:w-5 sm:h-5 rounded ${
                          cell === 1 ? 'border border-white/20' : 'bg-transparent'
                        }`}
                        style={{
                          backgroundColor: cell === 1 ? piece.bgColor : 'transparent'
                        }}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
