'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import type { GitState, AnimationSequence } from '@/types';

export interface AnimationSequenceControls {
  currentStep: number;
  totalSteps: number;
  currentState: GitState;
  caption: string;
  stepLabel: string;
  isPlaying: boolean;
  isComplete: boolean;
  highlightNodeIds: string[];
  fadedNodeIds: string[];
  animateEdges: string[];
  enteringNodeIds: string[];
  exitingNodeIds: string[];
  activeEdgeIds: string[];
  /** 1 = forward, -1 = backward, 0 = initial/no movement */
  direction: number;

  play: () => void;
  pause: () => void;
  next: () => void;
  prev: () => void;
  reset: () => void;
  goToStep: (n: number) => void;
  playbackSpeed: number;
  setPlaybackSpeed: (speed: number) => void;
}

const EMPTY_STATE: GitState = {
  commits: [],
  branches: [],
  head: '',
  headIsDetached: false,
};

export function useAnimationSequence(sequence: AnimationSequence | null): AnimationSequenceControls {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [direction, setDirection] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sequenceRef = useRef(sequence);
  const prevStepRef = useRef(0);

  // Reset when sequence changes
  useEffect(() => {
    if (sequence !== sequenceRef.current) {
      sequenceRef.current = sequence;
      setCurrentStep(0);
      setIsPlaying(false);
      setDirection(0);
      prevStepRef.current = 0;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    }
  }, [sequence]);

  // Track direction on step changes
  useEffect(() => {
    if (currentStep > prevStepRef.current) {
      setDirection(1);
    } else if (currentStep < prevStepRef.current) {
      setDirection(-1);
    }
    prevStepRef.current = currentStep;
  }, [currentStep]);

  const totalSteps = sequence?.steps.length ?? 0;
  const step = sequence?.steps[currentStep];
  const isComplete = currentStep >= totalSteps - 1;

  // Auto-advance when playing
  useEffect(() => {
    if (!isPlaying || !step || isComplete) {
      if (isComplete && isPlaying) setIsPlaying(false);
      return;
    }

    const duration = step.duration;
    if (duration <= 0) {
      setIsPlaying(false);
      return;
    }

    timerRef.current = setTimeout(() => {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps - 1));
    }, duration / playbackSpeed);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying, currentStep, step, isComplete, totalSteps, playbackSpeed]);

  const play = useCallback(() => {
    if (isComplete) {
      setCurrentStep(0);
      setTimeout(() => setIsPlaying(true), 50);
    } else {
      setIsPlaying(true);
    }
  }, [isComplete]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const next = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep(prev => Math.min(prev + 1, totalSteps - 1));
  }, [totalSteps]);

  const prev = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep(prev => Math.max(prev - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep(0);
  }, []);

  const goToStep = useCallback((n: number) => {
    setIsPlaying(false);
    setCurrentStep(Math.max(0, Math.min(n, totalSteps - 1)));
  }, [totalSteps]);

  return {
    currentStep,
    totalSteps,
    currentState: step?.state ?? EMPTY_STATE,
    caption: step?.caption ?? '',
    stepLabel: step?.label ?? '',
    isPlaying,
    isComplete,
    highlightNodeIds: step?.highlightNodeIds ?? [],
    fadedNodeIds: step?.fadedNodeIds ?? [],
    animateEdges: step?.animateEdges ?? [],
    enteringNodeIds: step?.enteringNodeIds ?? [],
    exitingNodeIds: step?.exitingNodeIds ?? [],
    activeEdgeIds: step?.activeEdgeIds ?? [],
    direction,
    play,
    pause,
    next,
    prev,
    reset,
    goToStep,
    playbackSpeed,
    setPlaybackSpeed,
  };
}
