import { forwardRef, type InputHTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, id, required, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-sans font-medium text-charcoal mb-1.5">
            {label}
            {required && <span className="text-destructive ml-0.5">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          required={required}
          className={twMerge(
            'w-full border border-border rounded-lg px-4 py-3 font-sans text-base text-charcoal',
            'placeholder:text-muted bg-white',
            'focus:outline-none focus:ring-2 focus:ring-forest focus:border-transparent',
            'transition-shadow duration-200',
            error && 'border-destructive focus:ring-destructive',
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1.5 text-sm text-destructive font-sans">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
