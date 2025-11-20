/**
 * Streak calculation and utility functions
 */

export interface StreakStatus {
  active: boolean;
  count: number;
  lastUpdate: Date | null;
  frozen: boolean;
  daysUntilReset: number;
}

export interface Milestone {
  days: number;
  label: string;
  icon: string;
}

/**
 * Calculate if a date is today
 */
export function isToday(date: Date): boolean {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

/**
 * Calculate if a date is yesterday
 */
export function isYesterday(date: Date): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return (
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear()
  );
}

/**
 * Get the start of today (midnight)
 */
export function getStartOfToday(): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

/**
 * Calculate hours since last update
 */
export function getHoursSinceLastUpdate(lastUpdate: Date | null): number {
  if (!lastUpdate) return Infinity;
  const now = new Date();
  const diffMs = now.getTime() - lastUpdate.getTime();
  return diffMs / (1000 * 60 * 60);
}

/**
 * Calculate current streak based on last update and whether activity was completed today
 */
export function calculateStreak(
  lastUpdate: string | null,
  completedToday: boolean
): { count: number; shouldIncrement: boolean; shouldReset: boolean } {
  if (!lastUpdate) {
    // No previous streak
    if (completedToday) {
      return { count: 1, shouldIncrement: true, shouldReset: false };
    }
    return { count: 0, shouldIncrement: false, shouldReset: false };
  }

  const lastUpdateDate = new Date(lastUpdate);
  const hoursSinceUpdate = getHoursSinceLastUpdate(lastUpdateDate);

  // If more than 48 hours have passed, reset streak
  if (hoursSinceUpdate > 48) {
    if (completedToday) {
      return { count: 1, shouldIncrement: false, shouldReset: true };
    }
    return { count: 0, shouldIncrement: false, shouldReset: true };
  }

  // If more than 24 hours but less than 48 hours, streak is at risk
  if (hoursSinceUpdate > 24 && hoursSinceUpdate <= 48) {
    if (completedToday) {
      // Streak continues but doesn't increment (using freeze)
      return { count: 0, shouldIncrement: false, shouldReset: false };
    }
    // Streak will reset if no activity today
    return { count: 0, shouldIncrement: false, shouldReset: true };
  }

  // If activity was today or yesterday, continue streak
  if (isToday(lastUpdateDate) || isYesterday(lastUpdateDate)) {
    if (completedToday && !isToday(lastUpdateDate)) {
      // Increment streak if completed today and last update was yesterday
      return { count: 0, shouldIncrement: true, shouldReset: false };
    }
    if (completedToday && isToday(lastUpdateDate)) {
      // Already completed today, no change
      return { count: 0, shouldIncrement: false, shouldReset: false };
    }
  }

  return { count: 0, shouldIncrement: false, shouldReset: false };
}

/**
 * Check if streak is frozen (protected from reset)
 * For now, we'll use a simple check - can be extended with gems/purchases
 */
export function isStreakFrozen(user: { gems?: number }): boolean {
  // Simple implementation: user has streak freeze if they have gems
  // In a full implementation, this would check for an active freeze item
  return (user.gems || 0) > 0;
}

/**
 * Get the next milestone for the current streak
 */
export function getNextMilestone(currentStreak: number): Milestone | null {
  const milestones: Milestone[] = [
    { days: 7, label: 'Week Warrior', icon: '🔥' },
    { days: 30, label: 'Monthly Master', icon: '⭐' },
    { days: 100, label: 'Century Champion', icon: '👑' },
    { days: 365, label: 'Year Legend', icon: '🏆' },
  ];

  for (const milestone of milestones) {
    if (currentStreak < milestone.days) {
      return milestone;
    }
  }

  return null;
}

/**
 * Check if a milestone was just reached
 */
export function checkMilestoneReached(
  previousStreak: number,
  currentStreak: number
): Milestone | null {
  const milestones: Milestone[] = [
    { days: 7, label: 'Week Warrior', icon: '🔥' },
    { days: 30, label: 'Monthly Master', icon: '⭐' },
    { days: 100, label: 'Century Champion', icon: '👑' },
    { days: 365, label: 'Year Legend', icon: '🏆' },
  ];

  for (const milestone of milestones) {
    if (previousStreak < milestone.days && currentStreak >= milestone.days) {
      return milestone;
    }
  }

  return null;
}

/**
 * Get days until streak resets
 */
export function getDaysUntilReset(lastUpdate: string | null): number {
  if (!lastUpdate) return 0;

  const lastUpdateDate = new Date(lastUpdate);
  const hoursSinceUpdate = getHoursSinceLastUpdate(lastUpdateDate);

  if (hoursSinceUpdate > 48) return 0;
  if (hoursSinceUpdate > 24) return 0; // Already past 24 hours

  const hoursRemaining = 24 - hoursSinceUpdate;
  return Math.ceil(hoursRemaining / 24);
}

