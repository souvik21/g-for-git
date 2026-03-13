'use client';

import { useState, useMemo } from 'react';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { CommitDAG } from '@/components/git/CommitDAG';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { AnimationControls } from '@/components/ui/AnimationControls';
import { NarrationBanner } from '@/components/ui/NarrationBanner';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { useAnimationSequence } from '@/lib/useAnimationSequence';
import { useArcadeSFX } from '@/lib/useArcadeSFX';
import { branchingQuizzes } from '@/data/quizzes/branching';
import type { GitCommit, GitBranch, GitState, AnimationStep, AnimationSequence } from '@/types';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'merge-strategies')!;
const ACCENT = '#a855f7';
const h = () => generateHash();
const mk = (id: string, msg: string, pids: string[]): GitCommit => ({
  id, hash: h(), shortHash: h().slice(0, 7), message: msg, author: 'Dev', timestamp: '', parentIds: pids,
});

type Strategy = 'ff' | 'no-ff' | 'squash';

const STRATEGIES: Record<Strategy, { label: string; cmd: string; desc: string }> = {
  'ff': { label: '--ff (default)', cmd: 'git merge feature', desc: 'Fast-forward: main pointer moves to feature tip. Clean linear history.' },
  'no-ff': { label: '--no-ff', cmd: 'git merge --no-ff feature', desc: 'Always creates a merge commit, even when FF is possible. Preserves feature branch history.' },
  'squash': { label: '--squash', cmd: 'git merge --squash feature', desc: 'Squashes all feature commits into one staged change. Requires a separate git commit. No merge commit.' },
};

function makeState(commits: GitCommit[], branches: GitBranch[]): GitState {
  return { commits, branches, head: 'main', headIsDetached: false };
}

function buildFFSequence(): AnimationSequence {
  const base = [mk('c1', 'Initial commit', []), mk('c2', 'Add base', ['c1'])];
  const main = mk('c3', 'Fix: hotfix', ['c2']);
  const feat = [mk('f1', 'Feature: part 1', ['c2']), mk('f2', 'Feature: part 2', ['f1'])];

  const BASE_EDGES = ['c1-c2', 'c2-c3', 'c2-f1', 'f1-f2'];

  const steps: AnimationStep[] = [
    {
      state: makeState([...base, main, ...feat], [
        { name: 'main', commitId: 'c3', color: ACCENT },
        { name: 'feature', commitId: 'f2', color: '#22c55e' },
      ]),
      caption: 'Starting state: main and feature have diverged from their common ancestor c2. Main has one hotfix commit, feature has two commits.',
      duration: 3000,
      label: 'Initial state',
      activeEdgeIds: BASE_EDGES,
    },
    {
      state: makeState([...base, main, ...feat], [
        { name: 'main', commitId: 'c3', color: ACCENT },
        { name: 'feature', commitId: 'f2', color: '#22c55e' },
      ]),
      caption: 'Git identifies c2 as the common ancestor (merge base) of main and feature. This is where the branches diverged.',
      duration: 2500,
      label: 'Find merge base',
      highlightNodeIds: ['c2'],
      activeEdgeIds: BASE_EDGES,
    },
    {
      state: makeState([...base, main, ...feat], [
        { name: 'main', commitId: 'c3', color: ACCENT },
        { name: 'feature', commitId: 'f2', color: '#22c55e' },
      ]),
      caption: 'Since main has commits not in feature (c3), a true fast-forward is not possible. Git will advance the main pointer to include feature commits.',
      duration: 2500,
      label: 'Check FF possibility',
      highlightNodeIds: ['c3'],
      fadedNodeIds: ['c1'],
      activeEdgeIds: BASE_EDGES,
    },
    {
      state: makeState([...base, main, ...feat], [
        { name: 'main', commitId: 'f2', color: ACCENT },
        { name: 'feature', commitId: 'f2', color: '#22c55e' },
      ]),
      caption: 'Fast-forward complete! The main pointer now points to f2, the tip of feature. No merge commit was created — the history remains linear.',
      duration: 0,
      label: 'FF complete',
      highlightNodeIds: ['f2'],
      activeEdgeIds: BASE_EDGES,
    },
  ];
  return { steps };
}

