'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface NarrationBannerProps {
  caption: string;
  stepLabel?: string;
  accent?: string;
}

function TypewriterText({ text, accent }: { text: string; accent: string }) {
  const [displayed, setDisplayed] = useState('');
  const [showCursor, setShowCursor] = useState(true);
  const prevTextRef = useRef('');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Reset on new text
    if (text !== prevTextRef.current) {
      prevTextRef.current = text;
      setDisplayed('');
      setShowCursor(true);

      if (intervalRef.current) clearInterval(intervalRef.current);

      let i = 0;
      intervalRef.current = setInterval(() => {
        i++;
        if (i <= text.length) {
          setDisplayed(text.slice(0, i));
        } else {
          if (intervalRef.current) clearInterval(intervalRef.current);
          // Cursor blinks for a moment then hides
          setTimeout(() => setShowCursor(false), 1200);
        }
      }, 18);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [text]);

  return (
    <span className="text-[13px] font-mono leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
      {displayed}
      {showCursor && (
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ repeat: Infinity, duration: 0.6, ease: 'linear' }}
          className="inline-block w-[2px] h-[14px] ml-px align-middle"
          style={{ background: accent, boxShadow: `0 0 4px ${accent}` }}
        />
      )}
    </span>
  );
}

export function NarrationBanner({ caption, stepLabel, accent = '#22c55e' }: NarrationBannerProps) {
  if (!caption) return null;

  return (
    <div
      className="rounded-lg overflow-hidden"
      style={{
        background: `${accent}06`,
        borderLeft: `3px solid ${accent}`,
        border: `1px solid ${accent}18`,
        borderLeftWidth: 3,
        borderLeftColor: accent,
        boxShadow: `inset 0 0 30px ${accent}05, 0 0 15px ${accent}05`,
      }}
    >
      <div className="px-5 py-3.5">
        <div className="flex items-start gap-3">
          {/* Animated step indicator pip */}
          <motion.div
            className="mt-1.5 shrink-0 rounded-full"
            style={{
              width: 6,
              height: 6,
              background: accent,
              boxShadow: `0 0 6px ${accent}, 0 0 12px ${accent}60`,
            }}
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
          />
          <div className="flex-1 min-w-0">
            {stepLabel && (
              <span
                className="inline-block text-[9px] font-mono tracking-widest uppercase px-2 py-0.5 rounded-sm mb-2"
                style={{
                  background: `${accent}12`,
                  color: accent,
                  border: `1px solid ${accent}25`,
                  textShadow: `0 0 8px ${accent}40`,
                  letterSpacing: '0.12em',
                }}
              >
                {stepLabel}
              </span>
            )}
            <AnimatePresence mode="wait">
              <motion.div
                key={caption}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
              >
                <TypewriterText text={caption} accent={accent} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
