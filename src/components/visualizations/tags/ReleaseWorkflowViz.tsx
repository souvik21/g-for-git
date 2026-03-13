'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { tagsQuizzes } from '@/data/quizzes/tags';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'release-workflow')!;
const ACCENT = '#ec4899';

interface TagEntry { version: string; commitIdx: number; pushed: boolean }

const COMMITS = [
  { idx: 0, msg: 'Initial commit' },
  { idx: 1, msg: 'Add auth module' },
  { idx: 2, msg: 'Bug fixes + tests' },
  { idx: 3, msg: 'Performance improvements' },
  { idx: 4, msg: 'New dashboard feature' },
  { idx: 5, msg: 'Security patch' },
];

export default function ReleaseWorkflowViz() {
  const [tags, setTags] = useState<TagEntry[]>([
    { version: 'v1.0.0', commitIdx: 1, pushed: false },
  ]);
  const [newVersion, setNewVersion] = useState('v1.1.0');
  const [selectedCommit, setSelectedCommit] = useState(3);

  const addTag = () => {
    if (!newVersion.match(/^v\d+\.\d+\.\d+$/)) return;
    if (tags.find(t => t.version === newVersion)) return;
    setTags(prev => [...prev, { version: newVersion, commitIdx: selectedCommit, pushed: false }]);
    setNewVersion('');
  };

  const pushTags = () => setTags(prev => prev.map(t => ({ ...t, pushed: true })));
  const deleteTag = (v: string) => setTags(prev => prev.filter(t => t.version !== v));

  const guiControls = (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2 flex-wrap">
        <select value={selectedCommit} onChange={e => setSelectedCommit(+e.target.value)}
          className="px-2 py-1.5 rounded-lg text-xs font-mono outline-none cursor-pointer"
          style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
          {COMMITS.map(c => <option key={c.idx} value={c.idx}>C{c.idx + 1}: {c.msg.slice(0, 20)}</option>)}
        </select>
        <input value={newVersion} onChange={e => setNewVersion(e.target.value)} placeholder="v1.1.0"
          className="px-2 py-1.5 rounded-lg text-xs font-mono outline-none w-24"
          style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)', color: ACCENT }} />
        <Button size="sm" variant="primary" accent={ACCENT} onClick={addTag} disabled={!newVersion} className="text-white">git tag {newVersion}</Button>
        <Button size="sm" variant="secondary" accent={ACCENT} onClick={pushTags}>git push --tags</Button>
      </div>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw.startsWith('git tag v')) {
          const v = raw.split(' ')[1];
          if (v) { setNewVersion(v); addTag(); return `Tag '${v}' created.`; }
        }
        if (raw === 'git push --tags' || raw === 'git push origin --tags') { pushTags(); return `Pushed all tags to origin.`; }
        if (raw === 'git tag') return tags.map(t => t.version).join('\n') || '(no tags)';
        if (raw.startsWith('git tag -d')) { const v = raw.split(' ')[2]; if (v) { deleteTag(v); return `Deleted tag '${v}'.`; } }
        return `try: git tag v1.1.0, git push --tags, git tag, git tag -d v1.0.0`;
      }}
      quickCommands={[
        { label: 'git tag', command: 'git tag' },
        { label: 'git push --tags', command: 'git push --tags' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={tagsQuizzes['release-workflow']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        {/* Timeline */}
        <div className="flex items-start gap-3 overflow-x-auto pb-2 mb-4">
          {COMMITS.map(c => {
            const commitTags = tags.filter(t => t.commitIdx === c.idx);
            return (
              <div key={c.idx} onClick={() => setSelectedCommit(c.idx)}
                className="flex flex-col items-center gap-2 shrink-0 cursor-pointer group">
                <div className="flex flex-col gap-1">
                  <AnimatePresence>
                    {commitTags.map(t => (
                      <motion.div key={t.version} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono"
                        style={{ background: `${ACCENT}20`, border: `1px solid ${ACCENT}50`, color: ACCENT }}>
                        🏷 {t.version}
                        {t.pushed && <span className="text-[8px]">☁</span>}
                        <button onClick={e => { e.stopPropagation(); deleteTag(t.version); }} className="opacity-50 hover:opacity-100 ml-0.5">✕</button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <motion.div
                  animate={{ scale: selectedCommit === c.idx ? 1.15 : 1 }}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-mono border-2"
                  style={{ background: selectedCommit === c.idx ? `${ACCENT}20` : 'var(--surface)', borderColor: selectedCommit === c.idx ? ACCENT : 'var(--border)', color: selectedCommit === c.idx ? ACCENT : 'var(--text-muted)' }}>
                  C{c.idx + 1}
                </motion.div>
                <div className="text-[9px] font-mono text-center text-[var(--text-muted)] max-w-[60px]">{c.msg.slice(0, 12)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </VisualizationShell>
  );
}
