'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { tagsQuizzes } from '@/data/quizzes/tags';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'tag-types')!;
const ACCENT = '#ec4899';

export default function TagTypesViz() {
  const [mode, setMode] = useState<'lightweight' | 'annotated'>('lightweight');
  const commitHash = generateHash().slice(0, 40);

  const guiControls = (
    <div className="flex gap-2">
      <Button size="sm" variant={mode === 'lightweight' ? 'primary' : 'secondary'} accent={ACCENT}
        onClick={() => setMode('lightweight')} className={mode === 'lightweight' ? 'text-white' : ''}>
        git tag v1.0 (lightweight)
      </Button>
      <Button size="sm" variant={mode === 'annotated' ? 'primary' : 'secondary'} accent={ACCENT}
        onClick={() => setMode('annotated')} className={mode === 'annotated' ? 'text-white' : ''}>
        git tag -a v1.0 -m "..." (annotated)
      </Button>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git tag v1.0') { setMode('lightweight'); return `(lightweight tag created — just a ref file)`; }
        if (raw.startsWith('git tag -a')) { setMode('annotated'); return `(annotated tag object created in .git/objects/)`; }
        if (raw === 'git show v1.0') return mode === 'lightweight' ? `commit ${commitHash}\nAuthor: Dev <dev@example.com>\n\nlatest commit message` : `tag v1.0\nTagger: Dev <dev@example.com>\nDate: ${new Date().toDateString()}\n\nRelease 1.0 — stable\n\ncommit ${commitHash}`;
        if (raw === 'git cat-file -t v1.0') return mode === 'lightweight' ? 'commit' : 'tag';
        return `try: git tag v1.0, git tag -a v1.0 -m "msg", git show v1.0, git cat-file -t v1.0`;
      }}
      quickCommands={[
        { label: 'git tag v1.0', command: 'git tag v1.0' },
        { label: 'git tag -a v1.0', command: 'git tag -a v1.0 -m "Release 1.0"' },
        { label: 'git show v1.0', command: 'git show v1.0' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={tagsQuizzes['tag-types']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        <AnimatePresence mode="wait">
          <motion.div key={mode} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {mode === 'lightweight' ? (
              <div className="flex flex-col items-center gap-4">
                <div className="text-xs font-mono text-[var(--text-muted)] mb-2">Lightweight tag = a simple ref file pointing directly to a commit</div>
                <div className="flex items-center gap-6">
                  <div className="rounded-lg px-4 py-3 text-center" style={{ background: `${ACCENT}15`, border: `2px solid ${ACCENT}` }}>
                    <div className="text-[10px] font-mono text-[var(--text-muted)]">.git/refs/tags/</div>
                    <div className="text-sm font-mono mt-1" style={{ color: ACCENT }}>v1.0</div>
                    <div className="text-[10px] font-mono mt-1 text-[var(--text-muted)]">{commitHash.slice(0, 10)}...</div>
                  </div>
                  <div className="text-lg" style={{ color: ACCENT }}>→</div>
                  <div className="rounded-full w-16 h-16 flex flex-col items-center justify-center" style={{ background: 'rgba(34,197,94,0.15)', border: '2px solid #22c55e' }}>
                    <div className="text-[9px] font-mono" style={{ color: '#22c55e' }}>{commitHash.slice(0, 7)}</div>
                    <div className="text-[9px] font-mono text-[var(--text-muted)]">commit</div>
                  </div>
                </div>
                <div className="text-[10px] font-mono text-[var(--text-muted)]">git cat-file -t v1.0 → <span style={{ color: ACCENT }}>commit</span></div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <div className="text-xs font-mono text-[var(--text-muted)] mb-2">Annotated tag = a full tag object with metadata, pointing to a commit</div>
                <div className="flex items-center gap-4 flex-wrap justify-center">
                  <div className="rounded-lg px-3 py-2 text-center" style={{ background: `${ACCENT}15`, border: `2px solid ${ACCENT}` }}>
                    <div className="text-[10px] font-mono text-[var(--text-muted)]">.git/refs/tags/</div>
                    <div className="text-xs font-mono mt-1" style={{ color: ACCENT }}>v1.0</div>
                  </div>
                  <div style={{ color: ACCENT }}>→</div>
                  <div className="rounded-lg p-3 text-left" style={{ background: 'rgba(168,85,247,0.1)', border: '2px solid #a855f7', minWidth: 160 }}>
                    <div className="text-[10px] font-mono text-[var(--text-muted)] mb-1">tag object</div>
                    <div className="text-[10px] font-mono space-y-0.5">
                      <div><span style={{ color: '#a855f7' }}>object</span> {commitHash.slice(0, 10)}...</div>
                      <div><span style={{ color: '#a855f7' }}>type</span>   commit</div>
                      <div><span style={{ color: '#a855f7' }}>tag</span>    v1.0</div>
                      <div><span style={{ color: '#a855f7' }}>tagger</span> Dev {'<'}dev@ex.com{'>'}</div>
                      <div className="mt-1 text-[var(--text-muted)]">Release 1.0 — stable</div>
                    </div>
                  </div>
                  <div style={{ color: '#a855f7' }}>→</div>
                  <div className="rounded-full w-16 h-16 flex flex-col items-center justify-center" style={{ background: 'rgba(34,197,94,0.15)', border: '2px solid #22c55e' }}>
                    <div className="text-[9px] font-mono" style={{ color: '#22c55e' }}>{commitHash.slice(0, 7)}</div>
                    <div className="text-[9px] font-mono text-[var(--text-muted)]">commit</div>
                  </div>
                </div>
                <div className="text-[10px] font-mono text-[var(--text-muted)]">git cat-file -t v1.0 → <span style={{ color: ACCENT }}>tag</span></div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </VisualizationShell>
  );
}
