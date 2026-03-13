'use client';

import { useMemo } from 'react';

/**
 * A tiny decorative DAG thumbnail for category listing cards.
 * Generates a unique mini-graph based on the viz slug (deterministic).
 */
interface MiniDAGPreviewProps {
  slug: string;
  accent: string;
  width?: number;
  height?: number;
}

// Simple deterministic hash for consistent layouts per slug
function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function MiniDAGPreview({ slug, accent, width = 64, height = 36 }: MiniDAGPreviewProps) {
  const layout = useMemo(() => {
    const h = hashCode(slug);
    const nodeCount = 3 + (h % 3); // 3-5 nodes
    const hasBranch = h % 3 !== 0;
    const nodes: Array<{ x: number; y: number }> = [];
    const edges: Array<{ from: number; to: number }> = [];

    const spacing = (width - 16) / (nodeCount - (hasBranch ? 0 : 1));
    const midY = height / 2;

    for (let i = 0; i < nodeCount; i++) {
      if (hasBranch && i === nodeCount - 2) {
        // Branch node goes up
        nodes.push({ x: 8 + (i - 1) * spacing + spacing * 0.5, y: midY - 10 });
      } else {
        const mainIdx = hasBranch && i === nodeCount - 1 ? i - 1 : i;
        nodes.push({ x: 8 + mainIdx * spacing, y: midY });
      }
    }

    // Connect linearly along main line
    const mainNodes = hasBranch ? nodeCount - 2 : nodeCount;
    for (let i = 0; i < mainNodes - 1; i++) {
      edges.push({ from: i, to: i + 1 });
    }

    if (hasBranch) {
      const branchIdx = nodeCount - 2;
      const branchFrom = Math.min(1, mainNodes - 1);
      edges.push({ from: branchFrom, to: branchIdx });
      // Merge edge if we have enough nodes
      if (mainNodes > 2) {
        edges.push({ from: branchIdx, to: nodeCount - 1 });
      }
    }

    return { nodes, edges };
  }, [slug, width, height]);

  return (
    <svg width={width} height={height} className="shrink-0" style={{ overflow: 'visible' }}>
      {/* Edges */}
      {layout.edges.map((edge, i) => {
        const from = layout.nodes[edge.from];
        const to = layout.nodes[edge.to];
        if (!from || !to) return null;
        return (
          <line
            key={i}
            x1={from.x} y1={from.y}
            x2={to.x} y2={to.y}
            stroke={accent}
            strokeWidth={1}
            opacity={0.3}
            strokeLinecap="round"
          />
        );
      })}
      {/* Nodes */}
      {layout.nodes.map((node, i) => (
        <g key={i}>
          <circle
            cx={node.x} cy={node.y} r={3.5}
            fill={`${accent}25`}
            stroke={accent}
            strokeWidth={1}
            opacity={0.7}
          />
        </g>
      ))}
    </svg>
  );
}
