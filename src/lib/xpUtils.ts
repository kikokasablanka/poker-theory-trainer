/**
 * XP calculation and utility functions
 */

import type { XPStatus } from '../types/xp';

/**
 * Calculate level from total XP
 * Formula: Math.floor(Math.sqrt(totalXP / 50))
 */
export function calculateLevel(totalXP: number): number {
  if (totalXP <= 0) return 1;
  return Math.floor(Math.sqrt(totalXP / 50)) + 1;
}

/**
 * Calculate XP required for a specific level
 */
export function getXPForLevel(level: number): number {
  if (level <= 1) return 0;
  return Math.pow(level - 1, 2) * 50;
}

/**
 * Calculate XP required for next level
 */
export function getXPForNextLevel(currentLevel: number): number {
  return getXPForLevel(currentLevel + 1);
}

/**
 * Calculate XP progress in current level
 */
export function getXPProgress(totalXP: number, currentLevel: number): {
  xpForCurrentLevel: number;
  xpForNextLevel: number;
  xpProgress: number;
  xpRemaining: number;
} {
  const xpForCurrentLevel = getXPForLevel(currentLevel);
  const xpForNextLevel = getXPForLevel(currentLevel + 1);
  const xpInCurrentLevel = totalXP - xpForCurrentLevel;
  const xpNeededForNextLevel = xpForNextLevel - xpForCurrentLevel;
  const xpProgress = xpNeededForNextLevel > 0 ? xpInCurrentLevel / xpNeededForNextLevel : 1;
  const xpRemaining = Math.max(0, xpForNextLevel - totalXP);

  return {
    xpForCurrentLevel,
    xpForNextLevel,
    xpProgress: Math.min(1, Math.max(0, xpProgress)),
    xpRemaining,
  };
}

/**
 * Get complete XP status
 */
export function getXPStatus(totalXP: number): XPStatus {
  const currentLevel = calculateLevel(totalXP);
  const { xpForCurrentLevel, xpForNextLevel, xpProgress, xpRemaining } = getXPProgress(
    totalXP,
    currentLevel
  );

  return {
    totalXP,
    currentLevel,
    xpForCurrentLevel,
    xpForNextLevel,
    xpProgress,
    xpRemaining,
  };
}

/**
 * Calculate XP award based on lesson performance
 */
export function calculateLessonXP(score: number, perfect: boolean): number {
  if (perfect) return 15;
  if (score >= 80) return 12;
  if (score >= 60) return 10;
  return 5;
}

/**
 * Get XP amount for different activities
 */
export function getXPAmount(reason: string, source?: { score?: number; perfect?: boolean }): number {
  switch (reason) {
    case 'lesson_complete':
      return source?.perfect ? 15 : source?.score ? calculateLessonXP(source.score, false) : 10;
    case 'lesson_perfect':
      return 15;
    case 'daily_challenge':
      return 25;
    case 'practice':
      return 5;
    case 'achievement':
      return 20;
    case 'bonus':
      return 10;
    default:
      return 10;
  }
}

