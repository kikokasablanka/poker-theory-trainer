/**
 * Plausible Analytics Integration
 * Privacy-friendly, GDPR-compliant analytics
 * Respects DNT (Do Not Track) headers
 */

declare global {
  interface Window {
    plausible?: (
      eventName: string,
      options?: { props?: Record<string, string | number>; callback?: () => void }
    ) => void;
  }
}

// Check if Do Not Track is enabled
function isDNTEnabled(): boolean {
  if (typeof navigator !== 'undefined' && navigator.doNotTrack) {
    return navigator.doNotTrack === '1' || navigator.doNotTrack === 'yes';
  }
  return false;
}

// Check if Plausible is available
function isPlausibleAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.plausible === 'function';
}

/**
 * Initialize Plausible Analytics
 * Should be called once on app load
 */
export function initializeAnalytics(domain: string): void {
  // Don't initialize if DNT is enabled
  if (isDNTEnabled()) {
    console.log('Analytics disabled: Do Not Track is enabled');
    return;
  }

  // Check if script is already loaded
  if (isPlausibleAvailable()) {
    return;
  }

  // Plausible script should be loaded via index.html
  // This function just verifies it's available
  if (typeof window !== 'undefined') {
    console.log('Plausible Analytics initialized for domain:', domain);
  }
}

/**
 * Track a page view
 */
export function trackPageView(path: string): void {
  if (isDNTEnabled() || !isPlausibleAvailable()) {
    return;
  }

  try {
    window.plausible?.('pageview', {
      props: {
        path,
      },
    });
  } catch (error) {
    console.warn('Error tracking page view:', error);
  }
}

/**
 * Track a custom event
 */
export function trackEvent(
  eventName: string,
  props?: Record<string, string | number>
): void {
  if (isDNTEnabled() || !isPlausibleAvailable()) {
    return;
  }

  try {
    window.plausible?.(eventName, {
      props: props || {},
    });
  } catch (error) {
    console.warn('Error tracking event:', error);
  }
}

// Predefined event tracking functions

/**
 * Track user signup
 */
export function trackSignup(method: 'email' | 'google'): void {
  trackEvent('Signup', {
    method,
  });
}

/**
 * Track lesson started
 */
export function trackLessonStarted(lessonId: string, topic: string): void {
  trackEvent('Lesson Started', {
    lesson_id: lessonId,
    lesson_topic: topic,
  });
}

/**
 * Track lesson completed
 */
export function trackLessonCompleted(
  lessonId: string,
  topic: string,
  score: number,
  timeSpent: number, // in seconds
  perfect: boolean,
  userLevel: number
): void {
  trackEvent('Lesson Completed', {
    lesson_id: lessonId,
    lesson_topic: topic,
    score,
    time_spent: timeSpent,
    perfect: perfect ? 1 : 0,
    user_level: userLevel,
    accuracy: score,
  });
}

/**
 * Track achievement unlocked
 */
export function trackAchievementUnlocked(
  achievementId: string,
  rarity: string,
  gemReward: number,
  userLevel: number
): void {
  trackEvent('Achievement Unlocked', {
    achievement_id: achievementId,
    rarity,
    gem_reward: gemReward,
    user_level: userLevel,
  });
}

/**
 * Track league promotion
 */
export function trackLeaguePromotion(
  fromLeague: string,
  toLeague: string,
  rank: number,
  userLevel: number
): void {
  trackEvent('League Promotion', {
    from_league: fromLeague,
    to_league: toLeague,
    rank,
    user_level: userLevel,
  });
}

/**
 * Track daily challenge completed
 */
export function trackDailyChallengeCompleted(
  challengeId: string,
  streakDays: number,
  userLevel: number
): void {
  trackEvent('Daily Challenge Completed', {
    challenge_id: challengeId,
    streak_days: streakDays,
    user_level: userLevel,
  });
}

/**
 * Track streak milestone
 */
export function trackStreakMilestone(days: number, userLevel: number): void {
  trackEvent('Streak Milestone', {
    streak_days: days,
    user_level: userLevel,
  });
}

/**
 * Track Pro subscription started
 */
export function trackProSubscriptionStarted(method: 'gems' | 'payment'): void {
  trackEvent('Pro Subscription Started', {
    method,
  });
}

/**
 * Track hearts depleted
 */
export function trackHeartsDepleted(userLevel: number, leagueTier: string): void {
  trackEvent('Hearts Depleted', {
    user_level: userLevel,
    league_tier: leagueTier,
  });
}

/**
 * Track gems spent
 */
export function trackGemsSpent(
  amount: number,
  item: string,
  userLevel: number
): void {
  trackEvent('Gems Spent', {
    amount,
    item,
    user_level: userLevel,
  });
}

/**
 * Track league week start
 */
export function trackLeagueWeekStart(leagueTier: string, userLevel: number): void {
  trackEvent('League Week Start', {
    league_tier: leagueTier,
    user_level: userLevel,
  });
}

/**
 * Track league week end
 */
export function trackLeagueWeekEnd(
  leagueTier: string,
  rank: number,
  promoted: boolean,
  userLevel: number
): void {
  trackEvent('League Week End', {
    league_tier: leagueTier,
    rank,
    promoted: promoted ? 1 : 0,
    user_level: userLevel,
  });
}

/**
 * Track first lesson completed (for funnel)
 */
export function trackFirstLessonCompleted(userLevel: number): void {
  trackEvent('First Lesson Completed', {
    user_level: userLevel,
  });
}

/**
 * Track day 7 retention
 */
export function trackDay7Retention(userLevel: number, streakDays: number): void {
  trackEvent('Day 7 Retention', {
    user_level: userLevel,
    streak_days: streakDays,
  });
}

/**
 * Track Pro conversion attempt (hearts depleted)
 */
export function trackProConversionAttempt(
  userLevel: number,
  leagueTier: string
): void {
  trackEvent('Pro Conversion Attempt', {
    user_level: userLevel,
    league_tier: leagueTier,
  });
}

/**
 * Track Pro conversion success
 */
export function trackProConversionSuccess(method: 'gems' | 'payment'): void {
  trackEvent('Pro Conversion Success', {
    method,
  });
}

/**
 * Track lesson funnel: start to complete
 */
export function trackLessonFunnel(
  lessonId: string,
  topic: string,
  completed: boolean,
  timeSpent: number
): void {
  trackEvent('Lesson Funnel', {
    lesson_id: lessonId,
    lesson_topic: topic,
    completed: completed ? 1 : 0,
    time_spent: timeSpent,
  });
}

/**
 * Track league funnel: week start to week end
 */
export function trackLeagueFunnel(
  leagueTier: string,
  weekStart: boolean,
  weekEnd: boolean,
  promoted: boolean
): void {
  trackEvent('League Funnel', {
    league_tier: leagueTier,
    week_start: weekStart ? 1 : 0,
    week_end: weekEnd ? 1 : 0,
    promoted: promoted ? 1 : 0,
  });
}

