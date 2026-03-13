'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { remotesQuizzes } from '@/data/quizzes/remotes';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'fork-workflow')!;
const ACCENT = '#3b82f6';

type Step = 0 | 1 | 2 | 3 | 4;

const STEPS = [
  { label: 'Initial state', desc: 'upstream has new commits your fork doesn\'t have yet' },
  { label: 'git remote add upstream <url>', desc: 'Add the original repo as a remote called "upstream"' },
  { label: 'git fetch upstream', desc: 'Download upstream commits to upstream/main — local main unchanged' },
  { label: 'git merge upstream/main', desc: 'Merge upstream changes into your local branch' },
  { label: 'git push origin main', desc: 'Push synced branch to your fork on GitHub' },
];

function RepoBox({ label, commits, color, hasNew }: { label: string; commits: string[]; color: string; hasNew?: boolean }) {
  return (
    <div className="rounded-xl p-4" style={{ background: 'var(--surface-hover)', border: `1px solid ${color}40` }}>
      <div className="text-xs font-mono mb-3" style={{ color }}>{label}</div>
      {commits.map((c, i) => (
        <motion.div key={i} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 mb-1.5">
          <div className="w-2 h-2 rounded-full shrink-0" style={{ background: i === commits.length - 1 && hasNew ? '#22c55e' : color }} />
          <span className="text-xs font-mono text-[var(--text-muted)]">{c}</span>
          {i === commits.length - 1 && hasNew && <span className="text-[10px] font-mono" style={{ color: '#22c55e' }}>NEW</span>}
        </motion.div>
      ))}
    </div>
  );
}

export default function ForkWorkflowViz() {
  const [step, setStep] = useState<Step>(0);

  const upstreamCommits = ['c1: init', 'c2: add auth', 'c3: upstream feature'];
  const forkCommits = step >= 3 ? ['c1: init', 'c2: add auth', 'c3: upstream feature'] : ['c1: init', 'c2: add auth'];
  const localCommits = step < 2 ? ['c1: init', 'c2: add auth'] : step === 2 ? ['c1: init', 'c2: add auth', 'upstream/main: c3'] : ['c1: init', 'c2: add auth', 'c3: upstream feature'];

  const guiControls = (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <Button size="sm" variant="primary" accent={ACCENT} onClick={() => setStep(s => Math.min(4, s + 1) as Step)} disabled={step >= 4} className="text-white">
          {step < 4 ? `Step ${step + 1}: ${STEPS[step + 1]?.label.split(' ')[0]} →` : 'Complete!'}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setStep(0)}>Reset</Button>
      </div>
      <div className="text-xs font-mono px-3 py-2 rounded-lg" style={{ background: 'var(--surface-hover)', color: ACCENT }}>
        {STEPS[step].desc}
      </div>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw.startsWith('git remote add upstream')) { setStep(1); return `Remote 'upstream' added.`; }
        if (raw === 'git fetch upstream') { setStep(2); return `From github.com/original/repo\n * [new branch] main -> upstream/main`; }
        if (raw === 'git merge upstream/main') { setStep(3); return `Updating abc..def\nFast-forward`; }
        if (raw === 'git push origin main' || raw === 'git push') { setStep(4); return `To github.com/you/fork.git\n   abc..def  main -> main`; }
        return `try steps: git remote add upstream <url>, git fetch upstream, git merge upstream/main, git push`;
      }}
      quickCommands={[
        { label: 'git fetch upstream', command: 'git fetch upstream' },
        { label: 'git merge upstream/main', command: 'git merge upstream/main' },
        { label: 'git push', command: 'git push origin main' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={remotesQuizzes['fork-workflow']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        <div className="flex flex-col gap-3">
          <div className="text-xs font-mono mb-1" style={{ color: ACCENT }}>Step {step}: {STEPS[step].label}</div>
          <RepoBox label="☁ upstream (original)" commits={upstreamCommits} color="#6366f1" hasNew />
          <div className="flex items-center justify-center text-xs font-mono" style={{ color: step >= 1 ? '#3b82f6' : 'var(--text-muted)' }}>
            {step >= 1 ? '↕ upstream remote configured' : '(no upstream remote yet)'}
          </div>
          <RepoBox label="🖥 local clone" commits={localCommits} color={ACCENT} hasNew={step >= 2} />
          <div className="flex items-center justify-center text-xs font-mono" style={{ color: step >= 4 ? '#22c55e' : 'var(--text-muted)' }}>
            {step >= 4 ? '↑ pushed to fork' : '↓ origin (your fork)'}
          </div>
          <RepoBox label="☁ your fork (origin)" commits={forkCommits} color="#22c55e" hasNew={step >= 4} />
        </div>
      </div>
    </VisualizationShell>
  );
}
