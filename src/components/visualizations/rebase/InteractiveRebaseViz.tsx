'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { CommitDAG } from '@/components/git/CommitDAG';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { rebaseQuizzes } from '@/data/quizzes/rebase';
import type { GitCommit, GitBranch } from '@/types';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'interactive-rebase')!;
const ACCENT = '#f97316';
const h = () => generateHash();
const mk = (id: string, msg: string, pids: string[]): GitCommit => ({ id, hash: h(), shortHash: h().slice(0,7), message: msg, author: 'Dev', timestamp: '', parentIds: pids });

type Action = 'pick' | 'reword' | 'squash' | 'fixup' | 'drop';

interface RebaseItem { id: string; originalMsg: string; newMsg: string; action: Action }

const INITIAL_ITEMS: RebaseItem[] = [
  { id: 'c1', originalMsg: 'WIP: start login', newMsg: 'WIP: start login', action: 'pick' },
  { id: 'c2', originalMsg: 'add login form', newMsg: 'add login form', action: 'pick' },
  { id: 'c3', originalMsg: 'fix typo', newMsg: 'fix typo', action: 'pick' },
  { id: 'c4', originalMsg: 'add logout', newMsg: 'add logout', action: 'pick' },
  { id: 'c5', originalMsg: 'WIP: more stuff', newMsg: 'WIP: more stuff', action: 'pick' },
];

const ACTION_COLORS: Record<Action, string> = {
  pick: '#22c55e', reword: '#3b82f6', squash: '#a855f7', fixup: '#f59e0b', drop: '#ef4444',
};

export default function InteractiveRebaseViz() {
  const [items, setItems] = useState<RebaseItem[]>(INITIAL_ITEMS.map(i => ({ ...i })));
  const [applied, setApplied] = useState(false);
  const [resultCommits, setResultCommits] = useState<GitCommit[]>([]);

  const setAction = (id: string, action: Action) =>
    setItems(prev => prev.map(i => i.id === id ? { ...i, action } : i));

  const setMsg = (id: string, msg: string) =>
    setItems(prev => prev.map(i => i.id === id ? { ...i, newMsg: msg } : i));

  const apply = () => {
    const base = mk('base','Previous commit',[]);
    base.parentIds = [];
    const result: GitCommit[] = [base];
    let lastId = 'base';
    let pending: RebaseItem | null = null;

    items.forEach(item => {
      if (item.action === 'drop') return;
      if (item.action === 'squash' || item.action === 'fixup') {
        if (result.length > 1) {
          const last = result[result.length - 1];
          if (item.action === 'squash') last.message += `\n\n${item.newMsg}`;
        }
        return;
      }
      const nc = mk(item.id + '_new', item.action === 'reword' ? item.newMsg : item.originalMsg, [lastId]);
      result.push(nc);
      lastId = nc.id;
    });

    setResultCommits(result);
    setApplied(true);
  };

  const branches: GitBranch[] = applied
    ? [{ name: 'main', commitId: resultCommits[resultCommits.length - 1]?.id ?? 'base', color: ACCENT }]
    : [];

  const guiControls = (
    <div className="flex gap-2">
      <Button variant="primary" accent={ACCENT} onClick={apply} disabled={applied} className="text-white">Apply Rebase</Button>
      <Button variant="ghost" onClick={() => { setApplied(false); setItems(INITIAL_ITEMS.map(i => ({ ...i }))); }}>Reset</Button>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git rebase -i HEAD~5') { return `Opening editor with 5 commits...\nUse the controls above to configure actions.`; }
        if (raw === 'git rebase --continue') { apply(); return `Successfully rebased.`; }
        if (raw === 'git rebase --abort') { setApplied(false); setItems(INITIAL_ITEMS.map(i=>({...i}))); return `Rebase aborted.`; }
        return `try: git rebase -i HEAD~5`;
      }}
      quickCommands={[{ label: 'git rebase -i HEAD~5', command: 'git rebase -i HEAD~5' }]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={rebaseQuizzes['interactive-rebase']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        {!applied ? (
          <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${ACCENT}40` }}>
            <div className="px-4 py-2 text-xs font-mono border-b" style={{ background: '#0d1117', borderColor: '#30363d', color: ACCENT }}>
              # git rebase -i HEAD~5 — reorder, squash, drop commits
            </div>
            {items.map((item, i) => (
              <div key={item.id} className="flex items-center gap-2 px-3 py-2 border-b" style={{ borderColor: '#30363d', background: i % 2 === 0 ? '#0d1117' : '#111827' }}>
                <select
                  value={item.action}
                  onChange={e => setAction(item.id, e.target.value as Action)}
                  className="px-2 py-1 rounded text-xs font-mono cursor-pointer outline-none"
                  style={{ background: `${ACTION_COLORS[item.action]}20`, color: ACTION_COLORS[item.action], border: `1px solid ${ACTION_COLORS[item.action]}40` }}>
                  {(['pick','reword','squash','fixup','drop'] as Action[]).map(a => <option key={a} value={a}>{a}</option>)}
                </select>
                <span className="text-xs font-mono text-[var(--text-muted)] w-16">{item.id.slice(0,7)}</span>
                {item.action === 'reword' ? (
                  <input value={item.newMsg} onChange={e => setMsg(item.id, e.target.value)}
                    className="flex-1 px-2 py-0.5 rounded text-xs font-mono outline-none"
                    style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.3)', color: '#3b82f6' }} />
                ) : (
                  <span className="flex-1 text-xs font-mono text-[var(--text-secondary)]" style={{ textDecoration: item.action === 'drop' ? 'line-through' : 'none', opacity: item.action === 'drop' ? 0.4 : 1 }}>
                    {item.originalMsg}
                  </span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div key="result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-3 text-xs font-mono" style={{ color: ACCENT }}>✓ Rebase complete — {resultCommits.length - 1} commit{resultCommits.length > 2 ? 's' : ''} in new history</div>
              <CommitDAG state={{ commits: resultCommits, branches, head: 'main', headIsDetached: false }} accent={ACCENT} minHeight={160} />
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </VisualizationShell>
  );
}
