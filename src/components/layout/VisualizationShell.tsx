'use client';

import { ReactNode, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import { DifficultyBadge } from '@/components/ui/Badge';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { VizModeProvider } from '@/contexts/VizModeContext';
import { getAdjacentVizzes } from '@/lib/constants';
import { EXPLANATIONS } from '@/data/explanations';
import { QuizModal } from '@/components/ui/QuizModal';
import type { VizMeta, QuizQuestion } from '@/types';

interface VisualizationShellProps {
  viz: VizMeta;
  children: ReactNode;
  quiz?: QuizQuestion[];
  guiControls?: ReactNode;
  terminalPanel?: ReactNode;
  narration?: ReactNode;
  animationControls?: ReactNode;
}

function SectionDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
      <span className="text-[10px] font-mono tracking-widest uppercase" style={{ color: 'var(--text-muted)' }}>
        {label}
      </span>
      <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
    </div>
  );
}

function ShellInner({ viz, children, quiz, guiControls, terminalPanel, narration, animationControls }: VisualizationShellProps) {
  const { prev, next } = getAdjacentVizzes(viz.slug);
  const explanation = EXPLANATIONS[viz.slug];
  const [explanationOpen, setExplanationOpen] = useState(false);

  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      {/* Sticky header */}
      <div
        className="sticky top-0 z-20 px-4 lg:px-8 py-3 flex items-center justify-between gap-4 border-b"
        style={{ background: 'rgba(10,10,11,0.9)', backdropFilter: 'blur(12px)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={`/${viz.category}`}
            className="text-xs font-mono shrink-0 transition-colors"
            style={{ color: viz.accent }}
          >
            {viz.categoryLabel}
          </Link>
          <span className="text-[var(--border)]">/</span>
          <h1 className="text-sm font-mono text-[var(--text-primary)] truncate">{viz.title}</h1>
          <DifficultyBadge difficulty={viz.difficulty} />
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden lg:block">
            <CommandPalette />
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="px-4 lg:px-8 py-8 max-w-7xl mx-auto">
        {/* Explanation — collapsed by default */}
        {explanation && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-8 rounded-xl overflow-hidden"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
          >
            <div
              role="button"
              tabIndex={0}
              onClick={() => setExplanationOpen(o => !o)}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExplanationOpen(o => !o); } }}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 cursor-pointer transition-colors hover:bg-[var(--surface-hover)]"
            >
              <div className="flex items-center gap-3">
                <h2 className="text-xs font-mono tracking-wide uppercase" style={{ color: viz.accent }}>
                  About this topic
                </h2>
                <span
                  className="text-[10px] font-mono px-2 py-0.5 rounded"
                  style={{ background: `${viz.accent}12`, color: `${viz.accent}90`, border: `1px solid ${viz.accent}20` }}
                >
                  {explanationOpen ? 'collapse' : 'expand'}
                </span>
              </div>
              <div className="flex items-center gap-3">
                {quiz && quiz.length > 0 && (
                  <div onClick={e => e.stopPropagation()}>
                    <QuizModal questions={quiz} accent={viz.accent} title={`${viz.title} — Quiz`} />
                  </div>
                )}
                <motion.div
                  animate={{ rotate: explanationOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown size={14} style={{ color: viz.accent, opacity: 0.6 }} />
                </motion.div>
              </div>
            </div>
            <AnimatePresence initial={false}>
              {explanationOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-5 pt-0">
                    {explanation.split('\n\n').map((paragraph, i) => (
                      <p
                        key={i}
                        className="text-sm leading-relaxed text-[var(--text-secondary)] font-mono"
                        style={{ marginTop: i > 0 ? '0.75rem' : 0 }}
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Viz canvas */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0 }}
          className="rounded-xl overflow-hidden mb-8 p-2"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', minHeight: 400 }}
        >
          {children}
        </motion.div>

        {/* Narration banner */}
        {narration && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            className="mb-4"
          >
            {narration}
          </motion.div>
        )}

        {/* Animation playback controls */}
        {animationControls && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            className="mb-8"
          >
            {animationControls}
          </motion.div>
        )}

        {/* GUI controls — always visible */}
        {guiControls && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="mb-8"
          >
            <SectionDivider label="Controls" />
            {guiControls}
          </motion.div>
        )}

        {/* Terminal panel — always visible */}
        {terminalPanel && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="mb-8"
          >
            <SectionDivider label="Terminal" />
            {terminalPanel}
          </motion.div>
        )}

        {/* Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="pt-8 mt-4 border-t flex items-center justify-between gap-4"
          style={{ borderColor: 'var(--border)' }}
        >
          {prev ? (
            <Link
              href={prev.path}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono transition-colors max-w-xs min-w-0"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
            >
              <ChevronLeft size={14} className="shrink-0" />
              <span className="truncate">{prev.title}</span>
            </Link>
          ) : <div />}

          {next && (
            <Link
              href={next.path}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono transition-colors max-w-xs min-w-0 ml-auto"
              style={{ background: 'var(--surface)', border: `1px solid ${next.accent}40`, color: next.accent }}
            >
              <span className="truncate">{next.title}</span>
              <ChevronRight size={14} className="shrink-0" />
            </Link>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export function VisualizationShell(props: VisualizationShellProps) {
  return (
    <VizModeProvider>
      <ShellInner {...props} />
    </VizModeProvider>
  );
}
