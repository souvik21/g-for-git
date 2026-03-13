'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { undoingQuizzes } from '@/data/quizzes/undoing';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'restore-unstage')!;
const ACCENT = '#f59e0b';

interface FileCard { id: string; name: string; zone: 'working' | 'staged' }

const INITIAL: FileCard[] = [
  { id: 'a', name: 'src/api.ts', zone: 'staged' },
  { id: 'b', name: 'src/utils.ts', zone: 'working' },
  { id: 'c', name: 'README.md', zone: 'staged' },
];

export default function RestoreUnstageViz() {
  const [files, setFiles] = useState<FileCard[]>(INITIAL);

  const unstage = (id: string) => setFiles(f => f.map(x => x.id === id ? { ...x, zone: 'working' } : x));
  const restore = (id: string) => setFiles(f => f.filter(x => x.id !== id));
  const reset = () => setFiles(INITIAL);

  const staged = files.filter(f => f.zone === 'staged');
  const working = files.filter(f => f.zone === 'working');

  const FileBtn = ({ file, onAction, label, color }: { file: FileCard; onAction: () => void; label: string; color: string }) => (
    <motion.div layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9, y: -10 }}
      className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono"
      style={{ background: 'var(--surface-hover)', border: `1px solid ${color}30` }}>
      <span className="flex-1 text-[var(--text-secondary)]">{file.name}</span>
      <button onClick={onAction} className="px-2 py-0.5 rounded text-[10px] cursor-pointer" style={{ background: `${color}20`, color }}>{label}</button>
    </motion.div>
  );

  const guiControls = (
    <div className="flex gap-2">
      <Button size="sm" variant="ghost" onClick={reset}>Reset</Button>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        const unstageMatch = raw.match(/git restore --staged (.+)/);
        if (unstageMatch) {
          const name = unstageMatch[1];
          const f = files.find(x => x.name.includes(name) || name === '.');
          if (f || name === '.') { if (name === '.') setFiles(f => f.map(x => ({ ...x, zone: 'working' }))); else if (f) unstage(f.id); return `Unstaged: ${name}`; }
        }
        const restoreMatch = raw.match(/git restore (?!--staged)(.+)/);
        if (restoreMatch) {
          const name = restoreMatch[1];
          const f = files.find(x => x.name.includes(name));
          if (f) { restore(f.id); return `Restored ${name} to HEAD state.`; }
        }
        if (raw === 'git restore --staged .') { setFiles(f => f.map(x => ({ ...x, zone: 'working' }))); return `Unstaged all files.`; }
        return `try: git restore --staged <file>, git restore <file>`;
      }}
      quickCommands={[
        { label: 'git restore --staged .', command: 'git restore --staged .' },
        { label: 'git restore src/api.ts', command: 'git restore src/api.ts' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={undoingQuizzes['restore-unstage']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl p-4" style={{ background: 'var(--surface)', border: `1px solid ${ACCENT}30` }}>
            <div className="text-xs font-mono mb-3" style={{ color: ACCENT }}>Index (Staged)</div>
            <div className="flex flex-col gap-1.5 min-h-[80px]">
              <AnimatePresence>
                {staged.map(f => <FileBtn key={f.id} file={f} onAction={() => unstage(f.id)} label="git restore --staged" color={ACCENT} />)}
              </AnimatePresence>
              {staged.length === 0 && <div className="text-[10px] font-mono text-[var(--text-muted)] text-center py-4">nothing staged</div>}
            </div>
          </div>
          <div className="rounded-xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="text-xs font-mono mb-3 text-[var(--text-muted)]">Working Tree</div>
            <div className="flex flex-col gap-1.5 min-h-[80px]">
              <AnimatePresence>
                {working.map(f => <FileBtn key={f.id} file={f} onAction={() => restore(f.id)} label="git restore" color="#ef4444" />)}
              </AnimatePresence>
              {working.length === 0 && <div className="text-[10px] font-mono text-[var(--text-muted)] text-center py-4">clean</div>}
            </div>
          </div>
        </div>
        <div className="mt-3 text-[10px] font-mono text-[var(--text-muted)]">
          git restore --staged → moves from Index to Working Tree  ·  git restore → discards working tree changes
        </div>
      </div>
    </VisualizationShell>
  );
}
