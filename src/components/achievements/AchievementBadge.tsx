import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import type { Achievement } from '../../types/achievements';

interface AchievementBadgeProps {
  achievement: Achievement;
  unlocked: boolean;
  progress?: number;
  maxProgress?: number;
  onClick?: () => void;
  size?: 'small' | 'medium' | 'large';
}

const rarityColors = {
  common: {
    border: 'border-gray-400',
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    icon: 'text-gray-600',
  },
  rare: {
    border: 'border-blue-500',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    icon: 'text-blue-600',
  },
  epic: {
    border: 'border-purple-500',
    bg: 'bg-purple-50',
    text: 'text-purple-700',
    icon: 'text-purple-600',
  },
  legendary: {
    border: 'border-gold',
    bg: 'bg-gold/10',
    text: 'text-gold',
    icon: 'text-gold',
  },
};

const sizeClasses = {
  small: {
    container: 'w-16 h-16',
    icon: 'w-6 h-6',
    text: 'text-xs',
  },
  medium: {
    container: 'w-24 h-24',
    icon: 'w-10 h-10',
    text: 'text-sm',
  },
  large: {
    container: 'w-32 h-32',
    icon: 'w-14 h-14',
    text: 'text-base',
  },
};

export default function AchievementBadge({
  achievement,
  unlocked,
  progress,
  maxProgress,
  onClick,
  size = 'medium',
}: AchievementBadgeProps) {
  const colors = rarityColors[achievement.rarity];
  const sizes = sizeClasses[size];
  const IconComponent = (LucideIcons as any)[achievement.icon] || LucideIcons.Award;

  const progressPercentage =
    progress !== undefined && maxProgress !== undefined
      ? Math.min(100, Math.round((progress / maxProgress) * 100))
      : 0;

  return (
    <motion.div
      whileHover={unlocked && onClick ? { scale: 1.05 } : {}}
      whileTap={unlocked && onClick ? { scale: 0.95 } : {}}
      onClick={onClick}
      className={`
        relative ${sizes.container} rounded-full border-4 ${colors.border}
        ${colors.bg} flex flex-col items-center justify-center
        ${unlocked ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed'}
        ${onClick ? 'hover:shadow-lg' : ''}
        transition-all
      `}
    >
      {/* Icon */}
      <div className="relative z-10">
        {unlocked ? (
          <IconComponent className={`${sizes.icon} ${colors.icon}`} />
        ) : (
          <Lock className={`${sizes.icon} text-gray-400`} />
        )}
      </div>

      {/* Progress Ring (for progress-based achievements) */}
      {!unlocked && progress !== undefined && maxProgress !== undefined && (
        <svg
          className="absolute inset-0 transform -rotate-90"
          style={{ width: '100%', height: '100%' }}
        >
          <circle
            cx="50%"
            cy="50%"
            r="45%"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            className={`${colors.icon} opacity-20`}
          />
          <motion.circle
            cx="50%"
            cy="50%"
            r="45%"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 45}%`}
            initial={{ strokeDashoffset: `${2 * Math.PI * 45}%` }}
            animate={{ strokeDashoffset: `${2 * Math.PI * 45 * (1 - progressPercentage / 100)}%` }}
            transition={{ duration: 0.5 }}
            className={colors.icon}
          />
        </svg>
      )}

      {/* Legendary Glow Effect */}
      {unlocked && achievement.rarity === 'legendary' && (
        <motion.div
          className="absolute inset-0 rounded-full"
          animate={{
            boxShadow: [
              `0 0 20px ${colors.icon}`,
              `0 0 30px ${colors.icon}`,
              `0 0 20px ${colors.icon}`,
            ],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}

      {/* Progress Text (small size only) */}
      {size === 'small' && !unlocked && progress !== undefined && maxProgress !== undefined && (
        <div className="absolute -bottom-6 text-xs text-gray-600 whitespace-nowrap">
          {progress}/{maxProgress}
        </div>
      )}
    </motion.div>
  );
}

