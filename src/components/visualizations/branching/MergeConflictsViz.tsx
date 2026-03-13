'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { CommitDAG } from '@/components/git/CommitDAG';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { branchingQuizzes } from '@/data/quizzes/branching';
import type { GitCommit, GitBranch } from '@/types';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'merge-conflicts')!;
const ACCENT = '#a855f7';
const h = () => generateHash();
const mk = (id: string, msg: string, parentIds: string[]): GitCommit => ({ id, hash: h(), shortHash: h().slice(0,7), message: msg, author: 'Dev', timestamp: '', parentIds });

type ConflictState = 'initial' | 'conflicted' | 'resolved' | 'committed';

export default function MergeConflictsViz() {
  const [state, setState] = useState<ConflictState>('initial');
  const [choice, setChoice] = useState<'ours' | 'theirs' | null>(null);
  const [mergeCommit] = useState(() => mk('m1', 'Merge: resolve app.js conflict', ['c3', 'f1']));

  const commits: GitCommit[] = [
    mk('c1', 'Initial commit', []),
    mk('c2', 'Add app.js', ['c1']),
    mk('c3', 'main: update getUser()', ['c2']),
    mk('f1', 'feature: update getUser()', ['c2']),
    ...(state === 'committed' ? [mergeCommit] : []),
  ];

  const branches: GitBranch[] = [
    { name: 'main', commitId: state === 'committed' ? 'm1' : 'c3', color: ACCENT },
    { name: 'feature', commitId: 'f1', color: '#22c55e' },
  ];

  const resolve = (c: 'ours' | 'theirs') => { setChoice(c); setState('resolved'); };

  const guiControls = (
    <div className="flex flex-wrap gap-2">
      {state === 'initial' && <Button variant="primary" accent={ACCENT} onClick={() => setState('conflicted')} className="text-white">git merge feature</Button>}
      {state === 'conflicted' && <>
        <Button variant="primary" accent="#22c55e" onClick={() => resolve('ours')} className="text-black">Accept Ours (main)</Button>
        <Button variant="primary" accent="#3b82f6" onClick={() => resolve('theirs')} className="text-white">Accept Theirs (feature)</Button>
        <Button variant="ghost" onClick={() => setState('initial')}>Abort</Button>
      </>}
      {state === 'resolved' && <Button variant="primary" accent={ACCENT} onClick={() => setState('committed')} className="text-white">git add app.js && git commit</Button>}
      {state === 'committed' && <Button variant="ghost" onClick={() => { setState('initial'); setChoice(null); }}>Reset</Button>}
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git merge feature') { setState('conflicted'); return `Auto-merging app.js\nCONFLICT (content): Merge conflict in app.js\nAutomatic merge failed; fix conflicts and then commit.`; }
        if ((raw === 'git add app.js' || raw === 'git add .') && state === 'conflicted') { resolve('ours'); return `Conflicts resolved.`; }
        if (raw === 'git commit' && state === 'resolved') { setState('committed'); return `[main ${h().slice(0,7)}] Merge feature`; }
        if (raw === 'git merge --abort') { setState('initial'); return `Merge aborted.`; }
        return `try: git merge feature → resolve → git add → git commit`;
      }}
      quickCommands={[
        { label: 'git merge feature', command: 'git merge feature' },
        { label: 'git merge --abort', command: 'git merge --abort' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={branchingQuizzes['merge-conflicts']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        <CommitDAG state={{ commits, branches, head: 'main', headIsDetached: false }} accent={ACCENT} minHeight={180} />

        <AnimatePresence>
          {state === 'conflicted' && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mt-4 rounded-xl overflow-hidden"
              style={{ border: '1px solid rgba(239,68,68,0.4)' }}>
              <div className="px-4 py-2 text-xs font-mono" style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444' }}>
                ⚡ CONFLICT in app.js — both branches modified getUser()
              </div>
              <div className="p-4 font-mono text-xs space-y-0.5">
                <div className="text-[var(--text-muted)]">function getUser(id) {'{'}</div>
                <div style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e' }}>{'<<<<<<< HEAD (main)'}</div>
                <div style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e' }}>{'  return db.users.findById(id)'}</div>
                <div style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>{'======='}</div>
                <div style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>{'  return await User.findOne({ id })'}</div>
                <div style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>{'>>>>>>> feature'}</div>
                <div className="text-[var(--text-muted)">{'}'}</div>
              </div>
            </motion.div>
          )}
          {state !== 'initial' && state !== 'conflicted' && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mt-4 rounded-xl p-4 text-xs font-mono"
              style={{ background: state === 'committed' ? 'rgba(168,85,247,0.08)' : 'rgba(34,197,94,0.08)', border: `1px solid ${state === 'committed' ? 'rgba(168,85,247,0.3)' : 'rgba(34,197,94,0.3)'}`, color: state === 'committed' ? ACCENT : '#22c55e' }}>
              {state === 'resolved' && `✓ Resolved using ${choice === 'ours' ? 'main (HEAD)' : 'feature'} version — ready to commit`}
              {state === 'committed' && '✓ Merge commit created — history preserved, conflict resolved'}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </VisualizationShell>
  );
}
