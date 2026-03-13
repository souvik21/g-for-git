'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { remotesQuizzes } from '@/data/quizzes/remotes';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'push-and-force')!;
const ACCENT = '#3b82f6';

type PushResult = null | 'rejected' | 'force-overwrite' | 'force-lease-ok' | 'force-lease-fail';

const COMMITS = {
  local: ['c1: init', 'c2: auth', 'c3: rebased-auth (new hash)'],
  remote: ['c1: init', 'c2: auth', 'c2b: teammate commit'],
};

export default function PushAndForceViz() {
  const [result, setResult] = useState<PushResult>(null);

  const push = (type: 'normal' | 'force' | 'lease') => {
    if (type === 'normal') setResult('rejected');
    else if (type === 'force') setResult('force-overwrite');
    else setResult(Math.random() > 0.4 ? 'force-lease-ok' : 'force-lease-fail');
  };

  const STATUS: Record<NonNullable<PushResult>, { color: string; msg: string }> = {
    'rejected': { color: '#ef4444', msg: '✗ rejected — remote contains work you do not have locally. Hint: integrate remote changes before pushing.' },
    'force-overwrite': { color: '#f97316', msg: '⚠ Force pushed! Remote history overwritten. Your teammates may have lost commits. Use carefully.' },
    'force-lease-ok': { color: '#22c55e', msg: '✓ Force-with-lease succeeded — remote state matched your expectation. Safe force push.' },
    'force-lease-fail': { color: '#ef4444', msg: '✗ Force-with-lease rejected — remote has commits you haven\'t fetched. Someone else pushed. Fetch first.' },
  };

  const guiControls = (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="primary" accent={ACCENT} onClick={() => push('normal')} className="text-white">git push</Button>
      <Button size="sm" variant="danger" onClick={() => push('force')}>git push --force</Button>
      <Button size="sm" variant="secondary" accent="#22c55e" onClick={() => push('lease')} style={{ borderColor: '#22c55e40', color: '#22c55e' }}>git push --force-with-lease</Button>
      <Button size="sm" variant="ghost" onClick={() => setResult(null)}>Reset</Button>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git push') { push('normal'); return `To github.com/user/repo.git\n ! [rejected] main -> main (non-fast-forward)`; }
        if (raw === 'git push --force' || raw === 'git push -f') { push('force'); return `To github.com/user/repo.git\n + abc1234...def5678 main -> main (forced update)`; }
        if (raw === 'git push --force-with-lease') { push('lease'); return result === null ? `Checking remote state...` : ''; }
        return `try: git push, git push --force, git push --force-with-lease`;
      }}
      quickCommands={[
        { label: 'git push', command: 'git push' },
        { label: '--force', command: 'git push --force' },
        { label: '--force-with-lease', command: 'git push --force-with-lease' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={remotesQuizzes['push-and-force']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        {/* Two pane diagram */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {(['local', 'remote'] as const).map(side => (
            <div key={side} className="rounded-xl p-4" style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)' }}>
              <div className="text-xs font-mono mb-3" style={{ color: side === 'local' ? ACCENT : '#71717a' }}>
                {side === 'local' ? '🖥 Local (after rebase)' : '☁ Remote (origin/main)'}
              </div>
              {COMMITS[side].map((c, i) => (
                <div key={i} className="flex items-center gap-2 mb-1.5">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ background: side === 'local' ? ACCENT : '#71717a' }} />
                  <span className="text-xs font-mono" style={{ color: side === 'local' ? 'var(--text-secondary)' : 'var(--text-muted)' }}>{c}</span>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Result */}
        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="rounded-xl p-4 text-sm font-mono"
              style={{ background: `${STATUS[result].color}12`, border: `1px solid ${STATUS[result].color}40`, color: STATUS[result].color }}>
              {STATUS[result].msg}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </VisualizationShell>
  );
}
