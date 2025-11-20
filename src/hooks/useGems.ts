import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { getGemEarningAmount, getAchievementGemAmount } from '../lib/gemsUtils';
import type { GemEarningReason, GemPurchaseItem, GemStatus, GemTransaction } from '../types/gems';
import type { User } from '../types/database';

interface UseGemsReturn {
  gemStatus: GemStatus;
  getCurrentGems: () => Promise<number>;
  addGems: (
    amount: number,
    reason: GemEarningReason | string,
    metadata?: { achievementType?: string }
  ) => Promise<{ success: boolean; newTotal: number; transaction: GemTransaction | null }>;
  spendGems: (
    amount: number,
    item: GemPurchaseItem
  ) => Promise<{ success: boolean; message?: string; newTotal: number }>;
  canAfford: (price: number) => boolean;
  isLoading: boolean;
  error: string | null;
  recentEarning: { amount: number; reason: string } | null;
}

export function useGems(user: User | null): UseGemsReturn {
  const [gemStatus, setGemStatus] = useState<GemStatus>({
    currentGems: 0,
    totalEarned: 0,
    totalSpent: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recentEarning, setRecentEarning] = useState<{ amount: number; reason: string } | null>(
    null
  );

  // Initialize gem status from user
  useEffect(() => {
    if (user) {
      setGemStatus({
        currentGems: user.gems || 0,
        totalEarned: 0, // Will be calculated from transactions
        totalSpent: 0, // Will be calculated from transactions
      });
      fetchTransactionStats();
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }, [user]);

  // Fetch transaction statistics
  const fetchTransactionStats = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error: fetchError } = await supabase
        .from('gem_transactions')
        .select('amount')
        .eq('user_id', user.id);

      if (fetchError) throw fetchError;

      const totalEarned = data
        .filter((t) => t.amount > 0)
        .reduce((sum, t) => sum + t.amount, 0);
      const totalSpent = Math.abs(
        data.filter((t) => t.amount < 0).reduce((sum, t) => sum + t.amount, 0)
      );

      setGemStatus((prev) => ({
        ...prev,
        totalEarned,
        totalSpent,
      }));
    } catch (err: any) {
      console.error('Error fetching transaction stats:', err);
    }
  }, [user]);

  // Get current gems count
  const getCurrentGems = useCallback(async (): Promise<number> => {
    if (!user) return 0;

    try {
      const { data, error: fetchError } = await supabase
        .from('users')
        .select('gems')
        .eq('id', user.id)
        .single();

      if (fetchError) throw fetchError;
      return data.gems || 0;
    } catch (err: any) {
      console.error('Error getting current gems:', err);
      return 0;
    }
  }, [user]);

  // Add gems with reason
  const addGems = useCallback(
    async (
      amount: number,
      reason: GemEarningReason | string,
      metadata?: { achievementType?: string }
    ): Promise<{ success: boolean; newTotal: number; transaction: GemTransaction | null }> => {
      if (!user) {
        return { success: false, newTotal: 0, transaction: null };
      }

      // Calculate amount based on reason if not provided
      let finalAmount = amount;
      if (amount === 0) {
        if (reason === 'achievement' && metadata?.achievementType) {
          finalAmount = getAchievementGemAmount(metadata.achievementType);
        } else if (typeof reason === 'string' && reason.startsWith('streak_milestone_')) {
          finalAmount = getGemEarningAmount(reason as GemEarningReason);
        } else {
          finalAmount = getGemEarningAmount(reason as GemEarningReason);
        }
      }

      try {
        setIsLoading(true);
        setError(null);

        const newTotal = (user.gems || 0) + finalAmount;

        // Update user gems
        const { error: updateError } = await supabase
          .from('users')
          .update({ gems: newTotal })
          .eq('id', user.id);

        if (updateError) throw updateError;

        // Create transaction record
        const { data: transaction, error: transactionError } = await supabase
          .from('gem_transactions')
          .insert({
            user_id: user.id,
            amount: finalAmount,
            reason: reason,
          })
          .select()
          .single();

        if (transactionError) throw transactionError;

        // Update local state
        setGemStatus((prev) => ({
          currentGems: newTotal,
          totalEarned: prev.totalEarned + finalAmount,
          totalSpent: prev.totalSpent,
        }));

        // Show earning animation
        setRecentEarning({ amount: finalAmount, reason });
        setTimeout(() => {
          setRecentEarning(null);
        }, 2000);

        setIsLoading(false);

        return {
          success: true,
          newTotal,
          transaction: transaction as GemTransaction,
        };
      } catch (err: any) {
        console.error('Error adding gems:', err);
        setError(err.message);
        setIsLoading(false);
        return {
          success: false,
          newTotal: user.gems || 0,
          transaction: null,
        };
      }
    },
    [user]
  );

  // Spend gems
  const spendGems = useCallback(
    async (
      amount: number,
      item: GemPurchaseItem
    ): Promise<{ success: boolean; message?: string; newTotal: number }> => {
      if (!user) {
        return { success: false, message: 'User not found', newTotal: 0 };
      }

      const currentGems = user.gems || 0;

      if (currentGems < amount) {
        return {
          success: false,
          message: `Insufficient gems. Need ${amount}, have ${currentGems}`,
          newTotal: currentGems,
        };
      }

      try {
        setIsLoading(true);
        setError(null);

        const newTotal = currentGems - amount;

        // Update user gems
        const { error: updateError } = await supabase
          .from('users')
          .update({ gems: newTotal })
          .eq('id', user.id);

        if (updateError) throw updateError;

        // Create transaction record
        const { error: transactionError } = await supabase
          .from('gem_transactions')
          .insert({
            user_id: user.id,
            amount: -amount, // Negative for spending
            reason: 'purchase',
            item_id: item,
          });

        if (transactionError) throw transactionError;

        // Update local state
        setGemStatus((prev) => ({
          currentGems: newTotal,
          totalEarned: prev.totalEarned,
          totalSpent: prev.totalSpent + amount,
        }));

        setIsLoading(false);

        return {
          success: true,
          message: 'Purchase successful!',
          newTotal,
        };
      } catch (err: any) {
        console.error('Error spending gems:', err);
        setError(err.message);
        setIsLoading(false);
        return {
          success: false,
          message: err.message,
          newTotal: currentGems,
        };
      }
    },
    [user]
  );

  // Check if user can afford price
  const canAfford = useCallback(
    (price: number): boolean => {
      return (user?.gems || 0) >= price;
    },
    [user]
  );

  return {
    gemStatus,
    getCurrentGems,
    addGems,
    spendGems,
    canAfford,
    isLoading,
    error,
    recentEarning,
  };
}

