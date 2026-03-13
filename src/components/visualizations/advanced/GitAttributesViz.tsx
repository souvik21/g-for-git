'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { advancedQuizzes } from '@/data/quizzes/advanced';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'git-attributes')!;
const ACCENT = '#ef4444';

interface FileEntry {
  name: string;
  pattern: string;
  attribute: string;
  effect: string;
  color: string;
  icon: string;
}

const FILES: FileEntry[] = [
  { name: '*.ts', pattern: '*.ts', attribute: 'text=auto eol=lf', effect: 'CRLF → LF normalization on commit', color: '#3b82f6', icon: '📄' },
  { name: '*.png', pattern: '*.png *.jpg', attribute: '-text binary', effect: 'No line-ending conversion, stored as-is', color: '#f59e0b', icon: '🖼' },
  { name: 'package-lock.json', pattern: 'package-lock.json', attribute: 'diff=lockfile merge=ours', effect: 'Custom diff driver + always take ours on conflict', color: '#22c55e', icon: '🔒' },
  { name: 'dist/', pattern: 'dist/ export-ignore', attribute: 'export-ignore', effect: 'Excluded from git archive / release tarballs', color: '#a855f7', icon: '📦' },
  { name: '*.md', pattern: '*.md', attribute: 'diff=markdown', effect: 'Word-level diff for prose (better readability)', color: ACCENT, icon: '📝' },
];

export default function GitAttributesViz() {
  const [selected, setSelected] = useState<string | null>(null);
  const [showDiff, setShowDiff] = useState(false);

  const selectedFile = FILES.find(f => f.name === selected);

  const guiControls = (
    <div className="flex gap-2 flex-wrap">
      <Button size="sm" variant={showDiff ? 'primary' : 'secondary'} accent={ACCENT} onClick={() => setShowDiff(d => !d)} className={showDiff ? 'text-white' : ''}>
        {showDiff ? 'Hide' : 'Show'} diff effect
      </Button>
      <Button size="sm" variant="ghost" onClick={() => { setSelected(null); setShowDiff(false); }}>Reset</Button>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === 'cat .gitattributes') return FILES.map(f => `${f.pattern.padEnd(28)} ${f.attribute}`).join('\n');
        if (raw === 'git check-attr --all src/app.ts') return `src/app.ts: text: auto\nsrc/app.ts: eol: lf`;
        if (raw === 'git check-attr diff package-lock.json') return `package-lock.json: diff: lockfile`;
        if (raw.includes('git archive')) return `Creating archive...\n  adding src/\n  adding README.md\n  (dist/ excluded via export-ignore)`;
        return `try: cat .gitattributes, git check-attr --all src/app.ts`;
      }}
      quickCommands={[
        { label: 'cat .gitattributes', command: 'cat .gitattributes' },
        { label: 'git check-attr --all', command: 'git check-attr --all src/app.ts' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={advancedQuizzes['git-attributes']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6 space-y-4">
        {/* .gitattributes file */}
        <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${ACCENT}40` }}>
          <div className="px-4 py-2 text-xs font-mono" style={{ background: `${ACCENT}10`, color: ACCENT }}>.gitattributes</div>
          {FILES.map(f => (
            <button key={f.name} onClick={() => setSelected(selected === f.name ? null : f.name)}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-mono text-left transition-colors cursor-pointer"
              style={{
                background: selected === f.name ? `${f.color}08` : 'transparent',
                borderBottom: '1px solid var(--border)',
              }}>
              <span className="text-base">{f.icon}</span>
              <span className="w-32 shrink-0" style={{ color: f.color }}>{f.pattern}</span>
              <span className="text-[var(--text-muted)] truncate">{f.attribute}</span>
            </button>
          ))}
        </div>

        {/* Selected file explanation */}
        <AnimatePresence mode="wait">
          {selectedFile && (
            <motion.div key={selectedFile.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="rounded-xl p-4"
              style={{ background: `${selectedFile.color}08`, border: `1px solid ${selectedFile.color}40` }}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{selectedFile.icon}</span>
                <span className="text-sm font-mono font-bold" style={{ color: selectedFile.color }}>{selectedFile.pattern}</span>
              </div>
              <div className="text-xs font-mono text-[var(--text-muted)] mb-2">
                <span style={{ color: selectedFile.color }}>{selectedFile.attribute}</span>
              </div>
              <div className="text-xs text-[var(--text-secondary)]">{selectedFile.effect}</div>

              {/* Diff comparison for CRLF */}
              {showDiff && selectedFile.name === '*.ts' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 rounded-lg p-3 text-[10px] font-mono space-y-1" style={{ background: '#0d1117', border: '1px solid #30363d' }}>
                  <div className="text-[var(--text-muted)] mb-2">Without attribute → with attribute:</div>
                  <div style={{ color: '#ef4444' }}>- console.log("hello");\r\n  ← CRLF (Windows)</div>
                  <div style={{ color: '#22c55e' }}>+ console.log("hello");\n  ← LF (normalized)</div>
                </motion.div>
              )}
              {showDiff && selectedFile.name === '*.md' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 rounded-lg p-3 text-[10px] font-mono space-y-1" style={{ background: '#0d1117', border: '1px solid #30363d' }}>
                  <div className="text-[var(--text-muted)] mb-2">Word-level diff for prose:</div>
                  <div style={{ color: '#ef4444' }}>- The quick <span style={{ background: '#ef444430' }}>brown</span> fox</div>
                  <div style={{ color: '#22c55e' }}>+ The quick <span style={{ background: '#22c55e30' }}>red</span> fox</div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {!selectedFile && (
          <div className="text-xs font-mono text-[var(--text-muted)] text-center py-2">
            Click any pattern to see its effect
          </div>
        )}
      </div>
    </VisualizationShell>
  );
}
