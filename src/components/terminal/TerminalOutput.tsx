'use client';

import { memo, useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import type { TerminalLine } from '@/types';

const LINE_COLORS: Record<string, string> = {
  input:   '#22c55e',
  output:  '#e4e4e7',
  error:   '#ef4444',
  info:    '#71717a',
  success: '#06b6d4',
  warning: '#f59e0b',
};

// ─── Syntax highlighting for output lines ────────────────────────────────────

interface HighlightRule {
  pattern: RegExp;
  color: string;
}

const HIGHLIGHT_RULES: HighlightRule[] = [
  // Diff added lines (must be before other rules so full-line match wins)
  { pattern: /^(\+{3} .+|\+.*)$/m, color: '#22c55e' },
  // Diff removed lines
  { pattern: /^(-{3} .+|-.*)$/m, color: '#ef4444' },
  // Git keywords
  { pattern: /\b(HEAD|CONFLICT|Merge|merge|rebase|Rebase|REBASE|cherry-pick|CHERRY-PICK|detached|DETACHED)\b/g, color: '#a855f7' },
  // Branch names (origin/*, feature/*, main, master, develop, etc.)
  { pattern: /\b(origin\/[\w./-]+|refs\/[\w./-]+|feature\/[\w./-]+|bugfix\/[\w./-]+|hotfix\/[\w./-]+|release\/[\w./-]+|main|master|develop|HEAD)\b/g, color: '#22c55e' },
  // Git hashes (7-40 hex chars, word-boundary)
  { pattern: /\b[0-9a-f]{7,40}\b/g, color: '#06b6d4' },
  // File paths (containing / or common extensions)
  { pattern: /(?:[\w.-]+\/)+[\w.-]+|[\w.-]+\.(?:ts|tsx|js|jsx|json|css|html|md|py|rs|go|java|yml|yaml|toml|txt|gitignore|lock)\b/g, color: '#f59e0b' },
];

/**
 * Check if an entire line is a diff +/- line. If so, color the whole line
 * in one shot rather than running token-level rules.
 */
function isFullLineDiff(text: string): { isDiff: true; color: string } | { isDiff: false } {
  const trimmed = text.trimStart();
  if (trimmed.startsWith('+')) return { isDiff: true, color: '#22c55e' };
  if (trimmed.startsWith('-')) return { isDiff: true, color: '#ef4444' };
  return { isDiff: false };
}

/**
 * Tokenise a single output line into spans with optional color overrides.
 * Returns an array of { text, color? } segments.
 */
function highlightLine(text: string): Array<{ text: string; color?: string }> {
  // Fast-path: full-line diff coloring
  const diff = isFullLineDiff(text);
  if (diff.isDiff) {
    return [{ text, color: diff.color }];
  }

  // We work with a "slots" array — one color per character — then collapse
  // adjacent chars of the same color into segments.
  const slots: (string | null)[] = new Array(text.length).fill(null);

  // Skip the first two diff rules (handled above) and apply token-level rules.
  for (let r = 2; r < HIGHLIGHT_RULES.length; r++) {
    const rule = HIGHLIGHT_RULES[r];
    // Clone the regex so we always start from index 0
    const re = new RegExp(rule.pattern.source, rule.pattern.flags);
    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      for (let i = start; i < end; i++) {
        // First rule to claim a character wins (earlier = higher priority)
        if (slots[i] === null) {
          slots[i] = rule.color;
        }
      }
    }
  }

  // Collapse into segments
  const segments: Array<{ text: string; color?: string }> = [];
  let curColor: string | null | undefined = undefined; // sentinel
  let buf = '';

  for (let i = 0; i < text.length; i++) {
    const c = slots[i];
    if (c !== curColor && buf) {
      segments.push(curColor ? { text: buf, color: curColor } : { text: buf });
      buf = '';
    }
    curColor = c;
    buf += text[i];
  }
  if (buf) {
    segments.push(curColor ? { text: buf, color: curColor } : { text: buf });
  }

  return segments;
}

// ─── Component ───────────────────────────────────────────────────────────────

interface TerminalOutputProps {
  lines: TerminalLine[];
}

export const TerminalOutput = memo(function TerminalOutput({ lines }: TerminalOutputProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines.length]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-2 font-mono text-xs leading-relaxed">
      {lines.map((line) => {
        const baseColor = LINE_COLORS[line.type] ?? LINE_COLORS.output;
        const shouldHighlight = line.type === 'output' && line.content;

        return (
          <motion.div
            key={line.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0, duration: 0.12 }}
            style={{ color: baseColor }}
            className="whitespace-pre-wrap break-all"
          >
            {shouldHighlight ? (
              <HighlightedLine text={line.content} fallbackColor={baseColor} />
            ) : (
              line.content || '\u00A0'
            )}
          </motion.div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
});

/** Renders a single pre-highlighted line. Memoised to avoid re-parsing. */
const HighlightedLine = memo(function HighlightedLine({
  text,
  fallbackColor,
}: {
  text: string;
  fallbackColor: string;
}) {
  const segments = useMemo(() => highlightLine(text), [text]);

  if (segments.length === 1 && !segments[0].color) {
    return <>{text}</>;
  }

  return (
    <>
      {segments.map((seg, i) => (
        <span key={i} style={seg.color ? { color: seg.color } : undefined}>
          {seg.text}
        </span>
      ))}
    </>
  );
});
