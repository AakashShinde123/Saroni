import { twMerge } from 'tailwind-merge';

type BadgeVariant = 'default' | 'forest' | 'gold' | 'success' | 'destructive' | 'muted';

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-forest/10 text-forest',
  forest: 'bg-forest text-white',
  gold: 'bg-gold/15 text-gold-dark',
  success: 'bg-success/15 text-success',
  destructive: 'bg-destructive/15 text-destructive',
  muted: 'bg-muted/20 text-stone',
};

export function Badge({ variant = 'default', className, children }: BadgeProps) {
  return (
    <span
      className={twMerge(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-sans font-medium',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
