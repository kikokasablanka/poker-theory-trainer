-- Poker Theory Trainer Database Schema
-- Run this SQL in your Supabase SQL Editor to create the tables

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
-- Stores user profile information and progress
-- Links to Supabase Auth users via id (references auth.users.id)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  streak_count INTEGER DEFAULT 0,
  streak_last_updated TIMESTAMP WITH TIME ZONE,
  total_xp INTEGER DEFAULT 0,
  current_league TEXT DEFAULT 'bronze' CHECK (current_league IN ('bronze', 'silver', 'gold', 'platinum', 'diamond')),
  gems INTEGER DEFAULT 0
);

-- Function to automatically create a user profile when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, username)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function when a new user is created in auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Lessons completed table
-- Tracks which lessons each user has completed
CREATE TABLE IF NOT EXISTS lessons_completed (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  perfect BOOLEAN DEFAULT FALSE,
  UNIQUE(user_id, lesson_id)
);

-- Achievements table
-- Tracks achievements earned by users
CREATE TABLE IF NOT EXISTS achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  achievement_id TEXT NOT NULL,
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, achievement_id)
);

-- User stats table
-- Stores daily stats like hearts and daily challenge status
CREATE TABLE IF NOT EXISTS user_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  hearts INTEGER DEFAULT 5 CHECK (hearts >= 0 AND hearts <= 5),
  hearts_last_updated TIMESTAMP WITH TIME ZONE,
  daily_challenge_completed DATE,
  daily_challenge_id TEXT,
  daily_challenge_progress INTEGER DEFAULT 0,
  daily_challenge_streak INTEGER DEFAULT 0,
  notification_preferences JSONB
);

-- Gem transactions table
-- Audit trail for all gem earnings and spending
CREATE TABLE IF NOT EXISTS gem_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL, -- Positive for earned, negative for spent
  reason TEXT NOT NULL,
  item_id TEXT, -- Item purchased (if spending)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_gem_transactions_user_id ON gem_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_gem_transactions_created_at ON gem_transactions(created_at);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_lessons_completed_user_id ON lessons_completed(user_id);
CREATE INDEX IF NOT EXISTS idx_lessons_completed_lesson_id ON lessons_completed(lesson_id);
CREATE INDEX IF NOT EXISTS idx_achievements_user_id ON achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_user_stats_user_id ON user_stats(user_id);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons_completed ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE gem_transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can only read/update their own data
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Lessons completed policies
CREATE POLICY "Users can view own lessons" ON lessons_completed
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own lessons" ON lessons_completed
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own lessons" ON lessons_completed
  FOR UPDATE USING (auth.uid() = user_id);

-- Achievements policies
CREATE POLICY "Users can view own achievements" ON achievements
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own achievements" ON achievements
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- User stats policies
CREATE POLICY "Users can view own stats" ON user_stats
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own stats" ON user_stats
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own stats" ON user_stats
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Gem transactions policies
CREATE POLICY "Users can view own transactions" ON gem_transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transactions" ON gem_transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Leagues table
-- Defines league tiers and rules
CREATE TABLE IF NOT EXISTS leagues (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  tier INTEGER NOT NULL UNIQUE,
  promotion_count INTEGER DEFAULT 10,
  relegation_count INTEGER DEFAULT 10
);

-- League members table
-- Tracks which users are in which league and their weekly XP
CREATE TABLE IF NOT EXISTS league_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  league_id TEXT NOT NULL REFERENCES leagues(id),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  weekly_xp INTEGER DEFAULT 0,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  week_start TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(league_id, user_id)
);

-- League history table
-- Historical record of user league performance
CREATE TABLE IF NOT EXISTS league_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  league_id TEXT NOT NULL REFERENCES leagues(id),
  week_start TIMESTAMP WITH TIME ZONE NOT NULL,
  rank INTEGER NOT NULL,
  xp INTEGER NOT NULL,
  promoted BOOLEAN DEFAULT FALSE,
  relegated BOOLEAN DEFAULT FALSE,
  gems_earned INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_league_members_league_id ON league_members(league_id);
CREATE INDEX IF NOT EXISTS idx_league_members_user_id ON league_members(user_id);
CREATE INDEX IF NOT EXISTS idx_league_members_weekly_xp ON league_members(weekly_xp DESC);
CREATE INDEX IF NOT EXISTS idx_league_history_user_id ON league_history(user_id);
CREATE INDEX IF NOT EXISTS idx_league_history_week_start ON league_history(week_start);

-- Enable Row Level Security (RLS)
ALTER TABLE leagues ENABLE ROW LEVEL SECURITY;
ALTER TABLE league_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE league_history ENABLE ROW LEVEL SECURITY;

-- Leagues policies (public read)
CREATE POLICY "Anyone can view leagues" ON leagues
  FOR SELECT USING (true);

-- League members policies
CREATE POLICY "Users can view league members" ON league_members
  FOR SELECT USING (true);

CREATE POLICY "Users can update own league member record" ON league_members
  FOR UPDATE USING (auth.uid() = user_id);

-- League history policies
CREATE POLICY "Users can view league history" ON league_history
  FOR SELECT USING (true);

-- Insert default leagues
INSERT INTO leagues (id, name, tier, promotion_count, relegation_count) VALUES
  ('bronze', 'Bronze', 1, 10, 0),
  ('silver', 'Silver', 2, 10, 10),
  ('gold', 'Gold', 3, 10, 10),
  ('sapphire', 'Sapphire', 4, 10, 10),
  ('ruby', 'Ruby', 5, 10, 10),
  ('emerald', 'Emerald', 6, 10, 10),
  ('amethyst', 'Amethyst', 7, 10, 10),
  ('pearl', 'Pearl', 8, 10, 10),
  ('obsidian', 'Obsidian', 9, 10, 10),
  ('diamond', 'Diamond', 10, 0, 10)
ON CONFLICT (id) DO NOTHING;

