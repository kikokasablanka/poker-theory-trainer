/**
 * Hearts system utility functions
 */

export const HEART_REGEN_INTERVAL = 4 * 60 * 60 * 1000; // 4 hours in milliseconds
export const MAX_HEARTS = 5;
export const GEMS_PER_HEART_REFILL = 50;

/**
 * Calculate when the next heart will regenerate
 */
export function calculateNextHeartTime(
  lastUpdated: string | null,
  currentHearts: number
): Date | null {
  if (currentHearts >= MAX_HEARTS) {
    return null; // Hearts are full
  }

  if (!lastUpdated) {
    // No last update, next heart is available now
    return new Date();
  }

  const lastUpdateDate = new Date(lastUpdated);
  const now = new Date();
  const timeSinceUpdate = now.getTime() - lastUpdateDate.getTime();

  // Calculate how many hearts should have regenerated
  const heartsRegenerated = Math.floor(timeSinceUpdate / HEART_REGEN_INTERVAL);
  const totalHearts = Math.min(MAX_HEARTS, currentHearts + heartsRegenerated);

  if (totalHearts >= MAX_HEARTS) {
    return null; // Hearts are now full
  }

  // Calculate next regeneration time
  const heartsNeeded = MAX_HEARTS - totalHearts;
  const timeUntilNext = HEART_REGEN_INTERVAL - (timeSinceUpdate % HEART_REGEN_INTERVAL);

  return new Date(now.getTime() + timeUntilNext);
}

/**
 * Calculate time until next heart in milliseconds
 */
export function getTimeUntilNextHeart(
  lastUpdated: string | null,
  currentHearts: number
): number {
  const nextHeartTime = calculateNextHeartTime(lastUpdated, currentHearts);
  if (!nextHeartTime) return 0;

  const now = new Date();
  return Math.max(0, nextHeartTime.getTime() - now.getTime());
}

/**
 * Format time remaining as "H:MM:SS" or "M:SS"
 */
export function formatTimeRemaining(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Calculate how many hearts should be regenerated based on time passed
 */
export function calculateRegeneratedHearts(
  lastUpdated: string | null,
  currentHearts: number
): number {
  if (!lastUpdated) {
    return MAX_HEARTS; // Start with full hearts
  }

  const lastUpdateDate = new Date(lastUpdated);
  const now = new Date();
  const timeSinceUpdate = now.getTime() - lastUpdateDate.getTime();

  const heartsRegenerated = Math.floor(timeSinceUpdate / HEART_REGEN_INTERVAL);
  const newTotal = Math.min(MAX_HEARTS, currentHearts + heartsRegenerated);

  return newTotal;
}

/**
 * Check if user can take a lesson (has hearts or is Pro)
 */
export function canTakeLesson(hearts: number, isPro: boolean): boolean {
  return isPro || hearts > 0;
}

