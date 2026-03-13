'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SkipBack, ChevronLeft, Play, Pause, ChevronRight, Volume2, VolumeX } from 'lucide-react';

interface AnimationControlsProps {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  isComplete: boolean;
  stepLabel?: string;
  accent?: string;
  playbackSpeed: number;
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onReset: () => void;
  onGoToStep: (n: number) => void;
  onSetSpeed: (speed: number) => void;
  isMuted?: boolean;
  onToggleMute?: () => void;
}

const SPEEDS = [0.5, 1, 1.5, 2];

export function AnimationControls({
  currentStep,
  totalSteps,
  isPlaying,
  isComplete,
  accent = '#22c55e',
  playbackSpeed,
  onPlay,
  onPause,
  onNext,
  onPrev,
  onReset,
  onGoToStep,
  onSetSpeed,
  isMuted,
  onToggleMute,
}: AnimationControlsProps) {
  // ── Keyboard shortcuts ──
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't capture when user is typing in an input/textarea
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      switch (e.key) {
        case ' ':
          e.preventDefault();
          isPlaying ? onPause() : onPlay();
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (!isComplete) onNext();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (currentStep > 0) onPrev();
          break;
        case 'r':
        case 'R':
          if (!e.metaKey && !e.ctrlKey) {
            e.preventDefault();
            onReset();
          }
          break;
        case 'm':
        case 'M':
          if (!e.metaKey && !e.ctrlKey && onToggleMute) {
            e.preventDefault();
            onToggleMute();
          }
          break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isPlaying, isComplete, currentStep, onPlay, onPause, onNext, onPrev, onReset, onToggleMute]);

  if (totalSteps <= 0) return null;

  const progress = totalSteps > 1 ? currentStep / (totalSteps - 1) : 0;

  return (
    <div className="flex flex-col gap-2">
      {/* ── Mobile scrubber — replaces dots on small screens ── */}
      <div
        className="flex md:hidden items-center gap-3 px-4 py-3 rounded-lg"
        style={{
          background: 'rgba(10, 10, 12, 0.85)',
          backdropFilter: 'blur(12px)',
          border: `1px solid ${accent}20`,
          boxShadow: `0 0 20px ${accent}08, inset 0 1px 0 rgba(255,255,255,0.03)`,
        }}
      >
        {/* Transport controls — compact for mobile */}
        <div className="flex items-center gap-0.5">
          <ArcadeButton onClick={onReset} disabled={currentStep === 0 && !isPlaying} accent={accent} size="sm">
            <SkipBack size={11} />
          </ArcadeButton>
          <ArcadeButton onClick={onPrev} disabled={currentStep === 0} accent={accent} size="sm">
            <ChevronLeft size={13} />
          </ArcadeButton>
          <ArcadeButton onClick={isPlaying ? onPause : onPlay} accent={accent} isMain size="sm" showPing>
            {isPlaying ? <Pause size={11} /> : <Play size={11} style={{ marginLeft: 1 }} />}
          </ArcadeButton>
          <ArcadeButton onClick={onNext} disabled={isComplete} accent={accent} size="sm" showPing>
            <ChevronRight size={13} />
          </ArcadeButton>
        </div>

        {/* Scrubber track */}
        <MobileScrubber
          currentStep={currentStep}
          totalSteps={totalSteps}
          progress={progress}
          accent={accent}
          onGoToStep={onGoToStep}
        />

        {/* Step counter */}
        <span className="text-[10px] font-mono tabular-nums shrink-0" style={{ color: `${accent}90` }}>
          {currentStep + 1}<span style={{ opacity: 0.4 }}>/</span>{totalSteps}
        </span>

        {/* Mute toggle */}
        {onToggleMute && (
          <button
            onClick={onToggleMute}
            className="flex items-center justify-center w-6 h-6 rounded-md cursor-pointer transition-all border-0 shrink-0"
            style={{ background: 'transparent', color: isMuted ? 'var(--text-muted)' : `${accent}80` }}
          >
            {isMuted ? <VolumeX size={11} /> : <Volume2 size={11} />}
          </button>
        )}
      </div>

      {/* ── Desktop controls — original dot bar ── */}
      <div
        className="hidden md:flex items-center gap-3 px-5 py-3 rounded-lg"
        style={{
          background: 'rgba(10, 10, 12, 0.85)',
          backdropFilter: 'blur(12px)',
          border: `1px solid ${accent}20`,
          boxShadow: `0 0 20px ${accent}08, inset 0 1px 0 rgba(255,255,255,0.03)`,
        }}
      >
        {/* Transport controls */}
        <div className="flex items-center gap-1">
          <ArcadeButton onClick={onReset} disabled={currentStep === 0 && !isPlaying} accent={accent}>
            <SkipBack size={13} />
          </ArcadeButton>
          <ArcadeButton onClick={onPrev} disabled={currentStep === 0} accent={accent}>
            <ChevronLeft size={15} />
          </ArcadeButton>
          <ArcadeButton onClick={isPlaying ? onPause : onPlay} accent={accent} isMain showPing>
            {isPlaying ? <Pause size={13} /> : <Play size={13} style={{ marginLeft: 2 }} />}
          </ArcadeButton>
          <ArcadeButton onClick={onNext} disabled={isComplete} accent={accent} showPing>
            <ChevronRight size={15} />
          </ArcadeButton>
        </div>

        {/* Step progress bar */}
        <div className="flex items-center gap-1 flex-1 justify-center">
          {Array.from({ length: totalSteps }).map((_, i) => {
            const isPast = i < currentStep;
            const isCurrent = i === currentStep;
            return (
              <motion.button
                key={i}
                onClick={() => onGoToStep(i)}
                className="rounded-sm cursor-pointer border-0"
                style={{
                  width: isCurrent ? 24 : 10,
                  height: 6,
                  background: isCurrent ? accent : isPast ? `${accent}50` : `${accent}15`,
                  boxShadow: isCurrent ? `0 0 8px ${accent}80` : isPast ? `0 0 4px ${accent}30` : 'none',
                }}
                animate={{
                  width: isCurrent ? 24 : 10,
                  background: isCurrent ? accent : isPast ? `${accent}50` : `${accent}15`,
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                whileHover={{ scale: 1.4, boxShadow: `0 0 6px ${accent}60` }}
              />
            );
          })}
        </div>

        {/* Step counter */}
        <span
          className="text-[10px] font-mono tabular-nums tracking-wider"
          style={{ color: `${accent}90` }}
        >
          {currentStep + 1}<span style={{ opacity: 0.4 }}>/</span>{totalSteps}
        </span>

        {/* Speed selector */}
        <div className="flex items-center gap-px ml-1 rounded overflow-hidden" style={{ border: `1px solid ${accent}15` }}>
          {SPEEDS.map(speed => {
            const isActive = playbackSpeed === speed;
            return (
              <button
                key={speed}
                onClick={() => onSetSpeed(speed)}
                className="px-2 py-1 text-[9px] font-mono cursor-pointer transition-all border-0"
                style={{
                  background: isActive ? `${accent}25` : 'transparent',
                  color: isActive ? accent : 'var(--text-muted)',
                  textShadow: isActive ? `0 0 8px ${accent}` : 'none',
                }}
              >
                {speed}x
              </button>
            );
          })}
        </div>

        {/* Mute toggle */}
        {onToggleMute && (
          <button
            onClick={onToggleMute}
            className="flex items-center justify-center w-7 h-7 rounded-md cursor-pointer transition-all border-0 ml-1"
            style={{
              background: 'transparent',
              color: isMuted ? 'var(--text-muted)' : `${accent}80`,
            }}
            title={isMuted ? 'Unmute (M)' : 'Mute (M)'}
          >
            {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>
        )}

        {/* Keyboard hints */}
        <div className="hidden xl:flex items-center gap-1 ml-1 opacity-30 hover:opacity-60 transition-opacity">
          <kbd className="text-[8px] font-mono px-1 py-0.5 rounded" style={{ border: `1px solid ${accent}30`, color: accent }}>Space</kbd>
          <kbd className="text-[8px] font-mono px-1 py-0.5 rounded" style={{ border: `1px solid ${accent}30`, color: accent }}>← →</kbd>
        </div>
      </div>
    </div>
  );
}

/* ── Mobile scrubber — continuous track with draggable thumb ── */
function MobileScrubber({
  currentStep,
  totalSteps,
  progress,
  accent,
  onGoToStep,
}: {
  currentStep: number;
  totalSteps: number;
  progress: number;
  accent: string;
  onGoToStep: (n: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  const handleTrackInteraction = useCallback(
    (clientX: number) => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const step = Math.round(ratio * (totalSteps - 1));
      onGoToStep(step);
    },
    [totalSteps, onGoToStep],
  );

  const isDragging = useRef(false);

  useEffect(() => {
    const onMove = (e: TouchEvent | MouseEvent) => {
      if (!isDragging.current) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      handleTrackInteraction(clientX);
    };
    const onUp = () => { isDragging.current = false; };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [handleTrackInteraction]);

  return (
    <div
      ref={trackRef}
      className="flex-1 h-8 flex items-center cursor-pointer relative"
      onMouseDown={e => {
        isDragging.current = true;
        handleTrackInteraction(e.clientX);
      }}
      onTouchStart={e => {
        isDragging.current = true;
        handleTrackInteraction(e.touches[0].clientX);
      }}
    >
      {/* Track background */}
      <div
        className="absolute left-0 right-0 h-[4px] rounded-full"
        style={{ background: `${accent}15` }}
      />
      {/* Filled portion */}
      <motion.div
        className="absolute left-0 h-[4px] rounded-full"
        style={{ background: accent, boxShadow: `0 0 6px ${accent}60` }}
        animate={{ width: `${progress * 100}%` }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      />
      {/* Thumb */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 14,
          height: 14,
          background: accent,
          border: '2px solid rgba(10,10,12,0.9)',
          boxShadow: `0 0 8px ${accent}80`,
          top: '50%',
          marginTop: -7,
        }}
        animate={{ left: `calc(${progress * 100}% - 7px)` }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      />
    </div>
  );
}

function ArcadeButton({
  children,
  onClick,
  disabled,
  accent = '#22c55e',
  isMain,
  showPing,
  size = 'md',
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  accent?: string;
  isMain?: boolean;
  showPing?: boolean;
  size?: 'sm' | 'md';
}) {
  const [pingKey, setPingKey] = useState(0);

  const dim = size === 'sm' ? (isMain ? 32 : 24) : (isMain ? 38 : 28);

  const handleClick = useCallback(() => {
    if (!disabled) {
      setPingKey(k => k + 1);
      onClick();
    }
  }, [disabled, onClick]);

  return (
    <div className="relative flex items-center justify-center">
      {showPing && (
        <AnimatePresence>
          {pingKey > 0 && (
            <motion.div
              key={`ping-${pingKey}`}
              className="absolute rounded-full pointer-events-none"
              style={{
                border: `1.5px solid ${accent}`,
                width: dim,
                height: dim,
              }}
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 2.2, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          )}
        </AnimatePresence>
      )}

      <motion.button
        onClick={handleClick}
        disabled={disabled}
        className="flex items-center justify-center rounded-md cursor-pointer transition-colors disabled:opacity-20 disabled:cursor-default border-0"
        style={{
          width: dim,
          height: dim,
          background: isMain ? `${accent}18` : 'transparent',
          color: isMain ? accent : `${accent}80`,
          boxShadow: isMain ? `0 0 12px ${accent}15, inset 0 0 12px ${accent}08` : 'none',
          border: isMain ? `1.5px solid ${accent}40` : `1px solid transparent`,
        }}
        whileHover={disabled ? {} : {
          scale: 1.1,
          boxShadow: isMain ? `0 0 16px ${accent}30, inset 0 0 16px ${accent}12` : `0 0 8px ${accent}20`,
        }}
        whileTap={disabled ? {} : { scale: 0.9 }}
      >
        {children}
      </motion.button>
    </div>
  );
}
