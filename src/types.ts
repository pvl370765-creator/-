export type GameId = 'block-blast' | 'guess-number' | 'snake' | 'tic-tac-toe';

export interface GameInfo {
  id: GameId;
  title: string;
  titleRu: string;
  description: string;
  icon: string;
  color: string;
  accentColor: string;
  badge: string;
}

export interface GameScore {
  gameId: GameId;
  score: number;
  highScore: number;
  gamesPlayed: number;
  wins: number;
  lastPlayedAt: string;
}

export interface BlockShape {
  id: string;
  matrix: number[][]; // 2D array of 1s and 0s
  color: string;
  name: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}