function buildNoFFSequence(): AnimationSequence {
  const base = [mk('c1', 'Initial commit', []), mk('c2', 'Add base', ['c1'])];
  const main = mk('c3', 'Fix: hotfix', ['c2']);
  const feat = [mk('f1', 'Feature: part 1', ['c2']), mk('f2', 'Feature: part 2', ['f1'])];
  const mergeC = mk('m1', 'Merge branch feature', ['c3', 'f2']);

  const BASE_EDGES = ['c1-c2', 'c2-c3', 'c2-f1', 'f1-f2'];

  const steps: AnimationStep[] = [
    {
      state: makeState([...base, main, ...feat], [
        { name: 'main', commitId: 'c3', color: ACCENT },
        { name: 'feature', commitId: 'f2', color: '#22c55e' },
      ]),
      caption: 'Starting state: main and feature have diverged from c2. We will merge with --no-ff to explicitly create a merge commit.',
      duration: 3000,
      label: 'Initial state',
      activeEdgeIds: BASE_EDGES,
    },
    {
      state: makeState([...base, main, ...feat], [
        { name: 'main', commitId: 'c3', color: ACCENT },
        { name: 'feature', commitId: 'f2', color: '#22c55e' },
      ]),
      caption: 'Git identifies c2 as the merge base — the common ancestor of both branches.',
      duration: 2500,
      label: 'Find merge base',
      highlightNodeIds: ['c2'],
      activeEdgeIds: BASE_EDGES,
    },
    {
      state: makeState([...base, main, ...feat], [
        { name: 'main', commitId: 'c3', color: ACCENT },
        { name: 'feature', commitId: 'f2', color: '#22c55e' },
      ]),
      caption: 'Git performs a three-way merge: comparing the merge base (c2) with the tips of both branches (c3 and f2).',
      duration: 2500,
      label: 'Three-way compare',
      highlightNodeIds: ['c2', 'c3', 'f2'],
      activeEdgeIds: BASE_EDGES,
    },
    {
      state: makeState([...base, main, ...feat, mergeC], [
        { name: 'main', commitId: 'm1', color: ACCENT },
        { name: 'feature', commitId: 'f2', color: '#22c55e' },
      ]),
      caption: 'A new merge commit (m1) is created with TWO parents: c3 from main and f2 from feature. This preserves the complete branch topology.',
      duration: 0,
      label: 'Merge commit created',
      enteringNodeIds: ['m1'],
      highlightNodeIds: ['m1'],
      animateEdges: ['c3-m1', 'f2-m1'],
      activeEdgeIds: [...BASE_EDGES, 'c3-m1', 'f2-m1'],
    },
  ];
  return { steps };
}

function buildSquashSequence(): AnimationSequence {
  const base = [mk('c1', 'Initial commit', []), mk('c2', 'Add base', ['c1'])];
  const main = mk('c3', 'Fix: hotfix', ['c2']);
  const feat = [mk('f1', 'Feature: part 1', ['c2']), mk('f2', 'Feature: part 2', ['f1'])];
  const squashC = mk('sq1', 'Feature: part 1+2 (squashed)', ['c3']);

  const BASE_EDGES = ['c1-c2', 'c2-c3', 'c2-f1', 'f1-f2'];

  const steps: AnimationStep[] = [
    {
      state: makeState([...base, main, ...feat], [
        { name: 'main', commitId: 'c3', color: ACCENT },
        { name: 'feature', commitId: 'f2', color: '#22c55e' },
      ]),
      caption: 'Starting state: feature has two commits (f1, f2) we want to bring into main. With --squash, all changes will be combined into one.',
      duration: 3000,
      label: 'Initial state',
      activeEdgeIds: BASE_EDGES,
    },
    {
      state: makeState([...base, main, ...feat], [
        { name: 'main', commitId: 'c3', color: ACCENT },
        { name: 'feature', commitId: 'f2', color: '#22c55e' },
      ]),
      caption: 'Git collects all changes from the feature branch commits (f1 + f2) and combines them into a single changeset.',
      duration: 2500,
      label: 'Collect changes',
      highlightNodeIds: ['f1', 'f2'],
      activeEdgeIds: BASE_EDGES,
    },
    {
      state: makeState([...base, main, ...feat], [
        { name: 'main', commitId: 'c3', color: ACCENT },
        { name: 'feature', commitId: 'f2', color: '#22c55e' },
      ]),
      caption: 'The combined changes are staged on main but NOT committed yet. You must run "git commit" separately to finalize.',
      duration: 2500,
      label: 'Stage changes',
      fadedNodeIds: ['f1', 'f2'],
      highlightNodeIds: ['c3'],
      activeEdgeIds: ['c1-c2', 'c2-c3'],
    },
    {
      state: makeState([...base, main, ...feat, squashC], [
        { name: 'main', commitId: 'sq1', color: ACCENT },
        { name: 'feature', commitId: 'f2', color: '#22c55e' },
      ]),
      caption: 'After "git commit", a single new commit (sq1) appears on main with all feature changes. Note: no merge commit, no link back to feature branch.',
      duration: 0,
      label: 'Squash complete',
      enteringNodeIds: ['sq1'],
      highlightNodeIds: ['sq1'],
      fadedNodeIds: ['f1', 'f2'],
      animateEdges: ['c3-sq1'],
      activeEdgeIds: ['c1-c2', 'c2-c3', 'c3-sq1'],
    },
  ];
  return { steps };
}

