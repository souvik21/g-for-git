'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { undoingQuizzes } from '@/data/quizzes/undoing';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'reset-modes')!;
const ACCENT = '#f59e0b';

type Mode = 'soft' | 'mixed' | 'hard' | null;

const MODES = {
  soft:  { clears: [true, false, false], desc: '--soft: HEAD moves back. Index and Working Tree keep your changes (staged).' },
  mixed: { clears: [true, true, false],  desc: '--mixed (default): HEAD + Index reset. Working tree changes kept (unstaged).' },
  hard:  { clears: [true, true, true],   desc: '--hard: Everything reset. Commits, staged changes, and working tree all cleared.' },
};

const ZONES = ['Commit History', 'Index (Staged)', 'Working Tree'];

export default function ResetModesViz() {
  const [mode, setMode] = useState<Mode>(null);
  const [applied, setApplied] = useState(false);

  const apply = (m: Mode) => { setMode(m); setApplied(true); };
  const reset = () => { setMode(null); setApplied(false); };

  const info = mode ? MODES[mode] : null;

  const guiControls = (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {(['soft', 'mixed', 'hard'] as const).map(m => (
          <Button key={m} size="sm" variant={mode === m ? 'primary' : 'secondary'}
            accent={m === 'hard' ? '#ef4444' : ACCENT}
            onClick={() => apply(m)}
            className={mode === m ? (m === 'hard' ? 'text-white' : 'text-black') : ''}>
            git reset --{m} HEAD~1
          </Button>
        ))}
        {applied && <Button size="sm" variant="ghost" onClick={reset}>Reset</Button>}
      </div>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git reset --soft HEAD~1') { apply('soft'); return `HEAD is now at abc1234 Previous commit`; }
        if (raw === 'git reset --mixed HEAD~1' || raw === 'git reset HEAD~1') { apply('mixed'); return `Unstaged changes after reset:\nM src/api.ts`; }
        if (raw === 'git reset --hard HEAD~1') { apply('hard'); return `HEAD is now at abc1234 Previous commit`; }
        if (raw === 'git reset ORIG_HEAD') { reset(); return `Reset to ORIG_HEAD (before the reset).`; }
        return `try: git reset --soft HEAD~1, --mixed, --hard`;
      }}
      quickCommands={[
        { label: '--soft', command: 'git reset --soft HEAD~1' },
        { label: '--mixed', command: 'git reset --mixed HEAD~1' },
        { label: '--hard', command: 'git reset --hard HEAD~1' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={undoingQuizzes['reset-modes']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        {/* HEAD movement */}
        <div className="flex items-center gap-3 mb-6 font-mono text-xs">
          <div className="flex items-center gap-1">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px]" style={{ background: `${ACCENT}20`, border: `1px solid ${ACCENT}`, color: ACCENT }}>C3</div>
            <div className="text-[var(--text-muted)]">← HEAD</div>
          </div>
          {applied && (
            <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-1">
              <div className="text-[var(--text-muted)]">→ moves to →</div>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px]" style={{ background: `${ACCENT}20`, border: `2px solid ${ACCENT}`, color: ACCENT }}>C2</div>
            </motion.div>
          )}
        </div>

        {/* Zones */}
        <div className="grid grid-cols-3 gap-3">
          {ZONES.map((zone, i) => {
            const isCleared = applied && info ? info.clears[i] : false;
            const zoneColor = isCleared ? '#ef4444' : 'var(--text-muted)';
            return (
              <motion.div key={zone} animate={{ borderColor: isCleared ? '#ef444460' : 'var(--border)' }}
                className="rounded-xl p-4 text-center"
                style={{ background: isCleared ? 'rgba(239,68,68,0.06)' : 'var(--surface)', border: `1px solid` }}>
                <div className="text-xs font-mono mb-3" style={{ color: zoneColor }}>{zone}</div>
                {isCleared ? (
                  <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
                    className="text-2xl">🗑</motion.div>
                ) : (
                  <div className="space-y-1">
                    {['file.ts', 'util.ts'].map(f => (
                      <div key={f} className="text-[10px] font-mono px-2 py-1 rounded" style={{ background: 'var(--surface-hover)', color: 'var(--text-muted)' }}>{f}</div>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {info && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="mt-4 px-4 py-3 rounded-xl text-xs font-mono"
            style={{ background: `${ACCENT}10`, border: `1px solid ${ACCENT}40`, color: ACCENT }}>
            {info.desc}
          </motion.div>
        )}
      </div>
    </VisualizationShell>
  );
}
