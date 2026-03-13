'use client';

import { motion } from 'framer-motion';

export function TerminalCursor() {
  return (
    <motion.span
      animate={{ opacity: [1, 0, 1] }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      className="inline-block w-[7px] h-[13px] align-middle ml-0.5"
      style={{
        background: '#22c55e',
        boxShadow: '0 0 6px #22c55e',
      }}
    />
  );
}
