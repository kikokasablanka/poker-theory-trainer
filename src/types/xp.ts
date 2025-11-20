// XP System Type Definitions

export interface XPStatus {
  totalXP: number;
  currentLevel: number;
  xpForCurrentLevel: number;
  xpForNextLevel: number;
  xpProgress: number; // XP progress in current level (0-1)
  xpRemaining: number; // XP needed for next level
}

export interface XPAward {
  amount: number;
  reason: string;
  timestamp: Date;
}

export type XPReason =
  | 'lesson_complete'
  | 'lesson_perfect'
  | 'daily_challenge'
  | 'practice'
  | 'achievement'
  | 'bonus';

export interface XPSource {
  lessonId?: string;
  score?: number;
  perfect?: boolean;
  challengeId?: string;
}

