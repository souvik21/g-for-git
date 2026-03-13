'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { undoingQuizzes } from '@/data/quizzes/undoing';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'stash')!;
const ACCENT = '#f59e0b';

interface StashEntry { id: number; msg: string; files: string[] }
const WORKING_FILES = ['src/api.ts (modified)', 'src/models/User.ts (modified)'];

export default function StashViz() {
  const [workingFiles, setWorkingFiles] = useState(WORKING_FILES);
  const [stash, setStash] = useState<StashEntry[]>([]);
  const [stashCounter, setStashCounter] = useState(0);

  const doStash = (msg?: string) => {
    if (workingFiles.length === 0) return;
    const entry: StashEntry = { id: stashCounter, msg: msg || `WIP on main: ${Math.random().toString(36).slice(2, 9)}`, files: [...workingFiles] };
    setStash(s => [entry, ...s]);
    setWorkingFiles([]);
    setStashCounter(c => c + 1);
  };

  const doPop = () => {
    if (stash.length === 0) return;
    const [top, ...rest] = stash;
    setWorkingFiles(top.files);
    setStash(rest);
  };

  const doApply = () => {
    if (stash.length === 0) return;
    setWorkingFiles(stash[0].files);
  };

  const doDrop = (id: number) => setStash(s => s.filter(x => x.id !== id));

  const guiControls = (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="primary" accent={ACCENT} onClick={() => doStash()} disabled={workingFiles.length === 0} className="text-black">git stash</Button>
      <Button size="sm" variant="secondary" accent={ACCENT} onClick={doPop} disabled={stash.length === 0}>git stash pop</Button>
      <Button size="sm" variant="ghost" onClick={doApply} disabled={stash.length === 0}>git stash apply</Button>
      <Button size="sm" variant="ghost" onClick={() => setWorkingFiles(WORKING_FILES)}>Reset</Button>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git stash' || raw === 'git stash push') { doStash(); return `Saved working directory and index state WIP on main: ${Math.random().toString(36).slice(2,9)}`; }
        const stashMsg = raw.match(/git stash (?:push )?-m ["'](.+)["']/);
        if (stashMsg) { doStash(stashMsg[1]); return `Saved working directory state: ${stashMsg[1]}`; }
        if (raw === 'git stash pop') { doPop(); return stash.length > 0 ? `Dropped refs/stash@{0}` : `No stash entries found.`; }
        if (raw === 'git stash apply') { doApply(); return stash.length > 0 ? `Applied stash@{0}` : `No stash entries found.`; }
        if (raw === 'git stash list') return stash.length > 0 ? stash.map((s,i) => `stash@{${i}}: ${s.msg}`).join('\n') : `(empty stash)`;
        if (raw === 'git stash drop') { doDrop(stash[0]?.id); return `Dropped stash@{0}`; }
        return `try: git stash, git stash pop, git stash list, git stash apply`;
      }}
      quickCommands={[
        { label: 'git stash', command: 'git stash' },
        { label: 'git stash pop', command: 'git stash pop' },
        { label: 'git stash list', command: 'git stash list' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={undoingQuizzes['stash']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Working tree */}
          <div className="rounded-xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="text-xs font-mono mb-3 text-[var(--text-muted)]">Working Tree</div>
            <div className="flex flex-col gap-1.5 min-h-[80px]">
              <AnimatePresence>
                {workingFiles.map(f => (
                  <motion.div key={f} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono"
                    style={{ background: 'var(--surface-hover)', color: ACCENT, border: `1px solid ${ACCENT}30` }}>
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: ACCENT }} />
                    {f}
                  </motion.div>
                ))}
              </AnimatePresence>
              {workingFiles.length === 0 && <div className="text-[10px] font-mono text-[var(--text-muted)] text-center py-4">clean working tree</div>}
            </div>
          </div>

          {/* Stash stack */}
          <div className="rounded-xl p-4" style={{ background: 'var(--surface)', border: `1px solid ${ACCENT}30` }}>
            <div className="text-xs font-mono mb-3" style={{ color: ACCENT }}>Stash Stack</div>
            <div className="flex flex-col gap-1.5 min-h-[80px]">
              <AnimatePresence>
                {stash.map((entry, i) => (
                  <motion.div key={entry.id} layout initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                    className="px-3 py-2 rounded-lg text-xs font-mono flex items-center gap-2"
                    style={{ background: i === 0 ? `${ACCENT}15` : 'var(--surface-hover)', border: `1px solid ${i === 0 ? ACCENT : 'var(--border)'}40` }}>
                    <span style={{ color: ACCENT }}>stash@{'{' + i + '}'}</span>
                    <span className="flex-1 truncate text-[var(--text-muted)]">{entry.msg}</span>
                    <button onClick={() => doDrop(entry.id)} className="text-[10px] opacity-50 hover:opacity-100 cursor-pointer">✕</button>
                  </motion.div>
                ))}
              </AnimatePresence>
              {stash.length === 0 && <div className="text-[10px] font-mono text-[var(--text-muted)] text-center py-4">(empty)</div>}
            </div>
          </div>
        </div>
      </div>
    </VisualizationShell>
  );
}
