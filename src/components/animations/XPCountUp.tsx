import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useEffect } from 'react';
import { Award } from 'lucide-react';

interface XPCountUpProps {
  amount: number;
  onComplete?: () => void;
}

export default function XPCountUp({ amount, onComplete }: XPCountUpProps) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest));
  const spring = useSpring(count, { stiffness: 50, damping: 30 });

  useEffect(() => {
    count.set(amount);
    const timer = setTimeout(() => {
      onComplete?.();
    }, 1500);
    return () => clearTimeout(timer);
  }, [amount, count, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.8 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      className="fixed top-20 right-4 z-50 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 shadow-2xl border-2 border-purple-400"
    >
      <div className="flex items-center gap-3">
        <motion.div
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        >
          <Award className="w-6 h-6 text-white" />
        </motion.div>
        <div>
          <motion.span className="text-2xl font-bold text-white">
            +{rounded}
          </motion.span>
          <span className="text-white/80 ml-1">XP</span>
        </div>
      </div>
    </motion.div>
  );
}

