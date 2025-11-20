export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // Lucide icon name
  category: 'consistency' | 'mastery' | 'league' | 'completion';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  gemReward: number;
  condition: {
    type:
      | 'streak'
      | 'lessons_completed'
      | 'perfect_lessons'
      | 'league_rank'
      | 'skill_completed'
      | 'early_lessons'
      | 'late_lessons'
      | 'league_top_10'
      | 'level';
    value: number | string;
  };
}

export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
  progress?: number;
}

export interface AchievementProgress {
  achievementId: string;
  progress: number;
  maxProgress: number;
  unlocked: boolean;
  unlockedAt?: string;
}

