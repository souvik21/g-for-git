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

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'reflog')!;
const ACCENT = '#f59e0b';
const h = () => generateHash();
const mk = (id: string, msg: string, pids: string[]): GitCommit => ({ id, hash: h(), shortHash: h().slice(0,7), message: msg, author: 'Dev', timestamp: '', parentIds: pids });

interface ReflogEntry { n: number; hash: string; desc: string; commitId: string }

export default function ReflogViz() {
  const [commits] = useState(() => [
    mk('c1','Initial commit',[]),
    mk('c2','Add auth',['c1']),
    mk('c3','Add tests',['c2']),
    mk('c4','WIP: broken feature',['c3']),
    mk('c5','Fix tests',['c4']),
  ]);

  const [reflog] = useState<ReflogEntry[]>([
    { n: 0, hash: commits[4].shortHash, desc: 'commit: Fix tests', commitId: 'c5' },
    { n: 1, hash: commits[3].shortHash, desc: 'commit: WIP: broken feature', commitId: 'c4' },
    { n: 2, hash: commits[2].shortHash, desc: 'commit: Add tests', commitId: 'c3' },
    { n: 3, hash: commits[1].shortHash, desc: 'commit: Add auth', commitId: 'c2' },
    { n: 4, hash: commits[0].shortHash, desc: 'commit (initial): Initial commit', commitId: 'c1' },
  ]);

  const [selected, setSelected] = useState<ReflogEntry | null>(null);
  const [recovered, setRecovered] = useState(false);
  const [headCommitId, setHeadCommitId] = useState('c5');

  const doReset = (entry: ReflogEntry) => {
    setHeadCommitId(entry.commitId);
    setSelected(entry);
  };

  const doRecover = () => setRecovered(true);

  const visibleCommits = commits.filter((_, i) => {
    const selectedIdx = commits.findIndex(c => c.id === headCommitId);
    return i <= selectedIdx;
  });

  const branches: GitBranch[] = [{ name: 'main', commitId: headCommitId, color: ACCENT }];

  const guiControls = (
    <div className="flex gap-2 flex-wrap">
      <Button size="sm" variant="ghost" onClick={() => { setSelected(null); setHeadCommitId('c5'); }}>Reset View</Button>
      {selected && selected.commitId !== 'c5' && (
        <Button size="sm" variant="primary" accent={ACCENT} onClick={doRecover} className="text-black">
          git checkout -b recovered-branch
        </Button>
      )}
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git reflog' || raw === 'git reflog show') {
          return reflog.map(e => `HEAD@{${e.n}}  ${e.hash}  ${e.desc}`).join('\n');
        }
        const resetMatch = raw.match(/git reset --hard HEAD@\{(\d+)\}/);
        if (resetMatch) {
          const n = parseInt(resetMatch[1]);
          const entry = reflog[n];
          if (entry) { doReset(entry); return `HEAD is now at ${entry.hash} ${entry.desc.split(': ')[1]}`; }
        }
        const checkoutMatch = raw.match(/git checkout -b (\S+) HEAD@\{(\d+)\}/);
        if (checkoutMatch) { doRecover(); return `Switched to a new branch '${checkoutMatch[1]}'`; }
        return `try: git reflog, git reset --hard HEAD@{N}`;
      }}
      quickCommands={[
        { label: 'git reflog', command: 'git reflog' },
        { label: 'reset to HEAD@{2}', command: 'git reset --hard HEAD@{2}' },
        { label: 'recover branch', command: 'git checkout -b recovered HEAD@{1}' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={undoingQuizzes['reflog']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Reflog table */}
          <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
            <div className="px-4 py-2 text-xs font-mono border-b" style={{ borderColor: 'var(--border)', color: ACCENT }}>
              git reflog
            </div>
            {reflog.map(entry => (
              <button key={entry.n} onClick={() => doReset(entry)}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-mono text-left cursor-pointer transition-colors hover:bg-[var(--surface-hover)]"
                style={{ background: selected?.n === entry.n ? `${ACCENT}10` : 'transparent', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: ACCENT }}>HEAD@{'{' + entry.n + '}'}</span>
                <span className="text-[var(--text-muted)]">{entry.hash}</span>
                <span className="truncate text-[var(--text-secondary)]">{entry.desc.split(': ')[1]}</span>
              </button>
            ))}
          </div>

          {/* DAG */}
          <div>
            <CommitDAG state={{ commits: visibleCommits, branches, head: 'main', headIsDetached: false }} accent={ACCENT} minHeight={220} />
            <AnimatePresence>
              {recovered && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="mt-2 px-3 py-2 rounded-lg text-xs font-mono"
                  style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)' }}>
                  ✓ Branch recovered from reflog!
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </VisualizationShell>
  );
}
