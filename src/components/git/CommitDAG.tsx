'use client';

import { useRef, useMemo, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CommitNode } from './CommitNode';
import { BranchLabel } from './BranchLabel';
import { buildDAGLayout, edgePointsToPath } from '@/lib/dagLayout';
import type { GitState, GitCommit, DAGLayoutOptions } from '@/types';

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.1;
const ZOOM_TRANSITION_MS = 200;

interface CommitDAGProps {
  state: GitState;
  accent?: string;
  layoutOptions?: Partial<DAGLayoutOptions>;
  onCommitClick?: (commit: GitCommit) => void;
  selectedCommitId?: string;
  minHeight?: number;
  highlightNodeIds?: string[];
  fadedNodeIds?: string[];
  animateEdges?: string[];
  enteringNodeIds?: string[];
  activeEdgeIds?: string[];
  /** Sound callbacks */
  onEdgeGrow?: () => void;
  onEdgeRetract?: () => void;
}

function useContainerSize(ref: React.RefObject<SVGSVGElement | null>) {
  const [size, setSize] = useState({ width: 600, height: 300 });
  useEffect(() => {
    if (!ref.current) return;
    const obs = new ResizeObserver(entries => {
      const entry = entries[0];
      if (entry) setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [ref]);
  return size;
}


const DEFAULT_DESKTOP_SCALE = 1.3;

function useZoomPan() {
  const [scale, setScale] = useState(DEFAULT_DESKTOP_SCALE);
  const [translateX, setTranslateX] = useState(0);
  const [translateY, setTranslateY] = useState(0);
  const [smooth, setSmooth] = useState(false);
  const isPanning = useRef(false);
  const panStart = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  // On mobile, use 1x default
  useEffect(() => {
    if (window.innerWidth < 640) {
      setScale(1);
    }
  }, []);

  const clampScale = useCallback((s: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, s)), []);

  const reset = useCallback(() => {
    setSmooth(true);
    const defaultScale = window.innerWidth < 640 ? 1 : DEFAULT_DESKTOP_SCALE;
    setScale(defaultScale);
    setTranslateX(0);
    setTranslateY(0);
  }, []);

  const zoomBy = useCallback((delta: number, cx?: number, cy?: number) => {
    setSmooth(true);
    setScale(prev => {
      const next = clampScale(prev + delta);
      if (cx !== undefined && cy !== undefined) {
        // Zoom toward the cursor position
        const ratio = next / prev;
        setTranslateX(tx => cx - ratio * (cx - tx));
        setTranslateY(ty => cy - ratio * (cy - ty));
      }
      return next;
    });
  }, [clampScale]);

  const handleMouseDown = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    // Only start pan on primary button and on the SVG background (not on nodes)
    if (e.button !== 0) return;
    const target = e.target as Element;
    // Allow clicking on commit nodes, branch labels, etc. — only pan from root <svg> or <rect> background
    if (target.tagName !== 'svg' && target.tagName !== 'rect' && !target.classList.contains('dag-bg')) return;
    isPanning.current = true;
    setSmooth(false);
    panStart.current = { x: e.clientX, y: e.clientY, tx: translateX, ty: translateY };
    e.currentTarget.style.cursor = 'grabbing';
  }, [translateX, translateY]);

  const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (!isPanning.current) return;
    const dx = e.clientX - panStart.current.x;
    const dy = e.clientY - panStart.current.y;
    setTranslateX(panStart.current.tx + dx);
    setTranslateY(panStart.current.ty + dy);
  }, []);

  const handleMouseUp = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (isPanning.current) {
      isPanning.current = false;
      e.currentTarget.style.cursor = '';
    }
  }, []);

  const handleDoubleClick = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    const target = e.target as Element;
    if (target.tagName !== 'svg' && target.tagName !== 'rect' && !target.classList.contains('dag-bg')) return;
    reset();
  }, [reset]);

  // Touch support
  const lastTouchDist = useRef<number | null>(null);
  const lastTouchCenter = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = useCallback((e: React.TouchEvent<SVGSVGElement>) => {
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      const target = e.target as Element;
      if (target.tagName !== 'svg' && target.tagName !== 'rect' && !target.classList.contains('dag-bg')) return;
      isPanning.current = true;
      setSmooth(false);
      panStart.current = { x: touch.clientX, y: touch.clientY, tx: translateX, ty: translateY };
    } else if (e.touches.length === 2) {
      isPanning.current = false;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      lastTouchDist.current = Math.hypot(dx, dy);
      lastTouchCenter.current = {
        x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
        y: (e.touches[0].clientY + e.touches[1].clientY) / 2,
      };
    }
  }, [translateX, translateY]);

  const handleTouchMove = useCallback((e: React.TouchEvent<SVGSVGElement>) => {
    if (e.touches.length === 1 && isPanning.current) {
      const touch = e.touches[0];
      const dx = touch.clientX - panStart.current.x;
      const dy = touch.clientY - panStart.current.y;
      setTranslateX(panStart.current.tx + dx);
      setTranslateY(panStart.current.ty + dy);
    } else if (e.touches.length === 2 && lastTouchDist.current !== null) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const delta = (dist - lastTouchDist.current) * 0.01;
      const rect = e.currentTarget.getBoundingClientRect();
      const cx = ((e.touches[0].clientX + e.touches[1].clientX) / 2) - rect.left;
      const cy = ((e.touches[0].clientY + e.touches[1].clientY) / 2) - rect.top;
      zoomBy(delta, cx, cy);
      lastTouchDist.current = dist;
    }
  }, [zoomBy]);

  const handleTouchEnd = useCallback(() => {
    isPanning.current = false;
    lastTouchDist.current = null;
    lastTouchCenter.current = null;
  }, []);

  const transform = `translate(${translateX}, ${translateY}) scale(${scale})`;
  const transitionStyle = smooth ? `transform ${ZOOM_TRANSITION_MS}ms ease-out` : 'none';

  return {
    scale, translateX, translateY, transform, transitionStyle,
    reset, zoomBy,
    handlers: {
      onMouseDown: handleMouseDown,
      onMouseMove: handleMouseMove,
      onMouseUp: handleMouseUp,
      onMouseLeave: handleMouseUp,
      onDoubleClick: handleDoubleClick,
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
  };
}

