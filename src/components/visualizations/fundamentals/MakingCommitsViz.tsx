'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { CommitDAG } from '@/components/git/CommitDAG';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { fundamentalsQuizzes } from '@/data/quizzes/fundamentals';
import type { GitCommit, GitBranch } from '@/types';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'making-commits')!;
const ACCENT = '#22c55e';

const makeCommit = (id: string, msg: string, parentIds: string[]): GitCommit => {
  const hash = generateHash();
  return { id, hash, shortHash: hash.slice(0, 7), message: msg, author: 'Dev <dev@example.com>', timestamp: new Date().toISOString(), parentIds };
};

const INITIAL_COMMITS: GitCommit[] = [
  makeCommit('c1', 'Initial commit', []),
  makeCommit('c2', 'Add auth module', ['c1']),
];

const STAGED_FILES = ['src/api.ts', 'src/utils.ts'];

export default function MakingCommitsViz() {
  const [commits, setCommits] = useState<GitCommit[]>(INITIAL_COMMITS);
  const [message, setMessage] = useState('feat: add API endpoints');
  const [staged] = useState(STAGED_FILES);
  const [lastCommit, setLastCommit] = useState<GitCommit | null>(null);

  const branches: GitBranch[] = [{ name: 'main', commitId: commits[commits.length - 1].id, color: ACCENT }];

  const doCommit = (msg: string) => {
    if (!msg.trim()) return;
    const parent = commits[commits.length - 1];
    const nc = makeCommit(`c${commits.length + 1}`, msg, [parent.id]);
    setCommits(prev => [...prev, nc]);
    setLastCommit(nc);
    setMessage('');
  };

  const reset = () => {
    setCommits(INITIAL_COMMITS);
    setMessage('feat: add API endpoints');
    setLastCommit(null);
  };

  const guiControls = (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <input
          value={message}
          onChange={e => setMessage(e.target.value)}
          placeholder="Commit message..."
          className="flex-1 px-3 py-2 rounded-lg text-sm font-mono outline-none"
          style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
          onKeyDown={e => e.key === 'Enter' && doCommit(message)}
        />
        <Button variant="primary" accent={ACCENT} onClick={() => doCommit(message)} disabled={!message.trim()} className="text-black">
          git commit
        </Button>
      </div>
      <Button size="sm" variant="ghost" onClick={reset}>Reset</Button>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw.startsWith('git commit -m ')) {
          const msg = raw.slice(14).replace(/^["']|["']$/g, '');
          doCommit(msg);
          return `[main ${generateHash().slice(0, 7)}] ${msg}\n 2 files changed`;
        }
        if (raw === 'git commit --amend') return 'Use --amend to replace the last commit (opens editor).';
        if (raw === 'git status') return staged.length > 0 ? `Changes to be committed:\n  ${staged.map(f => `modified: ${f}`).join('\n  ')}` : 'nothing to commit';
        return `try: git commit -m "your message"`;
      }}
      quickCommands={[
        { label: 'git commit -m "feat"', command: 'git commit -m "feat: update"' },
        { label: 'git status', command: 'git status' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={fundamentalsQuizzes['making-commits']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        {/* Staged files → commit flow */}
        <div className="flex items-center gap-4 mb-6 flex-wrap">
          <div className="rounded-lg p-3 flex-1 min-w-[140px]" style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)' }}>
            <div className="text-xs font-mono mb-2" style={{ color: ACCENT }}>Staged Files</div>
            {staged.map(f => (
              <div key={f} className="text-xs font-mono text-[var(--text-secondary)] flex items-center gap-1.5">
                <span style={{ color: ACCENT }}>●</span> {f}
              </div>
            ))}
          </div>
          <motion.div animate={{ x: [0, 6, 0] }} transition={{ duration: 1.5, repeat: Infinity }} className="text-xs font-mono" style={{ color: ACCENT }}>
            git commit →
          </motion.div>
          <div className="rounded-lg p-3 flex-1 min-w-[140px]" style={{ background: 'var(--surface-hover)', border: `1px solid ${ACCENT}40` }}>
            <div className="text-xs font-mono mb-2" style={{ color: ACCENT }}>Commit Object</div>
            <AnimatePresence mode="wait">
              {lastCommit ? (
                <motion.div key={lastCommit.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-xs font-mono space-y-0.5">
                  <div><span style={{ color: ACCENT }}>hash</span>   <span className="text-[var(--text-muted)]">{lastCommit.shortHash}</span></div>
                  <div><span style={{ color: ACCENT }}>tree</span>   <span className="text-[var(--text-muted)]">{generateHash().slice(0, 7)}</span></div>
                  <div><span style={{ color: ACCENT }}>msg</span>    <span className="text-[var(--text-secondary)]">{lastCommit.message.slice(0, 20)}</span></div>
                </motion.div>
              ) : (
                <div className="text-[10px] font-mono text-[var(--text-muted)]">waiting for commit...</div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* DAG */}
        <CommitDAG state={{ commits, branches, head: 'main', headIsDetached: false }} accent={ACCENT} minHeight={160} />
      </div>
    </VisualizationShell>
  );
}
