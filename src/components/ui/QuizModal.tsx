'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Brain } from 'lucide-react';
import type { QuizQuestion } from '@/types';
import { Quiz } from '@/components/ui/Quiz';

interface QuizModalProps {
  questions: QuizQuestion[];
  accent?: string;
  title?: string;
}

export function QuizModal({ questions, accent = '#22c55e', title = 'Knowledge Check' }: QuizModalProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono cursor-pointer transition-colors"
        style={{ background: `${accent}15`, color: accent, border: `1px solid ${accent}30` }}
      >
        <Brain size={14} />
        <span>Take Quiz</span>
        <span className="text-xs opacity-60">({questions.length} questions)</span>
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50"
              style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
              onClick={() => setOpen(false)}
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="fixed top-[10vh] left-1/2 -translate-x-1/2 w-full max-w-lg z-50 max-h-[80vh] overflow-y-auto rounded-xl shadow-2xl"
              style={{ background: 'var(--background)', border: '1px solid var(--border)' }}
            >
              {/* Close button */}
              <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3" style={{ background: 'var(--background)', borderBottom: '1px solid var(--border)' }}>
                <span className="text-xs font-mono" style={{ color: accent }}>{title}</span>
                <button
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-md transition-colors cursor-pointer hover:bg-[var(--surface-hover)]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <X size={14} />
                </button>
              </div>

              <div className="p-4">
                <Quiz questions={questions} accent={accent} title={title} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
