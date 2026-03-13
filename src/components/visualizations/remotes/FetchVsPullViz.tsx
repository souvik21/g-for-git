'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { CommitDAG } from '@/components/git/CommitDAG';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { remotesQuizzes } from '@/data/quizzes/remotes';
import type { GitCommit, GitBranch } from '@/types';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'fetch-vs-pull')!;
const ACCENT = '#3b82f6';
const h = () => generateHash();
const mk = (id: string, msg: string, pids: string[]): GitCommit => ({ id, hash: h(), shortHash: h().slice(0,7), message: msg, author: 'Dev', timestamp: '', parentIds: pids });

type Mode = 'initial' | 'fetched' | 'pulled';

export default function FetchVsPullViz() {
  const [leftMode, setLeftMode] = useState<Mode>('initial');
  const [rightMode, setRightMode] = useState<Mode>('initial');
  const [mergeCommit] = useState(() => mk('m1','Merge origin/main',['c2','rc3']));

  const remoteNew = mk('rc3','Remote: new feature',['rc2']);

  const buildLeft = (mode: Mode) => {
    const base = [mk('c1','Initial',['c1']), mk('c2','Local work',['c1'])];
    base[0].parentIds = [];
    const rc1 = mk('rc1','Init (remote)',[]); rc1.id = 'rc1';
    const rc2 = mk('rc2','Remote work',['rc1']); rc2.id = 'rc2';

    if (mode === 'initial') {
      return { commits: [...base, rc1, rc2], branches: [
        { name: 'main', commitId: 'c2', color: ACCENT },
        { name: 'origin/main', commitId: 'rc2', color: '#71717a' },
      ]};
    }
    const rc3 = { ...remoteNew }; rc3.id = 'rc3';
    return { commits: [...base, rc1, rc2, rc3], branches: [
      { name: 'main', commitId: 'c2', color: ACCENT },  // fetch: local main unchanged
      { name: 'origin/main', commitId: 'rc3', color: '#22c55e' },
    ]};
  };

  const buildRight = (mode: Mode) => {
    const base = [mk('p1','Initial',['p1']), mk('p2','Local work',['p1'])];
    base[0].parentIds = []; base[0].id = 'p1'; base[1].id = 'p2';
    const rp1 = mk('rp1','Init (remote)',[]); rp1.id = 'rp1';
    const rp2 = mk('rp2','Remote work',['rp1']); rp2.id = 'rp2';
    const rp3 = mk('rp3','Remote: new feature',['rp2']); rp3.id = 'rp3';

    if (mode === 'initial') return { commits: [base[0],base[1],rp1,rp2], branches: [
      { name: 'main', commitId: 'p2', color: ACCENT },
      { name: 'origin/main', commitId: 'rp2', color: '#71717a' },
    ]};
    if (mode === 'fetched') return { commits: [base[0],base[1],rp1,rp2,rp3], branches: [
      { name: 'main', commitId: 'p2', color: ACCENT },
      { name: 'origin/main', commitId: 'rp3', color: '#22c55e' },
    ]};
    const mc = mk('pm1','Merge origin/main',['p2','rp3']); mc.id = 'pm1';
    return { commits: [base[0],base[1],rp1,rp2,rp3,mc], branches: [
      { name: 'main', commitId: 'pm1', color: ACCENT },
      { name: 'origin/main', commitId: 'rp3', color: '#22c55e' },
    ]};
  };

  const leftState = buildLeft(leftMode);
  const rightState = buildRight(rightMode);

  const guiControls = (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <div className="text-xs font-mono mb-2" style={{ color: ACCENT }}>git fetch</div>
        <div className="flex gap-1">
          <Button size="sm" variant="primary" accent={ACCENT} onClick={() => setLeftMode('fetched')} disabled={leftMode !== 'initial'} className="text-white text-xs">Run fetch</Button>
          <Button size="sm" variant="ghost" onClick={() => setLeftMode('initial')}>Reset</Button>
        </div>
        {leftMode === 'fetched' && <div className="text-[10px] font-mono mt-1" style={{ color: ACCENT }}>origin/main updated, local main unchanged</div>}
      </div>
      <div>
        <div className="text-xs font-mono mb-2" style={{ color: '#22c55e' }}>git pull (= fetch + merge)</div>
        <div className="flex gap-1">
          <Button size="sm" variant="primary" accent="#22c55e" onClick={() => setRightMode(m => m === 'initial' ? 'fetched' : 'pulled')} disabled={rightMode === 'pulled'} className="text-black text-xs">
            {rightMode === 'initial' ? 'git fetch' : 'git merge'}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setRightMode('initial')}>Reset</Button>
        </div>
        {rightMode === 'pulled' && <div className="text-[10px] font-mono mt-1" style={{ color: '#22c55e' }}>Merge commit created!</div>}
      </div>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git fetch' || raw === 'git fetch origin') { setLeftMode('fetched'); return `From github.com/user/repo\n   abc1234..def5678  main -> origin/main`; }
        if (raw === 'git pull') { setRightMode('pulled'); return `From github.com/user/repo\n   abc1234..def5678  main -> origin/main\nMerge made by 'ort' strategy.`; }
        if (raw === 'git pull --rebase') { setRightMode('pulled'); return `Successfully rebased and updated refs/heads/main.`; }
        return `try: git fetch, git pull, git pull --rebase`;
      }}
      quickCommands={[
        { label: 'git fetch', command: 'git fetch' },
        { label: 'git pull', command: 'git pull' },
        { label: 'git pull --rebase', command: 'git pull --rebase' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={remotesQuizzes['fetch-vs-pull']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs font-mono mb-2" style={{ color: ACCENT }}>git fetch — updates origin/main only</div>
            <CommitDAG state={{ ...leftState, head: 'main', headIsDetached: false }} accent={ACCENT} minHeight={180} />
          </div>
          <div>
            <div className="text-xs font-mono mb-2" style={{ color: '#22c55e' }}>git pull — fetch + merge</div>
            <CommitDAG state={{ ...rightState, head: 'main', headIsDetached: false }} accent="#22c55e" minHeight={180} />
          </div>
        </div>
      </div>
    </VisualizationShell>
  );
}
