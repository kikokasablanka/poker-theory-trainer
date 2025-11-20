// League System Type Definitions

export interface LeagueMember {
  id: string;
  league_id: string;
  user_id: string;
  weekly_xp: number;
  joined_at: string;
  week_start: string;
}

export interface LeagueHistory {
  id: string;
  user_id: string;
  league_id: string;
  week_start: string;
  rank: number;
  xp: number;
  promoted: boolean;
  relegated: boolean;
  gems_earned: number;
  created_at: string;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  username: string;
  weekly_xp: number;
  isCurrentUser: boolean;
}

export interface LeagueStatus {
  currentLeague: string;
  rank: number;
  weeklyXP: number;
  promotionZone: boolean;
  relegationZone: boolean;
  daysUntilReset: number;
}

