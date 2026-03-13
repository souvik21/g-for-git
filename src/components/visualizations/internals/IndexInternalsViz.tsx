'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { internalsQuizzes } from '@/data/quizzes/internals';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'index-internals')!;
const ACCENT = '#06b6d4';

interface IndexEntry { stage: number; path: string; mode: string; sha: string; conflict?: boolean }

const NORMAL_ENTRIES: IndexEntry[] = [
  { stage: 0, path: 'src/auth.ts', mode: '100644', sha: generateHash().slice(0, 40) },
  { stage: 0, path: 'src/index.ts', mode: '100644', sha: generateHash().slice(0, 40) },
  { stage: 0, path: 'package.json', mode: '100644', sha: generateHash().slice(0, 40) },
];

const CONFLICT_ENTRIES: IndexEntry[] = [
  { stage: 0, path: 'src/auth.ts', mode: '100644', sha: generateHash().slice(0, 40) },
  { stage: 0, path: 'src/index.ts', mode: '100644', sha: generateHash().slice(0, 40) },
  { stage: 1, path: 'src/utils.ts', mode: '100644', sha: generateHash().slice(0, 40), conflict: true },
  { stage: 2, path: 'src/utils.ts', mode: '100644', sha: generateHash().slice(0, 40), conflict: true },
  { stage: 3, path: 'src/utils.ts', mode: '100644', sha: generateHash().slice(0, 40), conflict: true },
  { stage: 0, path: 'package.json', mode: '100644', sha: generateHash().slice(0, 40) },
];

const STAGE_LABELS: Record<number, string> = {
  0: 'normal',
  1: 'base (ancestor)',
  2: 'ours (HEAD)',
  3: 'theirs (merge)',
};

export default function IndexInternalsViz() {
  const [conflicted, setConflicted] = useState(false);
  const [committed, setCommitted] = useState(false);

  const entries = committed ? [] : conflicted ? CONFLICT_ENTRIES : NORMAL_ENTRIES;

  const guiControls = (
    <div className="flex gap-2 flex-wrap">
      <Button size="sm" variant={!conflicted ? 'primary' : 'secondary'} accent={ACCENT}
        onClick={() => { setConflicted(false); setCommitted(false); }} className={!conflicted ? 'text-white' : ''}>Normal state</Button>
      <Button size="sm" variant={conflicted && !committed ? 'primary' : 'secondary'} accent="#ef4444"
        onClick={() => { setConflicted(true); setCommitted(false); }} className={conflicted && !committed ? 'text-white' : ''}>Simulate conflict</Button>
      {conflicted && <Button size="sm" variant="primary" accent="#22c55e" onClick={() => setCommitted(true)} className="text-black">git commit (flush)</Button>}
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git ls-files --stage') return entries.map(e => `${e.mode} ${e.sha} ${e.stage}\t${e.path}`).join('\n') || '(empty — committed)';
        if (raw === 'git add src/utils.ts') { setConflicted(false); return `Resolved conflict in src/utils.ts`; }
        if (raw === 'git commit') { setCommitted(true); return `Index flushed to commit.`; }
        return `try: git ls-files --stage, git add src/utils.ts (resolve)`;
      }}
      quickCommands={[
        { label: 'git ls-files --stage', command: 'git ls-files --stage' },
        { label: 'git add (resolve)', command: 'git add src/utils.ts' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={internalsQuizzes['index-internals']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
          <div className="grid grid-cols-4 gap-0 px-4 py-2 text-[10px] font-mono border-b"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-hover)', color: 'var(--text-muted)' }}>
            <span>Stage</span><span>Path</span><span>Mode</span><span>SHA</span>
          </div>
          <AnimatePresence>
            {committed ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-4 py-6 text-xs font-mono text-center text-[var(--text-muted)]">
                (index flushed — committed to repository)
              </motion.div>
            ) : entries.map((e, i) => (
              <motion.div key={`${e.stage}-${e.path}`} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                className="grid grid-cols-4 gap-0 px-4 py-2 text-xs font-mono border-b"
                style={{
                  borderColor: 'var(--border)',
                  background: e.conflict ? (e.stage === 1 ? 'rgba(168,85,247,0.06)' : e.stage === 2 ? 'rgba(34,197,94,0.06)' : 'rgba(59,130,246,0.06)') : 'transparent',
                }}>
                <span style={{ color: e.conflict ? (e.stage === 1 ? '#a855f7' : e.stage === 2 ? '#22c55e' : '#3b82f6') : ACCENT }}>
                  {e.stage} {e.conflict ? `(${STAGE_LABELS[e.stage].split(' ')[0]})` : ''}
                </span>
                <span className="text-[var(--text-secondary)]">{e.path}</span>
                <span className="text-[var(--text-muted)]">{e.mode}</span>
                <span className="text-[var(--text-muted)] truncate">{e.sha.slice(0, 12)}...</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        {conflicted && !committed && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            className="mt-3 px-3 py-2 rounded text-xs font-mono"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444' }}>
            Conflict stages: 1=ancestor (base), 2=ours (HEAD), 3=theirs (branch being merged). Resolve by editing + git add.
          </motion.div>
        )}
      </div>
    </VisualizationShell>
  );
}
