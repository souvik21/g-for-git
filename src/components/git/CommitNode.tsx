'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { shortHash } from '@/lib/utils';
import type { GitCommit } from '@/types';

interface CommitNodeProps {
  commit: GitCommit;
  x: number;
  y: number;
  r?: number;
  accent?: string;
  isHead?: boolean;
  isSelected?: boolean;
  isHighlighted?: boolean;
  isFaded?: boolean;
  isEntering?: boolean;
  onClick?: () => void;
}

const ENTER_TRANSITION = { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] as const };
const LAYOUT_TRANSITION = { duration: 0.4, ease: 'easeInOut' as const };
const GLOW_TRANSITION = { duration: 0.2, ease: 'easeOut' as const };

export function CommitNode({
  commit,
  x,
  y,
  r = 24,
  accent = '#22c55e',
  isHead = false,
  isSelected = false,
  isHighlighted = false,
  isFaded = false,
  isEntering = false,
  onClick,
}: CommitNodeProps) {
  const isActive = isHead || isSelected || isHighlighted;
  const glowId = useMemo(() => `node-glow-${commit.id}-${Math.random().toString(36).slice(2, 6)}`, [commit.id]);

  // ── Hover state for tooltip ──
  const [hovered, setHovered] = useState(false);
  const tooltipWidth = 240;
  const tooltipHeight = 48;

  // Subtle glow — reduced intensity
  const glowBlur = isHighlighted ? 4 : isActive ? 3 : 2;
  const glowOpacity = isHighlighted ? 0.5 : isActive ? 0.3 : 0.1;

  return (
    <motion.g
      layoutId={commit.id}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: isFaded ? 0.2 : 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={isEntering ? ENTER_TRANSITION : LAYOUT_TRANSITION}
      style={{ cursor: onClick ? 'pointer' : 'default', originX: `${x}px`, originY: `${y}px` }}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* ── SVG filter for subtle glow ── */}
      <defs>
        <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={glowBlur} result="blur" />
          <feFlood floodColor={accent} floodOpacity={glowOpacity} result="color" />
          <feComposite in="color" in2="blur" operator="in" result="glow" />
          <feMerge>
            <feMergeNode in="glow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <radialGradient id={`${glowId}-fill`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={accent} stopOpacity={isActive ? 0.15 : 0.05} />
          <stop offset="100%" stopColor={accent} stopOpacity={isActive ? 0.2 : 0.08} />
        </radialGradient>
      </defs>

      {/* ── Main circle ── */}
      <motion.circle
        cx={x}
        cy={y}
        r={r}
        fill={`url(#${glowId}-fill)`}
        stroke={accent}
        strokeWidth={isActive ? 2.5 : 1.5}
        filter={isActive ? `url(#${glowId})` : undefined}
        shapeRendering="crispEdges"
        animate={{ strokeWidth: isActive ? 2.5 : 1.5 }}
        transition={GLOW_TRANSITION}
      />

      {/* ── Hash label ── */}
      <text
        x={x}
        y={y + 1}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={10}
        fontFamily="var(--font-geist-mono), monospace"
        fill={isActive ? accent : `${accent}cc`}
        fontWeight={isActive ? 600 : 400}
        style={{ userSelect: 'none' }}
      >
        {shortHash(commit.hash)}
      </text>

      {/* ── Message below node ── */}
      <text
        x={x}
        y={y + r + 20}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={10}
        fontFamily="var(--font-geist-mono), monospace"
        fill={isActive ? 'var(--text-secondary)' : 'var(--text-muted)'}
        style={{ userSelect: 'none' }}
      >
        {commit.message.length > 20 ? commit.message.slice(0, 20) + '...' : commit.message}
      </text>

      {/* ── Hover tooltip — full commit message ── */}
      <AnimatePresence>
        {hovered && commit.message.length > 20 && (
          <motion.foreignObject
            x={x - tooltipWidth / 2}
            y={y - r - tooltipHeight - 12}
            width={tooltipWidth}
            height={tooltipHeight}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            style={{ pointerEvents: 'none', overflow: 'visible' }}
          >
            <div
              style={{
                background: 'rgba(10, 10, 14, 0.92)',
                border: `1px solid ${accent}66`,
                borderRadius: 6,
                padding: '6px 10px',
                fontFamily: 'var(--font-geist-mono), monospace',
                fontSize: 11,
                lineHeight: 1.4,
                color: accent,
                textAlign: 'center',
                wordBreak: 'break-word',
              }}
            >
              {commit.message}
            </div>
          </motion.foreignObject>
        )}
      </AnimatePresence>
    </motion.g>
  );
}
