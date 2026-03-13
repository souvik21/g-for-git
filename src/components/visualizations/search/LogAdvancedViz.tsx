'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { CommitDAG } from '@/components/git/CommitDAG';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { searchQuizzes } from '@/data/quizzes/search';
import type { GitCommit, GitBranch } from '@/types';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'log-advanced')!;
const ACCENT = '#14b8a6';
const h = () => generateHash();
const mk = (id: string, msg: string, author: string, pids: string[], keyword?: string): GitCommit & { keyword?: string } => ({
  id, hash: h(), shortHash: h().slice(0,7), message: msg, author, timestamp: new Date(Date.now() - Math.random() * 86400000 * 30).toISOString(), parentIds: pids, keyword,
});

const ALL_COMMITS = [
  mk('c1','Initial commit','Alice',[]),
  mk('c2','Add auth system','Bob',['c1'],'auth'),
  mk('c3','Fix login bug','Alice',['c2'],'auth'),
  mk('c4','Add payment module','Charlie',['c3'],'payment'),
  mk('c5','Refactor database layer','Bob',['c4']),
  mk('c6','Add payment webhooks','Charlie',['c5'],'payment'),
  mk('c7','Security: hash passwords','Alice',['c6'],'auth'),
  mk('c8','Add unit tests','Bob',['c7']),
];

interface Filters { author: string; since: string; keyword: string }

export default function LogAdvancedViz() {
  const [filters, setFilters] = useState<Filters>({ author: '', since: '', keyword: '' });

  const filtered = useMemo(() => {
    return ALL_COMMITS.filter(c => {
      if (filters.author && !c.author.toLowerCase().includes(filters.author.toLowerCase())) return false;
      if (filters.keyword && !(c as any).keyword?.includes(filters.keyword.toLowerCase()) && !c.message.toLowerCase().includes(filters.keyword.toLowerCase())) return false;
      return true;
    });
  }, [filters]);

  const branches: GitBranch[] = [{ name: 'main', commitId: filtered[filtered.length - 1]?.id ?? 'c8', color: ACCENT }];

  const buildCmd = () => {
    let cmd = 'git log';
    if (filters.author) cmd += ` --author="${filters.author}"`;
    if (filters.since) cmd += ` --since="${filters.since}"`;
    if (filters.keyword) cmd += ` -S "${filters.keyword}"`;
    return cmd;
  };

  const FilterInput = ({ label, field }: { label: string; field: keyof Filters }) => (
    <div className="flex items-center gap-2">
      <span className="text-[10px] font-mono text-[var(--text-muted)] w-20 shrink-0">{label}</span>
      <input value={filters[field]} onChange={e => setFilters(f => ({ ...f, [field]: e.target.value }))}
        placeholder={label}
        className="flex-1 px-2 py-1.5 rounded text-xs font-mono outline-none"
        style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)' }} />
      {filters[field] && <button onClick={() => setFilters(f => ({ ...f, [field]: '' }))} className="text-xs text-[var(--text-muted)] cursor-pointer">✕</button>}
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        const author = raw.match(/--author="?([^"]+)"?/);
        const keyword = raw.match(/-S "?([^"]+)"?/);
        if (author) setFilters(f => ({ ...f, author: author[1] }));
        if (keyword) setFilters(f => ({ ...f, keyword: keyword[1] }));
        if (raw === 'git log') { setFilters({ author: '', since: '', keyword: '' }); return 'Showing all commits...'; }
        return `Filtered: ${filtered.length} commits\n${filtered.map(c => `${c.shortHash} ${c.message}`).join('\n')}`;
      }}
      quickCommands={[
        { label: '--author=Alice', command: 'git log --author="Alice"' },
        { label: '-S "auth"', command: 'git log -S "auth"' },
        { label: 'git log', command: 'git log' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={searchQuizzes['log-advanced']} terminalPanel={terminalPanel}
      guiControls={
        <div className="flex flex-col gap-2">
          <FilterInput label="--author" field="author" />
          <FilterInput label="-S keyword" field="keyword" />
          <div className="text-xs font-mono px-2 py-1.5 rounded" style={{ background: 'var(--surface-hover)', color: ACCENT }}>
            $ {buildCmd()}
          </div>
        </div>
      }>
      <div className="p-6">
        <div className="mb-2 text-xs font-mono" style={{ color: ACCENT }}>
          {filtered.length} / {ALL_COMMITS.length} commits match
        </div>
        <CommitDAG state={{ commits: filtered, branches: filtered.length > 0 ? branches : [], head: 'main', headIsDetached: false }} accent={ACCENT} />
      </div>
    </VisualizationShell>
  );
}
