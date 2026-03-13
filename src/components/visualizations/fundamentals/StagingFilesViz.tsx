'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { fundamentalsQuizzes } from '@/data/quizzes/fundamentals';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'staging-files')!;
const ACCENT = '#22c55e';

interface Hunk {
  id: number;
  header: string;
  lines: string[];
  state: 'pending' | 'accepted' | 'rejected';
}

const INITIAL_HUNKS: Hunk[] = [
  { id: 1, header: '@@ -1,4 +1,6 @@', lines: [' const app = express()', '+app.use(cors())', '+app.use(helmet())', ' app.listen(3000)'], state: 'pending' },
  { id: 2, header: '@@ -12,3 +14,5 @@', lines: [' router.get("/users", getUsers)', '+router.post("/users", createUser)', '+router.delete("/users/:id", deleteUser)', ' module.exports = router'], state: 'pending' },
  { id: 3, header: '@@ -20,4 +24,3 @@', lines: [' function getUsers() {', '-  return db.query("SELECT * FROM users")', '+  return db.users.findAll()', ' }'], state: 'pending' },
];

function HunkCard({ hunk, onAccept, onReject }: { hunk: Hunk; onAccept: () => void; onReject: () => void }) {
  const borderColor = hunk.state === 'accepted' ? ACCENT : hunk.state === 'rejected' ? '#71717a' : '#27272a';
  const opacity = hunk.state === 'rejected' ? 0.4 : 1;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity, y: 0 }}
      className="rounded-lg overflow-hidden"
      style={{ border: `1px solid ${borderColor}` }}
    >
      <div className="px-3 py-1.5 text-xs font-mono flex items-center justify-between" style={{ background: 'rgba(59,130,246,0.08)', color: '#3b82f6' }}>
        <span>{hunk.header}</span>
        {hunk.state === 'accepted' && <span style={{ color: ACCENT }}>✓ staged</span>}
        {hunk.state === 'rejected' && <span style={{ color: '#71717a' }}>✗ skipped</span>}
      </div>
      <div className="font-mono text-xs">
        {hunk.lines.map((line, i) => (
          <div key={i} className="px-3 py-0.5"
            style={{
              background: line.startsWith('+') ? 'rgba(34,197,94,0.08)' : line.startsWith('-') ? 'rgba(239,68,68,0.08)' : 'transparent',
              color: line.startsWith('+') ? '#22c55e' : line.startsWith('-') ? '#ef4444' : 'var(--text-secondary)',
            }}>
            {line}
          </div>
        ))}
      </div>
      {hunk.state === 'pending' && (
        <div className="flex gap-2 p-2" style={{ borderTop: '1px solid var(--border)' }}>
          <Button size="sm" variant="primary" accent={ACCENT} onClick={onAccept} className="flex-1 text-black">y — stage</Button>
          <Button size="sm" variant="ghost" onClick={onReject} className="flex-1">n — skip</Button>
        </div>
      )}
    </motion.div>
  );
}

export default function StagingFilesViz() {
  const [hunks, setHunks] = useState<Hunk[]>(INITIAL_HUNKS);

  const accept = (id: number) => setHunks(h => h.map(x => x.id === id ? { ...x, state: 'accepted' } : x));
  const reject = (id: number) => setHunks(h => h.map(x => x.id === id ? { ...x, state: 'rejected' } : x));
  const reset = () => setHunks(INITIAL_HUNKS.map(h => ({ ...h, state: 'pending' })));
  const stageAll = () => setHunks(h => h.map(x => ({ ...x, state: 'accepted' })));

  const acceptedCount = hunks.filter(h => h.state === 'accepted').length;

  const guiControls = (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="primary" accent={ACCENT} onClick={stageAll} className="text-black">Stage All Hunks</Button>
      <Button size="sm" variant="ghost" onClick={reset}>Reset</Button>
      <span className="ml-auto text-xs font-mono self-center" style={{ color: ACCENT }}>
        {acceptedCount}/{hunks.length} hunks staged
      </span>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git add -p' || raw === 'git add --patch') return 'Use the hunk controls above to stage individual hunks.';
        if (raw === 'git add .') { stageAll(); return 'All changes staged.'; }
        if (raw === 'git reset HEAD' || raw === 'git restore --staged .') { reset(); return 'Unstaged all changes.'; }
        if (raw === 'git diff --staged') return acceptedCount > 0 ? `+++ ${acceptedCount} hunk(s) staged` : 'No changes staged.';
        return `git: '${raw.split(' ').slice(1).join(' ')}' — try: git add -p, git add .`;
      }}
      quickCommands={[
        { label: 'git add -p', command: 'git add -p' },
        { label: 'git add .', command: 'git add .' },
        { label: 'git reset HEAD', command: 'git reset HEAD' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={fundamentalsQuizzes['staging-files']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="text-sm font-mono" style={{ color: ACCENT }}>git add -p src/server.js</div>
          <div className="text-xs font-mono text-[var(--text-muted)]">— stage individual hunks</div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          {hunks.map(hunk => (
            <HunkCard key={hunk.id} hunk={hunk} onAccept={() => accept(hunk.id)} onReject={() => reject(hunk.id)} />
          ))}
        </div>

        {/* Staged summary */}
        <AnimatePresence>
          {acceptedCount > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-lg p-3 text-xs font-mono"
              style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.25)', color: ACCENT }}
            >
              ✓ {acceptedCount} hunk{acceptedCount > 1 ? 's' : ''} staged — ready to <span style={{ color: '#3b82f6' }}>git commit</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </VisualizationShell>
  );
}
