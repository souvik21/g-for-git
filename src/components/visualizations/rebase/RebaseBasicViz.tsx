'use client';

import { useMemo, useCallback } from 'react';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { CommitDAG } from '@/components/git/CommitDAG';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { AnimationControls } from '@/components/ui/AnimationControls';
import { NarrationBanner } from '@/components/ui/NarrationBanner';
import { useAnimationSequence } from '@/lib/useAnimationSequence';
import { useArcadeSFX } from '@/lib/useArcadeSFX';
import { rebaseQuizzes } from '@/data/quizzes/rebase';
import { generateHash, shortHash } from '@/lib/utils';
import type { GitState, GitCommit, AnimationStep, AnimationSequence, VizMeta } from '@/types';

const ACCENT = '#f97316';

const VIZ_META: VizMeta = {
  id: 23,
  slug: 'rebase-basic',
  title: 'Basic Rebase',
  difficulty: 'Intermediate',
  category: 'rebase',
  categoryLabel: 'Rebase & History Rewriting',
  accent: ACCENT,
  description: 'Lift commits off feature, replant on top of main.',
  path: '/rebase/rebase-basic',
};

function makeHash() { return generateHash(40); }
function mkCommit(id: string, msg: string, parentIds: string[]): GitCommit {
  const hash = makeHash();
  return { id, hash, shortHash: shortHash(hash), message: msg, author: 'Dev', timestamp: '', parentIds };
}

function buildRebaseSequence(): AnimationSequence {
  const M1 = mkCommit('M1', 'Initial commit', []);
  const M2 = mkCommit('M2', 'Add auth module', ['M1']);
  const M3 = mkCommit('M3', 'Fix auth tests', ['M2']);
  const F1 = mkCommit('F1', 'Add feature A', ['M1']);
  const F2 = mkCommit('F2', 'Feature A tests', ['F1']);
  const F1P = mkCommit('F1P', "Add feature A'", ['M3']);
  const F2P = mkCommit('F2P', "Feature A tests'", ['F1P']);

  const gs = (commits: GitCommit[], mainAt: string, featureAt: string, head: string): GitState => ({
    commits,
    branches: [
      { name: 'main', commitId: mainAt, color: '#22c55e' },
      { name: 'feature', commitId: featureAt, color: ACCENT },
    ],
    head,
    headIsDetached: false,
  });

  const steps: AnimationStep[] = [
    {
      state: gs([M1, M2, M3, F1, F2], 'M3', 'F2', 'feature'),
      caption: 'Feature branch diverged from main at M1. Main has advanced to M3 with new commits, while feature has F1 and F2.',
      duration: 3000,
      label: 'Initial state',
      activeEdgeIds: ['M1-M2', 'M2-M3', 'M1-F1', 'F1-F2'],
    },
    {
      state: gs([M1, M2, M3, F1, F2], 'M3', 'F2', 'feature'),
      caption: 'Git identifies M1 as the common ancestor — the point where feature diverged from main.',
      duration: 2500,
      label: 'Find merge base',
      highlightNodeIds: ['M1'],
      activeEdgeIds: ['M1-M2', 'M2-M3', 'M1-F1', 'F1-F2'],
    },
    {
      state: gs([M1, M2, M3, F1, F2], 'M3', 'F2', 'feature'),
      caption: 'Git "detaches" commits F1 and F2 from the feature branch. These commits will be replayed onto the new base.',
      duration: 2500,
      label: 'Detach commits',
      fadedNodeIds: ['F1', 'F2'],
      highlightNodeIds: ['M3'],
      activeEdgeIds: ['M1-M2', 'M2-M3'],
    },
    {
      state: gs([M1, M2, M3, F1P], 'M3', 'F1P', 'feature'),
      caption: "F1 is replayed on top of M3 as F1' — same changes, but a brand new commit hash. The parent is now M3 instead of M1.",
      duration: 2500,
      label: "Replay F1 → F1'",
      enteringNodeIds: ['F1P'],
      highlightNodeIds: ['F1P'],
      animateEdges: ['M3-F1P'],
      activeEdgeIds: ['M1-M2', 'M2-M3', 'M3-F1P'],
    },
    {
      state: gs([M1, M2, M3, F1P, F2P], 'M3', 'F2P', 'feature'),
      caption: "F2 is replayed on top of F1' as F2' — again with a new hash. The feature branch pointer moves to F2'.",
      duration: 2500,
      label: "Replay F2 → F2'",
      enteringNodeIds: ['F2P'],
      highlightNodeIds: ['F2P'],
      animateEdges: ['F1P-F2P'],
      activeEdgeIds: ['M1-M2', 'M2-M3', 'M3-F1P', 'F1P-F2P'],
    },
    {
      state: gs([M1, M2, M3, F1P, F2P], 'M3', 'F2P', 'feature'),
      caption: "Rebase complete! Feature now has a clean, linear history on top of main. Original F1/F2 are gone — replaced by F1'/F2' with new hashes.",
      duration: 0,
      label: 'Rebase complete',
      activeEdgeIds: ['M1-M2', 'M2-M3', 'M3-F1P', 'F1P-F2P'],
    },
  ];
  return { steps };
}

export default function RebaseBasicViz() {
  const sequence = useMemo(() => buildRebaseSequence(), []);
  const anim = useAnimationSequence(sequence);
  const sfx = useArcadeSFX();

  const handleCommand = useCallback((raw: string) => {
    const cmd = raw.trim();
    if (cmd === 'git rebase main') {
      sfx.playCoinInsert();
      anim.play();
      return [
        { id: '1', type: 'input' as const, content: cmd },
        { id: '2', type: 'output' as const, content: 'Successfully rebased and updated refs/heads/feature.' },
      ];
    }
    if (cmd === 'git rebase --abort' || cmd === 'reset') {
      sfx.playPowerDown();
      anim.reset();
      return [{ id: '1', type: 'success' as const, content: 'Reset to initial state.' }];
    }
    return [{ id: '1', type: 'error' as const, content: `git: '${cmd.replace('git ', '')}' is not a git command for this demo.` }];
  }, [anim, sfx]);

  const guiControls = (
    <div className="flex flex-wrap gap-3 p-4 rounded-xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => { sfx.playCoinInsert(); anim.play(); }}
          disabled={anim.isPlaying}
          className="px-4 py-2 rounded-lg text-xs font-mono font-semibold transition-all disabled:opacity-40 cursor-pointer"
          style={{ background: `${ACCENT}20`, color: ACCENT, border: `1px solid ${ACCENT}60` }}
        >
          git rebase main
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
      onCommand={handleCommand}
      prompt="~/repo (feature)"
      height={220}
      quickCommands={[
        { label: 'git rebase main', command: 'git rebase main' },
        { label: '--abort', command: 'git rebase --abort' },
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
      quiz={rebaseQuizzes['rebase-basic']}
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
          minHeight={280}
          onEdgeGrow={sfx.playEdgeGrow}
          onEdgeRetract={sfx.playReverse}
        />
      </div>
    </VisualizationShell>
  );
}
