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
import type { GitCommit, GitState, AnimationStep, AnimationSequence } from '@/types';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'merge-fast-forward')!;
const ACCENT = '#a855f7';
const h = () => generateHash();
const c = (id: string, msg: string, parentIds: string[]): GitCommit => ({
  id, hash: h(), shortHash: h().slice(0, 7), message: msg, author: 'Dev', timestamp: '', parentIds,
});

function buildFFSequence(): AnimationSequence {
  const commits = [
    c('c1', 'Initial commit', []),
    c('c2', 'Add base', ['c1']),
    c('c3', 'Feature: login', ['c2']),
    c('c4', 'Feature: logout', ['c3']),
  ];

  const gs = (mainAt: string): GitState => ({
    commits,
    branches: [
      { name: 'main', commitId: mainAt, color: ACCENT },
      { name: 'feature', commitId: 'c4', color: '#22c55e' },
    ],
    head: 'main',
    headIsDetached: false,
  });

  const steps: AnimationStep[] = [
    {
      state: gs('c2'),
      caption: 'Main is at c2, feature is ahead with c3 and c4. Since main has no commits that feature doesn\'t have, a fast-forward is possible.',
      duration: 3000,
      label: 'Initial state',
      activeEdgeIds: ['c1-c2'],
    },
    {
      state: gs('c2'),
      caption: 'Git checks: is main a direct ancestor of feature? Yes — c2 is reachable from c4 by following parent pointers. Fast-forward confirmed.',
      duration: 2500,
      label: 'Check ancestry',
      highlightNodeIds: ['c2', 'c4'],
      activeEdgeIds: ['c1-c2', 'c2-c3', 'c3-c4'],
    },
    {
      state: gs('c3'),
      caption: 'Git advances the main pointer one commit forward to c3. No merge commit is created — the pointer simply moves.',
      duration: 2000,
      label: 'Advance to c3',
      highlightNodeIds: ['c3'],
      activeEdgeIds: ['c1-c2', 'c2-c3'],
      animateEdges: ['c2-c3'],
    },
    {
      state: gs('c4'),
      caption: 'Main pointer reaches c4 — the tip of feature. Fast-forward complete! Both branches now point to the same commit. Linear history preserved.',
      duration: 0,
      label: 'FF complete',
      highlightNodeIds: ['c4'],
      activeEdgeIds: ['c1-c2', 'c2-c3', 'c3-c4'],
      animateEdges: ['c3-c4'],
    },
  ];
  return { steps };
}

export default function MergeFastForwardViz() {
  const sequence = useMemo(() => buildFFSequence(), []);
  const anim = useAnimationSequence(sequence);
  const sfx = useArcadeSFX();

  const guiControls = (
    <div className="flex gap-2 flex-wrap">
      <button
        onClick={() => { sfx.playCoinInsert(); anim.play(); }}
        disabled={anim.isPlaying}
        className="px-4 py-2 rounded-lg text-xs font-mono font-semibold transition-all disabled:opacity-40 cursor-pointer"
        style={{ background: `${ACCENT}20`, color: ACCENT, border: `1px solid ${ACCENT}60` }}
      >
        git merge feature
      </button>
      <button
        onClick={() => { sfx.playPowerDown(); anim.reset(); }}
        className="px-4 py-2 rounded-lg text-xs font-mono transition-all cursor-pointer"
        style={{ background: 'var(--surface)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
      >
        Reset
      </button>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git merge feature' || raw === 'git merge --ff-only feature') {
          sfx.playCoinInsert();
          anim.play();
          return `Updating c2..c4\nFast-forward\n login.ts  | 20 +++++\n logout.ts | 15 +++++\n2 files changed`;
        }
        if (raw === 'git log --oneline') return `c4 Feature: logout\nc3 Feature: login\nc2 Add base\nc1 Initial commit`;
        return `try: git merge feature`;
      }}
      quickCommands={[{ label: 'git merge feature', command: 'git merge feature' }]}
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
      quiz={branchingQuizzes['merge-fast-forward']}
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
