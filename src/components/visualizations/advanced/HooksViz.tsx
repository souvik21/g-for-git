'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { advancedQuizzes } from '@/data/quizzes/advanced';
import { delay } from '@/lib/utils';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'hooks')!;
const ACCENT = '#ef4444';

type HookResult = 'idle' | 'running' | 'pass' | 'fail';

interface Hook {
  name: string;
  trigger: string;
  desc: string;
  color: string;
}

const COMMIT_HOOKS: Hook[] = [
  { name: 'pre-commit', trigger: 'git commit', desc: 'Run linter/tests before commit is created. Exit 1 to abort.', color: '#f59e0b' },
  { name: 'commit-msg', trigger: 'after editor', desc: 'Validate commit message format. Exit 1 to abort.', color: '#3b82f6' },
  { name: 'post-commit', trigger: 'after commit', desc: 'Notification, CI trigger. Cannot abort — commit is done.', color: '#22c55e' },
];

const PUSH_HOOKS: Hook[] = [
  { name: 'pre-push', trigger: 'git push', desc: 'Run full test suite before push. Exit 1 to prevent push.', color: '#a855f7' },
];

export default function HooksViz() {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<Record<string, HookResult>>({});
  const [preCommitFails, setPreCommitFails] = useState(false);
  const [commitMsgFails, setCommitMsgFails] = useState(false);
  const [prePushFails, setPrePushFails] = useState(false);
  const [operation, setOperation] = useState<'commit' | 'push' | null>(null);

  const runHooks = async (op: 'commit' | 'push') => {
    if (running) return;
    setRunning(true);
    setOperation(op);
    setResults({});

    const hooks = op === 'commit' ? COMMIT_HOOKS : PUSH_HOOKS;

    for (const hook of hooks) {
      setResults(r => ({ ...r, [hook.name]: 'running' }));
      await delay(800);

      const fails = hook.name === 'pre-commit' ? preCommitFails
        : hook.name === 'commit-msg' ? commitMsgFails
        : hook.name === 'pre-push' ? prePushFails : false;

      if (fails) {
        setResults(r => ({ ...r, [hook.name]: 'fail' }));
        setRunning(false);
        return;
      }
      setResults(r => ({ ...r, [hook.name]: 'pass' }));
    }
    setRunning(false);
  };

  const allHooks = [...COMMIT_HOOKS, ...PUSH_HOOKS];

  const guiControls = (
    <div className="flex gap-2 flex-wrap">
      <Button size="sm" variant="primary" accent={ACCENT} onClick={() => runHooks('commit')} disabled={running} className="text-white">
        Run git commit
      </Button>
      <Button size="sm" variant="secondary" accent="#a855f7" onClick={() => runHooks('push')} disabled={running}>
        Run git push
      </Button>
      <Button size="sm" variant="ghost" onClick={() => { setResults({}); setOperation(null); }}>Reset</Button>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git commit -m "feat: add login"') { runHooks('commit'); return `[Running hooks...]`; }
        if (raw === 'git push') { runHooks('push'); return `[Running pre-push hook...]`; }
        if (raw.startsWith('ls .git/hooks')) return `applypatch-msg\ncommit-msg\npost-commit\npre-commit\npre-push\npre-rebase\nprepare-commit-msg`;
        if (raw.includes('cat .git/hooks/pre-commit')) return `#!/bin/sh\nnpm run lint\nnpm test\nexit $?`;
        return `try: git commit -m "feat: add login", git push, ls .git/hooks`;
      }}
      quickCommands={[
        { label: 'git commit', command: 'git commit -m "feat: add login"' },
        { label: 'git push', command: 'git push' },
        { label: 'ls .git/hooks', command: 'ls .git/hooks' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={advancedQuizzes['hooks']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6 space-y-4">
        {/* Fail toggles */}
        <div className="flex gap-3 flex-wrap">
          <div className="text-xs font-mono text-[var(--text-muted)]">Simulate failures:</div>
          {[
            { label: 'pre-commit fails', state: preCommitFails, set: setPreCommitFails },
            { label: 'commit-msg fails', state: commitMsgFails, set: setCommitMsgFails },
            { label: 'pre-push fails', state: prePushFails, set: setPrePushFails },
          ].map(({ label, state, set }) => (
            <button key={label} onClick={() => set(s => !s)}
              className="text-[10px] font-mono px-2 py-1 rounded cursor-pointer"
              style={{ background: state ? 'rgba(239,68,68,0.15)' : 'var(--surface)', border: `1px solid ${state ? '#ef4444' : 'var(--border)'}`, color: state ? '#ef4444' : 'var(--text-muted)' }}>
              {state ? '✓ ' : ''}{label}
            </button>
          ))}
        </div>

        {/* Hook pipeline */}
        <div className="space-y-2">
          <div className="text-xs font-mono text-[var(--text-muted)] mb-3">
            {operation ? `Running: git ${operation}` : 'Hook lifecycle — click Run to animate'}
          </div>
          {allHooks.map((hook, i) => {
            const result = results[hook.name] ?? 'idle';
            const isActive = operation === 'push' ? hook.name === 'pre-push' : hook.name !== 'pre-push';
            return (
              <motion.div key={hook.name}
                animate={{ opacity: !operation || isActive ? 1 : 0.3 }}
                className="rounded-xl overflow-hidden"
                style={{ border: `1px solid ${result === 'pass' ? '#22c55e' : result === 'fail' ? '#ef4444' : result === 'running' ? hook.color : 'var(--border)'}40` }}>
                <div className="px-4 py-3 flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-xs"
                    style={{
                      background: result === 'pass' ? '#22c55e20' : result === 'fail' ? '#ef444420' : result === 'running' ? `${hook.color}20` : 'var(--surface)',
                      border: `1px solid ${result === 'pass' ? '#22c55e' : result === 'fail' ? '#ef4444' : result === 'running' ? hook.color : 'var(--border)'}`,
                    }}>
                    {result === 'running' && <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }} className="w-2 h-2 border border-current border-t-transparent rounded-full" style={{ borderColor: hook.color }} />}
                    {result === 'pass' && <span style={{ color: '#22c55e' }}>✓</span>}
                    {result === 'fail' && <span style={{ color: '#ef4444' }}>✗</span>}
                    {result === 'idle' && <span className="text-[9px]" style={{ color: hook.color }}>{i + 1}</span>}
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-mono font-bold" style={{ color: hook.color }}>{hook.name}</div>
                    <div className="text-[10px] text-[var(--text-muted)] mt-0.5">{hook.trigger} → {hook.desc}</div>
                  </div>
                  {result === 'fail' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="text-[10px] font-mono px-2 py-0.5 rounded"
                      style={{ background: '#ef444415', color: '#ef4444', border: '1px solid #ef444430' }}>
                      ABORTED
                    </motion.div>
                  )}
                  {result === 'pass' && hook.name === 'post-commit' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="text-[10px] font-mono px-2 py-0.5 rounded"
                      style={{ background: '#22c55e15', color: '#22c55e', border: '1px solid #22c55e30' }}>
                      Commit created!
                    </motion.div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </VisualizationShell>
  );
}
