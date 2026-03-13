'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { advancedQuizzes } from '@/data/quizzes/advanced';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'worktrees')!;
const ACCENT = '#ef4444';

const mainHash = generateHash().slice(0, 7);
const hotfixHash = generateHash().slice(0, 7);

export default function WorktreesViz() {
  const [hotfixAdded, setHotfixAdded] = useState(false);
  const [reviewAdded, setReviewAdded] = useState(false);
  const [removed, setRemoved] = useState(false);

  const worktrees = [
    { path: '~/my-project', branch: 'main', hash: mainHash, isMain: true },
    ...(hotfixAdded && !removed ? [{ path: '~/my-project-hotfix', branch: 'hotfix/critical', hash: hotfixHash, isMain: false }] : []),
    ...(reviewAdded ? [{ path: '~/my-project-review', branch: 'feature/review', hash: generateHash().slice(0, 7), isMain: false }] : []),
  ];

  const guiControls = (
    <div className="flex gap-2 flex-wrap">
      <Button size="sm" variant="primary" accent={ACCENT} onClick={() => { setHotfixAdded(true); setRemoved(false); }} className="text-white">
        git worktree add hotfix
      </Button>
      <Button size="sm" variant="secondary" accent={ACCENT} onClick={() => setReviewAdded(r => !r)}>
        {reviewAdded ? 'Remove' : 'Add'} review worktree
      </Button>
      {hotfixAdded && !removed && (
        <Button size="sm" variant="ghost" onClick={() => setRemoved(true)}>
          git worktree remove hotfix
        </Button>
      )}
      <Button size="sm" variant="ghost" onClick={() => { setHotfixAdded(false); setReviewAdded(false); setRemoved(false); }}>Reset</Button>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw.includes('worktree add') && raw.includes('hotfix')) { setHotfixAdded(true); setRemoved(false); return `Preparing worktree (new branch 'hotfix/critical')\nHEAD is now at ${mainHash}`; }
        if (raw.includes('worktree add') && raw.includes('review')) { setReviewAdded(true); return `Preparing worktree (checking out 'feature/review')`; }
        if (raw.includes('worktree remove')) { setRemoved(true); return `Removed worktree at /Users/dev/my-project-hotfix`; }
        if (raw === 'git worktree list') return worktrees.map(w => `${w.path.padEnd(30)} ${w.hash}  [${w.branch}]${w.isMain ? ' (main)' : ''}`).join('\n');
        return `try: git worktree add ../my-project-hotfix hotfix/critical, git worktree list`;
      }}
      quickCommands={[
        { label: 'git worktree list', command: 'git worktree list' },
        { label: 'worktree add hotfix', command: 'git worktree add ../my-project-hotfix -b hotfix/critical' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={advancedQuizzes['worktrees']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6 space-y-4">
        {/* Shared .git store */}
        <div className="flex justify-center">
          <div className="rounded-xl px-6 py-3 text-xs font-mono text-center"
            style={{ background: `${ACCENT}10`, border: `1px solid ${ACCENT}40`, color: ACCENT }}>
            <div className="text-[10px] text-[var(--text-muted)] mb-1">Shared object store</div>
            ~/my-project/.git/
          </div>
        </div>

        {/* Connecting lines + worktrees */}
        <div className="relative">
          <div className="flex flex-wrap gap-3 justify-center">
            <AnimatePresence mode="popLayout">
              {worktrees.map((wt) => (
                <motion.div key={wt.path}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="rounded-xl p-4 min-w-[200px]"
                  style={{
                    border: `1px solid ${wt.isMain ? ACCENT : 'var(--border)'}`,
                    background: wt.isMain ? `${ACCENT}08` : 'var(--surface)',
                  }}>
                  <div className="text-[10px] font-mono text-[var(--text-muted)] mb-2">Working Directory</div>
                  <div className="text-xs font-mono mb-1" style={{ color: wt.isMain ? ACCENT : 'var(--text-secondary)' }}>
                    {wt.path}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="text-[9px] font-mono px-2 py-0.5 rounded"
                      style={{ background: '#22c55e20', color: '#22c55e', border: '1px solid #22c55e30' }}>
                      {wt.branch}
                    </div>
                    <div className="text-[9px] font-mono text-[var(--text-muted)]">{wt.hash}</div>
                  </div>
                  {/* Files */}
                  <div className="mt-3 space-y-1">
                    {['src/', 'package.json'].map(f => (
                      <div key={f} className="text-[9px] font-mono text-[var(--text-muted)] px-2 py-0.5 rounded"
                        style={{ background: 'var(--surface-hover)' }}>{f}</div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Key facts */}
        <div className="rounded-xl p-3 text-xs font-mono space-y-1.5" style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
          <div>✦ Each worktree checks out a <span style={{ color: ACCENT }}>different branch</span> simultaneously</div>
          <div>✦ All worktrees share a <span style={{ color: ACCENT }}>single .git directory</span> — one object store</div>
          <div>✦ No need to stash or switch branches — keep feature work while doing hotfix</div>
          <div>✦ Two worktrees <span style={{ color: '#ef4444' }}>cannot</span> check out the same branch at once</div>
        </div>
      </div>
    </VisualizationShell>
  );
}
