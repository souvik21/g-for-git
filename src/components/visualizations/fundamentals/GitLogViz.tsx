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

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'git-log')!;
const ACCENT = '#22c55e';

const makeC = (id: string, msg: string, author: string, parentIds: string[]): GitCommit => {
  const hash = generateHash();
  return { id, hash, shortHash: hash.slice(0, 7), message: msg, author, timestamp: new Date(Date.now() - Math.random() * 86400000 * 10).toISOString(), parentIds };
};

const ALL_COMMITS: GitCommit[] = [
  makeC('c1', 'Initial commit', 'Alice', []),
  makeC('c2', 'Add auth module', 'Bob', ['c1']),
  makeC('c3', 'Fix login bug', 'Alice', ['c2']),
  makeC('c4', 'Add tests', 'Charlie', ['c2']),
  makeC('c5', 'Merge feature', 'Alice', ['c3', 'c4']),
  makeC('c6', 'Update deps', 'Bob', ['c5']),
];

const ALL_BRANCHES: GitBranch[] = [
  { name: 'main', commitId: 'c6', color: ACCENT },
  { name: 'feature', commitId: 'c4', color: '#a855f7' },
];

interface Flags { oneline: boolean; graph: boolean; all: boolean; author: string }

export default function GitLogViz() {
  const [flags, setFlags] = useState<Flags>({ oneline: false, graph: false, all: false, author: '' });

  const toggle = (k: keyof Omit<Flags, 'author'>) => setFlags(f => ({ ...f, [k]: !f[k] }));

  const filteredCommits = flags.author
    ? ALL_COMMITS.filter(c => c.author.toLowerCase().includes(flags.author.toLowerCase()))
    : ALL_COMMITS;

  const branches = flags.all ? ALL_BRANCHES : ALL_BRANCHES.filter(b => b.name === 'main');

  const buildCmd = () => {
    let cmd = 'git log';
    if (flags.oneline) cmd += ' --oneline';
    if (flags.graph) cmd += ' --graph';
    if (flags.all) cmd += ' --all';
    if (flags.author) cmd += ` --author="${flags.author}"`;
    return cmd;
  };

  const FlagToggle = ({ k, label }: { k: keyof Omit<Flags, 'author'>; label: string }) => (
    <button onClick={() => toggle(k)}
      className="px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-all"
      style={{
        background: flags[k] ? `${ACCENT}20` : 'var(--surface)',
        border: `1px solid ${flags[k] ? ACCENT : 'var(--border)'}`,
        color: flags[k] ? ACCENT : 'var(--text-muted)',
      }}>
      {label}
    </button>
  );

  const guiControls = (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <FlagToggle k="oneline" label="--oneline" />
        <FlagToggle k="graph" label="--graph" />
        <FlagToggle k="all" label="--all" />
        <input
          value={flags.author}
          onChange={e => setFlags(f => ({ ...f, author: e.target.value }))}
          placeholder='--author="name"'
          className="px-3 py-1.5 rounded-lg text-xs font-mono outline-none"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-primary)', minWidth: 140 }}
        />
      </div>
      <div className="text-xs font-mono px-3 py-2 rounded-lg" style={{ background: 'var(--surface-hover)', color: ACCENT }}>
        $ {buildCmd()}
      </div>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git log') { setFlags({ oneline: false, graph: false, all: false, author: '' }); return 'Showing full log...'; }
        if (raw === 'git log --oneline') { setFlags(f => ({ ...f, oneline: true })); return 'Showing one-line log...'; }
        if (raw.includes('--graph')) { setFlags(f => ({ ...f, graph: true })); return 'Showing graph...'; }
        if (raw.includes('--all')) { setFlags(f => ({ ...f, all: true })); return 'Showing all branches...'; }
        const authorMatch = raw.match(/--author="?([^"]+)"?/);
        if (authorMatch) { setFlags(f => ({ ...f, author: authorMatch[1] })); return `Filtering by author: ${authorMatch[1]}`; }
        return `try: git log, git log --oneline --graph --all`;
      }}
      quickCommands={[
        { label: 'git log', command: 'git log' },
        { label: '--oneline', command: 'git log --oneline' },
        { label: '--graph --all', command: 'git log --graph --all' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={fundamentalsQuizzes['git-log']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        {/* Inline log view */}
        <AnimatePresence mode="wait">
          {flags.oneline ? (
            <motion.div key="oneline" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-mono text-xs space-y-1 mb-4">
              {filteredCommits.slice().reverse().map(c => (
                <div key={c.id} className="flex items-center gap-2">
                  <span style={{ color: ACCENT }}>{c.shortHash}</span>
                  <span className="text-[var(--text-secondary)]">{c.message}</span>
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div key="full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-mono text-xs space-y-3 mb-4 max-h-48 overflow-y-auto">
              {filteredCommits.slice().reverse().map(c => (
                <div key={c.id}>
                  <div><span style={{ color: '#f59e0b' }}>commit</span> <span style={{ color: ACCENT }}>{c.hash}</span></div>
                  <div><span className="text-[var(--text-muted)]">Author:</span> <span className="text-[var(--text-secondary)]">{c.author}</span></div>
                  <div><span className="text-[var(--text-muted)]">    </span><span className="text-[var(--text-primary)]">{c.message}</span></div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <CommitDAG
          state={{ commits: filteredCommits, branches, head: 'main', headIsDetached: false }}
          accent={ACCENT}
          minHeight={180}
        />
      </div>
    </VisualizationShell>
  );
}
