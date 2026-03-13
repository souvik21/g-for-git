'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { advancedQuizzes } from '@/data/quizzes/advanced';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'sparse-checkout')!;
const ACCENT = '#ef4444';

interface FileNode {
  path: string;
  type: 'dir' | 'file';
  pkg: string;
  depth: number;
}

const ALL_FILES: FileNode[] = [
  { path: 'packages/', type: 'dir', pkg: 'root', depth: 0 },
  { path: 'packages/web/', type: 'dir', pkg: 'web', depth: 1 },
  { path: 'packages/web/src/', type: 'dir', pkg: 'web', depth: 2 },
  { path: 'packages/web/src/App.tsx', type: 'file', pkg: 'web', depth: 3 },
  { path: 'packages/web/package.json', type: 'file', pkg: 'web', depth: 2 },
  { path: 'packages/api/', type: 'dir', pkg: 'api', depth: 1 },
  { path: 'packages/api/src/', type: 'dir', pkg: 'api', depth: 2 },
  { path: 'packages/api/src/server.ts', type: 'file', pkg: 'api', depth: 3 },
  { path: 'packages/api/package.json', type: 'file', pkg: 'api', depth: 2 },
  { path: 'packages/mobile/', type: 'dir', pkg: 'mobile', depth: 1 },
  { path: 'packages/mobile/ios/', type: 'dir', pkg: 'mobile', depth: 2 },
  { path: 'packages/mobile/android/', type: 'dir', pkg: 'mobile', depth: 2 },
  { path: 'packages/mobile/App.tsx', type: 'file', pkg: 'mobile', depth: 3 },
  { path: 'tools/', type: 'dir', pkg: 'tools', depth: 0 },
  { path: 'tools/build.sh', type: 'file', pkg: 'tools', depth: 1 },
  { path: 'tools/deploy.sh', type: 'file', pkg: 'tools', depth: 1 },
];

type Filter = 'all' | 'web' | 'api' | 'shallow';

