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
import { rebaseQuizzes } from '@/data/quizzes/rebase';
import type { GitCommit, GitState, AnimationStep, AnimationSequence } from '@/types';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'cherry-pick')!;
const ACCENT = '#f97316';
const h = () => generateHash();
const mk = (id: string, msg: string, pids: string[]): GitCommit => ({
  id, hash: h(), shortHash: h().slice(0, 7), message: msg, author: 'Dev', timestamp: '', parentIds: pids,
});

function buildCherryPickSequence(): AnimationSequence {
  const c1 = mk('c1', 'Initial commit', []);
  const f1 = mk('f1', 'feat: new dashboard', ['c1']);
  const f2 = mk('f2', 'fix: critical security patch', ['f1']);
  const f3 = mk('f3', 'feat: dashboard charts', ['f2']);
  const m1 = { ...c1, id: 'm1' };
  const m2 = mk('m2', 'Add API layer', ['m1']);
  const m3 = mk('m3', 'Update dependencies', ['m2']);
  const cp1 = mk('cp1', 'fix: critical security patch', ['m3']);

  const BASE_EDGES = ['c1-f1', 'f1-f2', 'f2-f3', 'm1-m2', 'm2-m3'];

  const gs = (mainCommits: GitCommit[], mainTip: string, extras?: { highlight?: string[]; faded?: string[]; entering?: string[]; edges?: string[] }): AnimationStep => ({
    state: {
      commits: [...[c1, f1, f2, f3], ...mainCommits],
      branches: [
        { name: 'main', commitId: mainTip, color: ACCENT },
        { name: 'feature', commitId: 'f3', color: '#22c55e' },
      ],
      head: 'main',
      headIsDetached: false,
    } as GitState,
    caption: '',
    duration: 2500,
    highlightNodeIds: extras?.highlight,
    fadedNodeIds: extras?.faded,
    enteringNodeIds: extras?.entering,
    animateEdges: extras?.edges,
  });

  const steps: AnimationStep[] = [
    {
      ...gs([m1, m2, m3], 'm3'),
      caption: 'Two branches: feature has a critical security fix (f2) among other commits. Main needs just that one fix, not the entire feature branch.',
      duration: 3000,
      label: 'Initial state',
      activeEdgeIds: BASE_EDGES,
    },
    {
      ...gs([m1, m2, m3], 'm3', { highlight: ['f2'] }),
      caption: 'We identify commit f2 ("fix: critical security patch") on the feature branch — this is the commit we want to copy to main.',
      duration: 2500,
      label: 'Select commit',
      activeEdgeIds: BASE_EDGES,
    },
    {
      ...gs([m1, m2, m3], 'm3', { highlight: ['f2', 'm3'], faded: ['f1', 'f3'] }),
      caption: 'Git computes the diff introduced by f2 (comparing f2 with its parent f1). This diff will be applied on top of m3 (main\'s tip).',
      duration: 2500,
      label: 'Compute diff',
      activeEdgeIds: BASE_EDGES,
    },
    {
      ...gs([m1, m2, m3, cp1], 'cp1', { entering: ['cp1'], highlight: ['cp1'], edges: ['m3-cp1'] }),
      caption: 'A new commit (cp1) is created on main with the same changes and message as f2, but a different hash and parent. The feature branch is untouched.',
      duration: 0,
      label: 'Cherry-pick applied',
      activeEdgeIds: [...BASE_EDGES, 'm3-cp1'],
    },
  ];
  return { steps };
}

export default function CherryPickViz() {
  const sequence = useMemo(() => buildCherryPickSequence(), []);
  const anim = useAnimationSequence(sequence);
  const sfx = useArcadeSFX();

  const guiControls = (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => { sfx.playCoinInsert(); anim.play(); }}
          disabled={anim.isPlaying}
          className="px-4 py-2 rounded-lg text-xs font-mono font-semibold transition-all disabled:opacity-40 cursor-pointer"
          style={{ background: `${ACCENT}20`, color: ACCENT, border: `1px solid ${ACCENT}60` }}
        >
          git cherry-pick f2
        </button>
        <button
          onClick={() => { sfx.playPowerDown(); anim.reset(); }}
          className="px-4 py-2 rounded-lg text-xs font-mono transition-all cursor-pointer"
          style={{ background: 'var(--surface)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
        >
          Reset
        </button>
      </div>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw.startsWith('git cherry-pick')) {
          sfx.playCoinInsert();
          anim.play();
          return `[main cp1] fix: critical security patch\n1 file changed`;
        }
        return `try: git cherry-pick <hash>`;
      }}
      quickCommands={[
        { label: 'git cherry-pick f2', command: 'git cherry-pick f2abc123' },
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
      quiz={rebaseQuizzes['cherry-pick']}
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
