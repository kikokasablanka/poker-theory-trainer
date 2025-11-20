import { motion } from 'framer-motion';
import { Trophy, ArrowRight } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useDailyChallenge } from '../../hooks/useDailyChallenge';
import { useNavigate } from 'react-router-dom';
import type { ChallengeProgress } from '../../hooks/useDailyChallenge';

interface DailyChallengeProps {
  onComplete?: () => void;
}

export default function DailyChallenge({ onComplete }: DailyChallengeProps) {
  const { profile } = useAuth();
  const { todaysChallenge, isLoading } = useDailyChallenge(profile);
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 animate-pulse">
        <div className="h-6 bg-white/10 rounded w-1/2 mb-4"></div>
        <div className="h-4 bg-white/10 rounded w-3/4"></div>
      </div>
    );
  }

  if (!todaysChallenge) {
    return null;
  }

  const { challenge, progress, completed } = todaysChallenge;
  const progressPercentage = Math.min(100, (progress / challenge.target) * 100);
  const IconComponent = (LucideIcons as any)[challenge.icon] || LucideIcons.Trophy;

  const handleStart = () => {
    navigate('/learn');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-poker-green/20 to-green-700/20 backdrop-blur-sm rounded-xl p-6 border-2 border-poker-green/30 relative overflow-hidden"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-32 h-32 bg-poker-green rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-green-700 rounded-full blur-2xl"></div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-poker-green/20 flex items-center justify-center">
              <Trophy className="w-6 h-6 text-poker-green" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Today's Challenge</h3>
              <p className="text-sm text-white/70">Daily bonus opportunity</p>
            </div>
          </div>
          {completed && (
            <div className="px-3 py-1 bg-gold/20 border border-gold/50 rounded-full">
              <span className="text-xs font-semibold text-gold">✓ Complete</span>
            </div>
          )}
        </div>

        {/* Challenge Info */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <IconComponent className="w-5 h-5 text-poker-green" />
            <h4 className="font-semibold text-white">{challenge.title}</h4>
          </div>
          <p className="text-sm text-white/80 mb-3">{challenge.description}</p>

          {/* Progress Bar */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-white/70">Progress</span>
              <span className="text-sm font-semibold text-white">
                {progress}/{challenge.target}
              </span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-poker-green to-green-700 rounded-full"
              />
            </div>
          </div>

          {/* Reward */}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-white/70">Reward:</span>
            <span className="font-semibold text-gold">+{challenge.xpReward} XP</span>
          </div>
        </div>

        {/* Action Button */}
        {!completed ? (
          <button
            onClick={handleStart}
            className="w-full flex items-center justify-center gap-2 bg-poker-green active:bg-green-700 text-white min-h-[52px] py-3 rounded-xl font-semibold transition-colors shadow-lg text-mobile-base touch-target"
          >
            Start Challenge
            <ArrowRight className="w-5 h-5" />
          </button>
        ) : (
          <div className="text-center py-2">
            <p className="text-sm text-white/70">Challenge completed! 🎉</p>
            <p className="text-xs text-white/50 mt-1">New challenge tomorrow</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default memo(DailyChallenge);

