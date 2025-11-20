import { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { Heart, Crown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHearts } from '../../hooks/useHearts';
import { useAuth } from '../../hooks/useAuth';
import { useXP } from '../../hooks/useXP';
import { useLeagues } from '../../hooks/useLeagues';
import { formatTimeRemaining } from '../../lib/heartsUtils';
import { trackHeartsDepleted, trackProConversionAttempt } from '../../lib/analytics';
import OutOfHeartsModal from './OutOfHeartsModal';

interface HeartsDisplayProps {
  showTimer?: boolean;
  onOutOfHearts?: () => void;
}

export interface HeartsDisplayRef {
  loseHeart: () => Promise<void>;
}

const HeartsDisplay = forwardRef<HeartsDisplayRef, HeartsDisplayProps>(
  ({ showTimer = true, onOutOfHearts }, ref) => {
    const { profile } = useAuth();
    const { heartsStatus, loseHeart: loseHeartHook, isLoading } = useHearts(profile);
    const { xpStatus } = useXP(profile);
    const { leagueStatus } = useLeagues(profile);
    const [showModal, setShowModal] = useState(false);
    const [lostHeartIndex, setLostHeartIndex] = useState<number | null>(null);
    const [previousHearts, setPreviousHearts] = useState(heartsStatus.currentHearts);

    // Expose loseHeart method
    useImperativeHandle(ref, () => ({
      loseHeart: async () => {
        const previous = heartsStatus.currentHearts;
        const result = await loseHeartHook();
        if (result.success && result.newCount < previous) {
          // Animate the lost heart
          setLostHeartIndex(result.newCount);
          setTimeout(() => {
            setLostHeartIndex(null);
          }, 500);
        }
      },
    }));

    // Track heart changes for animation
    useEffect(() => {
      if (heartsStatus.currentHearts < previousHearts) {
        setLostHeartIndex(heartsStatus.currentHearts);
        setTimeout(() => {
          setLostHeartIndex(null);
        }, 500);
      }
      setPreviousHearts(heartsStatus.currentHearts);
    }, [heartsStatus.currentHearts, previousHearts]);

    // Show modal when out of hearts
    const handleOutOfHearts = () => {
      if (heartsStatus.currentHearts === 0 && !heartsStatus.isPro) {
        setShowModal(true);
        onOutOfHearts?.();
      }
    };

    // Check if out of hearts
    useEffect(() => {
      if (heartsStatus.currentHearts === 0 && !heartsStatus.isPro && !showModal) {
        setShowModal(true);
        onOutOfHearts?.();
        
        // Track hearts depleted
        trackHeartsDepleted(
          xpStatus.currentLevel,
          leagueStatus?.currentLeague || 'bronze'
        );
        
        // Track Pro conversion attempt
        trackProConversionAttempt(
          xpStatus.currentLevel,
          leagueStatus?.currentLeague || 'bronze'
        );
      }
    }, [heartsStatus.currentHearts, heartsStatus.isPro, showModal, onOutOfHearts, xpStatus.currentLevel, leagueStatus]);

    if (isLoading) {
      return (
        <div className="flex items-center gap-2">
          <div className="animate-pulse text-gray-400">Loading hearts...</div>
        </div>
      );
    }

    // Pro users don't need hearts display
    if (heartsStatus.isPro) {
      return (
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Crown className="w-5 h-5 text-gold" />
            <span className="text-sm font-semibold text-gray-700">Pro - Unlimited Hearts</span>
          </div>
        </div>
      );
    }

    return (
    <>
      <div className="flex items-center gap-3">
        {/* Hearts Row */}
        <div className="flex items-center gap-1">
          {Array.from({ length: heartsStatus.maxHearts }).map((_, index) => {
            const isFilled = index < heartsStatus.currentHearts;
            const isLost = index >= heartsStatus.currentHearts;
            const shouldPulse = lostHeartIndex === index;

            return (
              <motion.div
                key={index}
                initial={false}
                animate={{
                  scale: shouldPulse ? [1, 1.3, 1] : 1,
                  opacity: isLost ? 0.3 : 1,
                }}
                transition={{
                  duration: 0.5,
                  ease: 'easeOut',
                }}
              >
                <Heart
                  className={`w-6 h-6 ${
                    isFilled
                      ? 'text-red-500 fill-red-500'
                      : 'text-gray-300 fill-gray-300'
                  } transition-colors`}
                />
              </motion.div>
            );
          })}
        </div>

        {/* Timer */}
        {showTimer && heartsStatus.currentHearts < heartsStatus.maxHearts && (
          <div className="text-sm text-gray-600">
            <span className="font-medium">
              Next heart in: {formatTimeRemaining(heartsStatus.timeUntilNextHeart)}
            </span>
          </div>
        )}

        {/* Full Hearts Indicator */}
        {heartsStatus.currentHearts >= heartsStatus.maxHearts && (
          <div className="text-sm text-green-600 font-medium">Hearts full!</div>
        )}
      </div>

      {/* Out of Hearts Modal */}
      <OutOfHeartsModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onPracticeClick={() => {
          // Navigate to practice lessons
          window.location.href = '/practice';
        }}
      />
    </>
  );
  }
);

HeartsDisplay.displayName = 'HeartsDisplay';

export default HeartsDisplay;

