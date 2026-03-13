'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { ALL_VIZZES, CATEGORIES } from '@/lib/constants';
import type { VizMeta } from '@/types';

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const close = useCallback(() => { setOpen(false); setQuery(''); }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(o => !o);
      }
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [close]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const q_lower = query.toLowerCase();
  const results: VizMeta[] = query
    ? ALL_VIZZES.filter(v =>
        v.title.toLowerCase().includes(q_lower) ||
        v.slug.toLowerCase().includes(q_lower) ||
        v.description.toLowerCase().includes(q_lower) ||
        v.categoryLabel.toLowerCase().includes(q_lower) ||
        (v.commands && v.commands.some(cmd => cmd.toLowerCase().includes(q_lower)))
      )
    : ALL_VIZZES.slice(0, 8);

  // For each result, find which commands matched the query (for highlighting)
  const getMatchedCommands = (v: VizMeta): string[] => {
    if (!query || !v.commands) return [];
    return v.commands.filter(cmd => cmd.toLowerCase().includes(q_lower));
  };

  return (
    <>
      {/* Trigger hint */}
      <button
        onClick={() => setOpen(true)}
        className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-colors"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
      >
        <Search size={12} />
        <span>Search visualizations...</span>
        <span className="ml-2 px-1.5 py-0.5 rounded text-[10px]" style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)' }}>⌘K</span>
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
              style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
              onClick={close}
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="fixed top-[15vh] left-1/2 -translate-x-1/2 w-full max-w-lg z-50 rounded-xl overflow-hidden shadow-2xl"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
            >
              {/* Input */}
              <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                <Search size={16} className="shrink-0 text-[var(--text-muted)]" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search visualizations..."
                  className="flex-1 bg-transparent text-sm font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none"
                />
                <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{ background: 'var(--surface-hover)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>ESC</kbd>
              </div>

              {/* Results */}
              <div className="max-h-80 overflow-y-auto py-1">
                {results.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm font-mono text-[var(--text-muted)]">No results</div>
                ) : (
                  results.map(viz => {
                    const cat = CATEGORIES.find(c => c.slug === viz.category)!;
                    const matched = getMatchedCommands(viz);
                    return (
                      <Link
                        key={viz.id}
                        href={viz.path}
                        onClick={close}
                        className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--surface-hover)] group"
                      >
                        <div
                          className="w-6 h-6 rounded flex items-center justify-center shrink-0 text-[10px] font-mono"
                          style={{ background: `${cat.accent}20`, color: cat.accent, border: `1px solid ${cat.accent}30` }}
                        >
                          {viz.id}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-mono text-[var(--text-primary)] truncate">{viz.title}</div>
                          <div className="text-xs font-mono text-[var(--text-muted)] truncate">{viz.categoryLabel}</div>
                          {matched.length > 0 && (
                            <div className="flex gap-1 mt-1 flex-wrap">
                              {matched.slice(0, 3).map(cmd => (
                                <span
                                  key={cmd}
                                  className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                                  style={{ background: `${cat.accent}15`, color: cat.accent, border: `1px solid ${cat.accent}30` }}
                                >
                                  {cmd}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <ArrowRight size={12} className="shrink-0 opacity-0 group-hover:opacity-60 transition-opacity" style={{ color: cat.accent }} />
                      </Link>
                    );
                  })
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
