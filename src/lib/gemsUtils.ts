/**
 * Gems system utility functions
 */

import type { GemEarningReason, GemShopItem } from '../types/gems';

export const GEM_COLORS = {
  primary: '#FFD700', // Gold
  secondary: '#FFA500', // Orange gold
  accent: '#FFE135', // Light gold
};

/**
 * Get gem amount for different earning reasons
 */
export function getGemEarningAmount(reason: GemEarningReason): number {
  switch (reason) {
    case 'daily_login':
      return 5;
    case 'perfect_lesson':
      return 10;
    case 'league_top3':
      return 50;
    case 'league_top2':
      return 100;
    case 'league_top1':
      return 200;
    case 'achievement':
      return 25; // Base, can vary
    case 'streak_milestone_7':
      return 50;
    case 'streak_milestone_30':
      return 100;
    case 'streak_milestone_100':
      return 250;
    case 'streak_milestone_365':
      return 500;
    case 'bonus':
      return 10;
    default:
      return 0;
  }
}

/**
 * Get achievement gem amount based on achievement type
 */
export function getAchievementGemAmount(achievementType: string): number {
  // Different achievements give different amounts
  const amounts: Record<string, number> = {
    first_lesson: 25,
    perfect_week: 50,
    perfect_month: 100,
    master_level: 75,
    speed_demon: 50,
    perfectionist: 100,
  };

  return amounts[achievementType] || 25;
}

/**
 * Shop items configuration
 */
export const GEM_SHOP_ITEMS: GemShopItem[] = [
  {
    id: 'streak_freeze',
    name: 'Streak Freeze',
    description: 'Protect your streak for 1 missed day',
    price: 200,
    icon: '❄️',
    category: 'powerup',
  },
  {
    id: 'heart_refill',
    name: 'Heart Refill',
    description: 'Instantly refill all 5 hearts',
    price: 50,
    icon: '❤️',
    category: 'powerup',
  },
  {
    id: 'xp_boost_2x',
    name: '2x XP Boost',
    description: 'Double XP for 15 minutes',
    price: 100,
    icon: '⚡',
    category: 'boost',
  },
  {
    id: 'unlock_lesson_early',
    name: 'Unlock Lesson Early',
    description: 'Unlock any locked lesson immediately',
    price: 500,
    icon: '🔓',
    category: 'unlock',
  },
];

/**
 * Get shop item by ID
 */
export function getShopItem(itemId: string): GemShopItem | undefined {
  return GEM_SHOP_ITEMS.find((item) => item.id === itemId);
}

/**
 * Format gem amount with commas
 */
export function formatGems(amount: number): string {
  return amount.toLocaleString();
}

