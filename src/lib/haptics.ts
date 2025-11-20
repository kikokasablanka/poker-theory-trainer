/**
 * Haptic Feedback Utilities
 * Provides vibration feedback for mobile devices
 */

/**
 * Check if haptic feedback is supported
 */
export function isHapticSupported(): boolean {
  return 'vibrate' in navigator;
}

/**
 * Vibrate with pattern
 * @param pattern - Array of vibration durations in milliseconds
 */
export function vibrate(pattern: number | number[]): void {
  if (!isHapticSupported()) return;

  try {
    navigator.vibrate(pattern);
  } catch (error) {
    console.warn('Vibration failed:', error);
  }
}

/**
 * Light vibration for button press
 */
export function lightVibrate(): void {
  vibrate(10);
}

/**
 * Medium vibration for feedback
 */
export function mediumVibrate(): void {
  vibrate(50);
}

/**
 * Strong vibration for important events
 */
export function strongVibrate(): void {
  vibrate(100);
}

/**
 * Double vibration pattern (for achievements, etc.)
 */
export function doubleVibrate(): void {
  vibrate([50, 30, 50]);
}

/**
 * Wrong answer vibration (gentle shake)
 */
export function wrongAnswerVibrate(): void {
  vibrate([20, 10, 20, 10, 20]);
}

/**
 * Achievement unlock vibration
 */
export function achievementVibrate(): void {
  vibrate([100, 50, 100]);
}

/**
 * Level up vibration
 */
export function levelUpVibrate(): void {
  vibrate([50, 30, 50, 30, 100]);
}

