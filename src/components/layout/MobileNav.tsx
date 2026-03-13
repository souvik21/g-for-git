'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, GitBranch, Sun, Moon } from 'lucide-react';
import { CATEGORIES } from '@/lib/constants';
import { useTheme } from '@/contexts/ThemeContext';

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      {/* Hamburger button */}
      <button
        onClick={() => setOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 flex items-center justify-center w-9 h-9 rounded-lg cursor-pointer transition-colors"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <Menu size={16} className="text-[var(--text-secondary)]" />
      </button>

      {/* Backdrop */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 lg:hidden"
            style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
            onClick={() => setOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Drawer */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ x: -240 }}
            animate={{ x: 0 }}
            exit={{ x: -240 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed top-0 left-0 h-full w-60 z-50 overflow-y-auto lg:hidden"
            style={{ background: 'var(--surface)', borderRight: '1px solid var(--border)' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
              <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2.5">
                <GitBranch size={16} className="text-green-400" />
                <span className="text-sm font-mono text-[var(--text-primary)]">git visualized</span>
              </Link>
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleTheme}
                  className="flex items-center justify-center w-7 h-7 rounded-md cursor-pointer transition-all"
                  style={{ background: 'var(--surface-hover)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
                >
                  {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
                </button>
                <button onClick={() => setOpen(false)} className="cursor-pointer">
                  <X size={16} className="text-[var(--text-muted)]" />
                </button>
              </div>
            </div>

            {/* Categories */}
            <nav className="py-3">
              {CATEGORIES.map(cat => (
                <div key={cat.slug}>
                  <div
                    className="px-4 py-1.5 text-[10px] font-mono uppercase tracking-wider"
                    style={{ color: cat.accent }}
                  >
                    {cat.label}
                  </div>
                  {cat.vizzes.map(viz => {
                    const isActive = pathname === viz.path;
                    return (
                      <Link
                        key={viz.slug}
                        href={viz.path}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2 pl-6 pr-4 py-2.5 text-xs font-mono min-h-[44px] transition-colors"
                        style={{
                          color: isActive ? cat.accent : 'var(--text-muted)',
                          background: isActive ? `${cat.accent}10` : 'transparent',
                        }}
                      >
                        <span className="opacity-40 w-4 text-right">{viz.id}</span>
                        <span>{viz.title}</span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
