'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { File, Plus, Check, AlertCircle } from 'lucide-react';
import type { FileEntry } from '@/types';

interface StagingAreaProps {
  workingTree: FileEntry[];
  staged: FileEntry[];
  accent?: string;
  onStage?: (file: FileEntry) => void;
  onUnstage?: (file: FileEntry) => void;
}

const STATUS_COLORS: Record<string, string> = {
  modified: '#f59e0b',
  added: '#22c55e',
  deleted: '#ef4444',
  untracked: '#71717a',
  staged: '#22c55e',
  conflict: '#ef4444',
};

const STATUS_LABELS: Record<string, string> = {
  modified: 'M',
  added: 'A',
  deleted: 'D',
  untracked: '?',
  staged: 'S',
  conflict: 'C',
};

function FileCard({ file, onClick, label }: { file: FileEntry; onClick?: () => void; label?: string }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, y: -10 }}
      whileHover={onClick ? { y: -1 } : {}}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono cursor-default"
      style={{ background: 'var(--surface-hover)', border: `1px solid ${STATUS_COLORS[file.status]}30` }}
      onClick={onClick}
    >
      <File size={11} style={{ color: STATUS_COLORS[file.status] }} />
      <span className="flex-1 truncate text-[var(--text-secondary)]">{file.path}</span>
      <span
        className="shrink-0 w-4 text-center font-bold"
        style={{ color: STATUS_COLORS[file.status] }}
        title={file.status}
      >
        {STATUS_LABELS[file.status]}
      </span>
      {onClick && (
        <motion.span whileHover={{ scale: 1.2 }} className="shrink-0 opacity-60">
          {label === 'stage' ? <Plus size={10} /> : <AlertCircle size={10} />}
        </motion.span>
      )}
    </motion.div>
  );
}

export function StagingArea({ workingTree, staged, accent = '#22c55e', onStage, onUnstage }: StagingAreaProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Working Tree */}
      <div
        className="rounded-xl p-4"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <div className="text-xs font-mono mb-3 flex items-center gap-2" style={{ color: '#f59e0b' }}>
          <AlertCircle size={12} />
          Working Tree
        </div>
        <div className="flex flex-col gap-1.5 min-h-[80px]">
          <AnimatePresence>
            {workingTree.map(f => (
              <FileCard
                key={f.path}
                file={f}
                onClick={onStage ? () => onStage(f) : undefined}
                label="stage"
              />
            ))}
          </AnimatePresence>
          {workingTree.length === 0 && (
            <div className="text-[10px] font-mono text-[var(--text-muted)] text-center py-4">clean</div>
          )}
        </div>
      </div>

      {/* Arrow */}
      <div className="hidden md:flex items-center justify-center">
        <motion.div
          animate={{ x: [0, 4, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="text-xs font-mono"
          style={{ color: accent }}
        >
          git add →
        </motion.div>
      </div>

      {/* Staging Area */}
      <div
        className="rounded-xl p-4"
        style={{ background: 'var(--surface)', border: `1px solid ${accent}30` }}
      >
        <div className="text-xs font-mono mb-3 flex items-center gap-2" style={{ color: accent }}>
          <Check size={12} />
          Staging Area (Index)
        </div>
        <div className="flex flex-col gap-1.5 min-h-[80px]">
          <AnimatePresence>
            {staged.map(f => (
              <FileCard
                key={f.path}
                file={{ ...f, status: 'staged' }}
                onClick={onUnstage ? () => onUnstage(f) : undefined}
                label="unstage"
              />
            ))}
          </AnimatePresence>
          {staged.length === 0 && (
            <div className="text-[10px] font-mono text-[var(--text-muted)] text-center py-4">nothing staged</div>
          )}
        </div>
      </div>
    </div>
  );
}
