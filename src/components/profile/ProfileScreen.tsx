import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Edit2, Share2, Flame, Award, BookOpen, Trophy } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useProfile } from '../../hooks/useProfile';
import { useStreak } from '../../hooks/useStreak';
import { useXP } from '../../hooks/useXP';
import { useAchievements } from '../../hooks/useAchievements';
import { getLeagueById } from '../../lib/leagueUtils';
import StatsTab from './StatsTab';
import AchievementsTab from './AchievementsTab';
import SettingsTab from './SettingsTab';

type Tab = 'overview' | 'achievements' | 'stats' | 'settings';

export default function ProfileScreen() {
  const { profile: authProfile } = useAuth();
  const { profile, stats, getUserProfile, getStats, isLoading } = useProfile(authProfile);
  const { streakStatus } = useStreak(authProfile);
  const { xpStatus } = useXP(authProfile);
  const { achievements, userAchievements } = useAchievements(authProfile);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    if (authProfile) {
      getUserProfile();
      getStats();
    }
  }, [authProfile, getUserProfile, getStats]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-poker-green mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  const league = profile ? getLeagueById(profile.leagueId) : null;
  const achievementsEarned = userAchievements.size;
  const totalAchievements = achievements.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-poker-green to-green-700 p-6 md:p-8">
        <div className="container mx-auto max-w-6xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              {/* Avatar */}
              <div className="w-20 h-20 rounded-full bg-white/20 border-4 border-white/30 flex items-center justify-center text-3xl font-bold">
                {profile?.username?.[0]?.toUpperCase() || 'U'}
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-1">{profile?.username || 'User'}</h1>
                {league && (
                  <div className="flex items-center gap-2">
                    <div
                      className="px-3 py-1 rounded-full text-sm font-semibold"
                      style={{ backgroundColor: `${league.color}20`, color: league.color }}
                    >
                      {league.name} League
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowEditModal(true)}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
              >
                <Edit2 className="w-5 h-5" />
              </button>
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: `${profile?.username}'s Poker Profile`,
                      text: `Check out my poker learning progress!`,
                    });
                  }
                }}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20"
            >
              <div className="flex items-center gap-2 mb-2">
                <Flame className="w-5 h-5 text-orange-400" />
                <span className="text-sm text-white/80">Streak</span>
              </div>
              <p className="text-2xl font-bold">{streakStatus.count}</p>
              <p className="text-xs text-white/60">days</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20"
            >
              <div className="flex items-center gap-2 mb-2">
                <Award className="w-5 h-5 text-purple-400" />
                <span className="text-sm text-white/80">Total XP</span>
              </div>
              <p className="text-2xl font-bold">{xpStatus.totalXP.toLocaleString()}</p>
              <p className="text-xs text-white/60">Level {xpStatus.currentLevel}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20"
            >
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="w-5 h-5 text-blue-400" />
                <span className="text-sm text-white/80">Lessons</span>
              </div>
              <p className="text-2xl font-bold">{stats?.totalLessons || 0}</p>
              <p className="text-xs text-white/60">completed</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20"
            >
              <div className="flex items-center gap-2 mb-2">
                <Trophy className="w-5 h-5 text-gold" />
                <span className="text-sm text-white/80">Achievements</span>
              </div>
              <p className="text-2xl font-bold">
                {achievementsEarned}/{totalAchievements}
              </p>
              <p className="text-xs text-white/60">unlocked</p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="container mx-auto max-w-6xl px-4 py-6">
        <div className="flex gap-2 mb-6 border-b border-white/10">
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'achievements', label: 'Achievements' },
              { id: 'stats', label: 'Stats' },
              { id: 'settings', label: 'Settings' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                px-6 py-3 font-semibold transition-colors relative
                ${
                  activeTab === tab.id
                    ? 'text-poker-green'
                    : 'text-white/60 hover:text-white/80'
                }
              `}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-poker-green"
                />
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
                <h2 className="text-2xl font-bold mb-4">Quick Stats</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-white/60 mb-1">Accuracy</p>
                    <p className="text-2xl font-bold">{stats?.accuracy || 0}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60 mb-1">Perfect Lessons</p>
                    <p className="text-2xl font-bold">{stats?.perfectLessons || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60 mb-1">Study Time</p>
                    <p className="text-2xl font-bold">{stats?.studyTime || 0}h</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
                <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
                <p className="text-white/60">Your recent learning activity will appear here.</p>
              </div>
            </div>
          )}

          {activeTab === 'achievements' && <AchievementsTab />}
          {activeTab === 'stats' && <StatsTab stats={stats} />}
          {activeTab === 'settings' && <SettingsTab />}
        </div>
      </div>
    </div>
  );
}

