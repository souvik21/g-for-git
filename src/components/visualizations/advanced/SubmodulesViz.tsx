'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { advancedQuizzes } from '@/data/quizzes/advanced';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'submodules')!;
const ACCENT = '#ef4444';

const subHash = generateHash().slice(0, 7);
const outerHash = generateHash().slice(0, 7);

type SubState = 'initial' | 'added' | 'initialized' | 'updated';

export default function SubmodulesViz() {
  const [state, setState] = useState<SubState>('initial');
  const [detachedHead, setDetachedHead] = useState(true);

  const guiControls = (
    <div className="flex gap-2 flex-wrap">
      <Button size="sm" variant={state === 'initial' ? 'primary' : 'secondary'} accent={ACCENT}
        onClick={() => { setState('initial'); setDetachedHead(true); }} className={state === 'initial' ? 'text-white' : ''}>
        Initial
      </Button>
      <Button size="sm" variant={state === 'added' ? 'primary' : 'secondary'} accent={ACCENT}
        onClick={() => setState('added')} className={state === 'added' ? 'text-white' : ''}>
        git submodule add
      </Button>
      <Button size="sm" variant={state === 'initialized' ? 'primary' : 'secondary'} accent={ACCENT}
        onClick={() => { setState('initialized'); setDetachedHead(false); }} className={state === 'initialized' ? 'text-white' : ''}>
        submodule update --init
      </Button>
      <Button size="sm" variant={state === 'updated' ? 'primary' : 'secondary'} accent={ACCENT}
        onClick={() => setState('updated')} className={state === 'updated' ? 'text-white' : ''}>
        Update submodule
      </Button>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw.includes('submodule add')) { setState('added'); return `Cloning into 'libs/ui-kit'...\nAdded .gitmodules entry for libs/ui-kit`; }
        if (raw.includes('submodule update --init')) { setState('initialized'); setDetachedHead(false); return `Submodule path 'libs/ui-kit': checked out '${subHash}'`; }
        if (raw.includes('submodule update --remote')) { setState('updated'); return `Submodule path 'libs/ui-kit': checked out 'a3f8b21'`; }
        if (raw === 'cat .gitmodules') return `[submodule "libs/ui-kit"]\n\tpath = libs/ui-kit\n\turl = https://github.com/org/ui-kit.git\n\tbranch = main`;
        if (raw === 'git submodule status') return `${state === 'initial' ? '-' : ' '}${subHash} libs/ui-kit (v2.1.0)`;
        return `try: git submodule add <url>, git submodule update --init, cat .gitmodules`;
      }}
      quickCommands={[
        { label: 'git submodule add', command: 'git submodule add https://github.com/org/ui-kit.git libs/ui-kit' },
        { label: 'submodule update --init', command: 'git submodule update --init' },
        { label: 'git submodule status', command: 'git submodule status' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={advancedQuizzes['submodules']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6 space-y-4">
        {/* Outer repo */}
        <div className="rounded-xl p-4" style={{ border: `1px solid ${ACCENT}40`, background: `${ACCENT}05` }}>
          <div className="text-xs font-mono mb-3" style={{ color: ACCENT }}>Outer repository (my-project/)</div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {['src/', 'package.json', 'README.md'].map(f => (
              <div key={f} className="rounded px-2 py-1.5 text-xs font-mono" style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>{f}</div>
            ))}
            <AnimatePresence>
              {state !== 'initial' && (
                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                  className="rounded px-2 py-1.5 text-xs font-mono col-span-1"
                  style={{ background: `${ACCENT}15`, border: `1px solid ${ACCENT}60`, color: ACCENT }}>
                  .gitmodules ✦
                </motion.div>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {state !== 'initial' && (
                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                  className="rounded px-2 py-1.5 text-xs font-mono"
                  style={{ background: `${ACCENT}15`, border: `1px dashed ${ACCENT}60`, color: ACCENT }}>
                  libs/ui-kit/ ↗
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Commit pointer */}
          <AnimatePresence>
            {state !== 'initial' && (
              <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                className="mt-3 flex items-center gap-2 text-xs font-mono">
                <span className="text-[var(--text-muted)]">Outer commit {outerHash} points to submodule SHA:</span>
                <span style={{ color: ACCENT }}>{subHash}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Submodule repo */}
        <AnimatePresence>
          {state !== 'initial' && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="rounded-xl p-4"
              style={{ border: '1px solid var(--border)', background: 'var(--surface)' }}>
              <div className="flex items-center justify-between mb-3">
                <div className="text-xs font-mono text-[var(--text-muted)]">libs/ui-kit/ (submodule)</div>
                {detachedHead && (
                  <div className="text-[10px] font-mono px-2 py-0.5 rounded" style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>
                    ⚠ Detached HEAD
                  </div>
                )}
              </div>

              {/* Commit chain */}
              <div className="flex items-center gap-2 flex-wrap">
                {['a1b2c3d', 'e4f5g6h', subHash].map((h, i) => (
                  <div key={h} className="flex items-center gap-2">
                    <div className="rounded-full w-8 h-8 flex items-center justify-center text-[9px] font-mono"
                      style={{
                        background: h === subHash ? `${ACCENT}20` : 'var(--surface-hover)',
                        border: `1px solid ${h === subHash ? ACCENT : 'var(--border)'}`,
                        color: h === subHash ? ACCENT : 'var(--text-muted)',
                        boxShadow: h === subHash ? `0 0 8px ${ACCENT}40` : 'none',
                      }}>
                      {h.slice(0, 4)}
                    </div>
                    {i < 2 && <div className="text-[var(--border)] text-xs">→</div>}
                  </div>
                ))}
                {state === 'updated' && (
                  <>
                    <div className="text-[var(--border)] text-xs">→</div>
                    <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
                      className="rounded-full w-8 h-8 flex items-center justify-center text-[9px] font-mono"
                      style={{ background: '#22c55e20', border: '1px solid #22c55e', color: '#22c55e', boxShadow: '0 0 8px #22c55e40' }}>
                      a3f8
                    </motion.div>
                  </>
                )}
                {!detachedHead && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="text-[10px] font-mono px-2 py-0.5 rounded"
                    style={{ background: '#22c55e20', color: '#22c55e', border: '1px solid #22c55e40' }}>
                    HEAD → main
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Key concept */}
        <div className="rounded-xl p-3 text-xs font-mono" style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
          Key: the outer repo stores a <span style={{ color: ACCENT }}>specific commit SHA</span> of the submodule, not a branch. git submodule update checks out that exact SHA — always detached HEAD unless you configure a branch.
        </div>
      </div>
    </VisualizationShell>
  );
}
