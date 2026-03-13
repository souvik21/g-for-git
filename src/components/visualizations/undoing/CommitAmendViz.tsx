'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { CommitDAG } from '@/components/git/CommitDAG';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { undoingQuizzes } from '@/data/quizzes/undoing';
import type { GitCommit, GitBranch } from '@/types';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'commit-amend')!;
const ACCENT = '#f59e0b';
const h = () => generateHash();
const mk = (id: string, msg: string, pids: string[]): GitCommit => ({ id, hash: h(), shortHash: h().slice(0,7), message: msg, author: 'Dev', timestamp: '', parentIds: pids });

export default function CommitAmendViz() {
  const [originalTip] = useState(() => mk('c3', 'feat: add login (forgot a file!)', ['c2']));
  const [amended, setAmended] = useState(false);
  const [amendedCommit, setAmendedCommit] = useState<GitCommit | null>(null);
  const [newMsg, setNewMsg] = useState('feat: add login');

  const baseCommits = [mk('c1','Initial commit',[]), mk('c2','Add routing',['c1'])];
  baseCommits[0].parentIds = [];

  const doAmend = (msg: string) => {
    const nc = mk('c3a', msg, ['c2']);
    setAmendedCommit(nc);
    setAmended(true);
  };

  const commits: GitCommit[] = amended && amendedCommit
    ? [...baseCommits, amendedCommit]
    : [...baseCommits, originalTip];

  const branches: GitBranch[] = [{ name: 'main', commitId: amended ? 'c3a' : 'c3', color: ACCENT }];

  const guiControls = (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <input value={newMsg} onChange={e => setNewMsg(e.target.value)} placeholder="New commit message..."
          className="flex-1 px-3 py-2 rounded-lg text-sm font-mono outline-none"
          style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)' }} />
        <Button variant="primary" accent={ACCENT} onClick={() => doAmend(newMsg)} disabled={amended} className="text-black">
          git commit --amend
        </Button>
      </div>
      {amended && <Button size="sm" variant="ghost" onClick={() => { setAmended(false); setAmendedCommit(null); setNewMsg('feat: add login'); }}>Reset</Button>}
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git commit --amend --no-edit') { doAmend(originalTip.message.replace(' (forgot a file!)', '')); return `[main ${h().slice(0,7)}] ${originalTip.message}\n1 file changed (amended)`; }
        const amendMsg = raw.match(/git commit --amend -m ["'](.+)["']/);
        if (amendMsg) { doAmend(amendMsg[1]); return `[main ${h().slice(0,7)}] ${amendMsg[1]}\n1 file changed (amended)`; }
        if (raw === 'git commit --amend') { doAmend(newMsg || 'feat: add login'); return `Amended. New hash replaces old commit.`; }
        return `try: git commit --amend -m "new message", git commit --amend --no-edit`;
      }}
      quickCommands={[
        { label: 'git commit --amend --no-edit', command: 'git commit --amend --no-edit' },
        { label: 'git commit --amend -m', command: 'git commit --amend -m "feat: add login"' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={undoingQuizzes['commit-amend']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        {/* Before/after hashes */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="rounded-lg p-3" style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)' }}>
            <div className="text-[10px] font-mono text-[var(--text-muted)] mb-2">Before amend</div>
            <div className="text-xs font-mono" style={{ color: amended ? 'var(--text-muted)' : ACCENT, textDecoration: amended ? 'line-through' : 'none' }}>
              {originalTip.shortHash}
            </div>
            <div className="text-xs font-mono text-[var(--text-muted)]">{originalTip.message}</div>
          </div>
          <AnimatePresence>
            {amended && amendedCommit && (
              <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}
                className="rounded-lg p-3" style={{ background: `${ACCENT}10`, border: `1px solid ${ACCENT}40` }}>
                <div className="text-[10px] font-mono mb-2" style={{ color: ACCENT }}>After amend (new hash!)</div>
                <div className="text-xs font-mono" style={{ color: ACCENT }}>{amendedCommit.shortHash}</div>
                <div className="text-xs font-mono text-[var(--text-secondary)]">{amendedCommit.message}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <CommitDAG state={{ commits, branches, head: 'main', headIsDetached: false }} accent={ACCENT} minHeight={160} />
        <div className="mt-2 text-[10px] font-mono text-[var(--text-muted)]">
          ⚠ Amend rewrites history — never amend a commit that has already been pushed to a shared branch
        </div>
      </div>
    </VisualizationShell>
  );
}
