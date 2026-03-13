'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { CommitDAG } from '@/components/git/CommitDAG';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { rebaseQuizzes } from '@/data/quizzes/rebase';
import type { GitCommit, GitBranch } from '@/types';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'rebase-onto')!;
const ACCENT = '#f97316';
const h = () => generateHash();
const mk = (id: string, msg: string, pids: string[]): GitCommit => ({ id, hash: h(), shortHash: h().slice(0,7), message: msg, author: 'Dev', timestamp: '', parentIds: pids });

export default function RebaseOntoViz() {
  const [rebased, setRebased] = useState(false);

  // Before: main → side → topic
  const beforeCommits: GitCommit[] = [
    mk('m1','main: C1',[]),
    mk('m2','main: C2',['m1']),
    mk('s1','side: S1',['m1']),
    mk('s2','side: S2',['s1']),
    mk('t1','topic: T1 (only these move)',['s1']),
    mk('t2','topic: T2',['t1']),
  ];

  const afterCommits: GitCommit[] = [
    mk('m1b','main: C1',[]),
    mk('m2b','main: C2',['m1b']),
    mk('s1b','side: S1',['m1b']),
    mk('s2b','side: S2',['s1b']),
    mk('t1b','topic: T1\' (new hash)',['m2b']),
    mk('t2b','topic: T2\' (new hash)',['t1b']),
  ];

  const beforeBranches: GitBranch[] = [
    { name: 'main', commitId: 'm2', color: ACCENT },
    { name: 'side', commitId: 's2', color: '#3b82f6' },
    { name: 'topic', commitId: 't2', color: '#22c55e' },
  ];

  const afterBranches: GitBranch[] = [
    { name: 'main', commitId: 'm2b', color: ACCENT },
    { name: 'side', commitId: 's2b', color: '#3b82f6' },
    { name: 'topic', commitId: 't2b', color: '#22c55e' },
  ];

  const guiControls = (
    <div className="flex gap-2">
      <Button variant="primary" accent={ACCENT} onClick={() => setRebased(true)} disabled={rebased} className="text-white">
        git rebase --onto main side topic
      </Button>
      <Button variant="ghost" onClick={() => setRebased(false)}>Reset</Button>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git rebase --onto main side topic') { setRebased(true); return `Successfully rebased and updated refs/heads/topic.`; }
        return `Syntax: git rebase --onto <newbase> <upstream> <branch>\nThis moves the commits in topic that are NOT in side onto main.`;
      }}
      quickCommands={[{ label: 'git rebase --onto', command: 'git rebase --onto main side topic' }]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={rebaseQuizzes['rebase-onto']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        <div className="text-xs font-mono mb-4 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          <span style={{ color: ACCENT }}>git rebase --onto main side topic</span> — moves only the commits in topic that are NOT in side, onto main.
          The range <span style={{ color: '#22c55e' }}>side..topic</span> (T1, T2) gets transplanted.
        </div>
        <motion.div key={rebased ? 'after' : 'before'} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="text-[10px] font-mono mb-2" style={{ color: rebased ? ACCENT : 'var(--text-muted)' }}>
            {rebased ? '✓ After: topic rebased onto main' : 'Before: topic branched from side'}
          </div>
          <CommitDAG
            state={{ commits: rebased ? afterCommits : beforeCommits, branches: rebased ? afterBranches : beforeBranches, head: 'topic', headIsDetached: false }}
            accent={ACCENT}
          />
        </motion.div>
      </div>
    </VisualizationShell>
  );
}
