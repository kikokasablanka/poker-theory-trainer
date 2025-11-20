import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, SortAsc, SortDesc } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useAchievements } from '../../hooks/useAchievements';
import AchievementBadge from '../achievements/AchievementBadge';
import type { Achievement } from '../../types/achievements';

type FilterType = 'all' | 'earned' | 'locked';
type SortType = 'rarity' | 'recent';

export default function AchievementsTab() {
  const { profile } = useAuth();
  const { achievements, userAchievements, achievementProgress, getProgress } = useAchievements(profile);
  const [filter, setFilter] = useState<FilterType>('all');
  const [sort, setSort] = useState<SortType>('rarity');
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);

  const rarityOrder = { legendary: 4, epic: 3, rare: 2, common: 1 };

  const filteredAndSorted = achievements
    .filter((achievement) => {
      const unlocked = userAchievements.has(achievement.id);
      if (filter === 'earned') return unlocked;
      if (filter === 'locked') return !unlocked;
      return true;
    })
    .sort((a, b) => {
      if (sort === 'rarity') {
        return rarityOrder[b.rarity] - rarityOrder[a.rarity];
      }
      // Recent would need unlock date - for now, just by ID
      return a.id.localeCompare(b.id);
    });

  return (
    <div className="space-y-6">
      {/* Filters and Sort */}
      <div className="flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-white/60" />
          <span className="text-white/60">Filter:</span>
          <div className="flex gap-2">
            {(['all', 'earned', 'locked'] as FilterType[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors capitalize ${
                  filter === f
                    ? 'bg-poker-green text-white'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <SortAsc className="w-5 h-5 text-white/60" />
          <span className="text-white/60">Sort:</span>
          <div className="flex gap-2">
            {(['rarity', 'recent'] as SortType[]).map((s) => (
              <button
                key={s}
                onClick={() => setSort(s)}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors capitalize ${
                  sort === s
                    ? 'bg-poker-green text-white'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
        <AnimatePresence>
          {filteredAndSorted.map((achievement) => {
            const unlocked = userAchievements.has(achievement.id);
            const progress = getProgress(achievement.id);

            return (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center"
              >
                <div onClick={() => setSelectedAchievement(achievement)}>
                  <AchievementBadge
                    achievement={achievement}
                    unlocked={unlocked}
                    progress={progress?.progress}
                    maxProgress={progress?.maxProgress}
                    size="medium"
                  />
                </div>
                <div className="mt-3 text-center">
                  <p className="text-sm font-semibold mb-1">{achievement.title}</p>
                  {!unlocked && progress && (
                    <div className="w-24 bg-white/10 rounded-full h-1.5 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${(progress.progress / progress.maxProgress) * 100}%`,
                        }}
                        className="bg-poker-green h-full"
                      />
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Achievement Detail Modal */}
      <AnimatePresence>
        {selectedAchievement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={() => setSelectedAchievement(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gray-800 rounded-2xl p-8 max-w-md w-full border border-white/10"
            >
              <div className="flex justify-center mb-6">
                <AchievementBadge
                  achievement={selectedAchievement}
                  unlocked={userAchievements.has(selectedAchievement.id)}
                  progress={getProgress(selectedAchievement.id)?.progress}
                  maxProgress={getProgress(selectedAchievement.id)?.maxProgress}
                  size="large"
                />
              </div>
              <h3 className="text-2xl font-bold text-center mb-2">{selectedAchievement.title}</h3>
              <p className="text-white/60 text-center mb-4">{selectedAchievement.description}</p>
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className="text-center">
                  <p className="text-sm text-white/60">Rarity</p>
                  <p className="font-semibold capitalize">{selectedAchievement.rarity}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-white/60">Reward</p>
                  <p className="font-semibold text-gold">{selectedAchievement.gemReward} gems</p>
                </div>
              </div>
              {!userAchievements.has(selectedAchievement.id) && (
                <div className="bg-white/5 rounded-lg p-4">
                  <p className="text-sm text-white/60 mb-2">Progress</p>
                  <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${
                          ((getProgress(selectedAchievement.id)?.progress || 0) /
                            (getProgress(selectedAchievement.id)?.maxProgress || 1)) *
                          100
                        }%`,
                      }}
                      className="bg-poker-green h-full"
                    />
                  </div>
                  <p className="text-xs text-white/60 mt-2">
                    {getProgress(selectedAchievement.id)?.progress || 0} /{' '}
                    {getProgress(selectedAchievement.id)?.maxProgress || 1}
                  </p>
                </div>
              )}
              <button
                onClick={() => setSelectedAchievement(null)}
                className="w-full mt-6 bg-poker-green hover:bg-green-700 py-3 rounded-xl font-semibold transition-colors"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

