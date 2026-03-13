'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualizationShell } from '@/components/layout/VisualizationShell';
import { TerminalSimulator } from '@/components/terminal/TerminalSimulator';
import { Button } from '@/components/ui/Button';
import { ALL_VIZZES } from '@/lib/constants';
import { fundamentalsQuizzes } from '@/data/quizzes/fundamentals';

const VIZ_META = ALL_VIZZES.find(v => v.slug === 'git-init')!;
const ACCENT = '#22c55e';

interface TreeNode {
  id: string;
  label: string;
  isDir: boolean;
  children?: TreeNode[];
  description: string;
}

const GIT_TREE: TreeNode = {
  id: 'git',
  label: '.git/',
  isDir: true,
  description: 'The hidden directory that IS the repository. Everything git knows lives here.',
  children: [
    {
      id: 'objects',
      label: 'objects/',
      isDir: true,
      description: 'Object store: blobs (file contents), trees (directories), commits, and tags — all addressed by SHA-1 hash.',
      children: [
        { id: 'objects-info', label: 'info/', isDir: true, description: 'Metadata about the object store (usually empty in new repos).' },
        { id: 'objects-pack', label: 'pack/', isDir: true, description: 'Packfiles (.pack + .idx) store compressed objects for efficiency.' },
      ],
    },
    {
      id: 'refs',
      label: 'refs/',
      isDir: true,
      description: 'References (pointers) to commit objects. Branches, tags, and remote-tracking refs live here.',
      children: [
        { id: 'refs-heads', label: 'heads/', isDir: true, description: 'Local branch pointers. Each file contains the SHA-1 of the tip commit.' },
        { id: 'refs-tags', label: 'tags/', isDir: true, description: 'Tag pointers. Lightweight tags are just SHA-1 files; annotated tags point to tag objects.' },
        { id: 'refs-remotes', label: 'remotes/', isDir: true, description: 'Remote-tracking refs (e.g. origin/main) updated by git fetch.' },
      ],
    },
    { id: 'HEAD', label: 'HEAD', isDir: false, description: 'Symbolic ref pointing to the current branch (e.g. ref: refs/heads/main). In detached state it holds a raw SHA-1.' },
    { id: 'config', label: 'config', isDir: false, description: 'Repository-level git config: remote URLs, branch tracking, user overrides.' },
    { id: 'index', label: 'index', isDir: false, description: 'The staging area (index). A binary file listing the current snapshot of tracked files prepared for the next commit.' },
    {
      id: 'hooks',
      label: 'hooks/',
      isDir: true,
      description: 'Shell scripts that git calls at lifecycle events: pre-commit, commit-msg, post-commit, pre-push, etc.',
      children: [
        { id: 'hook-precommit', label: 'pre-commit.sample', isDir: false, description: 'Rename to pre-commit (remove .sample) to run checks before each commit.' },
        { id: 'hook-commitmsg', label: 'commit-msg.sample', isDir: false, description: 'Validate commit message format — exits non-zero to abort the commit.' },
      ],
    },
    { id: 'COMMIT_EDITMSG', label: 'COMMIT_EDITMSG', isDir: false, description: 'The message from the last git commit, used when re-editing with git commit --amend.' },
  ],
};

const staggerChildren = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04 } },
};

const nodeVariant = {
  hidden: { opacity: 0, x: -12 },
  visible: { opacity: 1, x: 0, transition: { type: 'spring' as const, stiffness: 280, damping: 22 } },
};

