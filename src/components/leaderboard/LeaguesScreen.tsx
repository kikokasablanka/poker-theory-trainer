import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, Trophy, Medal, Crown } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLeagues } from '../../hooks/useLeagues';
import { getLeagueById, getDaysUntilWeekEnd, formatTimeRemaining } from '../../lib/leagueUtils';
import { usePullToRefresh } from '../../lib/gestures';
import LeagueCard from './LeagueCard';

export default function LeaguesScreen() {
  const { profile } = useAuth();
  const { leagueStatus, leaderboard, isLoading, getLeaderboard } = useLeagues(profile);
  const [showInfoModal, setShowInfoModal] = useState(false);

  // Pull to refresh
  const pullToRefresh = usePullToRefresh(async () => {
    if (leagueStatus) {
      await getLeaderboard(leagueStatus.currentLeague);
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-poker-green mx-auto mb-4"></div>
          <p className="text-gray-600">Loading league...</p>
        </div>
      </div>
    );
  }

  if (!leagueStatus) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">No league data available</p>
      </div>
    );
  }

  const league = getLeagueById(leagueStatus.currentLeague);
  const daysLeft = getDaysUntilWeekEnd();

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pb-20 safe-area-inset-bottom"
      {...pullToRefresh}
    >
      {/* Header */}
      <div className="bg-white shadow-md sticky top-0 z-10 safe-area-inset-top">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <h1 className="text-mobile-xl font-bold text-gray-900">Weekly League</h1>
              <p className="text-mobile-base text-gray-600">
                {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left this week
              </p>
            </div>
            <button
              onClick={() => setShowInfoModal(true)}
              className="min-w-[44px] min-h-[44px] p-2 active:bg-gray-100 rounded-lg transition-colors flex-shrink-0 ml-2"
            >
              <Info className="w-6 h-6 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-4xl space-y-6">
        {/* League Card */}
        <LeagueCard leagueStatus={leagueStatus} />

        {/* Leaderboard */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-poker-green to-green-700 p-4">
            <h2 className="text-xl font-bold text-white">Leaderboard</h2>
            <p className="text-white/90 text-sm">{league?.name} League</p>
          </div>

          <div className="divide-y divide-gray-200">
            {leaderboard.map((entry, index) => {
              const isPromotionZone = index < 10; // Top 10 promote
              const isRelegationZone = index >= 20; // Bottom 10 relegate (if applicable)
              const isTop3 = index < 3;

              return (
                <motion.div
                  key={entry.user_id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`
                    p-4 flex items-center gap-4
                    ${entry.isCurrentUser ? 'bg-poker-green/10 border-l-4 border-poker-green' : ''}
                    ${isPromotionZone ? 'bg-green-50' : ''}
                    ${isRelegationZone ? 'bg-red-50' : ''}
                  `}
                >
                  {/* Rank */}
                  <div className="flex-shrink-0 w-12 text-center">
                    {isTop3 ? (
                      <div className="flex items-center justify-center">
                        {index === 0 && <Trophy className="w-6 h-6 text-gold" />}
                        {index === 1 && <Medal className="w-6 h-6 text-gray-400" />}
                        {index === 2 && <Medal className="w-6 h-6 text-orange-400" />}
                      </div>
                    ) : (
                      <span className="text-lg font-bold text-gray-600">#{entry.rank}</span>
                    )}
                  </div>

                  {/* Username */}
                  <div className="flex-1">
                    <p className={`font-semibold ${entry.isCurrentUser ? 'text-poker-green' : 'text-gray-900'}`}>
                      {entry.username}
                      {entry.isCurrentUser && (
                        <span className="ml-2 text-xs text-poker-green">(You)</span>
                      )}
                    </p>
                    {isPromotionZone && (
                      <p className="text-xs text-green-600 font-medium">Promotion Zone 🚀</p>
                    )}
                    {isRelegationZone && (
                      <p className="text-xs text-red-600 font-medium">Relegation Zone ⚠️</p>
                    )}
                  </div>

                  {/* XP */}
                  <div className="flex-shrink-0">
                    <div className="text-right">
                      <p className="text-lg font-bold text-purple-600">{entry.weekly_xp}</p>
                      <p className="text-xs text-gray-500">XP</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Info Modal */}
      <AnimatePresence>
        {showInfoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setShowInfoModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-4">How Leagues Work</h2>
              <div className="space-y-4 text-sm text-gray-700">
                <div>
                  <p className="font-semibold mb-1">Weekly Competition</p>
                  <p>Compete against 29 other players in your league. Earn XP by completing lessons.</p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Promotion</p>
                  <p className="text-green-600">
                    Top 10 players are promoted to the next league tier at week's end.
                  </p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Relegation</p>
                  <p className="text-red-600">
                    Bottom 10 players are relegated to the previous league tier.
                  </p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Gem Rewards</p>
                  <p>
                    Finish in the top 3 to earn gems: 1st place = 200 gems, 2nd = 100 gems, 3rd = 50
                    gems.
                  </p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Weekly Reset</p>
                  <p>Leagues reset every Monday. Your weekly XP resets to 0.</p>
                </div>
              </div>
              <button
                onClick={() => setShowInfoModal(false)}
                className="w-full mt-6 bg-poker-green text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors"
              >
                Got it!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

