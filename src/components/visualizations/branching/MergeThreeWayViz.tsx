'use client';

import { useMemo } from 'react';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { CommitDAG } from '@/components/git/CommitDAG';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { AnimationControls } from '@/components/ui/AnimationControls';
import { NarrationBanner } from '@/components/ui/NarrationBanner';
import { useAnimationSequence } from '@/lib/useAnimationSequence';
import { useArcadeSFX } from '@/lib/useArcadeSFX';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { branchingQuizzes } from '@/data/quizzes/branching';
import type { GitCommit, GitBranch, GitState, AnimationStep, AnimationSequence } from '@/types';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'merge-three-way')!;
const ACCENT = '#a855f7';
const h = () => generateHash();
const c = (id: string, msg: string, parentIds: string[]): GitCommit => ({
  id, hash: h(), shortHash: h().slice(0, 7), message: msg, author: 'Dev', timestamp: '', parentIds,
});

function buildThreeWaySequence(): AnimationSequence {
  const base = [c('c1', 'Initial commit', []), c('c2', 'Add routing', ['c1'])];
  const mainC = c('c3', 'Add user model', ['c2']);
  const feat = [c('f1', 'Add login page', ['c2']), c('f2', 'Add logout', ['f1'])];
  const mergeC = c('m1', 'Merge feature into main', ['c3', 'f2']);

  const gs = (commits: GitCommit[], branches: GitBranch[]): GitState => ({
    commits, branches, head: 'main', headIsDetached: false,
  });

  const BASE_EDGES = ['c1-c2', 'c2-c3', 'c2-f1', 'f1-f2'];

  const steps: AnimationStep[] = [
    {
      state: gs([...base, mainC, ...feat], [
        { name: 'main', commitId: 'c3', color: ACCENT },
        { name: 'feature', commitId: 'f2', color: '#22c55e' },
      ]),
      caption: 'Main and feature have diverged from c2. Main has c3 and feature has f1, f2. A fast-forward merge is not possible here.',
      duration: 3000,
      label: '1. Diverged branches',
      activeEdgeIds: BASE_EDGES,
    },
    {
      state: gs([...base, mainC, ...feat], [
        { name: 'main', commitId: 'c3', color: ACCENT },
        { name: 'feature', commitId: 'f2', color: '#22c55e' },
      ]),
      caption: 'Git finds the common ancestor: c2. This is the "merge base" — the snapshot that both branches share.',
      duration: 2500,
      label: '2. Find common ancestor',
      highlightNodeIds: ['c2'],
      activeEdgeIds: BASE_EDGES,
    },
    {
      state: gs([...base, mainC, ...feat], [
        { name: 'main', commitId: 'c3', color: ACCENT },
        { name: 'feature', commitId: 'f2', color: '#22c55e' },
      ]),
      caption: 'Git performs a three-way comparison: merge base (c2) vs main tip (c3) vs feature tip (f2). Changes from both sides are combined.',
      duration: 2500,
      label: '3. Three-way compare',
      highlightNodeIds: ['c2', 'c3', 'f2'],
      activeEdgeIds: BASE_EDGES,
    },
    {
      state: gs([...base, mainC, ...feat, mergeC], [
        { name: 'main', commitId: 'm1', color: ACCENT },
        { name: 'feature', commitId: 'f2', color: '#22c55e' },
      ]),
      caption: 'A merge commit (m1) is created with TWO parents: c3 and f2. Main now includes all changes from feature while preserving the branch history.',
      duration: 0,
      label: '4. Merge commit created',
      enteringNodeIds: ['m1'],
      highlightNodeIds: ['m1'],
      animateEdges: ['c3-m1', 'f2-m1'],
      activeEdgeIds: [...BASE_EDGES, 'c3-m1', 'f2-m1'],
    },
  ];
  return { steps };
}

export default function MergeThreeWayViz() {
  const sequence = useMemo(() => buildThreeWaySequence(), []);
  const anim = useAnimationSequence(sequence);
  const sfx = useArcadeSFX();

  const guiControls = (
    <div className="flex flex-wrap gap-2">
      {sequence.steps.map((step, i) => (
        <button
          key={i}
          onClick={() => { sfx.playTick(); anim.goToStep(i); }}
          className="px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-all"
          style={{
            background: anim.currentStep === i ? `${ACCENT}20` : 'var(--surface)',
            border: `1px solid ${anim.currentStep === i ? ACCENT : 'var(--border)'}`,
            color: anim.currentStep === i ? ACCENT : 'var(--text-muted)',
          }}
        >
          {step.label}
        </button>
      ))}
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git merge-base main feature') { sfx.playTick(); anim.goToStep(1); return `c2  ← common ancestor`; }
        if (raw === 'git merge feature') { sfx.playCoinInsert(); anim.play(); return `Merge made by the 'ort' strategy.\nMerge commit created.`; }
        return `try: git merge-base main feature, git merge feature`;
      }}
      quickCommands={[
        { label: 'git merge-base', command: 'git merge-base main feature' },
        { label: 'git merge feature', command: 'git merge feature' },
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
      quiz={branchingQuizzes['merge-three-way']}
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
