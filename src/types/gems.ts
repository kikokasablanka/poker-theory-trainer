// Gems System Type Definitions

export interface GemTransaction {
  id: string;
  user_id: string;
  amount: number; // Positive for earned, negative for spent
  reason: string;
  item_id?: string; // Optional item purchased
  created_at: string;
}

export interface GemEarning {
  amount: number;
  reason: GemEarningReason;
  timestamp: Date;
}

export type GemEarningReason =
  | 'daily_login'
  | 'perfect_lesson'
  | 'league_top3'
  | 'league_top2'
  | 'league_top1'
  | 'achievement'
  | 'streak_milestone_7'
  | 'streak_milestone_30'
  | 'streak_milestone_100'
  | 'streak_milestone_365'
  | 'bonus';

export type GemPurchaseItem =
  | 'streak_freeze'
  | 'heart_refill'
  | 'xp_boost_2x'
  | 'unlock_lesson_early';

export interface GemShopItem {
  id: GemPurchaseItem;
  name: string;
  description: string;
  price: number;
  icon: string;
  category: 'powerup' | 'unlock' | 'boost';
}

export interface GemStatus {
  currentGems: number;
  totalEarned: number;
  totalSpent: number;
}

