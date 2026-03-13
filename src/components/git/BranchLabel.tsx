'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';

interface BranchLabelProps {
  name: string;
  x: number;
  y: number;
  accent?: string;
  isHead?: boolean;
  offset?: { x?: number; y?: number };
}

export function BranchLabel({ name, x, y, accent = '#22c55e', isHead = false, offset = {} }: BranchLabelProps) {
  const ox = offset.x ?? 0;
  const oy = offset.y ?? -36;
  const lx = x + ox;
  const ly = y + oy;

  const text = isHead ? `HEAD \u2192 ${name}` : name;
  const charW = 7;
  const padH = 10;
  const w = text.length * charW + padH * 2;
  const h = 22;

  const filterId = useMemo(() => `branch-glow-${name}-${Math.random().toString(36).slice(2, 6)}`, [name]);

  return (
    <motion.g
      /* #3: layoutId enables smooth animated movement when branch pointer changes commit */
      layoutId={`branch-label-${name}`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      style={{ originX: `${lx}px`, originY: `${ly}px` }}
    >
      {isHead && (
        <defs>
          <filter id={filterId} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feFlood floodColor={accent} floodOpacity="0.5" result="color" />
            <feComposite in="color" in2="blur" operator="in" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      )}

      {/* Connector line — dashed energy link */}
      <motion.line
        x1={x}
        y1={y - 24}
        x2={lx}
        y2={ly + h / 2}
        stroke={accent}
        strokeWidth={1}
        strokeDasharray="2 3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        transition={{ delay: 0.1, duration: 0.3 }}
      />

      {/* Label pill */}
      <rect
        x={lx - w / 2}
        y={ly - h / 2}
        width={w}
        height={h}
        rx={4}
        fill={`${accent}18`}
        stroke={accent}
        strokeWidth={isHead ? 1.5 : 0.8}
        filter={isHead ? `url(#${filterId})` : undefined}
        shapeRendering="crispEdges"
      />

      {/* Text */}
      <text
        x={lx}
        y={ly + 1}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={9}
        fontFamily="var(--font-geist-mono), monospace"
        fill={accent}
        fontWeight={isHead ? 600 : 400}
        style={{ userSelect: 'none' }}
      >
        {text}
      </text>
    </motion.g>
  );
}
