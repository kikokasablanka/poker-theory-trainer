/**
 * Web Push Notification System
 * Handles permission requests, scheduling, and sending notifications
 */

export type NotificationType =
  | 'streak_saver'
  | 'daily_challenge'
  | 'league_update'
  | 'achievement_earned'
  | 'lesson_reminder';

export interface NotificationPreferences {
  enabled: boolean;
  streakSaver: boolean;
  streakSaverTime: string; // HH:MM format
  dailyChallenge: boolean;
  leagueUpdate: boolean;
  achievementEarned: boolean;
  lessonReminder: boolean;
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
  enabled: false,
  streakSaver: true,
  streakSaverTime: '21:00', // 9 PM
  dailyChallenge: true,
  leagueUpdate: true,
  achievementEarned: true,
  lessonReminder: false,
};

/**
 * Request notification permission from user
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.warn('This browser does not support notifications');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission === 'denied') {
    console.warn('Notification permission denied');
    return false;
  }

  const permission = await Notification.requestPermission();
  return permission === 'granted';
}

/**
 * Check if notifications are supported
 */
export function isNotificationSupported(): boolean {
  return 'Notification' in window && 'serviceWorker' in navigator;
}

/**
 * Check if permission is granted
 */
export function hasNotificationPermission(): boolean {
  return Notification.permission === 'granted';
}

/**
 * Register service worker for push notifications
 */
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) {
    console.warn('Service workers not supported');
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/',
    });
    console.log('Service worker registered:', registration);
    return registration;
  } catch (error) {
    console.error('Service worker registration failed:', error);
    return null;
  }
}

/**
 * Show a notification immediately
 */
export async function showNotification(
  title: string,
  options: NotificationOptions = {}
): Promise<void> {
  if (!hasNotificationPermission()) {
    console.warn('Notification permission not granted');
    return;
  }

  const registration = await navigator.serviceWorker.ready;
  
  await registration.showNotification(title, {
    icon: '/icon-192x192.png', // You'll need to add this icon
    badge: '/icon-192x192.png',
    vibrate: [200, 100, 200],
    tag: 'poker-trainer',
    requireInteraction: false,
    ...options,
  });
}

/**
 * Schedule a notification for a specific time
 */
export function scheduleNotification(
  type: NotificationType,
  time: string, // HH:MM format
  title: string,
  body: string,
  data?: any
): void {
  if (!hasNotificationPermission()) {
    return;
  }

  const [hours, minutes] = time.split(':').map(Number);
  const now = new Date();
  const scheduledTime = new Date();
  scheduledTime.setHours(hours, minutes, 0, 0);

  // If time has passed today, schedule for tomorrow
  if (scheduledTime.getTime() <= now.getTime()) {
    scheduledTime.setDate(scheduledTime.getDate() + 1);
  }

  const delay = scheduledTime.getTime() - now.getTime();

  setTimeout(() => {
    showNotification(title, {
      body,
      data: { type, ...data },
      tag: `poker-${type}`,
    });
  }, delay);
}

/**
 * Cancel scheduled notifications by tag
 */
export async function cancelNotification(tag: string): Promise<void> {
  const registration = await navigator.serviceWorker.ready;
  const notifications = await registration.getNotifications({ tag });
  notifications.forEach((notification) => notification.close());
}

/**
 * Get notification preferences from localStorage
 */
export function getNotificationPreferences(): NotificationPreferences {
  const stored = localStorage.getItem('notificationPreferences');
  if (stored) {
    try {
      return { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) };
    } catch {
      return DEFAULT_PREFERENCES;
    }
  }
  return DEFAULT_PREFERENCES;
}

/**
 * Save notification preferences to localStorage
 */
export function saveNotificationPreferences(preferences: NotificationPreferences): void {
  localStorage.setItem('notificationPreferences', JSON.stringify(preferences));
}

/**
 * Schedule streak saver notification
 */
export async function scheduleStreakSaver(
  streakCount: number,
  time: string = '21:00'
): Promise<void> {
  if (streakCount === 0) return;

  const title = `Don't lose your ${streakCount}-day streak! 🔥`;
  const body = 'Complete a lesson today to keep your streak alive!';

  scheduleNotification('streak_saver', time, title, body, {
    streakCount,
    action: 'learn',
  });
}

/**
 * Schedule daily challenge notification
 */
export async function scheduleDailyChallenge(time: string = '12:00'): Promise<void> {
  const title = 'New Challenge Available! 🎯';
  const body = 'Check out today\'s daily challenge for bonus XP!';

  scheduleNotification('daily_challenge', time, title, body, {
    action: 'challenge',
  });
}

/**
 * Schedule league update notification
 */
export async function scheduleLeagueUpdate(
  leagueName: string,
  rank: number,
  xpNeeded: number,
  time: string = '20:00' // Sunday evening
): Promise<void> {
  const title = `${leagueName} League Update! 🏆`;
  const body = `You're rank ${rank}. Just ${xpNeeded} XP from promotion!`;

  scheduleNotification('league_update', time, title, body, {
    leagueName,
    rank,
    action: 'league',
  });
}

/**
 * Show achievement notification (instant)
 */
export async function showAchievementNotification(
  achievementTitle: string,
  gemReward: number
): Promise<void> {
  const title = 'Achievement Unlocked! 🏅';
  const body = `${achievementTitle} - You earned ${gemReward} gems!`;

  await showNotification(title, {
    body,
    data: {
      type: 'achievement_earned',
      achievementTitle,
      gemReward,
      action: 'achievements',
    },
    requireInteraction: true,
  });
}

/**
 * Test notification
 */
export async function testNotification(): Promise<void> {
  await showNotification('Test Notification', {
    body: 'This is a test notification from Poker Theory Trainer!',
    data: { type: 'test' },
  });
}

/**
 * Initialize notification system
 */
export async function initializeNotifications(): Promise<boolean> {
  if (!isNotificationSupported()) {
    return false;
  }

  // Register service worker
  await registerServiceWorker();

  // Request permission if not already granted
  if (!hasNotificationPermission()) {
    // Don't auto-request, let user do it from settings
    return false;
  }

  return true;
}

