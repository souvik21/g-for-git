'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { searchQuizzes } from '@/data/quizzes/search';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'git-blame')!;
const ACCENT = '#14b8a6';

interface BlameLine { no: number; hash: string; author: string; date: string; content: string }

const BLAME_LINES: BlameLine[] = [
  { no: 1, hash: generateHash().slice(0,7), author: 'Alice', date: '2024-01-15', content: 'import express from "express"' },
  { no: 2, hash: generateHash().slice(0,7), author: 'Bob', date: '2024-02-03', content: 'import { authenticate } from "./auth"' },
  { no: 3, hash: generateHash().slice(0,7), author: 'Alice', date: '2024-01-15', content: '' },
  { no: 4, hash: generateHash().slice(0,7), author: 'Charlie', date: '2024-03-10', content: 'const app = express()' },
  { no: 5, hash: generateHash().slice(0,7), author: 'Bob', date: '2024-02-03', content: 'app.use(authenticate)' },
  { no: 6, hash: generateHash().slice(0,7), author: 'Alice', date: '2024-04-01', content: '' },
  { no: 7, hash: generateHash().slice(0,7), author: 'Charlie', date: '2024-03-10', content: 'app.get("/users", async (req, res) => {' },
  { no: 8, hash: generateHash().slice(0,7), author: 'Alice', date: '2024-04-01', content: '  const users = await User.findAll()' },
  { no: 9, hash: generateHash().slice(0,7), author: 'Alice', date: '2024-04-01', content: '  res.json(users)' },
  { no: 10, hash: generateHash().slice(0,7), author: 'Charlie', date: '2024-03-10', content: '})' },
];

const AUTHOR_COLORS: Record<string, string> = {
  Alice: '#22c55e', Bob: '#3b82f6', Charlie: '#a855f7',
};

export default function GitBlameViz() {
  const [selected, setSelected] = useState<BlameLine | null>(null);
  const [range, setRange] = useState<[number, number] | null>(null);
  const [rangeInput, setRangeInput] = useState('5,10');

  const applyRange = () => {
    const parts = rangeInput.split(',').map(s => parseInt(s.trim()));
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      setRange([parts[0], parts[1]]);
    }
  };

  const visibleLines = range
    ? BLAME_LINES.filter(l => l.no >= range[0] && l.no <= range[1])
    : BLAME_LINES;

  const guiControls = (
    <div className="flex gap-2 flex-wrap">
      <div className="flex gap-1 items-center">
        <span className="text-xs font-mono text-[var(--text-muted)]">-L</span>
        <input value={rangeInput} onChange={e => setRangeInput(e.target.value)}
          className="px-2 py-1 rounded text-xs font-mono outline-none w-16"
          style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)', color: ACCENT }} />
        <Button size="sm" variant="primary" accent={ACCENT} onClick={applyRange} className="text-white">Apply Range</Button>
        <Button size="sm" variant="ghost" onClick={() => setRange(null)}>Clear</Button>
      </div>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git blame src/server.js') return visibleLines.map(l => `${l.hash} (${l.author.padEnd(8)} ${l.date}) ${l.no.toString().padStart(2)} | ${l.content}`).join('\n');
        const rangeMatch = raw.match(/git blame -L (\d+),(\d+)/);
        if (rangeMatch) { setRange([+rangeMatch[1], +rangeMatch[2]]); return `Showing lines ${rangeMatch[1]}-${rangeMatch[2]}`; }
        return `try: git blame src/server.js, git blame -L 5,10 src/server.js`;
      }}
      quickCommands={[
        { label: 'git blame file.js', command: 'git blame src/server.js' },
        { label: 'git blame -L 5,10', command: 'git blame -L 5,10 src/server.js' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={searchQuizzes['git-blame']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
            <div className="px-3 py-2 text-xs font-mono border-b" style={{ background: '#161b22', borderColor: '#30363d', color: ACCENT }}>
              git blame src/server.js {range ? `-L ${range[0]},${range[1]}` : ''}
            </div>
            {visibleLines.map(line => (
              <button key={line.no} onClick={() => setSelected(selected?.no === line.no ? null : line)}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-mono text-left cursor-pointer transition-colors hover:bg-[var(--surface-hover)]"
                style={{ background: selected?.no === line.no ? `${ACCENT}10` : 'transparent', borderBottom: '1px solid #1a1a1a' }}>
                <span className="w-4 text-right text-[var(--text-muted)] shrink-0">{line.no}</span>
                <span className="shrink-0" style={{ color: AUTHOR_COLORS[line.author] ?? ACCENT }}>{line.hash}</span>
                <span className="shrink-0 w-14 text-[10px] text-[var(--text-muted)]">{line.author}</span>
                <span className="flex-1 text-[var(--text-secondary)]">{line.content || '\u00A0'}</span>
              </button>
            ))}
          </div>

          <AnimatePresence>
            {selected && (
              <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                className="rounded-xl p-4" style={{ background: 'var(--surface)', border: `1px solid ${ACCENT}40` }}>
                <div className="text-xs font-mono mb-3" style={{ color: ACCENT }}>Commit {selected.hash}</div>
                <div className="space-y-1.5 text-xs font-mono">
                  <div><span style={{ color: ACCENT }}>author</span> <span className="text-[var(--text-secondary)]">{selected.author}</span></div>
                  <div><span style={{ color: ACCENT }}>date</span>   <span className="text-[var(--text-secondary)]">{selected.date}</span></div>
                  <div className="mt-2 text-[var(--text-muted)]">Line {selected.no}:</div>
                  <div className="text-[var(--text-primary)]">{selected.content || '(blank)'}</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </VisualizationShell>
  );
}
