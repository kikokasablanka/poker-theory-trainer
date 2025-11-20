import { motion, AnimatePresence } from 'framer-motion';
import { X, Share2, Gem } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useEffect } from 'react';
import * as LucideIcons from 'lucide-react';
import type { Achievement } from '../../types/achievements';

interface AchievementUnlockedProps {
  achievement: Achievement;
  gemReward: number;
  isOpen: boolean;
  onClose: () => void;
  onShare?: () => void;
}

const rarityColors = {
  common: {
    border: 'border-gray-400',
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    glow: 'shadow-gray-400',
  },
  rare: {
    border: 'border-blue-500',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    glow: 'shadow-blue-500',
  },
  epic: {
    border: 'border-purple-500',
    bg: 'bg-purple-50',
    text: 'text-purple-700',
    glow: 'shadow-purple-500',
  },
  legendary: {
    border: 'border-gold',
    bg: 'bg-gold/10',
    text: 'text-gold',
    glow: 'shadow-gold',
  },
};

export default function AchievementUnlocked({
  achievement,
  gemReward,
  isOpen,
  onClose,
  onShare,
}: AchievementUnlockedProps) {
  const { playSound } = useSound();
  const colors = rarityColors[achievement.rarity];
  const IconComponent = (LucideIcons as any)[achievement.icon] || LucideIcons.Award;

  useEffect(() => {
    if (isOpen) {
      playSound('achievement-unlock');
      // Confetti effect
      const duration = achievement.rarity === 'legendary' ? 5000 : 3000;
      const animationEnd = Date.now() + duration;
      const defaults = {
        startVelocity: 30,
        spread: 360,
        ticks: 60,
        zIndex: 9999,
      };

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

      // Special effect for legendary
      if (achievement.rarity === 'legendary') {
        setTimeout(() => {
          confetti({
            particleCount: 200,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#FFD700', '#FFA500', '#FF6347', '#FF1493'],
          });
        }, 500);
      }

      return () => clearInterval(interval);
    }
  }, [isOpen, achievement.rarity]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 text-center relative overflow-hidden"
        >
          {/* Rarity Glow Background */}
          <div
            className={`absolute inset-0 opacity-20 ${colors.bg}`}
            style={{
              background: `radial-gradient(circle at center, ${colors.bg} 0%, transparent 70%)`,
            }}
          />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors z-10"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>

          {/* Achievement Badge */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="relative mx-auto mb-6"
          >
            <div
              className={`
                w-32 h-32 rounded-full border-4 ${colors.border}
                ${colors.bg} flex items-center justify-center
                ${colors.glow} shadow-2xl
              `}
            >
              <IconComponent className="w-16 h-16" style={{ color: colors.text }} />
            </div>

            {/* Legendary Sparkle Effect */}
            {achievement.rarity === 'legendary' && (
              <motion.div
                className="absolute inset-0 rounded-full"
                animate={{
                  boxShadow: [
                    `0 0 30px ${colors.text}`,
                    `0 0 50px ${colors.text}`,
                    `0 0 30px ${colors.text}`,
                  ],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            )}
          </motion.div>

          {/* Title */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className={`text-3xl font-bold mb-2 ${colors.text}`}
          >
            Achievement Unlocked!
          </motion.h2>

          {/* Achievement Name */}
          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-2xl font-bold text-gray-900 mb-2"
          >
            {achievement.title}
          </motion.h3>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-gray-600 mb-6"
          >
            {achievement.description}
          </motion.p>

          {/* Gem Reward */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.7, type: 'spring' }}
            className="bg-gradient-to-r from-gold to-yellow-400 rounded-xl p-4 mb-6"
          >
            <div className="flex items-center justify-center gap-2 text-white">
              <Gem className="w-6 h-6" />
              <span className="text-2xl font-bold">+{gemReward} Gems</span>
            </div>
          </motion.div>

          {/* Rarity Badge */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className={`inline-block px-4 py-2 rounded-full ${colors.bg} ${colors.border} border-2 mb-6`}
          >
            <span className={`font-semibold ${colors.text} capitalize`}>
              {achievement.rarity}
            </span>
          </motion.div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            {onShare && (
              <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9 }}
                onClick={onShare}
                className="flex-1 border-2 border-gray-300 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
              >
                <Share2 className="w-5 h-5" />
                Share
              </motion.button>
            )}
            <motion.button
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.9 }}
              onClick={onClose}
              className="flex-1 bg-poker-green text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors"
            >
              Continue
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

