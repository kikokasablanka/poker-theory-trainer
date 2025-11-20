import { useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Sparkles } from 'lucide-react';
import { useXP } from '../../hooks/useXP';
import { useAuth } from '../../hooks/useAuth';
import XPAnimation from './XPAnimation';
import type { XPAward } from '../../types/xp';

interface XPDisplayProps {
  size?: 'small' | 'medium' | 'large';
  showLevel?: boolean;
  showProgress?: boolean;
}

export interface XPDisplayRef {
  showAward: (award: XPAward) => void;
}

const XPDisplay = forwardRef<XPDisplayRef, XPDisplayProps>(
  ({ size = 'medium', showLevel = true, showProgress = true }, ref) => {
    const { profile } = useAuth();
    const { xpStatus, isLoading, recentAward: hookAward } = useXP(profile);
    const [recentAward, setRecentAward] = useState<XPAward | null>(null);
    const [showLevelUp, setShowLevelUp] = useState(false);
    const [previousLevel, setPreviousLevel] = useState(xpStatus.currentLevel);

    // Sync with hook's recent award
    useEffect(() => {
      if (hookAward) {
        setRecentAward(hookAward);
      }
    }, [hookAward]);

    // Expose method to show award animation
    useImperativeHandle(ref, () => ({
      showAward: (award: XPAward) => {
        setRecentAward(award);
        setTimeout(() => {
          setRecentAward(null);
        }, 2000);
      },
    }));

    // Detect level up
    useEffect(() => {
      if (xpStatus.currentLevel > previousLevel) {
        setShowLevelUp(true);
        setPreviousLevel(xpStatus.currentLevel);
        
        // Hide level up animation after 3 seconds
        const timer = setTimeout(() => {
          setShowLevelUp(false);
        }, 3000);

        return () => clearTimeout(timer);
      }
    }, [xpStatus.currentLevel, previousLevel]);

  // Size configurations
  const sizeConfig = {
    small: {
      container: 'w-20 h-20',
      circle: 'w-16 h-16',
      text: 'text-lg',
      level: 'text-xl',
      stroke: 4,
    },
    medium: {
      container: 'w-32 h-32',
      circle: 'w-28 h-28',
      text: 'text-xl',
      level: 'text-2xl',
      stroke: 6,
    },
    large: {
      container: 'w-40 h-40',
      circle: 'w-36 h-36',
      text: 'text-2xl',
      level: 'text-3xl',
      stroke: 8,
    },
  };

  const config = sizeConfig[size];
  const circumference = 2 * Math.PI * (parseInt(config.circle) / 2 - config.stroke);
  const offset = circumference * (1 - xpStatus.xpProgress);

    if (isLoading) {
    return (
      <div className={`${config.container} flex items-center justify-center`}>
        <div className="animate-pulse text-purple-400">Loading...</div>
      </div>
    );
  }

    return (
      <div className="relative">
      {/* XP Animation Overlay */}
      <AnimatePresence>
        {recentAward && (
          <XPAnimation amount={recentAward.amount} playSound={true} />
        )}
      </AnimatePresence>

      {/* Level Up Animation */}
      <AnimatePresence>
        {showLevelUp && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="bg-gradient-to-br from-purple-500 via-purple-600 to-purple-700 rounded-3xl p-8 shadow-2xl text-center max-w-sm mx-4"
            >
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="inline-block mb-4"
              >
                <Award className="w-16 h-16 text-gold" />
              </motion.div>
              <h2 className="text-3xl font-bold text-white mb-2">Level Up!</h2>
              <p className="text-2xl font-bold text-gold mb-4">Level {xpStatus.currentLevel}</p>
              <div className="flex items-center justify-center gap-2 text-white/80">
                <Sparkles className="w-5 h-5" />
                <span>Keep learning to level up more!</span>
                <Sparkles className="w-5 h-5" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* XP Display */}
      <div className={`${config.container} relative flex items-center justify-center`}>
        {/* Circular Progress Ring */}
        <svg
          className={`${config.circle} transform -rotate-90`}
          viewBox={`0 0 ${parseInt(config.circle)} ${parseInt(config.circle)}`}
        >
          {/* Background circle */}
          <circle
            cx={parseInt(config.circle) / 2}
            cy={parseInt(config.circle) / 2}
            r={parseInt(config.circle) / 2 - config.stroke}
            fill="none"
            stroke="currentColor"
            strokeWidth={config.stroke}
            className="text-gray-200"
          />
          {/* Progress circle */}
          <motion.circle
            cx={parseInt(config.circle) / 2}
            cy={parseInt(config.circle) / 2}
            r={parseInt(config.circle) / 2 - config.stroke}
            fill="none"
            stroke="url(#gradient)"
            strokeWidth={config.stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
          {/* Gradient definition */}
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="50%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#C4B5FD" />
            </linearGradient>
          </defs>
        </svg>

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {showLevel && (
            <motion.div
              key={xpStatus.currentLevel}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className={`${config.level} font-bold bg-gradient-to-r from-purple-600 to-purple-400 bg-clip-text text-transparent`}
            >
              {xpStatus.currentLevel}
            </motion.div>
          )}
          {showProgress && (
            <div className={`${config.text} text-xs text-gray-600 mt-1`}>
              {xpStatus.xpRemaining} XP
            </div>
          )}
        </div>

        {/* XP Amount Badge (when award received) */}
        <AnimatePresence>
          {recentAward && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.8 }}
              className="absolute -top-2 -right-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg"
            >
              +{recentAward.amount}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Progress Text (optional, below the circle) */}
      {showProgress && size !== 'small' && (
        <div className="text-center mt-2">
          <div className="text-sm text-gray-600">
            <span className="font-semibold text-purple-600">{xpStatus.totalXP}</span> total XP
          </div>
          <div className="text-xs text-gray-500">
            {Math.round(xpStatus.xpProgress * 100)}% to Level {xpStatus.currentLevel + 1}
          </div>
        </div>
      )}
      </div>
    );
  }
);

XPDisplay.displayName = 'XPDisplay';

export default XPDisplay;

