// Database type definitions for Supabase tables

export interface Database {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: UserInsert;
        Update: UserUpdate;
      };
      lessons_completed: {
        Row: LessonCompleted;
        Insert: LessonCompletedInsert;
        Update: LessonCompletedUpdate;
      };
      achievements: {
        Row: Achievement;
        Insert: AchievementInsert;
        Update: AchievementUpdate;
      };
      user_stats: {
        Row: UserStat;
        Insert: UserStatInsert;
        Update: UserStatUpdate;
      };
      gem_transactions: {
        Row: GemTransaction;
        Insert: GemTransactionInsert;
        Update: GemTransactionUpdate;
      };
    };
  };
}

// Users table
export interface User {
  id: string; // UUID, primary key
  email: string;
  username: string;
  created_at: string; // Timestamp
  streak_count: number; // Integer, default 0
  streak_last_updated: string | null; // Timestamp, nullable
  total_xp: number; // Integer, default 0
  current_league: string; // Text, e.g., 'bronze', 'silver', 'gold'
  gems: number; // Integer, default 0
}

export interface UserInsert {
  id?: string;
  email: string;
  username: string;
  created_at?: string;
  streak_count?: number;
  streak_last_updated?: string | null;
  total_xp?: number;
  current_league?: string;
  gems?: number;
}

export interface UserUpdate {
  id?: string;
  email?: string;
  username?: string;
  created_at?: string;
  streak_count?: number;
  streak_last_updated?: string | null;
  total_xp?: number;
  current_league?: string;
  gems?: number;
}

// Lessons completed table
export interface LessonCompleted {
  id: string; // UUID, primary key
  user_id: string; // UUID, foreign key to users.id
  lesson_id: string; // UUID or string identifier for the lesson
  completed_at: string; // Timestamp
  score: number; // Integer, 0-100
  perfect: boolean; // Boolean, default false
}

export interface LessonCompletedInsert {
  id?: string;
  user_id: string;
  lesson_id: string;
  completed_at?: string;
  score: number;
  perfect?: boolean;
}

export interface LessonCompletedUpdate {
  id?: string;
  user_id?: string;
  lesson_id?: string;
  completed_at?: string;
  score?: number;
  perfect?: boolean;
}

// Achievements table
export interface Achievement {
  id: string; // UUID, primary key
  user_id: string; // UUID, foreign key to users.id
  achievement_id: string; // String identifier for the achievement type
  earned_at: string; // Timestamp
}

export interface AchievementInsert {
  id?: string;
  user_id: string;
  achievement_id: string;
  earned_at?: string;
}

export interface AchievementUpdate {
  id?: string;
  user_id?: string;
  achievement_id?: string;
  earned_at?: string;
}

// User stats table
export interface UserStat {
  id: string; // UUID, primary key
  user_id: string; // UUID, foreign key to users.id
  hearts: number; // Integer, default 5 (max hearts)
  hearts_last_updated: string | null; // Timestamp, nullable
  daily_challenge_completed: boolean; // Boolean, default false
}

export interface UserStatInsert {
  id?: string;
  user_id: string;
  hearts?: number;
  hearts_last_updated?: string | null;
  daily_challenge_completed?: boolean;
}

export interface UserStatUpdate {
  id?: string;
  user_id?: string;
  hearts?: number;
  hearts_last_updated?: string | null;
  daily_challenge_completed?: boolean;
}

// Gem transactions table
export interface GemTransaction {
  id: string; // UUID, primary key
  user_id: string; // UUID, foreign key to users.id
  amount: number; // Integer, positive for earned, negative for spent
  reason: string; // Text, reason for transaction
  item_id: string | null; // Text, item purchased (if spending)
  created_at: string; // Timestamp
}

export interface GemTransactionInsert {
  id?: string;
  user_id: string;
  amount: number;
  reason: string;
  item_id?: string | null;
  created_at?: string;
}

export interface GemTransactionUpdate {
  id?: string;
  user_id?: string;
  amount?: number;
  reason?: string;
  item_id?: string | null;
  created_at?: string;
}

