'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { DiffView } from '@/components/git/DiffView';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { fundamentalsQuizzes } from '@/data/quizzes/fundamentals';
import type { DiffHunk } from '@/types';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'git-diff')!;
const ACCENT = '#22c55e';

type Panel = 'working-vs-index' | 'index-vs-head' | 'working-vs-head';

const DIFFS: Record<Panel, { title: string; cmd: string; hunks: DiffHunk[] }> = {
  'working-vs-index': {
    title: 'Working Tree vs Index (git diff)',
    cmd: 'git diff',
    hunks: [{
      header: '@@ -3,6 +3,9 @@ function login()',
      lines: [
        { type: 'context', content: '  const user = await findUser(email)', newLineNo: 3 },
        { type: 'remove', content: '  if (!user) throw new Error("Not found")', oldLineNo: 4 },
        { type: 'add', content: '  if (!user) return res.status(404).json({ error: "User not found" })', newLineNo: 4 },
        { type: 'add', content: '  if (!user.active) return res.status(403).json({ error: "Account disabled" })', newLineNo: 5 },
        { type: 'context', content: '  const token = signToken(user)', newLineNo: 6 },
      ],
    }],
  },
  'index-vs-head': {
    title: 'Index vs HEAD (git diff --staged)',
    cmd: 'git diff --staged',
    hunks: [{
      header: '@@ -1,5 +1,7 @@',
      lines: [
        { type: 'context', content: 'import express from "express"', newLineNo: 1 },
        { type: 'add', content: 'import cors from "cors"', newLineNo: 2 },
        { type: 'add', content: 'import helmet from "helmet"', newLineNo: 3 },
        { type: 'context', content: 'const app = express()', newLineNo: 4 },
      ],
    }],
  },
  'working-vs-head': {
    title: 'Working Tree vs HEAD (git diff HEAD)',
    cmd: 'git diff HEAD',
    hunks: [
      {
        header: '@@ -1,5 +1,7 @@',
        lines: [
          { type: 'context', content: 'import express from "express"', newLineNo: 1 },
          { type: 'add', content: 'import cors from "cors"', newLineNo: 2 },
          { type: 'add', content: 'import helmet from "helmet"', newLineNo: 3 },
          { type: 'context', content: 'const app = express()', newLineNo: 4 },
        ],
      },
      {
        header: '@@ -3,6 +5,9 @@ function login()',
        lines: [
          { type: 'context', content: '  const user = await findUser(email)', newLineNo: 5 },
          { type: 'remove', content: '  if (!user) throw new Error("Not found")', oldLineNo: 4 },
          { type: 'add', content: '  if (!user) return res.status(404).json({ error: "User not found" })', newLineNo: 6 },
          { type: 'context', content: '  const token = signToken(user)', newLineNo: 7 },
        ],
      },
    ],
  },
};

const PANEL_BUTTONS: { id: Panel; label: string }[] = [
  { id: 'working-vs-index', label: 'git diff' },
  { id: 'index-vs-head', label: 'git diff --staged' },
  { id: 'working-vs-head', label: 'git diff HEAD' },
];

export default function GitDiffViz() {
  const [active, setActive] = useState<Panel>('working-vs-index');
  const diff = DIFFS[active];

  const guiControls = (
    <div className="flex flex-wrap gap-2">
      {PANEL_BUTTONS.map(btn => (
        <Button key={btn.id} size="sm" variant={active === btn.id ? 'primary' : 'secondary'}
          accent={ACCENT} onClick={() => setActive(btn.id)}
          className={active === btn.id ? 'text-black' : ''}>
          {btn.label}
        </Button>
      ))}
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'git diff') { setActive('working-vs-index'); return `diff --git a/src/auth.js b/src/auth.js\n(showing working tree vs index)`; }
        if (raw === 'git diff --staged' || raw === 'git diff --cached') { setActive('index-vs-head'); return `diff --git a/src/server.js b/src/server.js\n(showing index vs HEAD)`; }
        if (raw === 'git diff HEAD') { setActive('working-vs-head'); return `diff --git a/src/auth.js b/src/auth.js\ndiff --git a/src/server.js b/src/server.js\n(showing all changes)`; }
        return `try: git diff, git diff --staged, git diff HEAD`;
      }}
      quickCommands={[
        { label: 'git diff', command: 'git diff' },
        { label: 'git diff --staged', command: 'git diff --staged' },
        { label: 'git diff HEAD', command: 'git diff HEAD' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={fundamentalsQuizzes['git-diff']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        {/* Zones diagram */}
        <div className="flex items-center gap-1 mb-5 text-[10px] font-mono overflow-x-auto pb-1">
          {[
            { label: 'Working Tree', active: active === 'working-vs-index' || active === 'working-vs-head' },
            { label: 'Index (Staged)', active: active === 'working-vs-index' || active === 'index-vs-head' },
            { label: 'HEAD', active: active === 'index-vs-head' || active === 'working-vs-head' },
          ].map((zone, i) => (
            <div key={i} className="flex items-center gap-1 shrink-0">
              {i > 0 && <span className="text-[var(--text-muted)]">←→</span>}
              <span className="px-2 py-1 rounded" style={{
                background: zone.active ? `${ACCENT}20` : 'var(--surface)',
                border: `1px solid ${zone.active ? ACCENT : 'var(--border)'}`,
                color: zone.active ? ACCENT : 'var(--text-muted)',
              }}>
                {zone.label}
              </span>
            </div>
          ))}
        </div>

        <motion.div key={active} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
          <DiffView hunks={diff.hunks} title={diff.cmd} accent={ACCENT} />
        </motion.div>
      </div>
    </VisualizationShell>
  );
}
