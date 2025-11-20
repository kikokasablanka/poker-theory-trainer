import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { useXP } from '../hooks/useXP';
import { useGems } from '../hooks/useGems';
import { useStreak } from '../hooks/useStreak';
import XPDisplay from './gamification/XPDisplay';
import GemsDisplay from './gamification/GemsDisplay';
import StreakDisplay from './gamification/StreakDisplay';
import HeartsDisplay from './gamification/HeartsDisplay';

export default function MobileHeader() {
  const { profile, logout } = useAuth();
  const { xpStatus } = useXP(profile);
  const { gemStatus } = useGems(profile);
  const { streakStatus } = useStreak(profile);

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm border-b border-gray-200 safe-area-inset-top">
      <div className="px-4 py-3">
        {/* Top Row: Logo and User */}
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-xl font-bold text-poker-green">Poker Trainer</h1>
          {profile && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-poker-green/20 flex items-center justify-center">
                <span className="text-sm font-semibold text-poker-green">
                  {profile.username?.[0]?.toUpperCase() || 'U'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Row: Stats */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="flex-shrink-0">
              <StreakDisplay size="small" showMotivationalText={false} />
            </div>
            <div className="flex-shrink-0">
              <XPDisplay size="small" showLevel={false} />
            </div>
            <div className="flex-shrink-0">
              <GemsDisplay size="small" />
            </div>
          </div>
          <div className="flex-shrink-0">
            <HeartsDisplay />
          </div>
        </div>
      </div>
    </header>
  );
}