export default function MergeStrategiesViz() {
  const [strategy, setStrategy] = useState<Strategy>('ff');
  const sfx = useArcadeSFX();

  const sequence = useMemo(() => {
    switch (strategy) {
      case 'ff': return buildFFSequence();
      case 'no-ff': return buildNoFFSequence();
      case 'squash': return buildSquashSequence();
    }
  }, [strategy]);

  const anim = useAnimationSequence(sequence);

  const guiControls = (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(STRATEGIES) as Strategy[]).map(s => (
          <button key={s} onClick={() => { sfx.playTick(); setStrategy(s); }}
            className="px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-all"
            style={{
              background: strategy === s ? `${ACCENT}20` : 'var(--surface)',
              border: `1px solid ${strategy === s ? ACCENT : 'var(--border)'}`,
              color: strategy === s ? ACCENT : 'var(--text-muted)',
            }}>
            {STRATEGIES[s].label}
          </button>
        ))}
      </div>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git merge feature') { setStrategy('ff'); sfx.playCoinInsert(); anim.play(); return `Fast-forward\n2 files changed`; }
        if (raw === 'git merge --no-ff feature') { setStrategy('no-ff'); sfx.playCoinInsert(); anim.play(); return `Merge made by 'ort' strategy.`; }
        if (raw === 'git merge --squash feature') { setStrategy('squash'); sfx.playCoinInsert(); anim.play(); return `Squash commit -- not updating HEAD\nAutomatic merge went well; stopped before committing as requested`; }
        return `try: git merge feature, git merge --no-ff feature, git merge --squash feature`;
      }}
      quickCommands={[
        { label: 'git merge feature', command: 'git merge feature' },
        { label: '--no-ff', command: 'git merge --no-ff feature' },
        { label: '--squash', command: 'git merge --squash feature' },
      ]}
    />
  );

  const narration = <NarrationBanner caption={anim.caption} stepLabel={anim.stepLabel} accent={ACCENT} />;

  const animControls = (
    <AnimationControls
      currentStep={anim.currentStep}
      totalSteps={anim.totalSteps}
      isPlaying={anim.isPlaying}
      isComplete={anim.isComplete}
      accent={ACCENT}
      playbackSpeed={anim.playbackSpeed}
      onPlay={() => { sfx.playCoinInsert(); anim.play(); }}
      onPause={anim.pause}
      onNext={() => { sfx.playTick(); anim.next(); }}
      onPrev={() => { sfx.playReverse(); anim.prev(); }}
      onReset={() => { sfx.playPowerDown(); anim.reset(); }}
      onGoToStep={anim.goToStep}
      onSetSpeed={anim.setPlaybackSpeed}
      isMuted={sfx.isMuted}
      onToggleMute={sfx.toggleMute}
    />
  );

  return (
    <VisualizationShell
      viz={VIZ_META}
      quiz={branchingQuizzes['merge-strategies']}
      guiControls={guiControls}
      terminalPanel={terminalPanel}
      narration={narration}
      animationControls={animControls}
    >
      <div className="p-6">
        <CommitDAG
          state={anim.currentState}
          accent={ACCENT}
          highlightNodeIds={anim.highlightNodeIds}
          fadedNodeIds={anim.fadedNodeIds}
          animateEdges={anim.animateEdges}
          enteringNodeIds={anim.enteringNodeIds}
          activeEdgeIds={anim.activeEdgeIds}
          onEdgeGrow={sfx.playEdgeGrow}
          onEdgeRetract={sfx.playReverse}
        />
      </div>
    </VisualizationShell>
  );
}
