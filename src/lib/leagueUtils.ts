/**
 * League system utility functions
 */

export interface League {
  id: string;
  name: string;
  tier: number; // 1 = Bronze (lowest), 10 = Diamond (highest)
  promotionCount: number; // How many promote from this league
  relegationCount: number; // How many relegate from this league
  color: string; // Hex color for league
  icon: string; // Lucide icon name
}

export const LEAGUES: League[] = [
  {
    id: 'bronze',
    name: 'Bronze',
    tier: 1,
    promotionCount: 10,
    relegationCount: 0, // Can't relegate from bottom
    color: '#CD7F32',
    icon: 'Medal',
  },
  {
    id: 'silver',
    name: 'Silver',
    tier: 2,
    promotionCount: 10,
    relegationCount: 10,
    color: '#C0C0C0',
    icon: 'Medal',
  },
  {
    id: 'gold',
    name: 'Gold',
    tier: 3,
    promotionCount: 10,
    relegationCount: 10,
    color: '#FFD700',
    icon: 'Trophy',
  },
  {
    id: 'sapphire',
    name: 'Sapphire',
    tier: 4,
    promotionCount: 10,
    relegationCount: 10,
    color: '#0F52BA',
    icon: 'Gem',
  },
  {
    id: 'ruby',
    name: 'Ruby',
    tier: 5,
    promotionCount: 10,
    relegationCount: 10,
    color: '#E0115F',
    icon: 'Gem',
  },
  {
    id: 'emerald',
    name: 'Emerald',
    tier: 6,
    promotionCount: 10,
    relegationCount: 10,
    color: '#50C878',
    icon: 'Gem',
  },
  {
    id: 'amethyst',
    name: 'Amethyst',
    tier: 7,
    promotionCount: 10,
    relegationCount: 10,
    color: '#9966CC',
    icon: 'Gem',
  },
  {
    id: 'pearl',
    name: 'Pearl',
    tier: 8,
    promotionCount: 10,
    relegationCount: 10,
    color: '#F0E68C',
    icon: 'Award',
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    tier: 9,
    promotionCount: 10,
    relegationCount: 10,
    color: '#0B1619',
    icon: 'Award',
  },
  {
    id: 'diamond',
    name: 'Diamond',
    tier: 10,
    promotionCount: 0, // Can't promote from top
    relegationCount: 10,
    color: '#B9F2FF',
    icon: 'Crown',
  },
];

/**
 * Get league by ID
 */
export function getLeagueById(leagueId: string): League | undefined {
  return LEAGUES.find((league) => league.id === leagueId);
}

/**
 * Get league by tier
 */
export function getLeagueByTier(tier: number): League | undefined {
  return LEAGUES.find((league) => league.tier === tier);
}

/**
 * Get promotion count for a league
 */
export function getPromotionCount(leagueId: string): number {
  const league = getLeagueById(leagueId);
  return league?.promotionCount || 0;
}

/**
 * Get relegation count for a league
 */
export function getRelegationCount(leagueId: string): number {
  const league = getLeagueById(leagueId);
  return league?.relegationCount || 0;
}

/**
 * Get gem rewards for rank
 */
export function getGemReward(rank: number): number {
  if (rank === 1) return 200;
  if (rank === 2) return 100;
  if (rank === 3) return 50;
  return 0;
}

/**
 * Get start of current week (Monday)
 */
export function getWeekStart(): Date {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
  const monday = new Date(now.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

/**
 * Get end of current week (Sunday)
 */
export function getWeekEnd(): Date {
  const weekStart = getWeekStart();
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);
  return weekEnd;
}

/**
 * Get days until week end
 */
export function getDaysUntilWeekEnd(): number {
  const now = new Date();
  const weekEnd = getWeekEnd();
  const diffMs = weekEnd.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

/**
 * Format time remaining as "X days" or "X hours"
 */
export function formatTimeRemaining(days: number): string {
  if (days >= 1) {
    return `${days} ${days === 1 ? 'day' : 'days'}`;
  }
  const hours = Math.floor(days * 24);
  return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
}

/**
 * Check if it's a new week (Monday)
 */
export function isNewWeek(): boolean {
  const now = new Date();
  return now.getDay() === 1; // Monday
}

/**
 * Get next league (for promotion)
 */
export function getNextLeague(currentLeagueId: string): League | null {
  const currentLeague = getLeagueById(currentLeagueId);
  if (!currentLeague || currentLeague.tier >= 10) return null;
  return getLeagueByTier(currentLeague.tier + 1) || null;
}

/**
 * Get previous league (for relegation)
 */
export function getPreviousLeague(currentLeagueId: string): League | null {
  const currentLeague = getLeagueById(currentLeagueId);
  if (!currentLeague || currentLeague.tier <= 1) return null;
  return getLeagueByTier(currentLeague.tier - 1) || null;
}

