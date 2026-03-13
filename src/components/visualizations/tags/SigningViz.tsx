'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { generateHash } from '@/lib/utils';
import { tagsQuizzes } from '@/data/quizzes/tags';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'signing')!;
const ACCENT = '#ec4899';

type VerifyResult = null | 'valid' | 'invalid';

export default function SigningViz() {
  const [isValid, setIsValid] = useState(true);
  const [verifyResult, setVerifyResult] = useState<VerifyResult>(null);
  const [type, setType] = useState<'commit' | 'tag'>('commit');

  const sig = generateHash().slice(0, 64);
  const hash = generateHash().slice(0, 40);

  const verify = () => setVerifyResult(isValid ? 'valid' : 'invalid');

  const guiControls = (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <Button size="sm" variant={type === 'commit' ? 'primary' : 'secondary'} accent={ACCENT}
          onClick={() => { setType('commit'); setVerifyResult(null); }} className={type === 'commit' ? 'text-white' : ''}>commit</Button>
        <Button size="sm" variant={type === 'tag' ? 'primary' : 'secondary'} accent={ACCENT}
          onClick={() => { setType('tag'); setVerifyResult(null); }} className={type === 'tag' ? 'text-white' : ''}>tag</Button>
      </div>
      <div className="flex gap-2 flex-wrap">
        <label className="flex items-center gap-2 text-xs font-mono cursor-pointer" style={{ color: isValid ? '#22c55e' : '#ef4444' }}>
          <input type="checkbox" checked={isValid} onChange={e => { setIsValid(e.target.checked); setVerifyResult(null); }} />
          {isValid ? 'Valid signature' : 'Invalid/tampered'}
        </label>
        <Button size="sm" variant="primary" accent={ACCENT} onClick={verify} className="text-white">
          git verify-{type}
        </Button>
      </div>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={async (raw) => {
        if (raw === `git verify-${type}` || raw.startsWith('git verify-commit') || raw.startsWith('git verify-tag')) {
          verify();
          return isValid
            ? `gpg: Signature made ${new Date().toDateString()}\ngpg: Good signature from "Alice <alice@example.com>"\n[GNUPG:] VALIDSIG abc123...`
            : `gpg: Signature made ${new Date().toDateString()}\ngpg: BAD signature from "Alice <alice@example.com>"\nerror: gpg.error: bad signature`;
        }
        if (raw.includes('git commit -S') || raw.includes('git tag -s')) {
          return `[main ${generateHash().slice(0,7)}] Signed commit created.\n(requires gpg key configured)`;
        }
        return `try: git verify-commit HEAD, git verify-tag v1.0, git commit -S -m "msg"`;
      }}
      quickCommands={[
        { label: `git verify-${type}`, command: `git verify-${type} HEAD` },
        { label: 'git commit -S', command: 'git commit -S -m "signed commit"' },
      ]}
    />
  );

  return (
    <VisualizationShell viz={VIZ_META} quiz={tagsQuizzes['signing']} guiControls={guiControls} terminalPanel={terminalPanel}>
      <div className="p-6">
        {/* Object exploded view */}
        <div className="rounded-xl p-4 mb-4 font-mono text-xs" style={{ background: '#0d1117', border: '1px solid #30363d' }}>
          <div className="text-[10px] mb-3 font-mono" style={{ color: ACCENT }}>{type} object</div>
          <div className="space-y-1">
            {type === 'commit' ? <>
              <div><span style={{ color: ACCENT }}>tree</span>    <span className="text-[var(--text-muted)]">{hash.slice(0,20)}...</span></div>
              <div><span style={{ color: ACCENT }}>parent</span>  <span className="text-[var(--text-muted)]">{hash.slice(5,25)}...</span></div>
              <div><span style={{ color: ACCENT }}>author</span>  <span className="text-[var(--text-secondary)]">Alice {'<'}alice@ex.com{'>'} 1706000000 +0000</span></div>
              <div><span style={{ color: ACCENT }}>committer</span> <span className="text-[var(--text-secondary)]">Alice {'<'}alice@ex.com{'>'}</span></div>
              <div className="mt-2 text-[var(--text-primary)]">feat: add secure login</div>
            </> : <>
              <div><span style={{ color: ACCENT }}>object</span>  <span className="text-[var(--text-muted)]">{hash.slice(0,20)}...</span></div>
              <div><span style={{ color: ACCENT }}>type</span>    commit</div>
              <div><span style={{ color: ACCENT }}>tag</span>     v1.0.0</div>
              <div><span style={{ color: ACCENT }}>tagger</span>  Alice {'<'}alice@ex.com{'>'}</div>
              <div className="mt-2 text-[var(--text-primary)]">Release 1.0.0 — stable</div>
            </>}
            <div className="mt-3 border-t pt-2" style={{ borderColor: '#30363d' }}>
              <div style={{ color: ACCENT }}>gpgSig</div>
              <div style={{ color: '#71717a', wordBreak: 'break-all', fontSize: 9 }}>
                -----BEGIN PGP SIGNATURE-----<br />
                {sig.match(/.{1,48}/g)?.join('\n')}<br />
                -----END PGP SIGNATURE-----
              </div>
            </div>
          </div>
        </div>

        {/* Verify result */}
        <AnimatePresence>
          {verifyResult && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="rounded-xl p-4 flex items-center gap-4"
              style={{ background: verifyResult === 'valid' ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)', border: `1px solid ${verifyResult === 'valid' ? '#22c55e40' : '#ef444440'}` }}>
              <div className="text-4xl">{verifyResult === 'valid' ? '✅' : '❌'}</div>
              <div>
                <div className="text-sm font-mono font-bold" style={{ color: verifyResult === 'valid' ? '#22c55e' : '#ef4444' }}>
                  {verifyResult === 'valid' ? 'Good signature' : 'BAD signature'}
                </div>
                <div className="text-xs font-mono text-[var(--text-muted)]">
                  {verifyResult === 'valid' ? 'from "Alice <alice@example.com>" — trusted key' : 'gpg: BAD signature — commit may have been tampered with'}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </VisualizationShell>
  );
}
