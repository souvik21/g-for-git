'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { generateHash, shortHash } from '@/lib/utils';
import { remotesQuizzes } from '@/data/quizzes/remotes';
import type { VizMeta, TerminalLine } from '@/types';

const VIZ_META: VizMeta = {
  id: 12,
  slug: 'remote-basics',
  title: 'Working with Remotes',
  description: 'Add remotes, fetch, and push commit nodes between panes.',
  difficulty: 'Beginner',
  category: 'remotes',
  categoryLabel: 'Remotes & Collaboration',
  accent: '#3b82f6',
  path: '/remotes/remote-basics',
};

const ACCENT = '#3b82f6';

interface Commit {
  id: string;
  hash: string;
  message: string;
}

function makeCommit(message: string): Commit {
  const hash = generateHash();
  return { id: hash, hash, message };
}

const INITIAL_LOCAL: Commit[] = [
  { id: 'c1', hash: generateHash(), message: 'Initial commit' },
  { id: 'c2', hash: generateHash(), message: 'Add README' },
];

const INITIAL_REMOTE: Commit[] = [
  { id: 'c1', hash: INITIAL_LOCAL[0].hash, message: 'Initial commit' },
  { id: 'c2', hash: INITIAL_LOCAL[1].hash, message: 'Add README' },
];

interface RepoState {
  local: Commit[];
  remote: Commit[];
  connected: boolean;
  animatingIds: string[];
  flashMessage: string | null;
}

function CommitCard({ commit, animating, accent }: { commit: Commit; animating: boolean; accent: string }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: animating ? 80 : 0, scale: 0.85 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
      className="flex items-center gap-2 px-3 py-2 rounded-lg mb-2"
      style={{ background: 'var(--surface)', border: `1px solid ${accent}30` }}
    >
      <span
        className="text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0"
        style={{ background: `${accent}20`, color: accent }}
      >
        {shortHash(commit.hash)}
      </span>
      <span className="text-xs font-mono text-[var(--text-secondary)] truncate">{commit.message}</span>
    </motion.div>
  );
}

