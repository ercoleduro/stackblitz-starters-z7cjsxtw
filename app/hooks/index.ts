'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { formatTimeRemaining } from '../utils/calculations';

export function useTimer(
  endTime: number | null,
  onComplete?: () => void
): {
  timeRemaining: string;
  isComplete: boolean;
  start: (durationMs: number) => void;
  stop: () => void;
} {
  const [timeRemaining, setTimeRemaining] = useState('00:00:00');
  const [isComplete, setIsComplete] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const updateTimer = useCallback(() => {
    if (!endTime) {
      setTimeRemaining('00:00:00');
      return;
    }

    const remaining = formatTimeRemaining(endTime);
    setTimeRemaining(remaining);

    if (endTime <= Date.now() && !isComplete) {
      setIsComplete(true);
      if (onComplete) {
        onComplete();
      }
      // Play sound
      if (audioRef.current) {
        audioRef.current.play().catch(() => {});
      }
    }
  }, [endTime, isComplete, onComplete]);

  useEffect(() => {
    // Create audio for notification
    if (typeof window !== 'undefined') {
      audioRef.current = new Audio('/timer-alert.mp3');
    }

    intervalRef.current = setInterval(updateTimer, 1000);
    updateTimer();

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [updateTimer]);

  const start = useCallback((durationMs: number) => {
    setIsComplete(false);
    // Set end time in store would be handled by caller
  }, []);

  const stop = useCallback(() => {
    setIsComplete(false);
    setTimeRemaining('00:00:00');
  }, []);

  return { timeRemaining, isComplete, start, stop };
}

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue;
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      try {
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(key, JSON.stringify(valueToStore));
        }
      } catch (error) {
        console.error('Error saving to localStorage:', error);
      }
    },
    [key, storedValue]
  );

  return [storedValue, setValue];
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia(query);
    setMatches(media.matches);

    const listener = (e: MediaQueryListEvent) => setMatches(e.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [query]);

  return matches;
}

export function useOnline(): boolean {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsOnline(navigator.onLine);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
