'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { CommitDAG } from '@/components/git/CommitDAG';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { undoingQuizzes } from '@/data/quizzes/undoing';
import type { GitCommit, GitBranch } from '@/types';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'revert-commit')!;
const ACCENT = '#f59e0b';
const h = () => generateHash();
const mk = (id: string, msg: string, pids: string[]): GitCommit => ({ id, hash: h(), shortHash: h().slice(0,7), message: msg, author: 'Dev', timestamp: '', parentIds: pids });

export default function RevertCommitViz() {
  const [commits] = useState(() => [
    mk('c1','Initial commit',[]),
    mk('c2','Add feature A',['c1']),
    mk('c3','Add broken change',['c2']),
    mk('c4','Add feature B',['c3']),
  ]);
  const [reverted, setReverted] = useState(false);
  const [revertCommit] = useState(() => mk('r1','Revert "Add broken change"',['c4']));
  const [selected, setSelected] = useState<string>('c3');

  const allCommits: GitCommit[] = reverted ? [...commits, revertCommit] : commits;
  const branches: GitBranch[] = [{ name: 'main', commitId: reverted ? 'r1' : 'c4', color: ACCENT }];

  const doRevert = () => setReverted(true);

  const guiControls = (
    <div className="flex flex-col gap-3">
      <div className="text-xs font-mono text-[var(--text-muted)]">Click a commit to select it, then revert</div>
      <div className="flex gap-2">
        <Button variant="primary" accent={ACCENT} onClick={doRevert} disabled={reverted} className="text-black">
          git revert {selected}
        </Button>
        <Button variant="ghost" onClick={() => setReverted(false)} disabled={!reverted}>Reset</Button>
      </div>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw.startsWith('git revert')) { doRevert(); return `[main ${h().slice(0,7)}] Revert "Add broken change"\n1 file changed, 2 deletions(-)`; }
        return `try: git revert <hash>  (creates a NEW commit that undoes changes)`;
      }}
      quickCommands={[
        { label: 'git revert HEAD', command: 'git revert HEAD' },
        { label: 'git revert HEAD~2', command: 'git revert HEAD~2' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={undoingQuizzes['revert-commit']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        <CommitDAG
          state={{ commits: allCommits, branches, head: 'main', headIsDetached: false }}
          accent={ACCENT}
          selectedCommitId={reverted ? 'r1' : selected}
          onCommitClick={c => !reverted && setSelected(c.id)}
          minHeight={180}
        />
        <AnimatePresence>
          {reverted && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="mt-4 px-4 py-3 rounded-xl text-xs font-mono"
              style={{ background: `${ACCENT}10`, border: `1px solid ${ACCENT}40`, color: ACCENT }}>
              ✓ Revert commit added — the broken change is undone, but history is preserved (safe for shared branches)
            </motion.div>
          )}
        </AnimatePresence>
        <div className="mt-2 text-[10px] font-mono text-[var(--text-muted)]">
          git revert vs git reset: revert adds a new commit (safe for public), reset rewrites history (dangerous if pushed)
        </div>
      </div>
    </VisualizationShell>
  );
}
