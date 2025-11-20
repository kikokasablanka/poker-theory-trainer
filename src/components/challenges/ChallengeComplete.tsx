import { motion } from 'framer-motion';
import { Trophy, Award, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useXP } from '../../hooks/useXP';
import { trackDailyChallengeCompleted } from '../../lib/analytics';
import type { ChallengeProgress } from '../../hooks/useDailyChallenge';

interface ChallengeCompleteProps {
  challenge: ChallengeProgress;
  onClose: () => void;
}

export default function ChallengeComplete({ challenge, onClose }: ChallengeCompleteProps) {
  const { profile } = useAuth();
  const { xpStatus } = useXP(profile);

  useEffect(() => {
    // Track daily challenge completed
    trackDailyChallengeCompleted(
      challenge.challenge.id,
      challenge.streakDays,
      xpStatus.currentLevel
    );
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
        colors: ['#0D7C4C', '#FFD700', '#8B5CF6', '#FF6B6B'],
      });
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl shadow-2xl max-w-md w-full p-8 text-center border-2 border-poker-green/50 relative overflow-hidden"
      >
        {/* Background Glow */}
        <div className="absolute inset-0 bg-poker-green/10 blur-3xl"></div>

        <div className="relative z-10">
          {/* Trophy Icon */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="flex justify-center mb-6"
          >
            <div className="relative">
              <Trophy className="w-24 h-24 text-gold" />
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="absolute -top-2 -right-2"
              >
                <Award className="w-8 h-8 text-gold" />
              </motion.div>
            </div>
          </motion.div>

          {/* Title */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-3xl font-bold text-white mb-2"
          >
            Challenge Complete!
          </motion.h2>

          {/* Challenge Name */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-xl text-poker-green font-semibold mb-6"
          >
            {challenge.challenge.title}
          </motion.p>

          {/* XP Reward */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, type: 'spring' }}
            className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 mb-6"
          >
            <div className="flex items-center justify-center gap-2 text-white">
              <Award className="w-6 h-6" />
              <span className="text-3xl font-bold">+{challenge.challenge.xpReward} XP</span>
            </div>
          </motion.div>

          {/* Streak Bonus */}
          {challenge.streakDays > 1 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-orange-500/20 border-2 border-orange-500/50 rounded-xl p-4 mb-6"
            >
              <div className="flex items-center justify-center gap-2">
                <Flame className="w-6 h-6 text-orange-400" />
                <div>
                  <p className="font-semibold text-orange-400">
                    {challenge.streakDays} Day Streak! 🔥
                  </p>
                  <p className="text-sm text-white/70">Keep it going!</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Message */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-white/70 mb-6"
          >
            New challenge tomorrow! Come back for more rewards.
          </motion.p>

          {/* Continue Button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            onClick={onClose}
            className="w-full bg-poker-green text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors shadow-lg"
          >
            Continue
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}

