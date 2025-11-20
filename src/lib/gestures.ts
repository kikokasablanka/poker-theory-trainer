/**
 * Gesture Utilities for Mobile
 * Handles swipe, pull to refresh, and long press gestures
 */

import { TouchEvent as ReactTouchEvent } from 'react';

export interface SwipeHandlers {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  threshold?: number; // Minimum distance for swipe (default: 50px)
}

export interface SwipeState {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  isSwiping: boolean;
}

/**
 * Setup swipe gesture handlers (React hook version)
 */
export function useSwipeHandlers(handlers: SwipeHandlers) {
  const threshold = handlers.threshold || 50;
  const startX = useRef(0);
  const startY = useRef(0);
  const isSwiping = useRef(false);

  const handleTouchStart = useCallback((e: ReactTouchEvent) => {
    const touch = e.touches[0];
    startX.current = touch.clientX;
    startY.current = touch.clientY;
    isSwiping.current = true;
  }, []);

  const handleTouchMove = useCallback((e: ReactTouchEvent) => {
    if (!isSwiping.current) return;
    // Don't prevent default to allow scrolling
  }, []);

  const handleTouchEnd = useCallback((e: ReactTouchEvent) => {
    if (!isSwiping.current) return;
    isSwiping.current = false;

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - startX.current;
    const deltaY = touch.clientY - startY.current;
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);

    // Determine swipe direction
    if (absX > threshold || absY > threshold) {
      if (absX > absY) {
        // Horizontal swipe
        if (deltaX > 0 && handlers.onSwipeRight) {
          handlers.onSwipeRight();
        } else if (deltaX < 0 && handlers.onSwipeLeft) {
          handlers.onSwipeLeft();
        }
      } else {
        // Vertical swipe
        if (deltaY > 0 && handlers.onSwipeDown) {
          handlers.onSwipeDown();
        } else if (deltaY < 0 && handlers.onSwipeUp) {
          handlers.onSwipeUp();
        }
      }
    }
  }, [handlers, threshold]);

  return {
    onTouchStart: handleTouchStart,
    onTouchMove: handleTouchMove,
    onTouchEnd: handleTouchEnd,
  };
}

/**
 * Setup pull to refresh (React hook version)
 */
export function usePullToRefresh(onRefresh: () => Promise<void>) {
  const startY = useRef(0);
  const isPulling = useRef(false);
  const pullDistance = useRef(0);
  const elementRef = useRef<HTMLElement | null>(null);

  const handleTouchStart = useCallback((e: ReactTouchEvent) => {
    if (window.scrollY === 0) {
      startY.current = e.touches[0].clientY;
      isPulling.current = true;
      elementRef.current = e.currentTarget as HTMLElement;
    }
  }, []);

  const handleTouchMove = useCallback((e: ReactTouchEvent) => {
    if (!isPulling.current) return;

    const currentY = e.touches[0].clientY;
    pullDistance.current = currentY - startY.current;

    if (pullDistance.current > 0 && pullDistance.current < 100 && elementRef.current) {
      // Show pull indicator
      elementRef.current.style.transform = `translateY(${pullDistance.current}px)`;
    }
  }, []);

  const handleTouchEnd = useCallback(async (e: ReactTouchEvent) => {
    if (!isPulling.current) return;
    isPulling.current = false;
    if (elementRef.current) {
      elementRef.current.style.transform = '';
    }

    if (pullDistance.current > 80) {
      // Trigger refresh
      await onRefresh();
    }
    pullDistance.current = 0;
  }, [onRefresh]);

  return {
    onTouchStart: handleTouchStart,
    onTouchMove: handleTouchMove,
    onTouchEnd: handleTouchEnd,
  };
}

/**
 * Setup long press handler
 */
export function useLongPress(
  onLongPress: () => void,
  delay: number = 500
): {
  onTouchStart: (e: React.TouchEvent) => void;
  onTouchEnd: (e: React.TouchEvent) => void;
  onTouchMove: (e: React.TouchEvent) => void;
} {
  let timeout: NodeJS.Timeout | null = null;
  let moved = false;

  const handleTouchStart = (e: React.TouchEvent) => {
    moved = false;
    timeout = setTimeout(() => {
      if (!moved) {
        onLongPress();
        // Haptic feedback
        if ('vibrate' in navigator) {
          navigator.vibrate(50);
        }
      }
    }, delay);
  };

  const handleTouchMove = () => {
    moved = true;
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
  };

  const handleTouchEnd = () => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
  };

  return {
    onTouchStart: handleTouchStart,
    onTouchMove: handleTouchMove,
    onTouchEnd: handleTouchEnd,
  };
}

