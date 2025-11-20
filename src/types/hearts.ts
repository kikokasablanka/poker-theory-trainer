// Hearts System Type Definitions

export interface HeartsStatus {
  currentHearts: number;
  maxHearts: number;
  nextHeartTime: Date | null;
  timeUntilNextHeart: number; // milliseconds
  isPro: boolean;
  canTakeLesson: boolean;
}

export type RefillMethod = 'gems' | 'pro';

export interface HeartsRefillOptions {
  method: RefillMethod;
  gemsCost?: number;
}

