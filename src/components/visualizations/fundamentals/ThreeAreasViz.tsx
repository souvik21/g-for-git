'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash, shortHash, parseTerminalCommand } from '@/lib/utils';
import { fundamentalsQuizzes } from '@/data/quizzes/fundamentals';
import type { GitCommit } from '@/types';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'three-areas')!;
const ACCENT = '#22c55e';

interface WorkingFile {
  id: string;
  name: string;
  status: 'modified' | 'added' | 'deleted';
}

const INITIAL_FILES: WorkingFile[] = [
  { id: 'f1', name: 'README.md', status: 'modified' },
  { id: 'f2', name: 'src/index.ts', status: 'added' },
  { id: 'f3', name: 'package.json', status: 'modified' },
];

const STATUS_COLOR: Record<string, string> = {
  modified: '#f59e0b',
  added: '#22c55e',
  deleted: '#ef4444',
};

const STATUS_LABEL: Record<string, string> = {
  modified: 'M',
  added: 'A',
  deleted: 'D',
};

function FileChip({ file, dim = false }: { file: WorkingFile; dim?: boolean }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.85, y: 8 }}
      animate={{ opacity: dim ? 0.35 : 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.85, y: -8 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono"
      style={{
        background: 'var(--surface-hover)',
        border: `1px solid ${STATUS_COLOR[file.status]}30`,
      }}
    >
      <span className="w-3 font-bold shrink-0" style={{ color: STATUS_COLOR[file.status] }}>
        {STATUS_LABEL[file.status]}
      </span>
      <span className="text-[var(--text-secondary)] truncate">{file.name}</span>
    </motion.div>
  );
}

function ZoneHeader({ label, color, subtitle }: { label: string; color: string; subtitle: string }) {
  return (
    <div className="mb-3">
      <div className="text-xs font-mono font-semibold" style={{ color }}>{label}</div>
      <div className="text-[10px] font-mono text-[var(--text-muted)]">{subtitle}</div>
    </div>
  );
}