export default function SparseCheckoutViz() {
  const [filter, setFilter] = useState<Filter>('all');
  const [depth, setDepth] = useState<number>(1);

  const isVisible = (f: FileNode) => {
    if (filter === 'all') return true;
    if (filter === 'shallow') return f.depth <= depth - 1;
    return f.pkg === filter || f.pkg === 'root' || f.pkg === 'tools';
  };

  const visible = ALL_FILES.filter(isVisible);
  const hidden = ALL_FILES.filter(f => !isVisible(f));

  const guiControls = (
    <div className="flex gap-2 flex-wrap">
      <Button size="sm" variant={filter === 'all' ? 'primary' : 'secondary'} accent={ACCENT} onClick={() => setFilter('all')} className={filter === 'all' ? 'text-white' : ''}>Full clone</Button>
      <Button size="sm" variant={filter === 'web' ? 'primary' : 'secondary'} accent="#3b82f6" onClick={() => setFilter('web')} className={filter === 'web' ? 'text-white' : ''}>sparse: packages/web</Button>
      <Button size="sm" variant={filter === 'api' ? 'primary' : 'secondary'} accent="#22c55e" onClick={() => setFilter('api')} className={filter === 'api' ? 'text-white' : ''}>sparse: packages/api</Button>
      <Button size="sm" variant={filter === 'shallow' ? 'primary' : 'secondary'} accent="#f59e0b" onClick={() => setFilter('shallow')} className={filter === 'shallow' ? 'text-white' : ''}>--depth {depth}</Button>
      {filter === 'shallow' && (
        <div className="flex items-center gap-1">
          <button onClick={() => setDepth(d => Math.max(1, d - 1))} className="w-6 h-6 rounded text-xs" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>-</button>
          <span className="text-xs font-mono w-4 text-center" style={{ color: '#f59e0b' }}>{depth}</span>
          <button onClick={() => setDepth(d => Math.min(4, d + 1))} className="w-6 h-6 rounded text-xs" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>+</button>
        </div>
      )}
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw.includes('sparse-checkout set packages/web')) { setFilter('web'); return `Updating files: 100% (5/5), done.`; }
        if (raw.includes('sparse-checkout set packages/api')) { setFilter('api'); return `Updating files: 100% (5/5), done.`; }
        if (raw.includes('--depth')) { setFilter('shallow'); return `remote: Counting objects: done.\nResolving deltas: done.\nShallow clone with depth ${depth}.`; }
        if (raw === 'git sparse-checkout list') return filter === 'web' ? 'packages/web\ntools' : filter === 'api' ? 'packages/api\ntools' : '(full checkout)';
        if (raw === 'git sparse-checkout disable') { setFilter('all'); return `Reinitialized existing Git repository`; }
        return `try: git sparse-checkout set packages/web, git sparse-checkout list`;
      }}
      quickCommands={[
        { label: 'sparse-checkout set', command: 'git sparse-checkout set packages/web' },
        { label: 'sparse-checkout list', command: 'git sparse-checkout list' },
        { label: 'disable sparse', command: 'git sparse-checkout disable' },
      ]}
    />
  );

  const accentForFilter = filter === 'web' ? '#3b82f6' : filter === 'api' ? '#22c55e' : filter === 'shallow' ? '#f59e0b' : ACCENT;

  return (
    <VisualizationShell viz={VIZ_META} quiz={advancedQuizzes['sparse-checkout']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6 space-y-4">
        {/* Stats */}
        <div className="flex gap-4 flex-wrap">
          <div className="text-xs font-mono">
            <span className="text-[var(--text-muted)]">Materialized: </span>
            <span style={{ color: '#22c55e' }}>{visible.filter(f => f.type === 'file').length} files</span>
          </div>
          <div className="text-xs font-mono">
            <span className="text-[var(--text-muted)]">Skipped: </span>
            <span style={{ color: ACCENT }}>{hidden.filter(f => f.type === 'file').length} files</span>
          </div>
          <div className="text-xs font-mono">
            <span className="text-[var(--text-muted)]">Savings: </span>
            <span style={{ color: accentForFilter }}>
              {Math.round((hidden.filter(f => f.type === 'file').length / ALL_FILES.filter(f => f.type === 'file').length) * 100)}%
            </span>
          </div>
        </div>

        {/* File tree */}
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
          <div className="px-3 py-2 text-[10px] font-mono text-[var(--text-muted)] border-b" style={{ borderColor: 'var(--border)', background: 'var(--surface-hover)' }}>
            Working directory
          </div>
          <div className="divide-y divide-[var(--border)]">
            <AnimatePresence mode="popLayout">
              {ALL_FILES.map(f => {
                const vis = isVisible(f);
                return (
                  <motion.div key={f.path} layout
                    animate={{ opacity: vis ? 1 : 0.2, background: vis ? 'transparent' : 'var(--surface)' }}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-mono"
                    style={{ paddingLeft: `${12 + f.depth * 16}px` }}>
                    <span>{f.type === 'dir' ? '📁' : '📄'}</span>
                    <span style={{ color: vis ? (f.pkg === filter ? accentForFilter : 'var(--text-secondary)') : 'var(--text-muted)' }}>
                      {f.path.split('/').filter(Boolean).pop()}{f.type === 'dir' ? '/' : ''}
                    </span>
                    {!vis && <span className="text-[9px] text-[var(--text-muted)] ml-auto">not materialized</span>}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {filter !== 'all' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-xs font-mono px-3 py-2 rounded-lg"
            style={{ background: `${accentForFilter}10`, border: `1px solid ${accentForFilter}30`, color: accentForFilter }}>
            {filter === 'shallow'
              ? `Shallow clone (--depth ${depth}): only the last ${depth} commit(s) fetched. Graft point at boundary.`
              : `Sparse checkout: only packages/${filter}/ is materialized locally. Other paths exist in the object store but not on disk.`}
          </motion.div>
        )}
      </div>
    </VisualizationShell>
  );
}
