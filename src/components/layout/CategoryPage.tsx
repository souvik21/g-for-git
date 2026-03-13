'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft } from 'lucide-react';
import { getCategoryBySlug } from '@/lib/constants';
import { DifficultyBadge } from '@/components/ui/Badge';
import { MiniDAGPreview } from '@/components/git/MiniDAGPreview';
import type { CategorySlug } from '@/types';

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export function CategoryPage({ slug }: { slug: CategorySlug }) {
  const cat = getCategoryBySlug(slug)!;
  const firstViz = cat.vizzes[0];

  return (
    <div className="min-h-screen px-4 lg:px-8 py-12">
      {/* Back nav */}
      <motion.div
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-8"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-mono transition-colors hover:text-[var(--text-primary)]"
          style={{ color: 'var(--text-muted)' }}
        >
          <ChevronLeft size={13} />
          All Categories
        </Link>
      </motion.div>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="max-w-2xl mb-10"
      >
        <div
          className="text-[10px] font-mono uppercase tracking-widest mb-3"
          style={{ color: cat.accent }}
        >
          {String(cat.order).padStart(2, '0')} / {cat.vizzes.length} visualizations
        </div>
        <h1 className="text-2xl md:text-3xl font-mono text-[var(--text-primary)] mb-3">
          {cat.label}
        </h1>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-6 max-w-xl">
          {cat.description}
        </p>

        {/* CTA */}
        <Link
          href={firstViz.path}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-mono transition-all hover:-translate-y-0.5 active:translate-y-0"
          style={{
            background: `${cat.accent}18`,
            border: `1px solid ${cat.accent}40`,
            color: cat.accent,
          }}
        >
          Start Learning
          <ArrowRight size={14} />
        </Link>
      </motion.div>

      {/* Viz cards with mini DAG previews */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-4xl"
      >
        {cat.vizzes.map((viz) => (
          <motion.div key={viz.slug} variants={itemVariants}>
            <Link
              href={viz.path}
              className="group flex gap-4 p-4 rounded-xl transition-all duration-200 hover:-translate-y-0.5"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.borderColor = `${cat.accent}50`;
                (e.currentTarget as HTMLElement).style.boxShadow = `0 0 18px ${cat.accent}10`;
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
                (e.currentTarget as HTMLElement).style.boxShadow = '';
              }}
            >
              {/* Number badge */}
              <div
                className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono font-semibold mt-0.5"
                style={{ background: `${cat.accent}15`, color: cat.accent }}
              >
                {viz.id}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="text-sm font-mono text-[var(--text-primary)] leading-snug">
                    {viz.title}
                  </span>
                  <DifficultyBadge difficulty={viz.difficulty} />
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-2">
                  {viz.description}
                </p>
                {/* Command pills + mini DAG */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {viz.commands?.slice(0, 2).map(cmd => (
                      <span
                        key={cmd}
                        className="text-[9px] font-mono px-1.5 py-0.5 rounded"
                        style={{ background: `${cat.accent}12`, color: `${cat.accent}`, border: `1px solid ${cat.accent}20` }}
                      >
                        {cmd}
                      </span>
                    ))}
                  </div>
                  <MiniDAGPreview slug={viz.slug} accent={cat.accent} />
                </div>
              </div>

              {/* Arrow */}
              <ArrowRight
                size={13}
                className="shrink-0 self-center opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-0.5"
                style={{ color: cat.accent }}
              />
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
