'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { internalsQuizzes } from '@/data/quizzes/internals';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'plumbing-commands')!;
const ACCENT = '#06b6d4';

type Step = 0 | 1 | 2 | 3 | 4;

const blobSha = generateHash();
const treeSha = generateHash();
const commitSha = generateHash();

const STEPS: { step: Step; cmd: string; output: string; desc: string; color: string }[] = [
  { step: 1, cmd: 'git hash-object -w README.md', output: blobSha, desc: 'Creates a blob object from file contents and stores it in .git/objects/', color: '#22c55e' },
  { step: 2, cmd: 'git write-tree', output: treeSha, desc: 'Converts the current index into a tree object', color: '#3b82f6' },
  { step: 3, cmd: `git commit-tree ${treeSha.slice(0,10)} -m "Manual commit"`, output: commitSha, desc: 'Creates a commit object pointing to the tree', color: ACCENT },
  { step: 4, cmd: `git update-ref refs/heads/main ${commitSha.slice(0,10)}`, output: '', desc: 'Updates the main branch pointer to our new commit', color: '#ec4899' },
];

export default function PlumbingCommandsViz() {
  const [step, setStep] = useState<Step>(0);

  const guiControls = (
    <div className="flex gap-2">
      {step < 4 && <Button variant="primary" accent={ACCENT} onClick={() => setStep(s => (s + 1) as Step)} className="text-white">
        Run Step {step + 1} →
      </Button>}
      {step > 0 && <Button variant="ghost" onClick={() => setStep(0)}>Reset</Button>}
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw.includes('hash-object')) { setStep(1); return blobSha; }
        if (raw === 'git write-tree') { setStep(2); return treeSha; }
        if (raw.includes('commit-tree')) { setStep(3); return commitSha; }
        if (raw.includes('update-ref')) { setStep(4); return '(branch pointer updated)'; }
        return STEPS[step]?.cmd ? `Next: ${STEPS[step].cmd}` : 'All plumbing steps complete!';
      }}
      quickCommands={step < 4 ? [{ label: STEPS[step].cmd.split(' ').slice(0, 2).join(' '), command: STEPS[step].cmd }] : []}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={internalsQuizzes['plumbing-commands']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        <div className="text-xs font-mono text-[var(--text-muted)] mb-4">
          Porcelain = user-friendly commands (git add, git commit). Plumbing = the underlying machinery.
        </div>
        <div className="space-y-3">
          {STEPS.map(s => (
            <motion.div key={s.step}
              animate={{ opacity: step >= s.step ? 1 : 0.3 }}
              className="rounded-xl overflow-hidden"
              style={{ border: `1px solid ${step >= s.step ? s.color + '40' : 'var(--border)'}` }}>
              <div className="px-4 py-3 flex items-start gap-3">
                <div className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-xs font-mono"
                  style={{ background: step >= s.step ? `${s.color}20` : 'var(--surface)', border: `1px solid ${step >= s.step ? s.color : 'var(--border)'}`, color: step >= s.step ? s.color : 'var(--text-muted)' }}>
                  {s.step}
                </div>
                <div className="flex-1">
                  <div className="text-xs font-mono mb-1" style={{ color: step >= s.step ? s.color : 'var(--text-muted)' }}>
                    $ {s.cmd}
                  </div>
                  {step >= s.step && s.output && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="text-[10px] font-mono text-[var(--text-muted)] mb-1 break-all">
                      {s.output.slice(0, 40)}
                    </motion.div>
                  )}
                  <div className="text-[10px] text-[var(--text-muted)]">{s.desc}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        <AnimatePresence>
          {step >= 4 && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="mt-4 px-4 py-3 rounded-xl text-xs font-mono"
              style={{ background: `${ACCENT}10`, border: `1px solid ${ACCENT}40`, color: ACCENT }}>
              ✓ You just manually created a commit! That's all git commit does under the hood.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </VisualizationShell>
  );
}
