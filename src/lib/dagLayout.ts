import type { GitCommit, GitBranch, DAGLayout, DAGLayoutOptions, DAGNode, DAGEdge } from '@/types';

/**
 * Compute x/y layout for a commit DAG using topological sort.
 * D3 is used only for utilities; all rendering is done in React/Framer Motion.
 */
export function buildDAGLayout(
  commits: GitCommit[],
  branches: GitBranch[],
  options: Partial<DAGLayoutOptions> = {}
): DAGLayout {
  const {
    orientation = 'horizontal',
    nodeSpacing = 100,
    levelSpacing = 120,
  } = options;

  if (commits.length === 0) {
    return { nodes: [], edges: [], width: 0, height: 0 };
  }

  // Build adjacency maps
  const commitMap = new Map<string, GitCommit>(commits.map(c => [c.id, c]));
  const children = new Map<string, string[]>();
  commits.forEach(c => {
    c.parentIds.forEach(pid => {
      if (!children.has(pid)) children.set(pid, []);
      children.get(pid)!.push(c.id);
    });
  });

  // Topological sort (Kahn's algorithm)
  const inDegree = new Map<string, number>();
  commits.forEach(c => inDegree.set(c.id, c.parentIds.filter(p => commitMap.has(p)).length));

  const queue: string[] = [];
  inDegree.forEach((deg, id) => { if (deg === 0) queue.push(id); });

  const topoOrder: string[] = [];
  const levels = new Map<string, number>(); // commit id → column (time axis)

  while (queue.length > 0) {
    const id = queue.shift()!;
    topoOrder.push(id);
    const commit = commitMap.get(id)!;
    const myLevel = levels.get(id) ?? 0;

    (children.get(id) ?? []).forEach(childId => {
      const newLevel = Math.max(levels.get(childId) ?? 0, myLevel + 1);
      levels.set(childId, newLevel);
      const deg = inDegree.get(childId)! - 1;
      inDegree.set(childId, deg);
      if (deg === 0) queue.push(childId);
    });
  }

  // Handle any remaining commits (cycles — shouldn't happen in valid git history)
  commits.forEach(c => {
    if (!levels.has(c.id)) levels.set(c.id, 0);
  });

  // Assign row (lane) per commit to avoid visual overlap
  // Simple lane assignment: try to keep children in the same lane as their first parent
  const rows = new Map<string, number>();
  const usedRowsAtLevel = new Map<number, Set<number>>();

  const getRow = (id: string, preferredRow: number, level: number): number => {
    if (!usedRowsAtLevel.has(level)) usedRowsAtLevel.set(level, new Set());
    const used = usedRowsAtLevel.get(level)!;
    let row = preferredRow;
    while (used.has(row)) row++;
    used.add(row);
    return row;
  };

  // Process in topo order
  topoOrder.forEach(id => {
    const commit = commitMap.get(id)!;
    const level = levels.get(id) ?? 0;
    let preferred = 0;
    // Prefer row of first parent
    if (commit.parentIds.length > 0 && rows.has(commit.parentIds[0])) {
      preferred = rows.get(commit.parentIds[0])!;
    }
    rows.set(id, getRow(id, preferred, level));
  });

  // Convert to DAGNode positions
  const nodes: DAGNode[] = commits.map(commit => {
    const col = levels.get(commit.id) ?? 0;
    const row = rows.get(commit.id) ?? 0;

    const x = orientation === 'horizontal'
      ? col * levelSpacing + levelSpacing / 2
      : row * nodeSpacing + nodeSpacing / 2;

    const y = orientation === 'horizontal'
      ? row * nodeSpacing + nodeSpacing / 2
      : col * levelSpacing + levelSpacing / 2;

    return { id: commit.id, x, y, column: col, row };
  });

  const nodeMap = new Map<string, DAGNode>(nodes.map(n => [n.id, n]));

  // Build edges
  const edges: DAGEdge[] = [];
  commits.forEach(commit => {
    commit.parentIds.forEach(parentId => {
      if (!commitMap.has(parentId)) return;
      const source = nodeMap.get(parentId);
      const target = nodeMap.get(commit.id);
      if (!source || !target) return;

      edges.push({
        sourceId: parentId,
        targetId: commit.id,
        points: buildEdgePath(source, target, orientation),
      });
    });
  });

  // Compute canvas size
  const maxX = Math.max(...nodes.map(n => n.x), 0) + levelSpacing / 2;
  const maxY = Math.max(...nodes.map(n => n.y), 0) + nodeSpacing / 2;

  return {
    nodes,
    edges,
    width: orientation === 'horizontal' ? maxX : maxY,
    height: orientation === 'horizontal' ? maxY : maxX,
  };
}

/** Radius of commit node circles — must match CommitNode default `r` prop */
const NODE_RADIUS = 24;

/**
 * Offset a point along the vector from `from` toward `to` by `distance` pixels.
 * Returns the point that is `distance` away from `from` in the direction of `to`.
 */
function offsetPoint(
  from: { x: number; y: number },
  to: { x: number; y: number },
  distance: number,
): { x: number; y: number } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  if (len === 0) return { ...from };
  return { x: from.x + (dx / len) * distance, y: from.y + (dy / len) * distance };
}

function buildEdgePath(
  source: DAGNode,
  target: DAGNode,
  orientation: 'horizontal' | 'vertical'
): Array<{ x: number; y: number }> {
  // Inset: shrink the start point away from source center, and
  // the end point away from target center, so arrows stop at the circle edge.
  const inset = NODE_RADIUS + 4; // +4 for the arrow marker overshoot

  if (orientation === 'horizontal') {
    if (source.row === target.row) {
      // Straight line — inset both endpoints along the line direction
      const s = offsetPoint({ x: source.x, y: source.y }, { x: target.x, y: target.y }, inset);
      const t = offsetPoint({ x: target.x, y: target.y }, { x: source.x, y: source.y }, inset);
      return [s, t];
    }
    // Elbow/bezier path — inset start rightward, end leftward
    const midX = (source.x + target.x) / 2;
    return [
      { x: source.x + inset, y: source.y },
      { x: midX, y: source.y },
      { x: midX, y: target.y },
      { x: target.x - inset, y: target.y },
    ];
  } else {
    if (source.column === target.column) {
      const s = offsetPoint({ x: source.x, y: source.y }, { x: target.x, y: target.y }, inset);
      const t = offsetPoint({ x: target.x, y: target.y }, { x: source.x, y: source.y }, inset);
      return [s, t];
    }
    const midY = (source.y + target.y) / 2;
    return [
      { x: source.x, y: source.y + inset },
      { x: source.x, y: midY },
      { x: target.x, y: midY },
      { x: target.x, y: target.y - inset },
    ];
  }
}

/**
 * Convert DAGEdge points array to an SVG path string
 */
export function edgePointsToPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  const [first, ...rest] = points;
  const d = [`M ${first.x} ${first.y}`];
  if (rest.length === 1) {
    d.push(`L ${rest[0].x} ${rest[0].y}`);
  } else if (rest.length === 3) {
    // Cubic bezier through the elbow
    const [p1, p2, p3] = rest;
    d.push(`C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`);
  } else {
    rest.forEach(p => d.push(`L ${p.x} ${p.y}`));
  }
  return d.join(' ');
}
