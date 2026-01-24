import { useEffect, useRef, RefObject } from 'react';

export interface SwipeHandlers {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
}

interface SwipeState {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

const SWIPE_THRESHOLD = 50; // Minimum distance for swipe (px)
const SWIPE_VELOCITY_THRESHOLD = 0.3; // Minimum velocity

/**
 * Hook to handle swipe gestures on an element
 * @param handlers - Object with swipe direction callbacks
 * @returns ref to attach to the element
 */
export function useSwipeGesture<T extends HTMLElement>(
  handlers: SwipeHandlers
): RefObject<T> {
  const elementRef = useRef<T>(null);
  const swipeState = useRef<SwipeState>({
    startX: 0,
    startY: 0,
    endX: 0,
    endY: 0,
  });

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    let startTime: number;

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      swipeState.current.startX = touch.clientX;
      swipeState.current.startY = touch.clientY;
      startTime = Date.now();
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      swipeState.current.endX = touch.clientX;
      swipeState.current.endY = touch.clientY;
    };

    const handleTouchEnd = () => {
      const { startX, startY, endX, endY } = swipeState.current;
      const deltaX = endX - startX;
      const deltaY = endY - startY;
      const absDeltaX = Math.abs(deltaX);
      const absDeltaY = Math.abs(deltaY);
      const elapsedTime = Date.now() - startTime;
      const velocity = Math.max(absDeltaX, absDeltaY) / elapsedTime;

      // Determine if swipe is valid
      if (velocity < SWIPE_VELOCITY_THRESHOLD) return;

      // Horizontal swipe
      if (absDeltaX > absDeltaY && absDeltaX > SWIPE_THRESHOLD) {
        if (deltaX > 0 && handlers.onSwipeRight) {
          handlers.onSwipeRight();
        } else if (deltaX < 0 && handlers.onSwipeLeft) {
          handlers.onSwipeLeft();
        }
      }
      // Vertical swipe
      else if (absDeltaY > absDeltaX && absDeltaY > SWIPE_THRESHOLD) {
        if (deltaY > 0 && handlers.onSwipeDown) {
          handlers.onSwipeDown();
        } else if (deltaY < 0 && handlers.onSwipeUp) {
          handlers.onSwipeUp();
        }
      }
    };

    element.addEventListener('touchstart', handleTouchStart, { passive: true });
    element.addEventListener('touchmove', handleTouchMove, { passive: true });
    element.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handlers]);

  return elementRef;
}