function ZoomControls({ accent, scale, onZoomIn, onZoomOut, onReset }: {
  accent: string;
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}) {
  const btnStyle: React.CSSProperties = {
    width: 28,
    height: 28,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(0, 0, 0, 0.7)',
    border: `1px solid ${accent}44`,
    color: accent,
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 16,
    fontFamily: 'var(--font-geist-mono), monospace',
    lineHeight: 1,
    transition: 'border-color 0.15s, background 0.15s',
  };

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 8,
        right: 8,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        zIndex: 10,
        opacity: 0.8,
        transition: 'opacity 0.15s',
      }}
      onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
      onMouseLeave={e => (e.currentTarget.style.opacity = '0.8')}
    >
      <button
        style={btnStyle}
        onClick={onZoomIn}
        onMouseEnter={e => (e.currentTarget.style.borderColor = accent)}
        onMouseLeave={e => (e.currentTarget.style.borderColor = `${accent}44`)}
        title="Zoom in"
        aria-label="Zoom in"
      >
        +
      </button>
      <button
        style={{
          ...btnStyle,
          fontSize: 9,
          fontWeight: 600,
        }}
        onClick={onReset}
        onMouseEnter={e => (e.currentTarget.style.borderColor = accent)}
        onMouseLeave={e => (e.currentTarget.style.borderColor = `${accent}44`)}
        title="Reset zoom"
        aria-label="Reset zoom"
      >
        {Math.round(scale * 100)}%
      </button>
      <button
        style={btnStyle}
        onClick={onZoomOut}
        onMouseEnter={e => (e.currentTarget.style.borderColor = accent)}
        onMouseLeave={e => (e.currentTarget.style.borderColor = `${accent}44`)}
        title="Zoom out"
        aria-label="Zoom out"
      >
        -
      </button>
    </div>
  );
}