function RepoPan({
  title,
  commits,
  accent,
  animatingIds,
  badge,
}: {
  title: string;
  commits: Commit[];
  accent: string;
  animatingIds: string[];
  badge?: string;
}) {
  return (
    <div
      className="flex-1 rounded-xl p-4 min-w-0"
      style={{ background: 'var(--surface)', border: `1px solid ${accent}40` }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono font-semibold" style={{ color: accent }}>
          {title}
        </span>
        {badge && (
          <span
            className="text-[10px] font-mono px-2 py-0.5 rounded-full"
            style={{ background: `${accent}15`, color: accent, border: `1px solid ${accent}30` }}
          >
            {badge}
          </span>
        )}
      </div>
      <div className="min-h-[120px]">
        <AnimatePresence mode="popLayout">
          {commits.map(c => (
            <CommitCard
              key={c.id}
              commit={c}
              animating={animatingIds.includes(c.id)}
              accent={accent}
            />
          ))}
        </AnimatePresence>
        {commits.length === 0 && (
          <div className="text-xs text-[var(--text-muted)] font-mono italic text-center mt-8">
            no commits yet
          </div>
        )}
      </div>
    </div>
  );
}

function ConnectionArrow({ connected, accent }: { connected: boolean; accent: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 px-2 shrink-0">
      <AnimatePresence>
        {connected ? (
          <motion.div
            key="connected"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="flex flex-col items-center gap-1"
          >
            <motion.div
              animate={{ x: [0, 6, 0] }}
              transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
              className="w-8 h-[2px] rounded"
              style={{ background: `${accent}` }}
            />
            <span className="text-[9px] font-mono" style={{ color: accent }}>
              origin
            </span>
            <motion.div
              animate={{ x: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut', delay: 0.4 }}
              className="w-8 h-[2px] rounded"
              style={{ background: `${accent}80` }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="disconnected"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-[var(--text-muted)] text-xs"
          >
            ···
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function RemoteBasicsViz() {
  const [state, setState] = useState<RepoState>({
    local: [...INITIAL_LOCAL],
    remote: [...INITIAL_REMOTE],
    connected: false,
    animatingIds: [],
    flashMessage: null,
  });
  const [busy, setBusy] = useState(false);

  const flash = useCallback((msg: string) => {
    setState(s => ({ ...s, flashMessage: msg }));
    setTimeout(() => setState(s => ({ ...s, flashMessage: null })), 2200);
  }, []);

  const handleRemoteAdd = useCallback(async () => {
    if (busy || state.connected) return;
    setBusy(true);
    setState(s => ({ ...s, connected: true }));
    flash('Remote "origin" added');
    setBusy(false);
  }, [busy, state.connected, flash]);

  const handleFetch = useCallback(async () => {
    if (busy || !state.connected) return;
    setBusy(true);
    const remoteOnly = state.remote.filter(rc => !state.local.find(lc => lc.id === rc.id));
    if (remoteOnly.length === 0) {
      flash('Already up to date');
      setBusy(false);
      return;
    }
    setState(s => ({ ...s, animatingIds: remoteOnly.map(c => c.id) }));
    await new Promise(r => setTimeout(r, 300));
    setState(s => ({
      ...s,
      local: [...s.local, ...remoteOnly],
      animatingIds: [],
    }));
    flash(`Fetched ${remoteOnly.length} new commit(s)`);
    setBusy(false);
  }, [busy, state.connected, state.local, state.remote, flash]);

  const handlePush = useCallback(async () => {
    if (busy || !state.connected) return;
    setBusy(true);
    const localOnly = state.local.filter(lc => !state.remote.find(rc => rc.id === lc.id));
    if (localOnly.length === 0) {
      flash('Everything up-to-date');
      setBusy(false);
      return;
    }
    await new Promise(r => setTimeout(r, 300));
    setState(s => ({ ...s, remote: [...s.remote, ...localOnly] }));
    flash(`Pushed ${localOnly.length} commit(s) to origin`);
    setBusy(false);
  }, [busy, state.connected, state.local, state.remote, flash]);

  const handleAddLocalCommit = useCallback(() => {
    const c = makeCommit(`Feature: add component ${Math.floor(Math.random() * 100)}`);
    setState(s => ({ ...s, local: [...s.local, c] }));
  }, []);

  const handleAddRemoteCommit = useCallback(() => {
    const c = makeCommit(`Remote: hotfix ${Math.floor(Math.random() * 100)}`);
    setState(s => ({ ...s, remote: [...s.remote, c] }));
  }, []);

  const handleReset = useCallback(() => {
    setState({
      local: [...INITIAL_LOCAL],
      remote: [...INITIAL_REMOTE],
      connected: false,
      animatingIds: [],
      flashMessage: null,
    });
  }, []);

  const handleCommand = useCallback(
    async (raw: string): Promise<TerminalLine[]> => {
      const cmd = raw.trim();
      if (cmd === 'git remote add origin https://github.com/user/repo.git') {
        if (!state.connected) {
          setState(s => ({ ...s, connected: true }));
          return [{ id: '1', type: 'success', content: 'Remote "origin" added.' }];
        }
        return [{ id: '1', type: 'error', content: 'error: remote origin already exists.' }];
      }
      if (cmd === 'git fetch' || cmd === 'git fetch origin') {
        if (!state.connected) return [{ id: '1', type: 'error', content: 'fatal: no remote configured' }];
        const remoteOnly = state.remote.filter(rc => !state.local.find(lc => lc.id === rc.id));
        setState(s => ({ ...s, local: [...s.local, ...remoteOnly] }));
        return remoteOnly.length > 0
          ? [{ id: '1', type: 'output', content: `From https://github.com/user/repo\n * [new commits]   main -> origin/main` }]
          : [{ id: '1', type: 'output', content: 'Already up to date.' }];
      }
      if (cmd === 'git push' || cmd === 'git push origin main') {
        if (!state.connected) return [{ id: '1', type: 'error', content: 'fatal: no configured push destination' }];
        const localOnly = state.local.filter(lc => !state.remote.find(rc => rc.id === lc.id));
        setState(s => ({ ...s, remote: [...s.remote, ...localOnly] }));
        return [{ id: '1', type: 'success', content: `To https://github.com/user/repo\n   main -> main` }];
      }
      if (cmd === 'git remote -v') {
        if (!state.connected) return [{ id: '1', type: 'output', content: '(no remotes configured)' }];
        return [{ id: '1', type: 'output', content: 'origin\thttps://github.com/user/repo.git (fetch)\norigin\thttps://github.com/user/repo.git (push)' }];
      }
      if (cmd === 'git log --oneline') {
        return state.local.map((c, i) => ({ id: String(i), type: 'output' as const, content: `${shortHash(c.hash)} ${c.message}` }));
      }
      return [{ id: '1', type: 'error', content: `git: '${raw}' is not a recognized command` }];
    },
    [state]
  );

  const guiControls = (
    <div
      className="rounded-xl p-4"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
    >
      <p className="text-xs font-mono text-[var(--text-muted)] mb-3">Git Controls</p>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="secondary"
          accent={ACCENT}
          onClick={handleRemoteAdd}
          disabled={busy || state.connected}
        >
          git remote add origin
        </Button>
        <Button
          size="sm"
          variant="secondary"
          accent={ACCENT}
          onClick={handleFetch}
          disabled={busy || !state.connected}
        >
          git fetch
        </Button>
        <Button
          size="sm"
          variant="primary"
          accent={ACCENT}
          onClick={handlePush}
          disabled={busy || !state.connected}
        >
          git push
        </Button>
        <Button size="sm" variant="ghost" onClick={handleAddLocalCommit} disabled={busy}>
          + local commit
        </Button>
        <Button size="sm" variant="ghost" onClick={handleAddRemoteCommit} disabled={busy}>
          + remote commit
        </Button>
        <Button size="sm" variant="ghost" onClick={handleReset}>
          Reset
        </Button>
      </div>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={handleCommand}
      height={280}
      quickCommands={[
        { label: 'remote add', command: 'git remote add origin https://github.com/user/repo.git' },
        { label: 'fetch', command: 'git fetch' },
        { label: 'push', command: 'git push origin main' },
        { label: 'remote -v', command: 'git remote -v' },
      ]}
    />
  );

  return (
    <VisualizationShell
      viz={VIZ_META}
      quiz={remotesQuizzes['remote-basics']}
      guiControls={guiControls}
      terminalPanel={terminalPanel}
    >
      <div className="p-4 lg:p-6 relative">
        {/* Flash message */}
        <AnimatePresence>
          {state.flashMessage && (
            <motion.div
              key="flash"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="absolute top-3 left-1/2 -translate-x-1/2 z-10 px-4 py-1.5 rounded-full text-xs font-mono"
              style={{ background: `${ACCENT}20`, border: `1px solid ${ACCENT}50`, color: ACCENT }}
            >
              {state.flashMessage}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-start gap-2 min-h-[260px]">
          {/* Local repo */}
          <RepoPan
            title="LOCAL REPO"
            commits={state.local}
            accent={ACCENT}
            animatingIds={[]}
            badge="~/project"
          />

          {/* Connection arrow */}
          <ConnectionArrow connected={state.connected} accent={ACCENT} />

          {/* Remote repo */}
          <RepoPan
            title="REMOTE (origin)"
            commits={state.remote}
            accent={`${ACCENT}cc`}
            animatingIds={state.animatingIds}
            badge="github.com"
          />
        </div>

        {!state.connected && (
          <p className="text-center text-xs font-mono text-[var(--text-muted)] mt-4">
            Start by adding a remote with{' '}
            <code className="px-1 rounded" style={{ background: `${ACCENT}15`, color: ACCENT }}>
              git remote add origin
            </code>
          </p>
        )}
      </div>
    </VisualizationShell>
  );
}
