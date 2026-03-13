'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { searchQuizzes } from '@/data/quizzes/search';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'grep-and-search')!;
const ACCENT = '#14b8a6';

const FILES: { name: string; lines: string[] }[] = [
  { name: 'src/auth.ts', lines: [
    'import bcrypt from "bcrypt"',
    'export async function authenticate(req, res) {',
    '  const { email, password } = req.body',
    '  const user = await findUserByEmail(email)',
    '  if (!user) return res.status(401).json({ error: "Not found" })',
    '  const match = await bcrypt.compare(password, user.hash)',
    '  if (!match) return res.status(401).json({ error: "Invalid password" })',
    '  return generateToken(user)',
    '}',
  ]},
  { name: 'src/user.ts', lines: [
    'export async function findUserByEmail(email: string) {',
    '  return db.users.findOne({ where: { email } })',
    '}',
    'export async function createUser(data: CreateUserInput) {',
    '  const hash = await bcrypt.hash(data.password, 10)',
    '  return db.users.create({ ...data, hash })',
    '}',
  ]},
  { name: 'src/token.ts', lines: [
    'import jwt from "jsonwebtoken"',
    'export function generateToken(user: User) {',
    '  return jwt.sign({ id: user.id, email: user.email }, process.env.SECRET)',
    '}',
  ]},
];

export default function GrepAndSearchViz() {
  const [pattern, setPattern] = useState('');
  const [cached, setCached] = useState(false);
  const [showCounts, setShowCounts] = useState(false);

  const results = useMemo(() => {
    if (!pattern) return [];
    return FILES.flatMap(f =>
      f.lines.map((line, i) => ({ file: f.name, lineNo: i + 1, line }))
        .filter(l => l.line.toLowerCase().includes(pattern.toLowerCase()))
    );
  }, [pattern]);

  const buildCmd = () => {
    let cmd = `git grep "${pattern || 'pattern'}"`;
    if (cached) cmd += ' --cached';
    if (showCounts) cmd += ' -c';
    return cmd;
  };

  const guiControls = (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2 flex-wrap">
        <input value={pattern} onChange={e => setPattern(e.target.value)} placeholder='Search pattern...'
          className="flex-1 px-3 py-1.5 rounded-lg text-xs font-mono outline-none min-w-[140px]"
          style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)', color: ACCENT }} />
        <button onClick={() => setCached(c => !c)}
          className="px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer"
          style={{ background: cached ? `${ACCENT}20` : 'var(--surface)', border: `1px solid ${cached ? ACCENT : 'var(--border)'}`, color: cached ? ACCENT : 'var(--text-muted)' }}>
          --cached
        </button>
        <button onClick={() => setShowCounts(c => !c)}
          className="px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer"
          style={{ background: showCounts ? `${ACCENT}20` : 'var(--surface)', border: `1px solid ${showCounts ? ACCENT : 'var(--border)'}`, color: showCounts ? ACCENT : 'var(--text-muted)' }}>
          -c (count)
        </button>
      </div>
      <div className="text-xs font-mono px-2 py-1" style={{ color: ACCENT }}>$ {buildCmd()}</div>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        const patMatch = raw.match(/git grep "([^"]+)"/);
        if (patMatch) {
          setPattern(patMatch[1]);
          if (raw.includes('--cached')) setCached(true);
          if (raw.includes('-c')) setShowCounts(true);
          return `Searching for "${patMatch[1]}"...`;
        }
        return `try: git grep "pattern", git grep --cached "pattern", git grep -c "pattern"`;
      }}
      quickCommands={[
        { label: 'git grep "email"', command: 'git grep "email"' },
        { label: 'git grep "bcrypt"', command: 'git grep "bcrypt"' },
        { label: 'git grep -c "email"', command: 'git grep -c "email"' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={searchQuizzes['grep-and-search']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        {/* File tree with results */}
        <div className="space-y-3">
          {FILES.map(file => {
            const fileResults = results.filter(r => r.file === file.name);
            const isMatched = fileResults.length > 0;
            return (
              <motion.div key={file.name} animate={{ opacity: !pattern || isMatched ? 1 : 0.3 }}
                className="rounded-xl overflow-hidden"
                style={{ border: `1px solid ${isMatched ? `${ACCENT}40` : 'var(--border)'}` }}>
                <div className="px-3 py-2 text-xs font-mono flex items-center justify-between"
                  style={{ background: isMatched ? `${ACCENT}08` : 'var(--surface-hover)', color: isMatched ? ACCENT : 'var(--text-muted)' }}>
                  <span>{file.name}</span>
                  {showCounts && isMatched && <span style={{ color: ACCENT }}>{fileResults.length} match{fileResults.length > 1 ? 'es' : ''}</span>}
                </div>
                {!showCounts && fileResults.map(r => (
                  <motion.div key={r.lineNo} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="px-3 py-1 text-xs font-mono flex items-center gap-2"
                    style={{ background: `${ACCENT}05`, borderTop: '1px solid var(--border)' }}>
                    <span className="text-[var(--text-muted)] w-6 text-right">{r.lineNo}</span>
                    <span className="text-[var(--text-secondary)]">
                      {r.line.split(new RegExp(`(${pattern})`, 'i')).map((part, i) =>
                        part.toLowerCase() === pattern.toLowerCase()
                          ? <mark key={i} style={{ background: `${ACCENT}30`, color: ACCENT }}>{part}</mark>
                          : part
                      )}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            );
          })}
        </div>
        {pattern && results.length === 0 && (
          <div className="text-center text-xs font-mono text-[var(--text-muted)] mt-6">No matches found for "{pattern}"</div>
        )}
      </div>
    </VisualizationShell>
  );
}
