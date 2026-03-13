'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { internalsQuizzes } from '@/data/quizzes/internals';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'packfiles')!;
const ACCENT = '#06b6d4';

const LOOSE_OBJECTS = Array.from({ length: 12 }, (_, i) => ({
  id: i, hash: generateHash().slice(0, 7), type: ['blob','tree','commit','blob','blob','tree','commit','blob','blob','tree','commit','blob'][i],
  size: Math.floor(Math.random() * 4000 + 200),
}));

export default function PackfilesViz() {
  const [packed, setPacked] = useState(false);
  const [showDelta, setShowDelta] = useState(false);
  const [packing, setPacking] = useState(false);

  const totalLooseSize = LOOSE_OBJECTS.reduce((s, o) => s + o.size, 0);
  const packedSize = Math.floor(totalLooseSize * 0.35);

  const doPack = async () => {
    setPacking(true);
    await new Promise(r => setTimeout(r, 1200));
    setPacked(true);
    setPacking(false);
  };

  const TYPE_COLORS: Record<string, string> = { blob: '#22c55e', tree: '#3b82f6', commit: ACCENT };

  const guiControls = (
    <div className="flex gap-2 flex-wrap">
      <Button variant="primary" accent={ACCENT} onClick={doPack} disabled={packed || packing} className="text-white">
        {packing ? 'Packing...' : 'git gc'}
      </Button>
      <Button size="sm" variant="secondary" accent={ACCENT} onClick={() => setShowDelta(d => !d)}>
        {showDelta ? 'Hide' : 'Show'} Delta Chain
      </Button>
      <Button size="sm" variant="ghost" onClick={() => { setPacked(false); setShowDelta(false); }}>Reset</Button>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git gc') { doPack(); return `Enumerating objects: ${LOOSE_OBJECTS.length}, done.\nCounting objects: ${LOOSE_OBJECTS.length}, done.\nCompressing objects: 100% done.\nTotal ${LOOSE_OBJECTS.length} objects (delta ${Math.floor(LOOSE_OBJECTS.length * 0.4)}), reused 0`; }
        if (raw === 'git count-objects -v') return `count: ${packed ? 0 : LOOSE_OBJECTS.length}\nsize: ${packed ? 0 : Math.floor(totalLooseSize / 1024)}\nin-pack: ${packed ? LOOSE_OBJECTS.length : 0}\npacks: ${packed ? 1 : 0}\nsize-pack: ${packed ? Math.floor(packedSize / 1024) : 0}`;
        return `try: git gc, git count-objects -v`;
      }}
      quickCommands={[
        { label: 'git gc', command: 'git gc' },
        { label: 'git count-objects -v', command: 'git count-objects -v' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={internalsQuizzes['packfiles']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Loose objects */}
          <div className="rounded-xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)', opacity: packed ? 0.3 : 1 }}>
            <div className="text-xs font-mono mb-3 text-[var(--text-muted)]">
              Loose objects ({packed ? 0 : LOOSE_OBJECTS.length}) — {Math.round(totalLooseSize / 1024)}KB
            </div>
            <div className="flex flex-wrap gap-1.5">
              {LOOSE_OBJECTS.map(obj => (
                <AnimatePresence key={obj.id}>
                  {!packed && (
                    <motion.div exit={{ opacity: 0, scale: 0, y: 20 }} transition={{ delay: obj.id * 0.05 }}
                      className="w-9 h-9 rounded flex items-center justify-center text-[9px] font-mono"
                      style={{ background: `${TYPE_COLORS[obj.type]}20`, border: `1px solid ${TYPE_COLORS[obj.type]}40`, color: TYPE_COLORS[obj.type] }}>
                      {obj.hash.slice(0, 4)}
                    </motion.div>
                  )}
                </AnimatePresence>
              ))}
            </div>
          </div>

          {/* Pack file */}
          <div className="rounded-xl p-4" style={{ background: 'var(--surface)', border: `1px solid ${packed ? ACCENT : 'var(--border)'}40` }}>
            <div className="text-xs font-mono mb-3" style={{ color: packed ? ACCENT : 'var(--text-muted)' }}>
              Pack file {packed ? `— ${Math.round(packedSize / 1024)}KB (${Math.round((1 - packedSize/totalLooseSize) * 100)}% saved)` : '(empty)'}
            </div>
            <AnimatePresence>
              {packed && (
                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                  className="rounded-lg p-3 text-xs font-mono"
                  style={{ background: `${ACCENT}10`, border: `2px solid ${ACCENT}40`, color: ACCENT }}>
                  📦 pack-{generateHash().slice(0, 20)}.pack<br />
                  <span className="text-[var(--text-muted)]">{LOOSE_OBJECTS.length} objects packed with delta compression</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Storage bar */}
        <div className="mb-4">
          <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)] mb-1">
            <span>Storage usage</span>
            <span>{packed ? Math.round(packedSize / 1024) : Math.round(totalLooseSize / 1024)}KB</span>
          </div>
          <div className="h-2 rounded-full" style={{ background: 'var(--surface-hover)' }}>
            <motion.div className="h-full rounded-full" style={{ background: ACCENT }}
              animate={{ width: packed ? `${(packedSize / totalLooseSize) * 100}%` : '100%' }}
              transition={{ duration: 1, ease: 'easeInOut' }} />
          </div>
        </div>

        {/* Delta chain explanation */}
        <AnimatePresence>
          {showDelta && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="rounded-xl p-4 text-xs font-mono"
              style={{ background: 'var(--surface)', border: `1px solid ${ACCENT}30` }}>
              <div className="text-[var(--text-muted)] mb-3">Delta compression — similar blobs stored as diffs:</div>
              <div className="flex items-center gap-3 flex-wrap">
                <div className="rounded px-2 py-1" style={{ background: '#22c55e20', color: '#22c55e', border: '1px solid #22c55e40' }}>
                  README v1 (full: 1.2KB)
                </div>
                <span style={{ color: ACCENT }}>+</span>
                <div className="rounded px-2 py-1" style={{ background: `${ACCENT}20`, color: ACCENT, border: `1px solid ${ACCENT}40` }}>
                  Δ patch (100 bytes)
                </div>
                <span style={{ color: ACCENT }}>→</span>
                <div className="rounded px-2 py-1" style={{ background: '#22c55e20', color: '#22c55e', border: '1px solid #22c55e40' }}>
                  README v2
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </VisualizationShell>
  );
}
