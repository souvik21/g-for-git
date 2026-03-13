'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { CommitDAG } from '@/components/git/CommitDAG';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { branchingQuizzes } from '@/data/quizzes/branching';
import { generateHash, shortHash } from '@/lib/utils';
import type { GitCommit, GitBranch, VizMeta } from '@/types';

const ACCENT = '#a855f7';

const VIZ_META: VizMeta = {
  id: 7,
  slug: 'branch-basics',
  title: 'Branches & HEAD',
  description: 'Branch pointers and HEAD movement.',
  difficulty: 'Beginner',
  category: 'branching',
  categoryLabel: 'Branching & Merging',
  accent: ACCENT,
  path: '/branching/branch-basics',
};

// ── Stable initial hashes ──────────────────────────────────────────────────
const H1 = generateHash();
const H2 = generateHash();
const H3 = generateHash();

function buildInitialCommits(): GitCommit[] {
  return [
    { id: 'c1', hash: H1, shortHash: shortHash(H1), message: 'Initial commit', author: 'dev', timestamp: '3h ago', parentIds: [] },
    { id: 'c2', hash: H2, shortHash: shortHash(H2), message: 'Add homepage', author: 'dev', timestamp: '2h ago', parentIds: ['c1'] },
    { id: 'c3', hash: H3, shortHash: shortHash(H3), message: 'Add about page', author: 'dev', timestamp: '1h ago', parentIds: ['c2'] },
  ];
}

type Step = 0 | 1 | 2 | 3;

interface VizState {
  commits: GitCommit[];
  branches: GitBranch[];
  head: string;
  step: Step;
}

function buildState(step: Step): VizState {
  const commits = buildInitialCommits();
  if (step === 3) {
    const h4 = generateHash();
    commits.push({
      id: 'c4',
      hash: h4,
      shortHash: shortHash(h4),
      message: 'Add feature component',
      author: 'dev',
      timestamp: 'just now',
      parentIds: ['c3'],
    });
  }

  const branches: GitBranch[] = [
    { name: 'main', commitId: 'c3', color: '#22c55e' },
  ];

  if (step >= 1) {
    branches.push({ name: 'feature', commitId: 'c3', color: ACCENT });
  }

  if (step === 3) {
    // Move feature to c4
    const featureIdx = branches.findIndex(b => b.name === 'feature');
    if (featureIdx !== -1) branches[featureIdx] = { ...branches[featureIdx], commitId: 'c4' };
  }

  const head = step === 0 ? 'main' : step === 1 ? 'main' : 'feature';

  return { commits, branches, head, step };
}

const STEP_LABELS: Record<Step, string> = {
  0: 'Initial: 3 commits on main',
  1: 'git branch feature → new pointer on c3',
  2: 'git switch feature → HEAD moves to feature',
  3: 'git commit → new commit on feature; main stays',
};

const BUTTON_CMDS: { label: string; desc: string }[] = [
  { label: 'git branch feature', desc: 'Create feature branch' },
  { label: 'git switch feature', desc: 'Switch to feature' },
  { label: 'git commit -m "Add feature component"', desc: 'Commit on feature' },
];

