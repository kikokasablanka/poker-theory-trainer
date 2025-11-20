import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface XPAnimationProps {
  amount: number;
  onComplete?: () => void;
  playSound?: boolean;
}

export default function XPAnimation({ amount, onComplete, playSound = true }: XPAnimationProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Play sound effect
    if (playSound) {
      try {
        const audio = new Audio('/sounds/xp-earn.mp3');
        audio.volume = 0.3;
        audio.play().catch((err) => {
          // Silently fail if sound can't play (user might have muted)
          console.debug('Could not play XP sound:', err);
        });
      } catch (err) {
        console.debug('Sound file not found or error:', err);
      }
    }

    // Auto-hide after animation
    const timer = setTimeout(() => {
      setIsVisible(false);
      onComplete?.();
    }, 2000);

    return () => clearTimeout(timer);
  }, [amount, onComplete, playSound]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 0, scale: 0.5 }}
          animate={{ opacity: 1, y: -50, scale: 1 }}
          exit={{ opacity: 0, y: -100, scale: 0.5 }}
          transition={{
            duration: 0.6,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
          style={{
            textShadow: '0 2px 8px rgba(139, 92, 246, 0.5)',
          }}
        >
          <div className="flex flex-col items-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
              className="text-4xl font-bold bg-gradient-to-r from-purple-500 via-purple-600 to-purple-700 bg-clip-text text-transparent"
            >
              +{amount} XP
            </motion.div>
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 150 }}
              className="text-2xl mt-1"
            >
              ⭐
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