function TreeNodeRow({
  node,
  depth,
  selectedId,
  onSelect,
  expanded,
  onToggle,
}: {
  node: TreeNode;
  depth: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  expanded: Set<string>;
  onToggle: (id: string) => void;
}) {
  const isSelected = selectedId === node.id;
  const isExpanded = expanded.has(node.id);

  return (
    <motion.div variants={nodeVariant}>
      <motion.div
        className="flex items-center gap-1.5 px-2 py-1.5 rounded-md cursor-pointer font-mono text-xs select-none"
        style={{
          paddingLeft: `${8 + depth * 16}px`,
          background: isSelected ? `${ACCENT}18` : 'transparent',
          border: isSelected ? `1px solid ${ACCENT}35` : '1px solid transparent',
          color: isSelected ? ACCENT : node.isDir ? '#60a5fa' : 'var(--text-secondary)',
        }}
        whileHover={{ background: `${ACCENT}10` }}
        onClick={() => {
          onSelect(node.id);
          if (node.isDir && node.children) onToggle(node.id);
        }}
      >
        {node.isDir && node.children && (
          <motion.span
            animate={{ rotate: isExpanded ? 90 : 0 }}
            transition={{ duration: 0.15 }}
            className="text-[10px] text-[var(--text-muted)] shrink-0"
          >
            ▶
          </motion.span>
        )}
        {(!node.isDir || !node.children) && <span className="w-3 shrink-0" />}
        <span>{node.label}</span>
      </motion.div>

      {node.isDir && node.children && (
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              variants={staggerChildren}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
            >
              {node.children.map(child => (
                <TreeNodeRow
                  key={child.id}
                  node={child}
                  depth={depth + 1}
                  selectedId={selectedId}
                  onSelect={onSelect}
                  expanded={expanded}
                  onToggle={onToggle}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </motion.div>
  );
}

function findNode(root: TreeNode, id: string): TreeNode | null {
  if (root.id === id) return root;
  for (const child of root.children ?? []) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

export default function GitInitViz() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['git', 'refs', 'objects']));

  const handleToggle = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const doInit = () => {
    setIsInitialized(true);
    setSelectedId(null);
  };

  const doReset = () => {
    setIsInitialized(false);
    setSelectedId(null);
    setExpanded(new Set(['git', 'refs', 'objects']));
  };

  const handleCommand = async (raw: string): Promise<string> => {
    const trimmed = raw.trim();
    if (trimmed === 'git init') {
      if (isInitialized) return 'Reinitialized existing Git repository in .git/';
      doInit();
      return 'Initialized empty Git repository in .git/';
    }
    if (trimmed === 'ls -la' || trimmed === 'ls') {
      return isInitialized
        ? 'total 0\ndrwxr-xr-x  3  user  staff   96  ..\n-rw-r--r--  1  user  staff    0  .\ndrwxr-xr-x  9  user  staff  288  .git'
        : 'total 0\ndrwxr-xr-x  2  user  staff  64  .';
    }
    if (trimmed === 'cat .git/HEAD') {
      return isInitialized ? 'ref: refs/heads/main' : 'cat: .git/HEAD: No such file or directory';
    }
    if (trimmed === 'cat .git/config') {
      return isInitialized
        ? '[core]\n\trepositoryformatversion = 0\n\tfilemode = true\n\tbare = false\n\tlogallrefupdates = true'
        : 'cat: .git/config: No such file or directory';
    }
    return `${trimmed}: command not shown — try git init, ls, cat .git/HEAD`;
  };

  const selectedNode = selectedId ? findNode(GIT_TREE, selectedId) : null;

  const guiControls = (
    <div className="rounded-xl p-4 flex flex-wrap gap-3 items-center" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <Button variant="primary" size="sm" accent={ACCENT} onClick={doInit} disabled={isInitialized}>
        git init
      </Button>
      <Button variant="ghost" size="sm" onClick={doReset} disabled={!isInitialized}>
        Reset
      </Button>
      <span className="text-xs font-mono text-[var(--text-muted)]">
        {isInitialized ? 'Click any node to learn what it does.' : 'Run git init to reveal the .git/ structure.'}
      </span>
    </div>
  );

  const terminalPanel = (
    <TerminalSimulator
      onCommand={handleCommand}
      quickCommands={[
        { label: 'git init', command: 'git init' },
        { label: 'ls -la', command: 'ls -la' },
        { label: 'cat .git/HEAD', command: 'cat .git/HEAD' },
        { label: 'cat .git/config', command: 'cat .git/config' },
      ]}
    />
  );

  return (
    <VisualizationShell
      viz={VIZ_META}
      quiz={fundamentalsQuizzes['git-init']}
      guiControls={guiControls}
      terminalPanel={terminalPanel}
    >
      <div className="p-6 flex flex-col md:flex-row gap-6" style={{ minHeight: 360 }}>
        {/* Left: folder tree */}
        <div className="flex-1 min-w-0">
          <div className="text-xs font-mono text-[var(--text-muted)] mb-3">
            {isInitialized ? '~/my-project/' : '~/my-project/  (empty directory)'}
          </div>

          <AnimatePresence mode="wait">
            {!isInitialized ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-16 gap-4"
              >
                <div className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl"
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  📁
                </div>
                <div className="text-sm font-mono text-[var(--text-muted)]">Empty directory</div>
                <div className="text-xs font-mono" style={{ color: ACCENT }}>
                  Run <strong>git init</strong> to initialize
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="tree"
                variants={staggerChildren}
                initial="hidden"
                animate="visible"
                className="space-y-0.5"
              >
                <TreeNodeRow
                  node={GIT_TREE}
                  depth={0}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  expanded={expanded}
                  onToggle={handleToggle}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: description panel */}
        <div className="w-full md:w-72 shrink-0">
          <AnimatePresence mode="wait">
            {selectedNode ? (
              <motion.div
                key={selectedNode.id}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                className="rounded-xl p-4 h-full"
                style={{ background: 'var(--surface)', border: `1px solid ${ACCENT}30` }}
              >
                <div className="text-sm font-mono font-semibold mb-2" style={{ color: ACCENT }}>
                  {selectedNode.label}
                </div>
                <div className="text-xs font-mono text-[var(--text-secondary)] leading-relaxed">
                  {selectedNode.description}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-xl p-4 h-full flex items-center justify-center"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
              >
                <div className="text-xs font-mono text-[var(--text-muted)] text-center">
                  {isInitialized ? 'Click a node to see what it does' : 'Initialize the repo first'}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </VisualizationShell>
  );
}
