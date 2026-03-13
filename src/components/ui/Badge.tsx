import { cn } from '@/lib/utils';
import type { Difficulty } from '@/types';

interface BadgeProps {
  label: string;
  color?: string;
  className?: string;
}

export function Badge({ label, color, className }: BadgeProps) {
  return (
    <span
      className={cn('inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium', className)}
      style={{
        color: color ?? 'var(--text-secondary)',
        backgroundColor: color ? `${color}18` : 'var(--surface)',
        border: `1px solid ${color ? `${color}40` : 'var(--border)'}`,
      }}
    >
      {label}
    </span>
  );
}

const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  Beginner: '#22c55e',
  Intermediate: '#3b82f6',
  Advanced: '#f59e0b',
  Expert: '#ef4444',
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return <Badge label={difficulty} color={DIFFICULTY_COLORS[difficulty]} />;
}
