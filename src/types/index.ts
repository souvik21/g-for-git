// ─── Git State Types ───────────────────────────────────────────────────────

export interface GitCommit {
  id: string;
  hash: string;
  shortHash: string;
  message: string;
  author: string;
  timestamp: string;
  parentIds: string[];
  // Layout (set by dagLayout)
  x?: number;
  y?: number;
}

export interface GitBranch {
  name: string;
  commitId: string;
  isRemote?: boolean;
  remoteName?: string;
  color?: string;
}

export interface GitTag {
  name: string;
  commitId: string;
  message?: string;
  isAnnotated?: boolean;
  tagger?: string;
}

export interface GitState {
  commits: GitCommit[];
  branches: GitBranch[];
  head: string; // commitId or branch name
  headIsDetached: boolean;
  tags?: GitTag[];
  stagedFiles?: FileEntry[];
  workingTreeFiles?: FileEntry[];
  stash?: StashEntry[];
}

export interface FileEntry {
  path: string;
  status: 'modified' | 'added' | 'deleted' | 'untracked' | 'staged' | 'conflict';
  content?: string;
  hunks?: DiffHunk[];
}

export interface DiffHunk {
  header: string;
  lines: DiffLine[];
}

export interface DiffLine {
  type: 'context' | 'add' | 'remove';
  content: string;
  oldLineNo?: number;
  newLineNo?: number;
}

export interface StashEntry {
  index: number;
  message: string;
  files: FileEntry[];
}

// ─── DAG Layout Types ──────────────────────────────────────────────────────

export interface DAGLayoutOptions {
  orientation: 'horizontal' | 'vertical';
  nodeSpacing: number;
  levelSpacing: number;
  width?: number;
  height?: number;
}

export interface DAGNode {
  id: string;
  x: number;
  y: number;
  column: number;
  row: number;
}

export interface DAGEdge {
  sourceId: string;
  targetId: string;
  points: Array<{ x: number; y: number }>;
}

export interface DAGLayout {
  nodes: DAGNode[];
  edges: DAGEdge[];
  width: number;
  height: number;
}

// ─── Terminal Types ────────────────────────────────────────────────────────

export type TerminalLineType = 'input' | 'output' | 'error' | 'info' | 'success' | 'warning';

export interface TerminalLine {
  id: string;
  type: TerminalLineType;
  content: string;
}

export interface TerminalCommand {
  command: string;
  args: string[];
  flags: Record<string, string | boolean>;
  raw: string;
}

// ─── Visualization Metadata ────────────────────────────────────────────────

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export type CategorySlug =
  | 'fundamentals'
  | 'branching'
  | 'remotes'
  | 'undoing'
  | 'rebase'
  | 'tags'
  | 'search'
  | 'internals'
  | 'advanced';

export interface VizMeta {
  id: number;
  slug: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  category: CategorySlug;
  categoryLabel: string;
  accent: string;
  path: string;
  commands?: string[];
}

export interface CategoryMeta {
  slug: CategorySlug;
  label: string;
  description: string;
  accent: string;
  accentVar: string;
  vizzes: VizMeta[];
  order: number;
}

// ─── Quiz Types ────────────────────────────────────────────────────────────

export interface QuizQuestion {
  question: string;
  options: string[];       // exactly 4 options
  correctIndex: number;    // 0-based
  explanation: string;
}

// ─── Animation ───────────────────────────────────────────────────────────

export type AnimationFn = (args?: Record<string, string>) => Promise<void> | void;

// ─── Animation Sequence Types ─────────────────────────────────────────────

export interface AnimationStep {
  /** The git state to render at this step */
  state: GitState;
  /** Narration text displayed during this step */
  caption: string;
  /** Duration in ms before auto-advancing (0 = manual only) */
  duration: number;
  /** IDs of nodes to visually highlight (pulse/glow) */
  highlightNodeIds?: string[];
  /** IDs of nodes that are "ghosted" (faded, semi-transparent) */
  fadedNodeIds?: string[];
  /** Edge pairs to animate drawing (format: "sourceId-targetId") */
  animateEdges?: string[];
  /** IDs of nodes entering the scene this step (scale-in) */
  enteringNodeIds?: string[];
  /** IDs of nodes leaving the scene this step (scale-out) */
  exitingNodeIds?: string[];
  /** Optional label to show on the step indicator */
  label?: string;
  /** Cumulative set of edges that are "energized" (visible) at this step.
   *  Format: "sourceId-targetId". Edges not in this set are invisible.
   *  If omitted, all edges render at default opacity (backward compat). */
  activeEdgeIds?: string[];
}

export interface AnimationSequence {
  steps: AnimationStep[];
  /** Whether to auto-play or require manual stepping */
  autoPlay?: boolean;
}
