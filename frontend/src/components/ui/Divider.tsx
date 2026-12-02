import { twMerge } from 'tailwind-merge';

interface DividerProps {
  variant?: 'default' | 'gold';
  className?: string;
}

export function Divider({ variant = 'default', className }: DividerProps) {
  return (
    <hr
      className={twMerge(
        'border-0 h-px',
        variant === 'default' ? 'bg-border' : 'bg-gold/40',
        className
      )}
    />
  );
}