export default function ThreeAreasViz() {
  const [workingFiles, setWorkingFiles] = useState<WorkingFile[]>(INITIAL_FILES);
  const [stagedFiles, setStagedFiles] = useState<WorkingFile[]>([]);
  const [commits, setCommits] = useState<GitCommit[]>([]);
  const [message, setMessage] = useState('Initial commit');
  const [lastAction, setLastAction] = useState<string | null>(null);

  const stageAll = () => {
    if (workingFiles.length === 0) return;
    setStagedFiles(prev => {
      const existing = new Set(prev.map(f => f.id));
      return [...prev, ...workingFiles.filter(f => !existing.has(f.id))];
    });
    setWorkingFiles([]);
    setLastAction('git add .');
  };

  const stageFile = (file: WorkingFile) => {
    setWorkingFiles(prev => prev.filter(f => f.id !== file.id));
    setStagedFiles(prev => {
      if (prev.find(f => f.id === file.id)) return prev;
      return [...prev, file];
    });
    setLastAction(`git add ${file.name}`);
  };

  const commit = () => {
    if (stagedFiles.length === 0) return;
    const hash = generateHash();
    const newCommit: GitCommit = {
      id: hash,
      hash,
      shortHash: shortHash(hash),
      message: message || 'Update files',
      author: 'You',
      timestamp: new Date().toISOString(),
      parentIds: commits.length > 0 ? [commits[commits.length - 1].id] : [],
    };
    setCommits(prev => [...prev, newCommit]);
    setStagedFiles([]);
    setLastAction(`git commit -m "${newCommit.message}"`);
  };

  const restore = () => {
    setWorkingFiles(INITIAL_FILES);
    setStagedFiles([]);
    setLastAction('git restore .');
  };

  const handleCommand = async (raw: string): Promise<string> => {
    const { args, flags } = parseTerminalCommand(raw);
    const trimmed = raw.trim();

    if (trimmed === 'git add .' || trimmed === 'git add -A') {
      if (workingFiles.length === 0) return 'nothing to add, working tree is clean';
      stageAll();
      return '';
    }

    if (trimmed.startsWith('git add ')) {
      const fileName = args.slice(2).join(' ');
      const file = workingFiles.find(f => f.name === fileName || f.name.endsWith(fileName));
      if (!file) return `error: pathspec '${fileName}' did not match any files`;
      stageFile(file);
      return '';
    }

    if (trimmed.startsWith('git commit')) {
      const msg = (flags['m'] as string) || message;
      if (stagedFiles.length === 0) return 'On branch main\nnothing to commit, working tree clean';
      const hash = generateHash();
      const newCommit: GitCommit = {
        id: hash,
        hash,
        shortHash: shortHash(hash),
        message: msg,
        author: 'You',
        timestamp: new Date().toISOString(),
        parentIds: commits.length > 0 ? [commits[commits.length - 1].id] : [],
      };
      setCommits(prev => [...prev, newCommit]);
      setStagedFiles([]);
      setLastAction(`git commit -m "${msg}"`);
      return `[main ${shortHash(hash)}] ${msg}\n ${stagedFiles.length} file(s) changed`;
    }

    if (trimmed === 'git status') {
      const lines: string[] = ['On branch main'];
      if (stagedFiles.length > 0) {
        lines.push('\nChanges to be committed:');
        stagedFiles.forEach(f => lines.push(`  ${f.status === 'added' ? 'new file' : f.status}:   ${f.name}`));
      }
      if (workingFiles.length > 0) {
        lines.push('\nChanges not staged for commit:');
        workingFiles.forEach(f => lines.push(`  ${f.status}:   ${f.name}`));
      }
      if (stagedFiles.length === 0 && workingFiles.length === 0) {
        lines.push('\nnothing to commit, working tree clean');
      }
      return lines.join('\n');
    }

    if (trimmed === 'git restore .' || trimmed === 'git restore --staged .') {
      restore();
      return '';
    }

    return `git: '${trimmed.replace('git ', '')}' — try git add, git commit, git status, or git restore`;
  };

  const guiControls = (
    <div className="rounded-xl p-4 space-y-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="primary"
          size="sm"
          accent={ACCENT}
          onClick={stageAll}
          disabled={workingFiles.length === 0}
        >
          git add .
        </Button>
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <input
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder='Commit message…'
            className="flex-1 bg-transparent border rounded-md px-3 py-1.5 text-xs font-mono outline-none"
            style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
          />
          <Button
            variant="secondary"
            size="sm"
            accent={ACCENT}
            onClick={commit}
            disabled={stagedFiles.length === 0}
          >
            git commit
          </Button>
        </div>
        <Button variant="ghost" size="sm" onClick={restore}>
          git restore
        </Button>
      </div>
      {lastAction && (
        <motion.div
          key={lastAction}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[10px] font-mono px-2 py-1 rounded"
          style={{ background: `${ACCENT}15`, color: ACCENT }}
        >
          $ {lastAction}
        </motion.div>
      )}
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={handleCommand}
      quickCommands={[
        { label: 'git add .', command: 'git add .' },
        { label: 'git commit -m "update"', command: 'git commit -m "update"' },
        { label: 'git status', command: 'git status' },
        { label: 'git restore .', command: 'git restore .' },
      ]}
    />
  );

  return (
    <VisualizationShell
      viz={VIZ_META}
      quiz={fundamentalsQuizzes['three-areas']}
      guiControls={guiControls}
      terminalPanel={terminalPanel}
    >
      {/* Three-zone canvas */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-0 relative" style={{ minHeight: 360 }}>
        {/* Working Tree */}
        <div
          className="rounded-l-xl md:rounded-r-none rounded-xl md:rounded-l-xl p-4 flex flex-col"
          style={{ background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.2)' }}
        >
          <ZoneHeader
            label="Working Tree"
            color="#f59e0b"
            subtitle="./ (your files on disk)"
          />
          <div className="flex flex-col gap-1.5 flex-1 min-h-[120px]">
            <AnimatePresence>
              {workingFiles.map(f => (
                <FileChip key={f.id} file={f} />
              ))}
            </AnimatePresence>
            {workingFiles.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex items-center justify-center text-[10px] font-mono text-[var(--text-muted)]"
              >
                clean
              </motion.div>
            )}
          </div>
        </div>

        {/* Arrow WT → Index */}
        <div className="hidden md:flex absolute left-1/3 top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 flex-col items-center gap-1 pointer-events-none">
          <motion.div
            animate={{ x: [0, 5, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="text-[10px] font-mono whitespace-nowrap"
            style={{ color: ACCENT }}
          >
            git add →
          </motion.div>
        </div>

        {/* Index / Staging Area */}
        <div
          className="p-4 flex flex-col border-y md:border-y-0 md:border-x"
          style={{ background: `${ACCENT}08`, borderColor: `${ACCENT}25` }}
        >
          <ZoneHeader
            label="Index (Staging Area)"
            color={ACCENT}
            subtitle=".git/index"
          />
          <div className="flex flex-col gap-1.5 flex-1 min-h-[120px]">
            <AnimatePresence>
              {stagedFiles.map(f => (
                <FileChip key={f.id} file={{ ...f, status: 'added' }} />
              ))}
            </AnimatePresence>
            {stagedFiles.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex items-center justify-center text-[10px] font-mono text-[var(--text-muted)]"
              >
                nothing staged
              </motion.div>
            )}
          </div>
        </div>

        {/* Arrow Index → Repo */}
        <div className="hidden md:flex absolute left-2/3 top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 flex-col items-center gap-1 pointer-events-none">
          <motion.div
            animate={{ x: [0, 5, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
            className="text-[10px] font-mono whitespace-nowrap"
            style={{ color: '#a855f7' }}
          >
            git commit →
          </motion.div>
        </div>

        {/* Repository */}
        <div
          className="rounded-r-xl md:rounded-l-none rounded-xl md:rounded-r-xl p-4 flex flex-col"
          style={{ background: 'rgba(168,85,247,0.05)', border: '1px solid rgba(168,85,247,0.2)' }}
        >
          <ZoneHeader
            label="Repository"
            color="#a855f7"
            subtitle=".git/objects/"
          />
          <div className="flex flex-col gap-1.5 flex-1 min-h-[120px] overflow-y-auto">
            <AnimatePresence>
              {[...commits].reverse().map(c => (
                <motion.div
                  key={c.id}
                  layout
                  initial={{ opacity: 0, scale: 0.85, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono"
                  style={{ background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.2)' }}
                >
                  <span className="shrink-0 text-[10px]" style={{ color: '#a855f7' }}>●</span>
                  <span className="font-bold" style={{ color: '#a855f7' }}>{c.shortHash}</span>
                  <span className="truncate text-[var(--text-muted)]">{c.message}</span>
                </motion.div>
              ))}
            </AnimatePresence>
            {commits.length === 0 && (
              <div className="flex-1 flex items-center justify-center text-[10px] font-mono text-[var(--text-muted)]">
                no commits yet
              </div>
            )}
          </div>
        </div>
      </div>
    </VisualizationShell>
  );
}
