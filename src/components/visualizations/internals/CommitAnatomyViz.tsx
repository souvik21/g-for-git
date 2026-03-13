'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { internalsQuizzes } from '@/data/quizzes/internals';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'commit-anatomy')!;
const ACCENT = '#06b6d4';

const COMMITS = [
  { hash: generateHash(), tree: generateHash(), parent: null, author: 'Alice <alice@example.com>', committer: 'Bob <bob@example.com>', msg: 'feat: add login', ts: '1706000000 +0000' },
  { hash: generateHash(), tree: generateHash(), parent: generateHash(), author: 'Alice <alice@example.com>', committer: 'Alice <alice@example.com>', msg: 'Initial commit', ts: '1705900000 +0000' },
];

interface Field { key: string; value: string; desc: string; color: string }

export default function CommitAnatomyViz() {
  const [selected, setSelected] = useState(0);
  const [highlighted, setHighlighted] = useState<string | null>(null);

  const commit = COMMITS[selected];

  const fields: Field[] = [
    { key: 'tree', value: commit.tree.slice(0, 40), desc: 'Pointer to root tree object — snapshot of all files at this commit', color: '#22c55e' },
    { key: 'parent', value: commit.parent ? commit.parent.slice(0, 40) : '(none — initial commit)', desc: 'SHA of parent commit. Merge commits have two parents.', color: '#a855f7' },
    { key: 'author', value: `${commit.author} ${commit.ts}`, desc: 'Who wrote the code + when they wrote it', color: ACCENT },
    { key: 'committer', value: `${commit.committer} ${commit.ts}`, desc: 'Who applied the commit (can differ from author in patches/rebases)', color: '#3b82f6' },
    { key: 'message', value: commit.msg, desc: 'The commit message you write. Subject line + optional body.', color: '#f59e0b' },
  ];

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git cat-file -p HEAD' || raw.startsWith('git cat-file -p')) {
          return fields.map(f => `${f.key.padEnd(12)} ${f.value}`).join('\n');
        }
        if (raw === 'git log -1 --format="%T %P %ae"') return `${commit.tree.slice(0,10)} ${commit.parent?.slice(0,10) ?? ''} ${commit.author.split('<')[1].replace('>','')}`;
        return `try: git cat-file -p HEAD`;
      }}
      quickCommands={[{ label: 'git cat-file -p HEAD', command: 'git cat-file -p HEAD' }]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={internalsQuizzes['commit-anatomy']} terminalPanel={terminalPanel}>
      <div className="p-6">
        <div className="flex gap-2 mb-4">
          {COMMITS.map((c, i) => (
            <button key={i} onClick={() => { setSelected(i); setHighlighted(null); }}
              className="px-3 py-1.5 rounded text-xs font-mono cursor-pointer"
              style={{ background: selected === i ? `${ACCENT}20` : 'var(--surface)', border: `1px solid ${selected === i ? ACCENT : 'var(--border)'}`, color: selected === i ? ACCENT : 'var(--text-muted)' }}>
              {c.hash.slice(0, 7)} — {c.msg}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Commit object */}
          <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${ACCENT}40` }}>
            <div className="px-4 py-2 text-xs font-mono" style={{ background: `${ACCENT}10`, color: ACCENT }}>
              commit {commit.hash.slice(0, 40)}
            </div>
            {fields.map(f => (
              <button key={f.key} onClick={() => setHighlighted(highlighted === f.key ? null : f.key)}
                className="w-full flex gap-3 px-4 py-2.5 text-xs font-mono text-left cursor-pointer transition-colors hover:bg-[var(--surface-hover)]"
                style={{ background: highlighted === f.key ? `${f.color}08` : 'transparent', borderBottom: '1px solid var(--border)' }}>
                <span className="w-20 shrink-0 font-bold" style={{ color: f.color }}>{f.key}</span>
                <span className="flex-1 truncate text-[var(--text-muted)]">{f.value.slice(0, 40)}{f.value.length > 40 ? '...' : ''}</span>
              </button>
            ))}
          </div>

          {/* Field explanation */}
          <div>
            <AnimatePresence mode="wait">
              {highlighted ? (
                <motion.div key={highlighted} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="rounded-xl p-4"
                  style={{ background: `${fields.find(f => f.key === highlighted)?.color ?? ACCENT}10`, border: `1px solid ${fields.find(f => f.key === highlighted)?.color ?? ACCENT}40` }}>
                  {(() => {
                    const f = fields.find(x => x.key === highlighted)!;
                    return <>
                      <div className="text-sm font-mono font-bold mb-2" style={{ color: f.color }}>{f.key}</div>
                      <div className="text-xs font-mono leading-relaxed text-[var(--text-secondary)]">{f.value}</div>
                      <div className="mt-3 text-xs text-[var(--text-muted)] leading-relaxed">{f.desc}</div>
                    </>;
                  })()}
                </motion.div>
              ) : (
                <motion.div key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="rounded-xl p-4 text-xs font-mono text-[var(--text-muted)]"
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  Click any field to learn what it means
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </VisualizationShell>
  );
}
