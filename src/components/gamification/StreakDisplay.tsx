import { useEffect, useState } from 'react';
import { Flame, Snowflake } from 'lucide-react';
import { motion, useAnimation } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useStreak } from '../../hooks/useStreak';
import { useAuth } from '../../hooks/useAuth';
import { useXP } from '../../hooks/useXP';
import { trackStreakMilestone, trackDay7Retention } from '../../lib/analytics';
import type { Milestone } from '../../lib/streakUtils';

interface StreakDisplayProps {
  showMotivationalText?: boolean;
  size?: 'small' | 'medium' | 'large';
}

export default function StreakDisplay({
  showMotivationalText = true,
  size = 'medium',
}: StreakDisplayProps) {
  const { profile } = useAuth();
  const { streakStatus, nextMilestone, isLoading } = useStreak(profile);
  const { xpStatus } = useXP(profile);
  const [celebratedMilestone, setCelebratedMilestone] = useState<Milestone | null>(null);
  const flameControls = useAnimation();

  // Animate flame based on streak length
  useEffect(() => {
    if (streakStatus.count > 0) {
      const intensity = Math.min(streakStatus.count / 100, 1); // Max intensity at 100 days
      const scale = 1 + intensity * 0.3; // Scale from 1 to 1.3
      const opacity = 0.8 + intensity * 0.2; // Opacity from 0.8 to 1

      flameControls.start({
        scale,
        opacity,
        transition: {
          duration: 0.5,
          ease: 'easeOut',
        },
      });
    } else {
      flameControls.start({
        scale: 0.8,
        opacity: 0.5,
        transition: {
          duration: 0.3,
        },
      });
    }
  }, [streakStatus.count, flameControls]);

  // Celebrate milestones when reached
  useEffect(() => {
    // Check if we just reached a milestone (7, 30, 100, 365 days)
    const milestones = [7, 30, 100, 365];
    const justReached = milestones.find(
      (days) => streakStatus.count === days
    );

    if (justReached && (!celebratedMilestone || celebratedMilestone.days !== justReached)) {
      const milestone = {
        days: justReached,
        label: justReached === 7 ? 'Week Warrior' : 
               justReached === 30 ? 'Monthly Master' :
               justReached === 100 ? 'Century Champion' : 'Year Legend',
        icon: justReached === 7 ? '🔥' : 
              justReached === 30 ? '⭐' :
              justReached === 100 ? '👑' : '🏆',
      };
      
      celebrateMilestone(milestone);
      setCelebratedMilestone(milestone);
      
      // Track streak milestone
      trackStreakMilestone(justReached, xpStatus.currentLevel);
      
      // Track day 7 retention
      if (justReached === 7) {
        trackDay7Retention(xpStatus.currentLevel, justReached);
      }
      
      // Reset celebration after 5 seconds
      setTimeout(() => {
        setCelebratedMilestone(null);
      }, 5000);
    }
  }, [streakStatus.count, celebratedMilestone, xpStatus.currentLevel]);

  const celebrateMilestone = (milestone: Milestone) => {
    // Confetti celebration
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval: NodeJS.Timeout = setInterval(function () {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);

      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      });
    }, 250);

    // Fireworks effect
    setTimeout(() => {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1'],
      });
    }, 500);
  };

  const sizeClasses = {
    small: {
      container: 'p-3',
      flame: 'w-8 h-8',
      text: 'text-lg',
      number: 'text-xl',
    },
    medium: {
      container: 'p-4',
      flame: 'w-12 h-12',
      text: 'text-xl',
      number: 'text-2xl',
    },
    large: {
      container: 'p-6',
      flame: 'w-16 h-16',
      text: 'text-2xl',
      number: 'text-3xl',
    },
  };

  const classes = sizeClasses[size];

  if (isLoading) {
    return (
      <div className={`${classes.container} flex items-center justify-center`}>
        <div className="animate-pulse text-gray-400">Loading streak...</div>
      </div>
    );
  }

  return (
    <div className={`${classes.container} bg-white rounded-xl shadow-lg border-2 border-poker-green/20`}>
      <div className="flex flex-col items-center space-y-3">
        {/* Flame Icon with Animation */}
        <div className="relative">
          <motion.div
            animate={flameControls}
            className="relative"
          >
            {streakStatus.frozen ? (
              <div className="relative">
                <Snowflake className={`${classes.flame} text-blue-400`} />
                <div className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  ❄️
                </div>
              </div>
            ) : (
              <Flame
                className={`${classes.flame} ${
                  streakStatus.count > 0
                    ? 'text-orange-500 fill-orange-500'
                    : 'text-gray-300 fill-gray-300'
                }`}
              />
            )}
          </motion.div>

          {/* Pulsing glow effect for active streaks */}
          {streakStatus.count > 0 && !streakStatus.frozen && (
            <motion.div
              className="absolute inset-0 rounded-full bg-orange-400 opacity-30"
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.5, 0.3],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          )}
        </div>

        {/* Streak Number */}
        <div className="text-center">
          <div className={`${classes.number} font-bold text-poker-green`}>
            {streakStatus.count}
          </div>
          <div className="text-sm text-gray-600 font-medium">
            {streakStatus.count === 1 ? 'day' : 'days'} streak
          </div>
        </div>

        {/* Motivational Text */}
        {showMotivationalText && (
          <div className="text-center space-y-1">
            {streakStatus.count > 0 ? (
              <>
                <p className={`${classes.text} font-semibold text-gray-800`}>
                  Don't break the chain! 🔥
                </p>
                {streakStatus.daysUntilReset > 0 && streakStatus.daysUntilReset < 1 && (
                  <p className="text-xs text-orange-600 font-medium">
                    Streak at risk! Complete a lesson today.
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-gray-600">
                Start your learning streak today!
              </p>
            )}
          </div>
        )}

        {/* Streak Freeze Indicator */}
        {streakStatus.frozen && (
          <div className="flex items-center gap-2 text-xs text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
            <Snowflake className="w-4 h-4" />
            <span className="font-medium">Streak Freeze Active</span>
          </div>
        )}

        {/* Next Milestone */}
        {nextMilestone && streakStatus.count > 0 && (
          <div className="text-center pt-2 border-t border-gray-200 w-full">
            <p className="text-xs text-gray-500">
              {nextMilestone.days - streakStatus.count} days until{' '}
              <span className="font-semibold text-poker-green">
                {nextMilestone.label} {nextMilestone.icon}
              </span>
            </p>
          </div>
        )}

        {/* Milestone Celebration Banner */}
        {celebratedMilestone && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="absolute -top-16 left-0 right-0 bg-gradient-to-r from-gold via-yellow-400 to-gold p-3 rounded-lg shadow-lg text-center z-50"
          >
            <p className="text-sm font-bold text-gray-900">
              🎉 {celebratedMilestone.label} - {celebratedMilestone.days} days! 🎉
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

