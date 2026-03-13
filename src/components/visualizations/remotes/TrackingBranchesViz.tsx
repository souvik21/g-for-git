'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { remotesQuizzes } from '@/data/quizzes/remotes';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'tracking-branches')!;
const ACCENT = '#3b82f6';

export default function TrackingBranchesViz() {
  const [tracked, setTracked] = useState(false);
  const [ahead, setAhead] = useState(2);
  const [behind, setBehind] = useState(1);
  const [fetched, setFetched] = useState(false);
  const [pushed, setPushed] = useState(false);

  const doFetch = () => { setBehind(0); setFetched(true); };
  const doPush = () => { setAhead(0); setPushed(true); };

  const guiControls = (
    <div className="flex flex-wrap gap-2">
      {!tracked && <Button size="sm" variant="primary" accent={ACCENT} onClick={() => setTracked(true)} className="text-white">git branch -u origin/main</Button>}
      {tracked && !fetched && <Button size="sm" variant="secondary" accent={ACCENT} onClick={doFetch}>git fetch</Button>}
      {tracked && fetched && !pushed && <Button size="sm" variant="primary" accent={ACCENT} onClick={doPush} className="text-white">git push</Button>}
      <Button size="sm" variant="ghost" onClick={() => { setTracked(false); setAhead(2); setBehind(1); setFetched(false); setPushed(false); }}>Reset</Button>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git branch -u origin/main' || raw === 'git branch --set-upstream-to=origin/main') { setTracked(true); return `Branch 'main' set up to track remote branch 'main' from 'origin'.`; }
        if (raw === 'git fetch') { doFetch(); return `From github.com/user/repo\n   abc..def  main -> origin/main`; }
        if (raw === 'git push') { doPush(); return `Enumerating objects: 5, done.\nTo github.com/user/repo.git\n   abc..def  main -> main`; }
        if (raw === 'git branch -vv') return `* main  abc1234 [origin/main: ahead ${ahead}, behind ${behind}] Latest commit`;
        if (raw === 'git status') return `On branch main\nYour branch is ahead of 'origin/main' by ${ahead} commit${ahead>1?'s':''}.`;
        return `try: git branch -u origin/main, git fetch, git push, git branch -vv`;
      }}
      quickCommands={[
        { label: 'git branch -vv', command: 'git branch -vv' },
        { label: 'git fetch', command: 'git fetch' },
        { label: 'git push', command: 'git push' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={remotesQuizzes['tracking-branches']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        <div className="flex flex-col items-center gap-6">
          {/* Local branch */}
          <div className="flex items-center gap-3">
            <div className="rounded-xl px-5 py-3 text-center" style={{ background: `${ACCENT}15`, border: `2px solid ${ACCENT}` }}>
              <div className="text-xs font-mono text-[var(--text-muted)] mb-1">local</div>
              <div className="text-sm font-mono" style={{ color: ACCENT }}>main</div>
              {tracked && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10px] font-mono mt-1" style={{ color: ACCENT }}>
                  ↑{ahead} ↓{behind}
                </motion.div>
              )}
            </div>
          </div>

          {/* Tracking arrow */}
          <motion.div
            animate={{ opacity: tracked ? 1 : 0.2, scaleY: tracked ? 1 : 0.5 }}
            className="flex flex-col items-center gap-1"
          >
            <div className="w-px h-8" style={{ background: tracked ? ACCENT : 'var(--border)' }} />
            <div className="text-[10px] font-mono" style={{ color: tracked ? ACCENT : 'var(--text-muted)' }}>
              {tracked ? 'tracking' : 'no upstream'}
            </div>
            <div className="w-px h-8" style={{ background: tracked ? ACCENT : 'var(--border)' }} />
          </motion.div>

          {/* Remote branch */}
          <div className="rounded-xl px-5 py-3 text-center" style={{ background: 'rgba(113,113,122,0.1)', border: '1px solid var(--border)' }}>
            <div className="text-xs font-mono text-[var(--text-muted)] mb-1">remote</div>
            <div className="text-sm font-mono text-[var(--text-secondary)]">origin/main</div>
            {fetched && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10px] font-mono mt-1 text-[var(--text-muted)]">up to date</motion.div>}
          </div>

          {pushed && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="text-xs font-mono px-4 py-2 rounded-lg"
              style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)' }}>
              ✓ In sync — ahead 0, behind 0
            </motion.div>
          )}
        </div>
      </div>
    </VisualizationShell>
  );
}