export function CommitDAG({
  state,
  accent = '#22c55e',
  layoutOptions = {},
  onCommitClick,
  selectedCommitId,
  minHeight = 260,
  highlightNodeIds = [],
  fadedNodeIds = [],
  animateEdges = [],
  enteringNodeIds = [],
  activeEdgeIds = [],
  onEdgeGrow,
  onEdgeRetract,
}: CommitDAGProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const { width } = useContainerSize(svgRef);
  const zoomPan = useZoomPan();

  const orientation = width < 640 ? 'vertical' : 'horizontal';
  const nodeSpacing = width < 640 ? 80 : 130;
  const levelSpacing = width < 640 ? 110 : 150;

  const layout = useMemo(
    () => buildDAGLayout(state.commits, state.branches, {
      orientation, nodeSpacing, levelSpacing, ...layoutOptions,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.commits.length, state.head, JSON.stringify(state.commits.map(c => c.id)), JSON.stringify(state.branches.map(b => b.commitId)), orientation, nodeSpacing, levelSpacing]
  );

  const nodeMap = useMemo(() => new Map(layout.nodes.map(n => [n.id, n])), [layout.nodes]);

  const headCommitId = state.headIsDetached
    ? state.head
    : state.branches.find(b => b.name === state.head)?.commitId ?? state.head;

  const svgHeight = Math.max(layout.height + 140, minHeight);

  // Fast-lookup sets
  const highlightSet = useMemo(() => new Set(highlightNodeIds), [highlightNodeIds]);
  const fadedSet = useMemo(() => new Set(fadedNodeIds), [fadedNodeIds]);
  const enteringSet = useMemo(() => new Set(enteringNodeIds), [enteringNodeIds]);
  const animateEdgeSet = useMemo(() => new Set(animateEdges), [animateEdges]);

  // ── Auto-derive activeEdgeIds from layout when not explicitly provided ──
  // This makes the three-state edge system work for ALL visualizations,
  // not just the ones that manually specify activeEdgeIds per step.
  const resolvedActiveEdgeIds = useMemo(() => {
    if (activeEdgeIds.length > 0) return activeEdgeIds;
    // Auto-compute: all edges present in the current layout are "active"
    return layout.edges.map(e => `${e.sourceId}-${e.targetId}`);
  }, [activeEdgeIds, layout.edges]);

  const activeEdgeSet = useMemo(() => new Set(resolvedActiveEdgeIds), [resolvedActiveEdgeIds]);

  // ── Track previous active edges for three-state diffing ──
  const prevActiveEdgeSetRef = useRef<Set<string>>(new Set());
  const prevActiveSnapshot = useMemo(() => new Set(prevActiveEdgeSetRef.current), [resolvedActiveEdgeIds]);
  useEffect(() => {
    prevActiveEdgeSetRef.current = new Set(resolvedActiveEdgeIds);
  }, [resolvedActiveEdgeIds]);

  // ── Fire SFX callbacks ──
  const firedGrowRef = useRef(false);
  const firedRetractRef = useRef(false);
  useEffect(() => {
    let hasNewActive = false;
    let hasLostActive = false;
    activeEdgeSet.forEach(k => { if (!prevActiveSnapshot.has(k)) hasNewActive = true; });
    prevActiveSnapshot.forEach(k => { if (!activeEdgeSet.has(k)) hasLostActive = true; });

    if (hasNewActive && !firedGrowRef.current) {
      onEdgeGrow?.();
      firedGrowRef.current = true;
      firedRetractRef.current = false;
    } else if (hasLostActive && !firedRetractRef.current) {
      onEdgeRetract?.();
      firedRetractRef.current = true;
      firedGrowRef.current = false;
    } else if (!hasNewActive && !hasLostActive) {
      firedGrowRef.current = false;
      firedRetractRef.current = false;
    }
  }, [activeEdgeSet, prevActiveSnapshot, onEdgeGrow, onEdgeRetract]);


  // Branch label offsets
  const branchOffsets = useMemo(() => {
    const groups = new Map<string, number>();
    const offsets = new Map<string, number>();
    state.branches.forEach(branch => {
      const count = groups.get(branch.commitId) ?? 0;
      offsets.set(branch.name, -44 - count * 28);
      groups.set(branch.commitId, count + 1);
    });
    return offsets;
  }, [state.branches]);

  const arrowId = useMemo(() => `arrow-${Math.random().toString(36).slice(2, 7)}`, []);
  const arrowGlowId = useMemo(() => `arrow-glow-${Math.random().toString(36).slice(2, 7)}`, []);

  // Growth durations
  const GROW_DURATION = 0.6;
  const SHRINK_DURATION = 0.4;

  return (
    <div
      className="w-full overflow-x-auto dag-canvas"
      style={{
        position: 'relative',
        minHeight,
      }}
    >
      <svg
        ref={svgRef}
        width="100%"
        height={svgHeight}
        style={{ fontFamily: 'var(--font-geist-mono), monospace', overflow: 'visible', touchAction: 'none' }}
        {...zoomPan.handlers}
      >
        {/* Invisible background rect to capture pan/zoom events on empty space */}
        <rect className="dag-bg" width="100%" height="100%" fill="transparent" />
        <defs>
          <marker
            id={arrowId}
            viewBox="0 0 10 8"
            refX="10"
            refY="4"
            markerWidth="8"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 4 L 0 8 z" fill={accent} opacity={0.5} />
          </marker>
          <marker
            id={arrowGlowId}
            viewBox="0 0 10 8"
            refX="10"
            refY="4"
            markerWidth="8"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 4 L 0 8 z" fill={accent} opacity={0.8} />
          </marker>
        </defs>

        <g style={{ transition: zoomPan.transitionStyle }} transform={zoomPan.transform}>
        {/* ── Edges ─────────────────────────────────────────────── */}
        {layout.edges.map(edge => {
          const pathD = edgePointsToPath(edge.points);
          const edgeKey = `${edge.sourceId}-${edge.targetId}`;
          const isEmphasized = animateEdgeSet.has(edgeKey);

          // ── Three-state edge system ──
          const isActive = activeEdgeSet.has(edgeKey);
          const wasActive = prevActiveSnapshot.has(edgeKey);

          if (!isActive && !wasActive) {
            // GHOSTED — completely invisible
            return null;
          }

          if (isActive && !wasActive) {
            // ENERGIZING — clean line growing from 0 to 1
            return (
              <g key={edgeKey}>
                <motion.path
                  d={pathD}
                  fill="none"
                  stroke={accent}
                  strokeWidth={isEmphasized ? 2.5 : 1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  markerEnd={`url(#${isEmphasized ? arrowGlowId : arrowId})`}
                  initial={{ pathLength: 0, strokeOpacity: 0 }}
                  animate={{ pathLength: 1, strokeOpacity: isEmphasized ? 0.75 : 0.4 }}
                  transition={{
                    pathLength: { duration: GROW_DURATION, ease: [0.0, 0.0, 0.2, 1] },
                    strokeOpacity: { duration: 0.15 },
                  }}
                />
              </g>
            );
          }

          if (!isActive && wasActive) {
            // DEACTIVATING — shrinking from 1 to 0
            return (
              <g key={edgeKey}>
                <motion.path
                  d={pathD}
                  fill="none"
                  stroke={accent}
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 1, strokeOpacity: 0.4 }}
                  animate={{ pathLength: 0, strokeOpacity: 0 }}
                  transition={{
                    pathLength: { duration: SHRINK_DURATION, ease: [0.8, 0, 1, 1] },
                    strokeOpacity: { duration: SHRINK_DURATION, ease: 'easeIn' },
                  }}
                />
              </g>
            );
          }

          // ACTIVE — steady, fully visible, with current-flow effect
          return (
            <g key={edgeKey}>
              <motion.path
                d={pathD}
                fill="none"
                stroke={accent}
                strokeWidth={isEmphasized ? 2.5 : 1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                markerEnd={`url(#${isEmphasized ? arrowGlowId : arrowId})`}
                initial={false}
                animate={{ strokeOpacity: isEmphasized ? 0.75 : 0.35, pathLength: 1 }}
                transition={{ duration: 0.3 }}
              />
            </g>
          );
        })}

        {/* ── Commit nodes ──────────────────────────────────────── */}
        <AnimatePresence mode="popLayout">
          {state.commits.map(commit => {
            const node = nodeMap.get(commit.id);
            if (!node) return null;
            return (
              <CommitNode
                key={commit.id}
                commit={commit}
                x={node.x}
                y={node.y}
                accent={accent}
                isHead={commit.id === headCommitId}
                isSelected={commit.id === selectedCommitId}
                isHighlighted={highlightSet.has(commit.id)}
                isFaded={fadedSet.has(commit.id)}
                isEntering={enteringSet.has(commit.id)}
                onClick={onCommitClick ? () => onCommitClick(commit) : undefined}
              />
            );
          })}
        </AnimatePresence>

        {/* ── Branch labels ─────────────────────────────────────── */}
        <AnimatePresence>
          {state.branches.map((branch) => {
            const node = nodeMap.get(branch.commitId);
            if (!node) return null;
            const isCurrentBranch = !state.headIsDetached && branch.name === state.head;
            const offsetY = branchOffsets.get(branch.name) ?? -44;
            return (
              <BranchLabel
                key={branch.name}
                name={branch.name}
                x={node.x}
                y={node.y}
                accent={branch.color ?? accent}
                isHead={isCurrentBranch}
                offset={{ y: offsetY }}
              />
            );
          })}
        </AnimatePresence>
        </g>
      </svg>
      <ZoomControls
        accent={accent}
        scale={zoomPan.scale}
        onZoomIn={() => zoomPan.zoomBy(ZOOM_STEP)}
        onZoomOut={() => zoomPan.zoomBy(-ZOOM_STEP)}
        onReset={zoomPan.reset}
      />
    </div>
  );
}
