import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

interface LevelUpBadgeProps {
  level: number;
  onComplete?: () => void;
}

export default function LevelUpBadge({ level, onComplete }: LevelUpBadgeProps) {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onAnimationComplete={onComplete}
    >
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 150, damping: 15 }}
        className="relative"
      >
        {/* Glow effect */}
        <motion.div
          animate={{
            boxShadow: [
              '0 0 20px rgba(255, 215, 0, 0.5)',
              '0 0 40px rgba(255, 215, 0, 0.8)',
              '0 0 20px rgba(255, 215, 0, 0.5)',
            ],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute inset-0 rounded-full bg-gold blur-2xl"
        />

        {/* Badge */}
        <div className="relative bg-gradient-to-br from-gold to-yellow-400 rounded-full w-48 h-48 flex items-center justify-center border-4 border-white shadow-2xl">
          <div className="text-center">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            >
              <Star className="w-16 h-16 text-white mx-auto mb-2" />
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-4xl font-bold text-white"
            >
              Level {level}
            </motion.p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

