import { useState } from 'react';
import { Gem, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGems } from '../../hooks/useGems';
import { useAuth } from '../../hooks/useAuth';
import { formatGems } from '../../lib/gemsUtils';
import GemsShop from './GemsShop';

interface GemsDisplayProps {
  showLabel?: boolean;
  size?: 'small' | 'medium' | 'large';
}

export default function GemsDisplay({ showLabel = false, size = 'medium' }: GemsDisplayProps) {
  const { profile } = useAuth();
  const { gemStatus, recentEarning, isLoading } = useGems(profile);
  const [showShop, setShowShop] = useState(false);

  const sizeClasses = {
    small: {
      icon: 'w-4 h-4',
      text: 'text-sm',
      container: 'gap-1',
    },
    medium: {
      icon: 'w-5 h-5',
      text: 'text-base',
      container: 'gap-2',
    },
    large: {
      icon: 'w-6 h-6',
      text: 'text-lg',
      container: 'gap-2',
    },
  };

  const classes = sizeClasses[size];

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <>
      <div className="relative">
        <button
          onClick={() => setShowShop(true)}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
        >
          {/* Gem Icon with Sparkle Animation */}
          <div className="relative">
            <motion.div
              animate={{
                rotate: [0, 10, -10, 0],
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <Gem className={`${classes.icon} text-[#FFD700] fill-[#FFD700]`} />
            </motion.div>

            {/* Sparkle effect when gems earned */}
            <AnimatePresence>
              {recentEarning && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  className="absolute -top-1 -right-1"
                >
                  <Sparkles className="w-3 h-3 text-[#FFD700] animate-pulse" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Gem Count */}
          <span className={`${classes.text} font-bold text-[#FFD700]`}>
            {formatGems(gemStatus.currentGems)}
          </span>
        </button>

        {/* Earning Animation */}
        <AnimatePresence>
          {recentEarning && (
            <motion.div
              initial={{ opacity: 0, y: 0, x: 0 }}
              animate={{ opacity: 1, y: -20, x: 10 }}
              exit={{ opacity: 0, y: -40, x: 20 }}
              className="absolute top-0 left-0 text-sm font-bold text-[#FFD700] pointer-events-none z-10"
              style={{
                textShadow: '0 2px 4px rgba(255, 215, 0, 0.5)',
              }}
            >
              +{formatGems(recentEarning.amount)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Gems Shop Modal */}
      <GemsShop isOpen={showShop} onClose={() => setShowShop(false)} />
    </>
  );
}

