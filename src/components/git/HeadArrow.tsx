'use client';

import { motion } from 'framer-motion';

interface HeadArrowProps {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  accent?: string;
  label?: string;
}

export function HeadArrow({ fromX, fromY, toX, toY, accent = '#f59e0b', label = 'HEAD' }: HeadArrowProps) {
  return (
    <motion.g
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <defs>
        <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill={accent} />
        </marker>
      </defs>
      <motion.line
        x1={fromX}
        y1={fromY}
        x2={toX}
        y2={toY}
        stroke={accent}
        strokeWidth={1.5}
        markerEnd="url(#arrowhead)"
        strokeDasharray="4 2"
        animate={{ x1: fromX, y1: fromY, x2: toX, y2: toY }}
        transition={{ type: 'spring', stiffness: 200, damping: 25 }}
      />
      <text
        x={fromX}
        y={fromY - 8}
        textAnchor="middle"
        fontSize={9}
        fontFamily="var(--font-geist-mono), monospace"
        fill={accent}
        style={{ userSelect: 'none' }}
      >
        {label}
      </text>
    </motion.g>
  );
}
