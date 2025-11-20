import { Medal, Trophy, Gem, Crown, TrendingUp, TrendingDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { memo } from 'react';
import * as LucideIcons from 'lucide-react';
import { getLeagueById, getGemReward } from '../../lib/leagueUtils';
import type { LeagueStatus } from '../../types/leagues';

interface LeagueCardProps {
  leagueStatus: LeagueStatus;
}

function LeagueCard({ leagueStatus }: LeagueCardProps) {
  const league = getLeagueById(leagueStatus.currentLeague);

  if (!league) return null;

  // Get icon component
  const IconComponent = (LucideIcons as any)[league.icon] || LucideIcons.Medal;

  // Determine promotion/relegation status
  const gemReward = getGemReward(leagueStatus.rank);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-xl p-6 border-2"
      style={{ borderColor: league.color }}
    >
      {/* League Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center"
            style={{ backgroundColor: `${league.color}20` }}
          >
            <IconComponent className="w-6 h-6" style={{ color: league.color }} />
          </div>
          <div>
            <h2 className="text-xl font-bold" style={{ color: league.color }}>
              {league.name} League
            </h2>
            <p className="text-sm text-gray-600">Tier {league.tier}</p>
          </div>
        </div>
        {gemReward > 0 && (
          <div className="flex items-center gap-2 bg-gold/10 px-3 py-1 rounded-full">
            <Gem className="w-4 h-4 text-gold" />
            <span className="text-sm font-bold text-gold">+{gemReward}</span>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-600 mb-1">Your Rank</p>
          <p className="text-2xl font-bold text-gray-900">#{leagueStatus.rank}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-600 mb-1">Weekly XP</p>
          <p className="text-2xl font-bold text-purple-600">{leagueStatus.weeklyXP}</p>
        </div>
      </div>

      {/* Promotion/Relegation Status */}
      {leagueStatus.promotionZone && (
        <div className="bg-green-50 border-2 border-green-500 rounded-lg p-3 flex items-center gap-2 mb-2">
          <TrendingUp className="w-5 h-5 text-green-600" />
          <span className="text-sm font-semibold text-green-900">
            Promotion Zone! Keep it up! 🚀
          </span>
        </div>
      )}

      {leagueStatus.relegationZone && (
        <div className="bg-red-50 border-2 border-red-500 rounded-lg p-3 flex items-center gap-2 mb-2">
          <TrendingDown className="w-5 h-5 text-red-600" />
          <span className="text-sm font-semibold text-red-900">
            Relegation Zone - Study more to stay! ⚠️
          </span>
        </div>
      )}

      {!leagueStatus.promotionZone && !leagueStatus.relegationZone && (
        <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-3">
          <p className="text-sm text-blue-900 text-center">
            Keep learning to move up! 📚
          </p>
        </div>
      )}

      {/* Gem Rewards Info */}
      {gemReward > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <p className="text-xs text-gray-600 text-center">
            🎉 Top {leagueStatus.rank} finish earns {gemReward} gems!
          </p>
        </div>
      )}
    </motion.div>
  );
}

export default memo(LeagueCard);

