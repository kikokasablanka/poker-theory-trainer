import { useState } from 'react';
import { X, Gem, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGems } from '../../hooks/useGems';
import { useAuth } from '../../hooks/useAuth';
import { useHearts } from '../../hooks/useHearts';
import { useXP } from '../../hooks/useXP';
import { GEM_SHOP_ITEMS, formatGems } from '../../lib/gemsUtils';
import { trackGemsSpent, trackProSubscriptionStarted } from '../../lib/analytics';
import type { GemPurchaseItem } from '../../types/gems';

interface GemsShopProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function GemsShop({ isOpen, onClose }: GemsShopProps) {
  const { profile } = useAuth();
  const { gemStatus, spendGems, canAfford, isLoading } = useGems(profile);
  const { xpStatus } = useXP(profile);
  const { refillHearts } = useHearts(profile);
  const [selectedItem, setSelectedItem] = useState<GemPurchaseItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handlePurchase = async (itemId: GemPurchaseItem) => {
    setError(null);
    const item = GEM_SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) return;

    if (!canAfford(item.price)) {
      setError(`Insufficient gems. You need ${item.price} gems.`);
      return;
    }

    setSelectedItem(itemId);
    setShowConfirmation(true);
  };

  const confirmPurchase = async () => {
    if (!selectedItem) return;

    const item = GEM_SHOP_ITEMS.find((i) => i.id === selectedItem);
    if (!item) return;

    const result = await spendGems(item.price, selectedItem);

    if (result.success) {
      // Track gems spent
      trackGemsSpent(item.price, selectedItem, xpStatus.currentLevel);
      
      // Track Pro subscription if applicable
      if (selectedItem === 'pro_subscription') {
        trackProSubscriptionStarted('gems');
      }
      
      // Handle item-specific actions
      if (selectedItem === 'heart_refill') {
        await refillHearts('gems');
      }
      // Other items would trigger their effects here
      // (streak freeze, XP boost, lesson unlock)

      setShowConfirmation(false);
      setSelectedItem(null);
      // Optionally close shop after purchase
      // onClose();
    } else {
      setError(result.message || 'Purchase failed');
      setShowConfirmation(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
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
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-[#FFD700] to-[#FFA500] p-6 rounded-t-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Gem className="w-8 h-8 text-white" />
                  <h2 className="text-2xl font-bold text-white">Gems Shop</h2>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>
              <div className="flex items-center gap-2 text-white/90">
                <Sparkles className="w-5 h-5" />
                <span className="text-lg font-semibold">
                  Your Gems: {formatGems(gemStatus.currentGems)}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              {/* Error Message */}
              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              {/* Shop Items Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {GEM_SHOP_ITEMS.map((item) => {
                  const affordable = canAfford(item.price);
                  return (
                    <motion.button
                      key={item.id}
                      onClick={() => handlePurchase(item.id)}
                      disabled={!affordable || isLoading}
                      whileHover={{ scale: affordable ? 1.02 : 1 }}
                      whileTap={{ scale: affordable ? 0.98 : 1 }}
                      className={`p-4 border-2 rounded-xl text-left transition-all ${
                        affordable
                          ? 'border-[#FFD700] hover:bg-[#FFD700]/10 hover:shadow-lg'
                          : 'border-gray-300 opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="text-3xl">{item.icon}</div>
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900 mb-1">{item.name}</h3>
                          <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                          <div className="flex items-center gap-2">
                            <Gem className="w-4 h-4 text-[#FFD700]" />
                            <span
                              className={`font-bold ${
                                affordable ? 'text-[#FFD700]' : 'text-gray-400'
                              }`}
                            >
                              {formatGems(item.price)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Earn More Gems Section */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="font-bold text-gray-900 mb-3">Earn More Gems</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FFD700]" />
                    <span>Daily login: +5 gems</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FFD700]" />
                    <span>Perfect lesson: +10 gems</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FFD700]" />
                    <span>League top 3: +50-200 gems</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FFD700]" />
                    <span>Achievements: +25-100 gems</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FFD700]" />
                    <span>Streak milestones: +50-500 gems</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Purchase Confirmation Modal */}
      <AnimatePresence>
        {showConfirmation && selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setShowConfirmation(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
            >
              <h3 className="text-xl font-bold text-gray-900 mb-4">Confirm Purchase</h3>
              {(() => {
                const item = GEM_SHOP_ITEMS.find((i) => i.id === selectedItem);
                if (!item) return null;
                return (
                  <>
                    <div className="mb-4">
                      <div className="text-4xl mb-2">{item.icon}</div>
                      <p className="font-semibold text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-600">{item.description}</p>
                      <div className="mt-3 flex items-center gap-2">
                        <Gem className="w-5 h-5 text-[#FFD700]" />
                        <span className="font-bold text-[#FFD700]">
                          {formatGems(item.price)} gems
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setShowConfirmation(false)}
                        className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={confirmPurchase}
                        disabled={isLoading}
                        className="flex-1 px-4 py-2 bg-gradient-to-r from-[#FFD700] to-[#FFA500] rounded-lg font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isLoading ? 'Processing...' : 'Confirm'}
                      </button>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

