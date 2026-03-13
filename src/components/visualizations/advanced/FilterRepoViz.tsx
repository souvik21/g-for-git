'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash, delay } from '@/lib/utils';
import { advancedQuizzes } from '@/data/quizzes/advanced';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'filter-repo')!;
const ACCENT = '#ef4444';

interface Commit {
  id: string;
  msg: string;
  hash: string;
  newHash?: string;
  hasSecret: boolean;
  rewritten?: boolean;
  dropped?: boolean;
}

const mkCommit = (msg: string, hasSecret = false): Commit => ({
  id: msg.slice(0, 4) + Math.random(),
  msg,
  hash: generateHash().slice(0, 7),
  hasSecret,
});

const INITIAL_COMMITS: Commit[] = [
  mkCommit('Initial commit'),
  mkCommit('Add auth module'),
  mkCommit('Add API keys to config', true),
  mkCommit('Add user dashboard'),
  mkCommit('Fix login bug'),
  mkCommit('Update dependencies'),
];

export default function FilterRepoViz() {
  const [commits, setCommits] = useState<Commit[]>(INITIAL_COMMITS);
  const [filtering, setFiltering] = useState(false);
  const [done, setDone] = useState(false);
  const [mode, setMode] = useState<'path' | 'secret'>('secret');

  const runFilter = async () => {
    if (filtering || done) return;
    setFiltering(true);

    // Animate rewriting one by one
    for (let i = 0; i < commits.length; i++) {
      await delay(300);
      setCommits(prev => prev.map((c, idx) => {
        if (idx !== i) return c;
        if (mode === 'secret' && c.hasSecret) return { ...c, dropped: true };
        return { ...c, rewritten: true, newHash: generateHash().slice(0, 7) };
      }));
    }

    setFiltering(false);
    setDone(true);
  };

  const reset = () => {
    setCommits(INITIAL_COMMITS.map(c => ({ ...c, rewritten: false, dropped: false, newHash: undefined })));
    setDone(false);
    setFiltering(false);
  };

  const guiControls = (
    <div className="flex gap-2 flex-wrap">
      <Button size="sm" variant={mode === 'secret' ? 'primary' : 'secondary'} accent={ACCENT} onClick={() => { setMode('secret'); reset(); }} className={mode === 'secret' ? 'text-white' : ''}>
        Remove secret file
      </Button>
      <Button size="sm" variant={mode === 'path' ? 'primary' : 'secondary'} accent="#a855f7" onClick={() => { setMode('path'); reset(); }} className={mode === 'path' ? 'text-white' : ''}>
        Extract subdirectory
      </Button>
      <Button variant="primary" accent={ACCENT} onClick={runFilter} disabled={filtering || done} className="text-white">
        {filtering ? 'Rewriting...' : 'Run filter-repo'}
      </Button>
      <Button variant="ghost" onClick={reset}>Reset</Button>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw.includes('--path secret') || raw.includes('--invert-paths')) { setMode('secret'); runFilter(); return `Parsed 6 commits\nNew history written in 0.12 seconds; now repacking/pruning...\nEnumerating objects: done.`; }
        if (raw.includes('--subdirectory-filter') || raw.includes('--path src/')) { setMode('path'); runFilter(); return `Parsed 6 commits\nRewriting history to keep only src/...`; }
        if (raw === 'git log --oneline') return commits.filter(c => !c.dropped).map(c => `${c.newHash ?? c.hash}  ${c.msg}`).join('\n');
        return `try: git filter-repo --path secret.env --invert-paths\ngit filter-repo --subdirectory-filter src/`;
      }}
      quickCommands={[
        { label: 'filter-repo --invert-paths', command: 'git filter-repo --path secret.env --invert-paths' },
        { label: 'git log --oneline', command: 'git log --oneline' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={advancedQuizzes['filter-repo']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6 space-y-4">
        <div className="text-xs font-mono text-[var(--text-muted)]">
          {mode === 'secret'
            ? 'Removing secret.env from ALL commits — every hash changes'
            : 'Extracting src/ subdirectory as new repo root — every hash changes'}
        </div>

        {/* Commit list */}
        <div className="space-y-2">
          <AnimatePresence>
            {commits.map((c) => (
              <motion.div key={c.id} layout
                animate={{ opacity: c.dropped ? 0.2 : 1 }}
                className="rounded-xl overflow-hidden"
                style={{ border: `1px solid ${c.dropped ? '#ef4444' : c.rewritten ? '#22c55e' : 'var(--border)'}40` }}>
                <div className="px-4 py-2.5 flex items-center gap-3">
                  {/* Old hash */}
                  <div className="text-xs font-mono w-16 shrink-0"
                    style={{
                      color: c.rewritten || c.dropped ? 'var(--text-muted)' : 'var(--text-secondary)',
                      textDecoration: c.rewritten || c.dropped ? 'line-through' : 'none',
                    }}>
                    {c.hash}
                  </div>

                  <div className="flex-1 text-xs font-mono" style={{ color: c.hasSecret && mode === 'secret' ? ACCENT : 'var(--text-secondary)' }}>
                    {c.msg}
                    {c.hasSecret && mode === 'secret' && <span className="ml-2 text-[10px]" style={{ color: ACCENT }}>⚠ secret.env</span>}
                  </div>

                  {/* Status */}
                  <div className="shrink-0">
                    {!c.rewritten && !c.dropped && filtering && (
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                        className="w-3 h-3 border border-t-transparent rounded-full"
                        style={{ borderColor: ACCENT }} />
                    )}
                    {c.dropped && (
                      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                        style={{ background: '#ef444415', color: '#ef4444', border: '1px solid #ef444430' }}>
                        DROPPED
                      </motion.span>
                    )}
                    {c.rewritten && c.newHash && (
                      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="text-[10px] font-mono" style={{ color: '#22c55e' }}>
                        → {c.newHash}
                      </motion.span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Done message */}
        <AnimatePresence>
          {done && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="rounded-xl px-4 py-3 text-xs font-mono"
              style={{ background: '#22c55e10', border: '1px solid #22c55e40', color: '#22c55e' }}>
              ✓ History rewritten — {commits.filter(c => !c.dropped).length} commits with new hashes. Old refs purged. Force-push required: git push --force-with-lease
            </motion.div>
          )}
        </AnimatePresence>

        {/* Warning */}
        <div className="rounded-lg px-3 py-2 text-[10px] font-mono" style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444' }}>
          ⚠ This rewrites ALL history. Every collaborator must re-clone. The secret is still in their local copies and any cached forks — rotate it immediately.
        </div>
      </div>
    </VisualizationShell>
  );
}