function BranchBasicsInner() {
  const [step, setStep] = useState<Step>(0);
  const [vizState, setVizState] = useState<VizState>(() => buildState(0));

  const applyStep = useCallback((s: Step) => {
    setStep(s);
    setVizState(buildState(s));
  }, []);

  const reset = useCallback(() => applyStep(0), [applyStep]);

  const advance = useCallback(() => {
    setStep(prev => {
      const next = Math.min(prev + 1, 3) as Step;
      setVizState(buildState(next));
      return next;
    });
  }, []);

  const handleCommand = useCallback((raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (cmd === 'git branch feature' || cmd === 'git branch feature ') {
      if (step >= 1) return 'Branch "feature" already exists.';
      applyStep(1);
      return 'Branch "feature" created at ' + vizState.commits[2].shortHash;
    }
    if (cmd === 'git switch feature' || cmd === 'git checkout feature') {
      if (step < 1) return 'error: pathspec "feature" did not match any file(s) known to git';
      if (step >= 2) return "Already on 'feature'";
      applyStep(2);
      return "Switched to branch 'feature'";
    }
    if (cmd.startsWith('git commit')) {
      if (step < 2) return 'error: not on branch feature';
      if (step >= 3) return 'On branch feature\nnothing to commit, working tree clean';
      applyStep(3);
      return '[feature] Add feature component\n 1 file changed, 1 insertion(+)';
    }
    if (cmd === 'git branch') {
      const lines = ['  main'];
      if (step >= 1) {
        if (step >= 2) {
          lines[0] = '  main';
          lines.unshift('* feature');
        } else {
          lines.push('  feature');
        }
      } else {
        lines[0] = '* main';
      }
      return lines.join('\n');
    }
    if (cmd === 'git status') {
      const branch = step >= 2 ? 'feature' : 'main';
      return `On branch ${branch}\nnothing to commit, working tree clean`;
    }
    if (cmd === 'git log --oneline') {
      const out = vizState.commits
        .slice()
        .reverse()
        .map(c => `${c.shortHash} ${c.message}`)
        .join('\n');
      return out;
    }
    if (cmd === 'git switch -c feature' || cmd === 'git checkout -b feature') {
      if (step >= 1) return 'fatal: a branch named "feature" already exists';
      applyStep(2); // creates and switches
      return "Switched to a new branch 'feature'";
    }
    if (cmd === 'reset' || cmd === 'git reset') {
      reset();
      return 'Visualization reset.';
    }
    return `git: '${raw.split(' ').slice(1, 2).join('')}' is not recognized or not supported in this visualization. Try: git branch feature, git switch feature, git commit`;
  }, [step, vizState.commits, applyStep, reset]);

  const guiControls = (
    <div className="rounded-xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div className="flex flex-wrap gap-3 mb-4">
        {BUTTON_CMDS.map((btn, i) => {
          const targetStep = (i + 1) as Step;
          const isDone = step >= targetStep;
          const isNext = step === targetStep - 1;
          return (
            <button
              key={btn.label}
              onClick={() => isNext ? advance() : undefined}
              disabled={!isNext}
              className="px-4 py-2 rounded-lg text-xs font-mono transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background: isDone ? `${ACCENT}20` : isNext ? `${ACCENT}15` : 'transparent',
                border: `1px solid ${isDone || isNext ? ACCENT : 'var(--border)'}`,
                color: isDone || isNext ? ACCENT : 'var(--text-secondary)',
                cursor: isNext ? 'pointer' : 'default',
              }}
            >
              {isDone ? '✓ ' : ''}{btn.label}
            </button>
          );
        })}
        <button
          onClick={reset}
          className="px-4 py-2 rounded-lg text-xs font-mono transition-all ml-auto"
          style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-secondary)', cursor: 'pointer' }}
        >
          Reset
        </button>
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={step}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          className="text-xs font-mono"
          style={{ color: 'var(--text-secondary)' }}
        >
          <span style={{ color: ACCENT }}>▸ </span>{STEP_LABELS[step]}
        </motion.p>
      </AnimatePresence>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={handleCommand}
      prompt="~/repo (main)"
      quickCommands={[
        { label: 'git branch feature', command: 'git branch feature' },
        { label: 'git switch feature', command: 'git switch feature' },
        { label: 'git commit', command: 'git commit -m "Add feature component"' },
        { label: 'git branch', command: 'git branch' },
      ]}
    />
  );

  return (
    <VisualizationShell
      viz={VIZ_META}
      quiz={branchingQuizzes['branch-basics']}
      guiControls={guiControls}
      terminalPanel={terminalPanel}
    >
      <div className="p-6">
        <CommitDAG
          state={{ commits: vizState.commits, branches: vizState.branches, head: vizState.head, headIsDetached: false }}
          accent={ACCENT}
          minHeight={280}
        />
        {step === 3 && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-center text-xs font-mono"
            style={{ color: 'var(--text-secondary)' }}
          >
            main is still at <span style={{ color: '#22c55e' }}>c3</span> — feature advanced to <span style={{ color: ACCENT }}>c4</span>
          </motion.p>
        )}
      </div>
    </VisualizationShell>
  );
}

export default function BranchBasicsViz() {
  return <BranchBasicsInner />;
}
