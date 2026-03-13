'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { rebaseQuizzes } from '@/data/quizzes/rebase';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'bisect')!;
const ACCENT = '#f97316';

interface BisectCommit { id: string; hash: string; msg: string; state: 'unknown' | 'good' | 'bad' | 'testing' | 'first-bad' }

const INITIAL_COMMITS: BisectCommit[] = Array.from({ length: 8 }, (_, i) => ({
  id: `c${i + 1}`,
  hash: generateHash().slice(0, 7),
  msg: `commit ${i + 1}: ${['init', 'add auth', 'add routing', 'add cache', 'update deps', 'add feature X', 'refactor', 'hotfix'][i]}`,
  state: 'unknown' as const,
}));
// c6 is the first bad commit
const FIRST_BAD = 6;

export default function BisectViz() {
  const [commits, setCommits] = useState<BisectCommit[]>(INITIAL_COMMITS.map(c => ({ ...c })));
  const [started, setStarted] = useState(false);
  const [lo, setLo] = useState(0);  // good index
  const [hi, setHi] = useState(7);  // bad index
  const [testing, setTesting] = useState<number | null>(null);
  const [found, setFound] = useState(false);
  const [steps, setSteps] = useState(0);

  const start = () => {
    setStarted(true);
    const mid = Math.floor((0 + 7) / 2);
    setTesting(mid);
    setCommits(prev => prev.map((c, i) => ({
      ...c,
      state: i === 0 ? 'good' : i === 7 ? 'bad' : i === mid ? 'testing' : 'unknown',
    })));
    setLo(0); setHi(7); setSteps(1);
  };

  const markGood = () => {
    if (testing === null) return;
    const newLo = testing;
    const mid = Math.floor((newLo + hi) / 2);
    if (newLo + 1 >= hi) { finish(hi); return; }
    setLo(newLo);
    setTesting(mid);
    setCommits(prev => prev.map((c, i) => ({
      ...c,
      state: i < newLo ? 'good' : i === newLo ? 'good' : i > hi ? 'bad' : i === mid ? 'testing' : 'unknown',
    })));
    setSteps(s => s + 1);
  };

  const markBad = () => {
    if (testing === null) return;
    const newHi = testing;
    const mid = Math.floor((lo + newHi) / 2);
    if (lo + 1 >= newHi) { finish(newHi); return; }
    setHi(newHi);
    setTesting(mid);
    setCommits(prev => prev.map((c, i) => ({
      ...c,
      state: i < lo ? 'good' : i === lo ? 'good' : i > newHi ? 'bad' : i === newHi ? 'bad' : i === mid ? 'testing' : 'unknown',
    })));
    setSteps(s => s + 1);
  };

  const finish = (idx: number) => {
    setFound(true);
    setTesting(null);
    setCommits(prev => prev.map((c, i) => ({
      ...c,
      state: i < idx ? 'good' : i === idx ? 'first-bad' : 'bad',
    })));
  };

  const reset = () => {
    setCommits(INITIAL_COMMITS.map(c => ({ ...c })));
    setStarted(false); setFound(false); setTesting(null);
    setLo(0); setHi(7); setSteps(0);
  };

  const STATE_COLORS: Record<BisectCommit['state'], string> = {
    unknown: '#27272a', good: '#22c55e', bad: '#ef4444', testing: ACCENT, 'first-bad': '#ec4899',
  };

  const testingCommit = testing !== null ? commits[testing] : null;

  const guiControls = (
    <div className="flex flex-wrap gap-2 items-center">
      {!started && <Button variant="primary" accent={ACCENT} onClick={start} className="text-white">git bisect start</Button>}
      {started && !found && <>
        <Button variant="primary" accent="#22c55e" onClick={markGood} className="text-black">Mark Good ✓</Button>
        <Button variant="danger" onClick={markBad}>Mark Bad ✗</Button>
      </>}
      {(started || found) && <Button variant="ghost" onClick={reset}>Reset</Button>}
      <span className="text-xs font-mono text-[var(--text-muted)]">Steps: {steps}</span>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git bisect start') { start(); return `Status: bisecting...\nTesting: ${commits[Math.floor(7/2)].hash}`; }
        if (raw === 'git bisect good') { markGood(); return testingCommit ? `Bisecting: ${Math.ceil(Math.log2(hi - lo))} revision left` : ''; }
        if (raw === 'git bisect bad') { markBad(); return testingCommit ? `Bisecting: ${Math.ceil(Math.log2(hi - lo))} revision left` : ''; }
        if (raw === 'git bisect reset') { reset(); return `We are back to HEAD.`; }
        return `Bisect commands: git bisect start, git bisect good, git bisect bad, git bisect reset`;
      }}
      quickCommands={[
        { label: 'git bisect start', command: 'git bisect start' },
        { label: 'git bisect good', command: 'git bisect good' },
        { label: 'git bisect bad', command: 'git bisect bad' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={rebaseQuizzes['bisect']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        {testingCommit && !found && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="mb-4 px-4 py-2 rounded-lg text-xs font-mono"
            style={{ background: `${ACCENT}15`, border: `1px solid ${ACCENT}40`, color: ACCENT }}>
            Testing: {testingCommit.hash} — "{testingCommit.msg}" — is this commit good or bad?
          </motion.div>
        )}
        {found && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="mb-4 px-4 py-2 rounded-lg text-xs font-mono"
            style={{ background: 'rgba(236,72,153,0.1)', border: '1px solid rgba(236,72,153,0.4)', color: '#ec4899' }}>
            🎯 First bad commit found in {steps} steps: {commits[FIRST_BAD - 1].msg}
          </motion.div>
        )}

        {/* Commit timeline */}
        <div className="flex items-end gap-2 overflow-x-auto pb-4">
          {commits.map((c, i) => (
            <motion.div key={c.id} layout className="flex flex-col items-center gap-2 shrink-0">
              <div className="text-[9px] font-mono text-[var(--text-muted)] text-center max-w-[60px] truncate">{c.msg.split(':')[0]}</div>
              <motion.div
                animate={{ scale: c.state === 'testing' ? 1.2 : 1 }}
                className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-mono border-2"
                style={{ background: `${STATE_COLORS[c.state]}20`, borderColor: STATE_COLORS[c.state], color: STATE_COLORS[c.state] }}>
                {i + 1}
              </motion.div>
              <div className="text-[9px] font-mono" style={{ color: STATE_COLORS[c.state] }}>
                {c.state === 'testing' ? 'TEST' : c.state === 'first-bad' ? 'BAD!' : c.state !== 'unknown' ? c.state : ''}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="flex gap-3 text-[10px] font-mono mt-2">
          {Object.entries(STATE_COLORS).map(([s, col]) => (
            <span key={s} className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ background: col }} />{s}</span>
          ))}
        </div>
      </div>
    </VisualizationShell>
  );
}
