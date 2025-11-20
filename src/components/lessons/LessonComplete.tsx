import { motion } from 'framer-motion';
import { Award, Trophy, CheckCircle, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useEffect } from 'react';
import { useSound } from '../../hooks/useSound';

interface LessonCompleteProps {
  xpEarned: number;
  accuracy: number;
  isPerfect: boolean;
  onContinue: () => void;
  onReview: () => void;
}

export default function LessonComplete({
  xpEarned,
  accuracy,
  isPerfect,
  onContinue,
  onReview,
}: LessonCompleteProps) {
  const { playSound } = useSound();

  useEffect(() => {
    playSound('lesson-complete');
    if (isPerfect) {
      // Confetti celebration for perfect score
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
          colors: ['#FFD700', '#0D7C4C', '#8B5CF6', '#FF6B6B'],
        });
      }, 500);
    }
  }, [isPerfect]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-poker-green via-green-700 to-poker-green flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 space-y-6 text-center"
      >
        {/* Perfect Badge */}
        {isPerfect && (
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="flex justify-center"
          >
            <div className="relative">
              <Trophy className="w-20 h-20 text-gold" />
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="absolute -top-2 -right-2"
              >
                <Sparkles className="w-8 h-8 text-gold" />
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* Regular Completion Icon */}
        {!isPerfect && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="flex justify-center"
          >
            <CheckCircle className="w-16 h-16 text-poker-green" />
          </motion.div>
        )}

        {/* Title */}
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {isPerfect ? 'Perfect!' : 'Lesson Complete!'}
          </h2>
          {isPerfect && (
            <p className="text-gold font-semibold text-lg">Flawless performance! 🎉</p>
          )}
        </div>

        {/* XP Earned */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4"
        >
          <div className="flex items-center justify-center gap-2 text-white">
            <Award className="w-6 h-6" />
            <span className="text-2xl font-bold">+{xpEarned} XP</span>
          </div>
        </motion.div>

        {/* Accuracy */}
        <div className="space-y-2">
          <p className="text-gray-600 font-medium">Accuracy</p>
          <div className="relative">
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${accuracy}%` }}
                transition={{ duration: 1, delay: 0.6 }}
                className={`h-full ${
                  accuracy === 100
                    ? 'bg-gradient-to-r from-gold to-yellow-400'
                    : accuracy >= 80
                    ? 'bg-green-500'
                    : accuracy >= 60
                    ? 'bg-yellow-500'
                    : 'bg-orange-500'
                }`}
              />
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-2">{accuracy}%</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 pt-4">
          <button
            onClick={onContinue}
            className="w-full bg-poker-green text-white min-h-[52px] py-3 rounded-xl font-semibold active:bg-green-700 transition-colors shadow-lg text-mobile-base touch-target"
          >
            Continue
          </button>
          {!isPerfect && (
            <button
              onClick={onReview}
              className="w-full border-2 border-gray-300 text-gray-700 min-h-[52px] py-3 rounded-xl font-semibold active:bg-gray-50 transition-colors text-mobile-base touch-target"
            >
              Review Mistakes
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}


