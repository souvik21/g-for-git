'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { CommitDAG } from '@/components/git/CommitDAG';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { internalsQuizzes } from '@/data/quizzes/internals';
import type { GitCommit, GitBranch } from '@/types';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'refs-and-head')!;
const ACCENT = '#06b6d4';
const h = () => generateHash();
const mk = (id: string, msg: string, pids: string[]): GitCommit => ({ id, hash: h(), shortHash: h().slice(0,7), message: msg, author: 'Dev', timestamp: '', parentIds: pids });

export default function RefsAndHeadViz() {
  const [commits] = useState(() => [
    mk('c1','Initial commit',[]),
    mk('c2','Add auth',['c1']),
    mk('c3','Add routing',['c2']),
  ]);

  const [headTarget, setHeadTarget] = useState<'main' | 'feature' | string>('main');
  const [isDetached, setIsDetached] = useState(false);
  const [newBranch, setNewBranch] = useState(false);

  const branches: GitBranch[] = [
    { name: 'main', commitId: 'c3', color: ACCENT },
    { name: 'feature', commitId: 'c2', color: '#22c55e' },
    ...(newBranch ? [{ name: 'new-branch', commitId: headTarget, color: '#f59e0b' }] : []),
  ];

  const detach = (commitId: string) => { setIsDetached(true); setHeadTarget(commitId); setNewBranch(false); };
  const reattach = (branch: string) => { setIsDetached(false); setHeadTarget(branch); setNewBranch(false); };
  const createBranch = () => { setNewBranch(true); reattach('new-branch'); };

  const guiControls = (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant={!isDetached ? 'primary' : 'secondary'} accent={ACCENT}
        onClick={() => reattach('main')} className={!isDetached ? 'text-white' : ''}>
        git switch main
      </Button>
      <Button size="sm" variant="secondary" accent="#22c55e"
        onClick={() => detach('c2')} style={{ borderColor: '#22c55e40', color: isDetached ? '#f59e0b' : '#22c55e' }}>
        git checkout c2 (detach)
      </Button>
      {isDetached && (
        <Button size="sm" variant="primary" accent="#f59e0b" onClick={createBranch} className="text-black">
          git switch -c new-branch
        </Button>
      )}
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'cat .git/HEAD') return isDetached ? `${commits.find(c => c.id === headTarget)?.hash}` : `ref: refs/heads/${headTarget}`;
        if (raw === 'git switch main') { reattach('main'); return `Switched to branch 'main'`; }
        if (raw === 'git checkout c2' || raw.startsWith('git checkout') && raw.split(' ')[1]?.startsWith('c')) { detach('c2'); return `Note: switching to '${commits[1].shortHash}'.\nYou are in 'detached HEAD' state.`; }
        if (raw.startsWith('git switch -c') || raw.startsWith('git checkout -b')) {
          const branch = raw.split(' ').pop() ?? 'new-branch';
          createBranch();
          return `Switched to a new branch '${branch}'`;
        }
        return `try: cat .git/HEAD, git checkout c2, git switch main, git switch -c new-branch`;
      }}
      quickCommands={[
        { label: 'cat .git/HEAD', command: 'cat .git/HEAD' },
        { label: 'git checkout c2', command: 'git checkout c2' },
        { label: 'git switch main', command: 'git switch main' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={internalsQuizzes['refs-and-head']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        {/* HEAD file contents */}
        <div className="flex gap-3 mb-4 flex-wrap">
          <div className="rounded-lg px-3 py-2 text-xs font-mono" style={{ background: '#0d1117', border: '1px solid #30363d' }}>
            <div className="text-[10px] text-[var(--text-muted)] mb-1">.git/HEAD</div>
            <div style={{ color: isDetached ? '#f59e0b' : ACCENT }}>
              {isDetached
                ? commits.find(c => c.id === headTarget)?.hash ?? headTarget
                : `ref: refs/heads/${headTarget}`}
            </div>
          </div>
          {isDetached && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="rounded-lg px-3 py-2 text-xs font-mono self-center"
              style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.4)', color: '#f59e0b' }}>
              ⚠ Detached HEAD — commits here will be lost unless you create a branch
            </motion.div>
          )}
        </div>
        <CommitDAG
          state={{ commits, branches, head: headTarget, headIsDetached: isDetached }}
          accent={ACCENT}
          selectedCommitId={isDetached ? headTarget : undefined}
        />
      </div>
    </VisualizationShell>
  );
}
