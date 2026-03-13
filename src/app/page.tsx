'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { GitBranch, ArrowRight, Terminal, Layers } from 'lucide-react';
import { CATEGORIES } from '@/lib/constants';

/* ── Hero Mini-DAG — a looping animated commit graph ── */
function HeroMiniDAG() {
  const [step, setStep] = useState(0);
  const totalSteps = 6;

  useEffect(() => {
    const timer = setInterval(() => {
      setStep(s => (s + 1) % totalSteps);
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  // Commit positions (horizontal layout)
  const commits = useMemo(() => [
    { id: 'c1', x: 60,  y: 80,  label: 'init',     step: 0 },
    { id: 'c2', x: 150, y: 80,  label: 'add auth',  step: 1 },
    { id: 'c3', x: 240, y: 80,  label: 'fix bug',   step: 2 },
    { id: 'c4', x: 240, y: 40,  label: 'feature',   step: 3 },  // branch
    { id: 'c5', x: 330, y: 40,  label: 'tests',     step: 4 },  // feature branch
    { id: 'c6', x: 420, y: 80,  label: 'merge',     step: 5 },  // merge commit
  ], []);

  const edges = useMemo(() => [
    { from: 'c1', to: 'c2', step: 1 },
    { from: 'c2', to: 'c3', step: 2 },
    { from: 'c2', to: 'c4', step: 3 },
    { from: 'c4', to: 'c5', step: 4 },
    { from: 'c3', to: 'c6', step: 5 },
    { from: 'c5', to: 'c6', step: 5 },
  ], []);

  const branches = useMemo(() => [
    { name: 'main',    commitId: step >= 5 ? 'c6' : step >= 2 ? 'c3' : step >= 1 ? 'c2' : 'c1', color: '#22c55e', step: 0 },
    { name: 'feature', commitId: step >= 4 ? 'c5' : 'c4', color: '#a855f7', step: 3 },
  ], [step]);

  const accent = '#22c55e';
  const r = 16;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3, duration: 0.6 }}
      className="hidden md:block"
    >
      <svg width="480" height="130" style={{ fontFamily: 'var(--font-geist-mono), monospace', overflow: 'visible' }}>
        <defs>
          <filter id="hero-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feFlood floodColor={accent} floodOpacity="0.5" result="color" />
            <feComposite in="color" in2="blur" operator="in" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Edges */}
        {edges.map(edge => {
          if (edge.step > step) return null;
          const from = commits.find(c => c.id === edge.from)!;
          const to = commits.find(c => c.id === edge.to)!;
          const isNew = edge.step === step;

          // Curved path for branch/merge edges
          let d: string;
          if (from.y !== to.y) {
            const midX = (from.x + to.x) / 2;
            d = `M ${from.x} ${from.y} C ${midX} ${from.y}, ${midX} ${to.y}, ${to.x} ${to.y}`;
          } else {
            d = `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
          }

          const edgeColor = edge.from === 'c4' || edge.from === 'c5' ? '#a855f7' : accent;
          return (
            <motion.path
              key={`${edge.from}-${edge.to}`}
              d={d}
              fill="none"
              stroke={edgeColor}
              strokeWidth={1.5}
              strokeLinecap="round"
              initial={isNew ? { pathLength: 0, opacity: 0 } : { pathLength: 1, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 0.4 }}
              transition={{ duration: 0.5 }}
            />
          );
        })}

        {/* Commit nodes */}
        {commits.map(commit => {
          if (commit.step > step) return null;
          const isNew = commit.step === step;
          const isHead = branches.some(b => b.commitId === commit.id && b.name === 'main' && b.step <= step);
          const isBranch = commit.id === 'c4' || commit.id === 'c5';
          const nodeColor = isBranch ? '#a855f7' : accent;

          return (
            <motion.g
              key={commit.id}
              initial={isNew ? { scale: 0, opacity: 0 } : {}}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3, type: 'spring', stiffness: 400, damping: 20 }}
              style={{ originX: `${commit.x}px`, originY: `${commit.y}px` }}
            >
              {/* Glow halo for head */}
              {isHead && (
                <circle
                  cx={commit.x} cy={commit.y} r={r + 6}
                  fill="none" stroke={nodeColor} strokeWidth={1.5} opacity={0.3}
                  filter="url(#hero-glow)"
                />
              )}
              <circle
                cx={commit.x} cy={commit.y} r={r}
                fill={`${nodeColor}15`} stroke={nodeColor}
                strokeWidth={isHead ? 2 : 1}
                opacity={0.9}
              />
              <text
                x={commit.x} y={commit.y + 1}
                textAnchor="middle" dominantBaseline="middle"
                fontSize={8} fill={nodeColor} opacity={0.8}
              >
                {commit.label}
              </text>
            </motion.g>
          );
        })}

        {/* Branch labels */}
        {branches.map(branch => {
          if (branch.step > step) return null;
          const commit = commits.find(c => c.id === branch.commitId)!;
          if (commit.step > step) return null;
          const yOff = branch.name === 'feature' ? -30 : branch.name === 'main' && (commit.id === 'c4' || commit.id === 'c5') ? 30 : 30;

          return (
            <motion.g
              key={branch.name}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <line
                x1={commit.x} y1={commit.y + (yOff > 0 ? r : -r)}
                x2={commit.x} y2={commit.y + yOff}
                stroke={branch.color} strokeWidth={1} strokeDasharray="3 3" opacity={0.3}
              />
              <rect
                x={commit.x - 24} y={commit.y + yOff - 8}
                width={48} height={16} rx={3}
                fill={`${branch.color}20`} stroke={branch.color} strokeWidth={0.5} opacity={0.8}
              />
              <text
                x={commit.x} y={commit.y + yOff + 1}
                textAnchor="middle" dominantBaseline="middle"
                fontSize={8} fill={branch.color} fontWeight={500}
              >
                {branch.name}
              </text>
            </motion.g>
          );
        })}
      </svg>
    </motion.div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen px-4 lg:px-8 py-12">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-14"
      >
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-6">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center"
                style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)' }}
              >
                <GitBranch size={18} className="text-green-400" />
              </div>
              <span className="text-sm font-mono text-[var(--text-muted)]">git visualized</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-mono text-[var(--text-primary)] mb-4 leading-tight">
              Learn git through<br />
              <span style={{ color: '#22c55e' }}>animated visualizations</span>
            </h1>
            <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-6 max-w-lg">
              46 interactive lessons from git init to advanced history rewriting.
              Every concept animated as a live commit DAG. Type real git commands in a terminal simulator
              or use GUI controls — your choice.
            </p>

            {/* Feature pills */}
            <div className="flex flex-wrap gap-2">
              {[
                { icon: <Layers size={12} />, label: '46 visualizations' },
                { icon: <Terminal size={12} />, label: 'Terminal simulator' },
                { icon: <GitBranch size={12} />, label: '460 quiz questions' },
              ].map(f => (
                <span
                  key={f.label}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono"
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
                >
                  {f.icon} {f.label}
                </span>
              ))}
            </div>
          </div>

          {/* Animated mini-DAG */}
          <HeroMiniDAG />
        </div>
      </motion.div>

      {/* Category grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {CATEGORIES.map((cat, i) => (
          <motion.div
            key={cat.slug}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
          >
            <Link
              href={`/${cat.slug}`}
              className="group block rounded-xl p-5 transition-all duration-200 hover:-translate-y-0.5"
              style={{
                background: 'var(--surface)',
                border: `1px solid var(--border)`,
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.borderColor = `${cat.accent}50`;
                (e.currentTarget as HTMLElement).style.boxShadow = `0 0 20px ${cat.accent}12`;
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
                (e.currentTarget as HTMLElement).style.boxShadow = '';
              }}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div
                    className="text-[10px] font-mono uppercase tracking-widest mb-1"
                    style={{ color: cat.accent }}
                  >
                    {cat.order.toString().padStart(2, '0')}
                  </div>
                  <h2 className="text-sm font-mono text-[var(--text-primary)]">{cat.label}</h2>
                </div>
                <ArrowRight
                  size={14}
                  className="shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5"
                  style={{ color: cat.accent, opacity: 0.7 }}
                />
              </div>

              <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-4">{cat.description}</p>

              {/* Viz list preview */}
              <div className="flex flex-col gap-1">
                {cat.vizzes.slice(0, 3).map(viz => (
                  <div key={viz.slug} className="flex items-center gap-2 text-[10px] font-mono text-[var(--text-muted)]">
                    <span
                      className="w-4 h-4 rounded flex items-center justify-center shrink-0"
                      style={{ background: `${cat.accent}15`, color: cat.accent, fontSize: 8 }}
                    >
                      {viz.id}
                    </span>
                    <span className="truncate">{viz.title}</span>
                  </div>
                ))}
                {cat.vizzes.length > 3 && (
                  <div className="text-[10px] font-mono pl-6" style={{ color: cat.accent }}>
                    +{cat.vizzes.length - 3} more
                  </div>
                )}
              </div>

              {/* Footer */}
              <div
                className="mt-4 pt-3 flex items-center justify-between border-t"
                style={{ borderColor: 'var(--border)' }}
              >
                <span className="text-[10px] font-mono text-[var(--text-muted)]">
                  {cat.vizzes.length} visualizations
                </span>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">
                  {cat.vizzes.length * 10} questions
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Start CTA */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-10 text-center"
      >
        <Link
          href="/fundamentals/three-areas"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-mono transition-all hover:-translate-y-0.5"
          style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)' }}
        >
          Start from the beginning
          <ArrowRight size={14} />
        </Link>
      </motion.div>
    </div>
  );
}
