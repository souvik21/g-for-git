'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { delay } from '@/lib/utils';
import { searchQuizzes } from '@/data/quizzes/search';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'bisect-auto')!;
const ACCENT = '#14b8a6';

const FIRST_BAD = 5; // 0-indexed

interface Commit { id: number; hash: string; msg: string; state: 'unknown' | 'good' | 'bad' | 'first-bad' | 'testing' }

const makeCommits = (): Commit[] => Array.from({ length: 8 }, (_, i) => ({
  id: i,
  hash: generateHash().slice(0, 7),
  msg: ['init', 'add routing', 'add auth', 'add tests', 'refactor', 'update deps (BUGGY)', 'add feature', 'hotfix'][i],
  state: 'unknown' as const,
}));

export default function BisectAutoViz() {
  const [commits, setCommits] = useState<Commit[]>(makeCommits());
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  const addLog = (msg: string) => setLog(prev => [...prev, msg]);

  const runBisect = async () => {
    setRunning(true);
    setDone(false);
    setLog([]);
    const cs = makeCommits();
    setCommits(cs.map((c, i) => ({ ...c, state: i === 0 ? 'good' : i === 7 ? 'bad' : 'unknown' })));
    addLog('$ git bisect start');
    addLog('$ git bisect good c0  (known good)');
    addLog('$ git bisect bad  c7  (known bad)');
    await delay(600);

    let lo = 0, hi = 7;
    while (lo + 1 < hi) {
      const mid = Math.floor((lo + hi) / 2);
      addLog(`\nTesting: [${mid}] ${cs[mid].msg}...`);
      setCommits(prev => prev.map((c, i) => ({ ...c, state: i < lo ? 'good' : i > hi ? 'bad' : i === mid ? 'testing' : c.state })));
      await delay(900);

      const isGood = mid < FIRST_BAD;
      addLog(`→ ./test.sh exits ${isGood ? '0 (pass)' : '1 (fail)'}`);
      addLog(`→ ${isGood ? 'git bisect good' : 'git bisect bad'}`);

      if (isGood) { lo = mid; } else { hi = mid; }
      setCommits(prev => prev.map((c, i) => ({ ...c, state: i < lo ? 'good' : i > hi ? 'bad' : i === lo ? 'good' : i === hi ? 'bad' : 'unknown' })));
      await delay(400);
    }

    addLog(`\n🎯 First bad commit: [${hi}] "${cs[hi].msg}"`);
    setCommits(prev => prev.map((c, i) => ({ ...c, state: i < hi ? 'good' : i === hi ? 'first-bad' : 'bad' })));
    setRunning(false);
    setDone(true);
  };

  const reset = () => { setCommits(makeCommits()); setLog([]); setDone(false); };

  const STATE_COLORS: Record<Commit['state'], string> = {
    unknown: '#27272a', good: '#22c55e', bad: '#ef4444', testing: ACCENT, 'first-bad': '#ec4899',
  };

  const guiControls = (
    <div className="flex gap-2">
      <Button variant="primary" accent={ACCENT} onClick={runBisect} disabled={running} className="text-white">
        {running ? 'Running...' : 'git bisect run ./test.sh'}
      </Button>
      <Button variant="ghost" onClick={reset} disabled={running}>Reset</Button>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git bisect run ./test.sh' || raw.startsWith('git bisect run')) { runBisect(); return 'Running automated bisect...'; }
        if (raw === 'git bisect reset') { reset(); return 'We are back to HEAD.'; }
        return `try: git bisect run ./test.sh`;
      }}
      quickCommands={[{ label: 'git bisect run ./test.sh', command: 'git bisect run ./test.sh' }]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={searchQuizzes['bisect-auto']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Timeline */}
          <div>
            <div className="text-xs font-mono mb-3 text-[var(--text-muted)]">Commit history</div>
            <div className="flex gap-2 flex-wrap">
              {commits.map(c => (
                <motion.div key={c.id} animate={{ scale: c.state === 'testing' ? 1.15 : 1 }}
                  className="flex flex-col items-center gap-1">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-mono border-2"
                    style={{ background: `${STATE_COLORS[c.state]}20`, borderColor: STATE_COLORS[c.state], color: STATE_COLORS[c.state] }}>
                    {c.id}
                  </div>
                  <div className="text-[8px] font-mono text-center max-w-[36px] truncate text-[var(--text-muted)]">
                    {c.state === 'testing' ? 'TEST' : c.state !== 'unknown' ? c.state.replace('-', ' ') : ''}
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="flex gap-3 mt-3 text-[9px] font-mono flex-wrap">
              {(Object.entries(STATE_COLORS) as [Commit['state'], string][]).map(([s, col]) => (
                <span key={s} className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ background: col }} />{s}</span>
              ))}
            </div>
          </div>

          {/* Script log */}
          <div className="rounded-xl overflow-hidden" style={{ background: '#0d1117', border: '1px solid #30363d' }}>
            <div className="px-3 py-1.5 text-[10px] font-mono border-b" style={{ borderColor: '#30363d', color: ACCENT }}>bisect run log</div>
            <div className="p-3 font-mono text-[10px] max-h-48 overflow-y-auto space-y-0.5">
              {log.map((l, i) => (
                <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  style={{ color: l.startsWith('→') ? (l.includes('exit 0') ? '#22c55e' : '#ef4444') : l.startsWith('🎯') ? '#ec4899' : '#71717a' }}>
                  {l}
                </motion.div>
              ))}
              {log.length === 0 && <div className="text-[var(--text-muted)]">Press "git bisect run" to start</div>}
            </div>
          </div>
        </div>
      </div>
    </VisualizationShell>
  );
}
