'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, GitBranch, Sun, Moon } from 'lucide-react';
import { CATEGORIES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { useTheme } from '@/contexts/ThemeContext';

export function Sidebar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [expanded, setExpanded] = useState<string[]>(() => {
    const seg = pathname.split('/')[1];
    return seg ? [seg] : ['fundamentals'];
  });

  const toggle = (slug: string) => {
    setExpanded(prev =>
      prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug]
    );
  };

  return (
    <aside
      className="hidden lg:flex flex-col w-60 fixed top-0 left-0 h-full overflow-y-auto z-30"
      style={{ background: 'var(--surface)', borderRight: '1px solid var(--border)' }}
    >
      {/* Logo */}
      <Link
        href="/"
        className="flex items-center gap-2.5 px-5 py-4 border-b shrink-0"
        style={{ borderColor: 'var(--border)' }}
      >
        <div
          className="w-7 h-7 rounded flex items-center justify-center shrink-0"
          style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)' }}
        >
          <GitBranch size={14} className="text-green-400" />
        </div>
        <div>
          <div className="text-sm font-mono text-[var(--text-primary)] leading-none">git</div>
          <div className="text-[10px] font-mono text-[var(--text-muted)] leading-none mt-0.5">visualized</div>
        </div>
      </Link>

      {/* Category list */}
      <nav className="flex-1 py-3">
        {CATEGORIES.map((cat, catIdx) => {
          const isOpen = expanded.includes(cat.slug);
          const isCatActive = pathname.startsWith(`/${cat.slug}`);

          return (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: catIdx * 0.04, duration: 0.25 }}
            >
              {/* Category header */}
              <button
                onClick={() => toggle(cat.slug)}
                className="w-full flex items-center justify-between px-4 py-2 text-xs font-mono cursor-pointer transition-colors hover:bg-[var(--surface-hover)] group"
                style={{
                  color: isCatActive ? cat.accent : 'var(--text-muted)',
                  borderLeft: isCatActive ? `2px solid ${cat.accent}` : '2px solid transparent',
                }}
              >
                <span className="truncate">{cat.label}</span>
                <ChevronRight
                  size={12}
                  className="shrink-0 transition-transform"
                  style={{ transform: isOpen ? 'rotate(90deg)' : 'none' }}
                />
              </button>

              {/* Viz items */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    {cat.vizzes.map((viz, vIdx) => {
                      const isActive = pathname === viz.path;
                      return (
                        <motion.div
                          key={viz.slug}
                          initial={{ opacity: 0, x: -4 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: vIdx * 0.02 }}
                        >
                          <Link
                            href={viz.path}
                            className={cn(
                              'flex flex-col gap-1 pl-6 pr-4 py-2 min-h-[44px] text-xs font-mono transition-colors',
                              isActive
                                ? 'text-[var(--text-primary)]'
                                : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                            )}
                            style={isActive ? {
                              background: `${cat.accent}10`,
                              borderLeft: `2px solid ${cat.accent}`,
                              paddingLeft: '22px',
                            } : {}}
                          >
                            <div className="flex items-center gap-2">
                              <span className="shrink-0 w-4 text-right opacity-40">{viz.id}</span>
                              <span className="truncate">{viz.title}</span>
                            </div>
                            {viz.commands && viz.commands.length > 0 && (
                              <div className="flex items-center gap-1 pl-6 flex-wrap">
                                {viz.commands.slice(0, 2).map(cmd => (
                                  <span
                                    key={cmd}
                                    className="text-[9px] px-1.5 py-0.5 rounded-md"
                                    style={{ background: `${cat.accent}15`, color: `${cat.accent}`, border: `1px solid ${cat.accent}25` }}
                                  >
                                    {cmd}
                                  </span>
                                ))}
                                {viz.commands.length > 2 && (
                                  <span className="text-[9px] opacity-50">+{viz.commands.length - 2}</span>
                                )}
                              </div>
                            )}
                          </Link>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
        <div className="text-[10px] font-mono text-[var(--text-muted)]">46 visualizations</div>
        <button
          onClick={toggleTheme}
          className="flex items-center justify-center w-7 h-7 rounded-md cursor-pointer transition-all"
          style={{
            background: 'var(--surface-hover)',
            border: '1px solid var(--border)',
            color: 'var(--text-muted)',
          }}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
        </button>
      </div>
    </aside>
  );
}
