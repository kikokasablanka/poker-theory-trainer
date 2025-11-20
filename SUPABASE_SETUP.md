# Supabase Setup Guide

## 1. Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in
3. Create a new project
4. Wait for the project to be fully provisioned

## 2. Get Your API Keys

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (this is your `VITE_SUPABASE_URL`)
   - **anon/public key** (this is your `VITE_SUPABASE_ANON_KEY`)

## 3. Set Up Environment Variables

1. Create a `.env.local` file in the root of your project
2. Add the following variables:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. Replace the placeholder values with your actual Supabase credentials

**Note:** The `.env.local` file is already in `.gitignore` and will not be committed to version control.

## 4. Set Up the Database Schema

1. In your Supabase project dashboard, go to **SQL Editor**
2. Open the `database-schema.sql` file from this project
3. Copy and paste the entire SQL script into the SQL Editor
4. Click **Run** to execute the script

This will create:
- `users` table - User profiles and progress (linked to Supabase Auth)
- `lessons_completed` table - Tracks completed lessons
- `achievements` table - User achievements
- `user_stats` table - Daily stats (hearts, challenges)
- All necessary indexes and Row Level Security (RLS) policies
- Automatic user profile creation trigger (creates a user record when someone signs up)

**Important:** The `users` table is automatically linked to Supabase Auth. When a user signs up via `supabase.auth.signUp()`, a corresponding record will be automatically created in the `users` table via a database trigger.

## 5. Verify Setup

After setting up, you can test the connection by importing and using the Supabase client:

```typescript
import { supabase } from './lib/supabase';

// Example: Sign up a user
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password123',
});
```

## Authentication

The Supabase client is configured with:
- Auto-refresh tokens
- Persistent sessions
- Session detection in URLs

You can use Supabase Auth methods like:
- `supabase.auth.signUp()`
- `supabase.auth.signInWithPassword()`
- `supabase.auth.signOut()`
- `supabase.auth.getSession()`

## Type Safety

All database tables have TypeScript types defined in `src/types/database.ts`. The Supabase client is typed with these definitions for full type safety.

