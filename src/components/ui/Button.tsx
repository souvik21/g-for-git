'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  accent?: string;
  children: React.ReactNode;
}

const variantClasses = {
  primary: 'text-black font-medium',
  secondary: 'border text-[var(--text-primary)] bg-transparent hover:bg-[var(--surface-hover)]',
  ghost: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]',
  danger: 'border border-red-500/40 text-red-400 hover:bg-red-500/10',
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-xs rounded-md gap-1.5',
  md: 'px-4 py-2 text-sm rounded-lg gap-2',
  lg: 'px-5 py-2.5 text-sm rounded-lg gap-2',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  accent,
  className,
  children,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const isPrimary = variant === 'primary';

  return (
    <motion.button
      whileHover={disabled ? {} : { y: -1 }}
      whileTap={disabled ? {} : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center font-mono cursor-pointer select-none transition-colors',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        isPrimary && !accent && 'bg-[var(--accent-green)]',
        className
      )}
      style={{
        ...(isPrimary && accent ? { backgroundColor: accent } : {}),
        ...(variant === 'secondary' ? { borderColor: accent ? `${accent}40` : 'var(--border)' } : {}),
        ...style,
      }}
      {...props}
    >
      {children}
    </motion.button>
  );
}
