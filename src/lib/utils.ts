import type { TerminalCommand } from '@/types';

// ─── Class Names ───────────────────────────────────────────────────────────

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

// ─── Git Hash Utilities ────────────────────────────────────────────────────

const CHARS = '0123456789abcdef';

export function generateHash(length = 40): string {
  return Array.from({ length }, () => CHARS[Math.floor(Math.random() * 16)]).join('');
}

export function shortHash(hash: string): string {
  return hash.slice(0, 7);
}

// ─── Terminal Command Parser ───────────────────────────────────────────────

export function parseTerminalCommand(raw: string): TerminalCommand {
  const trimmed = raw.trim();
  const parts = tokenize(trimmed);
  const args: string[] = [];
  const flags: Record<string, string | boolean> = {};

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part.startsWith('--')) {
      const eqIdx = part.indexOf('=');
      if (eqIdx !== -1) {
        flags[part.slice(2, eqIdx)] = part.slice(eqIdx + 1);
      } else {
        // Check if next part is a value (doesn't start with -)
        if (i + 1 < parts.length && !parts[i + 1].startsWith('-')) {
          flags[part.slice(2)] = parts[++i];
        } else {
          flags[part.slice(2)] = true;
        }
      }
    } else if (part.startsWith('-') && part.length === 2) {
      if (i + 1 < parts.length && !parts[i + 1].startsWith('-')) {
        flags[part.slice(1)] = parts[++i];
      } else {
        flags[part.slice(1)] = true;
      }
    } else {
      args.push(part);
    }
  }

  return { command: trimmed, args, flags, raw: trimmed };
}

function tokenize(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let inSingle = false;
  let inDouble = false;

  for (const ch of input) {
    if (ch === "'" && !inDouble) { inSingle = !inSingle; continue; }
    if (ch === '"' && !inSingle) { inDouble = !inDouble; continue; }
    if (ch === ' ' && !inSingle && !inDouble) {
      if (current) { tokens.push(current); current = ''; }
      continue;
    }
    current += ch;
  }
  if (current) tokens.push(current);
  return tokens;
}

// ─── Time Formatting ───────────────────────────────────────────────────────

export function formatRelativeTime(date: Date): string {
  const now = Date.now();
  const diff = now - date.getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

// ─── Delay Utility ────────────────────────────────────────────────────────

export const delay = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

// ─── Git Command Autocomplete ──────────────────────────────────────────────

const GIT_SUBCOMMANDS = [
  'add', 'bisect', 'blame', 'branch', 'checkout', 'cherry-pick', 'clone',
  'commit', 'config', 'diff', 'fetch', 'filter-repo', 'gc', 'grep',
  'hash-object', 'init', 'log', 'merge', 'mv', 'pull', 'push', 'rebase',
  'reflog', 'remote', 'reset', 'restore', 'revert', 'rm', 'show', 'sparse-checkout',
  'stash', 'status', 'submodule', 'switch', 'tag', 'verify-commit', 'verify-tag',
  'worktree', 'write-tree', 'commit-tree',
];

export function getAutocompleteSuggestions(partial: string): string[] {
  if (!partial) return [];
  const lower = partial.toLowerCase();

  // Autocomplete 'git <subcommand>'
  if (lower.startsWith('git ')) {
    const sub = lower.slice(4);
    return GIT_SUBCOMMANDS
      .filter(cmd => cmd.startsWith(sub))
      .map(cmd => `git ${cmd}`);
  }

  if (lower.startsWith('gi')) {
    return ['git'];
  }

  return [];
}
