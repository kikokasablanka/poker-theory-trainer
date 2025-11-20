import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import {
  getLeagueById,
  getPromotionCount,
  getRelegationCount,
  getGemReward,
  getWeekStart,
  getDaysUntilWeekEnd,
  isNewWeek,
  LEAGUES,
} from '../lib/leagueUtils';
import type { LeaderboardEntry, LeagueStatus } from '../types/leagues';
import type { User } from '../types/database';

interface UseLeaguesReturn {
  leagueStatus: LeagueStatus | null;
  leaderboard: LeaderboardEntry[];
  getCurrentLeague: () => Promise<string | null>;
  getLeaderboard: (leagueId: string) => Promise<LeaderboardEntry[]>;
  addXPToLeague: (amount: number) => Promise<{ success: boolean; newXP: number }>;
  isLoading: boolean;
  error: string | null;
}

const LEAGUE_SIZE = 30;

export function useLeagues(user: User | null): UseLeaguesReturn {
  const [leagueStatus, setLeagueStatus] = useState<LeagueStatus | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getLeaderboardInternal = useCallback(
    async (leagueId: string): Promise<LeaderboardEntry[]> => {
      if (!user) return [];

      try {
        // Get all members of this league, ordered by weekly_xp descending
        const { data: members, error: membersError } = await supabase
          .from('league_members')
          .select('user_id, weekly_xp')
          .eq('league_id', leagueId)
          .order('weekly_xp', { ascending: false })
          .limit(LEAGUE_SIZE);

        if (membersError) throw membersError;

        // Get usernames for all members
        const userIds = members?.map((m) => m.user_id) || [];
        const { data: users, error: usersError } = await supabase
          .from('users')
          .select('id, username')
          .in('id', userIds);

        if (usersError) throw usersError;

        // Create leaderboard entries
        const entries: LeaderboardEntry[] =
          members?.map((member, index) => {
            const userData = users?.find((u) => u.id === member.user_id);
            return {
              rank: index + 1,
              user_id: member.user_id,
              username: userData?.username || 'Unknown',
              weekly_xp: member.weekly_xp,
              isCurrentUser: member.user_id === user.id,
            };
          }) || [];

        return entries;
      } catch (err: any) {
        console.error('Error getting leaderboard:', err);
        return [];
      }
    },
    [user]
  );

  const loadLeagueStatus = useCallback(
    async (leagueId: string) => {
      if (!user) return;

      try {
        // Get user's league member record
        const { data: member, error: memberError } = await supabase
          .from('league_members')
          .select('weekly_xp, league_id')
          .eq('user_id', user.id)
          .single();

        if (memberError) throw memberError;

        // Get leaderboard to find user's rank
        const leaderboardData = await getLeaderboardInternal(member.league_id);

        const userEntry = leaderboardData.find((entry) => entry.isCurrentUser);
        const rank = userEntry?.rank || 0;

        const promotionCount = getPromotionCount(member.league_id);
        const relegationCount = getRelegationCount(member.league_id);

        setLeagueStatus({
          currentLeague: member.league_id,
          rank,
          weeklyXP: member.weekly_xp,
          promotionZone: rank > 0 && rank <= promotionCount,
          relegationZone:
            rank > 0 && rank > LEAGUE_SIZE - relegationCount && relegationCount > 0,
          daysUntilReset: getDaysUntilWeekEnd(),
        });

        setLeaderboard(leaderboardData);
        setIsLoading(false);
      } catch (err: any) {
        console.error('Error loading league status:', err);
        setError(err.message);
        setIsLoading(false);
      }
    },
    [user, getLeaderboardInternal]
  );

  const initializeUserLeague = useCallback(async () => {
    if (!user) return;

    try {
      // Check if user is already in a league
      const { data: existingMember } = await supabase
        .from('league_members')
        .select('league_id, weekly_xp, week_start')
        .eq('user_id', user.id)
        .single();

      const weekStart = getWeekStart().toISOString();

      if (!existingMember) {
        // New user - join Bronze league
        const { error: joinError } = await supabase.from('league_members').insert({
          league_id: 'bronze',
          user_id: user.id,
          weekly_xp: 0,
          week_start: weekStart,
        });

        if (joinError) throw joinError;

        // Update user's current_league
        await supabase
          .from('users')
          .update({ current_league: 'bronze' })
          .eq('id', user.id);

        await loadLeagueStatus('bronze');
      } else {
        // Check if new week - reset weekly XP
        const existingWeekStart = new Date(existingMember.week_start);
        const currentWeekStart = getWeekStart();

        if (existingWeekStart < currentWeekStart) {
          // New week - reset weekly XP
          await supabase
            .from('league_members')
            .update({
              weekly_xp: 0,
              week_start: currentWeekStart.toISOString(),
            })
            .eq('user_id', user.id);
        }

        await loadLeagueStatus(existingMember.league_id);
      }
    } catch (err: any) {
      console.error('Error initializing league:', err);
      setError(err.message);
      setIsLoading(false);
    }
  }, [user, loadLeagueStatus]);

  // Initialize user in league if not already
  useEffect(() => {
    if (user) {
      initializeUserLeague();
    } else {
      setIsLoading(false);
    }
  }, [user, initializeUserLeague]);


  const getCurrentLeague = useCallback(async (): Promise<string | null> => {
    if (!user) return null;

    try {
      const { data, error: fetchError } = await supabase
        .from('league_members')
        .select('league_id')
        .eq('user_id', user.id)
        .single();

      if (fetchError) throw fetchError;
      return data?.league_id || 'bronze';
    } catch (err: any) {
      console.error('Error getting current league:', err);
      return 'bronze';
    }
  }, [user]);

  const getLeaderboard = useCallback(
    async (leagueId: string): Promise<LeaderboardEntry[]> => {
      return getLeaderboardInternal(leagueId);
    },
    [getLeaderboardInternal]
  );

  const addXPToLeague = useCallback(
    async (amount: number): Promise<{ success: boolean; newXP: number }> => {
      if (!user) {
        return { success: false, newXP: 0 };
      }

      try {
        // Get current league member record
        const { data: member, error: fetchError } = await supabase
          .from('league_members')
          .select('weekly_xp, league_id')
          .eq('user_id', user.id)
          .single();

        if (fetchError) throw fetchError;

        const newXP = (member?.weekly_xp || 0) + amount;

        // Update weekly XP
        const { error: updateError } = await supabase
          .from('league_members')
          .update({ weekly_xp: newXP })
          .eq('user_id', user.id);

        if (updateError) throw updateError;

        // Reload leaderboard
        if (member) {
          await loadLeagueStatus(member.league_id);
        }

        return { success: true, newXP };
      } catch (err: any) {
        console.error('Error adding XP to league:', err);
        return { success: false, newXP: 0 };
      }
    },
    [user]
  );

  return {
    leagueStatus,
    leaderboard,
    getCurrentLeague,
    getLeaderboard,
    addXPToLeague,
    isLoading,
    error,
  };
}

