'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { internalsQuizzes } from '@/data/quizzes/internals';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'object-model')!;
const ACCENT = '#06b6d4';

type Step = 0 | 1 | 2 | 3 | 4;

const blobHash = generateHash().slice(0, 40);
const treeHash = generateHash().slice(0, 40);
const commitHash = generateHash().slice(0, 40);
const tagHash = generateHash().slice(0, 40);

const NODE_STYLES = {
  blob:   { shape: 'rounded-full',   color: '#22c55e',   label: 'blob',   desc: 'Stores file content' },
  tree:   { shape: 'rounded-lg',     color: '#3b82f6',   label: 'tree',   desc: 'Lists blobs + other trees (directory)' },
  commit: { shape: 'rounded-xl',     color: ACCENT,      label: 'commit', desc: 'Points to tree + parent commit(s)' },
  tag:    { shape: 'rounded-[50%_50%_50%_50%/60%_60%_40%_40%]', color: '#ec4899', label: 'tag', desc: 'Annotated tag object' },
};

export default function ObjectModelViz() {
  const [step, setStep] = useState<Step>(0);

  const guiControls = (
    <div className="flex gap-2">
      {step < 4 && <Button variant="primary" accent={ACCENT} onClick={() => setStep(s => (s + 1) as Step)} className="text-white">Next Step →</Button>}
      {step > 0 && <Button variant="ghost" onClick={() => setStep(0)}>Reset</Button>}
    </div>
  );

  const STEPS = [
    { label: 'Create file (git hash-object)', cmd: 'git hash-object -w README.md' },
    { label: 'Stage file (git add)', cmd: 'git add README.md' },
    { label: 'Commit (git commit)', cmd: 'git commit -m "init"' },
    { label: 'Tag (git tag -a)', cmd: 'git tag -a v1.0 -m "release"' },
  ];

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw.includes('hash-object')) { setStep(1); return `${blobHash}\n(blob object created in .git/objects/)`; }
        if (raw === 'git add README.md') { setStep(2); return `(tree updated in index)`; }
        if (raw.startsWith('git commit')) { setStep(3); return `[main ${commitHash.slice(0,7)}] init`; }
        if (raw.startsWith('git tag -a')) { setStep(4); return `(tag object created: ${tagHash.slice(0,7)})`; }
        if (raw.startsWith('git cat-file')) return `(object content shown here)`;
        return STEPS[step] ? `Next: ${STEPS[step].cmd}` : 'All 4 object types created!';
      }}
      quickCommands={step < 4 ? [{ label: STEPS[step]?.cmd.split(' ')[1] ?? '', command: STEPS[step]?.cmd ?? '' }] : []}
    />
  );

  const objects = [
    { type: 'blob', hash: blobHash, show: step >= 1, content: `"Hello, World!\n"` },
    { type: 'tree', hash: treeHash, show: step >= 2, content: `100644 blob ${blobHash.slice(0,10)} README.md` },
    { type: 'commit', hash: commitHash, show: step >= 3, content: `tree ${treeHash.slice(0,10)}\nauthor Dev\n\ninit` },
    { type: 'tag', hash: tagHash, show: step >= 4, content: `object ${commitHash.slice(0,10)}\ntag v1.0\nrelease` },
  ] as const;

  return (
    <VisualizationShell viz={VIZ_META} quiz={internalsQuizzes['object-model']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        {step === 0 && (
          <div className="text-center py-8 text-xs font-mono text-[var(--text-muted)]">
            Git stores everything as 4 object types. Click "Next Step" to create each one.
          </div>
        )}
        <div className="flex flex-wrap gap-4 items-start">
          {objects.map((obj, i) => {
            const style = NODE_STYLES[obj.type];
            return (
              <AnimatePresence key={obj.type}>
                {obj.show && (
                  <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className="flex flex-col gap-2">
                    <div className="text-[10px] font-mono text-center" style={{ color: style.color }}>{style.label}</div>
                    <div className="w-20 h-20 flex items-center justify-center text-xs font-mono font-bold"
                      style={{ background: `${style.color}20`, border: `2px solid ${style.color}`, borderRadius: style.shape === 'rounded-full' ? '50%' : '12px', color: style.color, boxShadow: `0 0 12px ${style.color}30` }}>
                      {obj.hash.slice(0, 7)}
                    </div>
                    <div className="max-w-[90px] rounded p-1.5 text-[9px] font-mono" style={{ background: 'var(--surface-hover)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                      {obj.content}
                    </div>
                    <div className="text-[9px] font-mono text-center max-w-[90px] text-[var(--text-muted)]">{style.desc}</div>
                    {i < objects.filter(o => o.show).length - 1 && (
                      <div className="text-[10px] text-center" style={{ color: ACCENT }}>↓ referenced by</div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            );
          })}
        </div>
      </div>
    </VisualizationShell>
  );
}
