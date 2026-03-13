'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, ChevronRight, RotateCcw } from 'lucide-react';
import type { QuizQuestion } from '@/types';
import { cn } from '@/lib/utils';

interface QuizProps {
  questions: QuizQuestion[];
  accent?: string;
  title?: string;
}

export function Quiz({ questions, accent = '#22c55e', title = 'Knowledge Check' }: QuizProps) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = questions[current];
  const isCorrect = selected === q.correctIndex;
  const isAnswered = selected !== null;

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelected(idx);
    setShowExplanation(true);
    if (idx === q.correctIndex) setScore(s => s + 1);
  };

  const handleNext = () => {
    if (current + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrent(c => c + 1);
      setSelected(null);
      setShowExplanation(false);
    }
  };

  const handleReset = () => {
    setCurrent(0);
    setSelected(null);
    setShowExplanation(false);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl p-6 text-center"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <div className="text-5xl font-mono mb-2" style={{ color: accent }}>{pct}%</div>
        <div className="text-[var(--text-secondary)] text-sm mb-1">
          {score} / {questions.length} correct
        </div>
        <div className="text-[var(--text-muted)] text-xs mb-6">
          {pct >= 80 ? 'Excellent! You\'ve mastered this topic.' : pct >= 60 ? 'Good effort — review the explanations and try again.' : 'Keep studying — you\'ve got this!'}
        </div>
        <button
          onClick={handleReset}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-mono transition-colors cursor-pointer"
          style={{ background: `${accent}20`, color: accent, border: `1px solid ${accent}40` }}
        >
          <RotateCcw size={14} /> Try Again
        </button>
      </motion.div>
    );
  }

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <span className="text-xs font-mono" style={{ color: accent }}>{title}</span>
        <span className="text-xs font-mono text-[var(--text-muted)]">
          {current + 1} / {questions.length}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-0.5" style={{ background: 'var(--border)' }}>
        <motion.div
          className="h-full"
          style={{ background: accent }}
          animate={{ width: `${((current) / questions.length) * 100}%` }}
          transition={{ ease: 'easeOut', duration: 0.3 }}
        />
      </div>

      <div className="p-5">
        {/* Question */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
          >
            <p className="text-sm leading-relaxed text-[var(--text-primary)] mb-4 font-mono">{q.question}</p>

            {/* Options */}
            <div className="flex flex-col gap-2 mb-4">
              {q.options.map((opt, idx) => {
                let borderColor = 'var(--border)';
                let bg = 'transparent';
                let textColor = 'var(--text-secondary)';

                if (isAnswered) {
                  if (idx === q.correctIndex) {
                    borderColor = '#22c55e';
                    bg = 'rgba(34,197,94,0.08)';
                    textColor = '#22c55e';
                  } else if (idx === selected && idx !== q.correctIndex) {
                    borderColor = '#ef4444';
                    bg = 'rgba(239,68,68,0.08)';
                    textColor = '#ef4444';
                  }
                } else if (idx === selected) {
                  borderColor = accent;
                  bg = `${accent}12`;
                  textColor = accent;
                }

                return (
                  <motion.button
                    key={idx}
                    whileHover={isAnswered ? {} : { x: 2 }}
                    onClick={() => handleSelect(idx)}
                    className={cn(
                      'w-full text-left px-4 py-3 rounded-lg text-sm font-mono transition-all border cursor-pointer',
                      isAnswered && 'cursor-default'
                    )}
                    style={{ borderColor, background: bg, color: textColor }}
                  >
                    <span className="opacity-60 mr-2">{String.fromCharCode(65 + idx)}.</span>
                    {opt}
                    {isAnswered && idx === q.correctIndex && (
                      <CheckCircle size={14} className="inline ml-2 shrink-0" />
                    )}
                    {isAnswered && idx === selected && idx !== q.correctIndex && (
                      <XCircle size={14} className="inline ml-2 shrink-0" />
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Explanation */}
            <AnimatePresence>
              {showExplanation && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div
                    className="rounded-lg p-4 mb-4 text-sm text-[var(--text-secondary)] leading-relaxed"
                    style={{
                      background: isCorrect ? 'rgba(34,197,94,0.06)' : 'rgba(239,68,68,0.06)',
                      border: `1px solid ${isCorrect ? 'rgba(34,197,94,0.25)' : 'rgba(239,68,68,0.25)'}`,
                    }}
                  >
                    <div className="flex items-center gap-1.5 mb-2 font-mono text-xs" style={{ color: isCorrect ? '#22c55e' : '#ef4444' }}>
                      {isCorrect ? <CheckCircle size={12} /> : <XCircle size={12} />}
                      {isCorrect ? 'Correct!' : 'Not quite'}
                    </div>
                    {q.explanation}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Next button */}
            {isAnswered && (
              <motion.button
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={handleNext}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-mono cursor-pointer transition-colors"
                style={{ background: `${accent}20`, color: accent, border: `1px solid ${accent}40` }}
              >
                {current + 1 >= questions.length ? 'See Results' : 'Next Question'}
                <ChevronRight size={14} />
              </motion.button>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
