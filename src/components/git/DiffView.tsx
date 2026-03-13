'use client';

import { motion } from 'framer-motion';
import type { DiffHunk, DiffLine } from '@/types';

interface DiffViewProps {
  hunks: DiffHunk[];
  title?: string;
  accent?: string;
}

function DiffLineRow({ line, index }: { line: DiffLine; index: number }) {
  const bg = line.type === 'add'
    ? 'rgba(34,197,94,0.08)'
    : line.type === 'remove'
    ? 'rgba(239,68,68,0.08)'
    : 'transparent';

  const color = line.type === 'add'
    ? '#22c55e'
    : line.type === 'remove'
    ? '#ef4444'
    : 'var(--text-secondary)';

  const prefix = line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' ';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: index * 0.015 }}
      className="flex items-start gap-2 px-3 py-0.5 font-mono text-xs leading-5"
      style={{ background: bg }}
    >
      <span className="w-4 text-right shrink-0" style={{ color: 'var(--text-muted)', fontSize: 10 }}>
        {line.newLineNo ?? line.oldLineNo ?? ''}
      </span>
      <span className="shrink-0 w-3" style={{ color }}>{prefix}</span>
      <span style={{ color }}>{line.content}</span>
    </motion.div>
  );
}

export function DiffView({ hunks, title, accent = '#22c55e' }: DiffViewProps) {
  return (
    <div className="rounded-xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      {title && (
        <div className="px-4 py-2 border-b text-xs font-mono flex items-center gap-2" style={{ borderColor: 'var(--border)', color: accent }}>
          <span>diff</span>
          <span style={{ color: 'var(--text-muted)' }}>{title}</span>
        </div>
      )}
      <div className="overflow-x-auto">
        {hunks.map((hunk, hi) => (
          <div key={hi}>
            <div className="px-3 py-0.5 text-xs font-mono" style={{ background: 'rgba(59,130,246,0.08)', color: '#3b82f6' }}>
              {hunk.header}
            </div>
            {hunk.lines.map((line, li) => (
              <DiffLineRow key={li} line={line} index={li} />
            ))}
          </div>
        ))}
        {hunks.length === 0 && (
          <div className="px-4 py-6 text-center text-xs font-mono text-[var(--text-muted)]">No changes</div>
        )}
      </div>
    </div>
  );
}
