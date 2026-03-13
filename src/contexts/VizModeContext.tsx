'use client';

import { createContext, useContext, useState, useCallback, useRef, ReactNode } from 'react';
import type { AnimationFn } from '@/types';

interface VizModeContextValue {
  triggerAnimation: (key: string, args?: Record<string, string>) => void;
  registerAnimation: (key: string, fn: AnimationFn) => void;
  unregisterAnimation: (key: string) => void;
  isAnimating: boolean;
  setIsAnimating: (v: boolean) => void;
}

const VizModeContext = createContext<VizModeContextValue | null>(null);

export function VizModeProvider({ children }: { children: ReactNode }) {
  const [isAnimating, setIsAnimating] = useState(false);

  // Use ref to avoid stale closures — always holds latest animation fns
  const animationsRef = useRef<Map<string, AnimationFn>>(new Map());

  const registerAnimation = useCallback((key: string, fn: AnimationFn) => {
    animationsRef.current.set(key, fn);
  }, []);

  const unregisterAnimation = useCallback((key: string) => {
    animationsRef.current.delete(key);
  }, []);

  const triggerAnimation = useCallback(async (key: string, args?: Record<string, string>) => {
    const fn = animationsRef.current.get(key);
    if (!fn) {
      console.warn(`[VizModeContext] No animation registered for key: "${key}"`);
      return;
    }
    if (isAnimating) return;
    setIsAnimating(true);
    try {
      await fn(args);
    } finally {
      setIsAnimating(false);
    }
  }, [isAnimating]);

  return (
    <VizModeContext.Provider value={{ triggerAnimation, registerAnimation, unregisterAnimation, isAnimating, setIsAnimating }}>
      {children}
    </VizModeContext.Provider>
  );
}

export function useVizMode() {
  const ctx = useContext(VizModeContext);
  if (!ctx) throw new Error('useVizMode must be used inside VizModeProvider');
  return ctx;
}
