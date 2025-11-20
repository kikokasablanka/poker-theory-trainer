import { X, Clock, Gem, Crown, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHearts } from '../../hooks/useHearts';
import { useAuth } from '../../hooks/useAuth';
import { GEMS_PER_HEART_REFILL } from '../../lib/heartsUtils';
import { formatTimeRemaining } from '../../lib/heartsUtils';

interface OutOfHeartsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPracticeClick?: () => void;
}

export default function OutOfHeartsModal({
  isOpen,
  onClose,
  onPracticeClick,
}: OutOfHeartsModalProps) {
  const { profile } = useAuth();
  const { heartsStatus, refillHearts, isLoading } = useHearts(profile);

  const handleRefillWithGems = async () => {
    const result = await refillHearts('gems');
    if (result.success) {
      onClose();
    } else {
      alert(result.message || 'Failed to refill hearts');
    }
  };

  const handleUpgradeToPro = async () => {
    const result = await refillHearts('pro');
    if (result.success) {
      onClose();
    } else {
      alert(result.message || 'Pro upgrade not available yet');
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4"
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Out of Hearts!</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Message */}
          <p className="text-gray-600">
            You've run out of hearts. Choose an option below to continue learning:
          </p>

          {/* Options */}
          <div className="space-y-3">
            {/* Practice Lessons (Free) */}
            {onPracticeClick && (
              <button
                onClick={() => {
                  onPracticeClick();
                  onClose();
                }}
                className="w-full flex items-center gap-3 p-4 bg-green-50 hover:bg-green-100 border-2 border-green-200 rounded-lg transition-colors text-left"
              >
                <div className="p-2 bg-green-500 rounded-lg">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-gray-900">Practice Lessons</div>
                  <div className="text-sm text-gray-600">Free, no hearts needed</div>
                </div>
              </button>
            )}

            {/* Wait for Regeneration */}
            {heartsStatus.timeUntilNextHeart > 0 && (
              <div className="w-full flex items-center gap-3 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
                <div className="p-2 bg-blue-500 rounded-lg">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-gray-900">Wait for Regeneration</div>
                  <div className="text-sm text-gray-600">
                    Next heart in: {formatTimeRemaining(heartsStatus.timeUntilNextHeart)}
                  </div>
                </div>
              </div>
            )}

            {/* Refill with Gems */}
            <button
              onClick={handleRefillWithGems}
              disabled={isLoading || (profile?.gems || 0) < GEMS_PER_HEART_REFILL}
              className="w-full flex items-center gap-3 p-4 bg-purple-50 hover:bg-purple-100 border-2 border-purple-200 rounded-lg transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="p-2 bg-purple-500 rounded-lg">
                <Gem className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900">Refill with Gems</div>
                <div className="text-sm text-gray-600">
                  {GEMS_PER_HEART_REFILL} gems for full hearts
                </div>
                {profile && (
                  <div className="text-xs text-gray-500 mt-1">
                    You have {profile.gems} gems
                  </div>
                )}
              </div>
            </button>

            {/* Upgrade to Pro */}
            <button
              onClick={handleUpgradeToPro}
              disabled={isLoading}
              className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-gold to-yellow-400 hover:from-yellow-400 hover:to-gold border-2 border-yellow-300 rounded-lg transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="p-2 bg-yellow-600 rounded-lg">
                <Crown className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900">Upgrade to Pro</div>
                <div className="text-sm text-gray-700">Unlimited hearts forever</div>
              </div>
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

