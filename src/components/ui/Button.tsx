import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  label?: React.ReactNode;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  isLoading?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  fullWidth?: boolean;
}

const baseStyles =
  'relative inline-flex shrink-0 select-none items-center justify-center gap-1.5 rounded-xl font-body font-semibold transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas active:scale-[0.98] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100';

const variants: Record<ButtonVariant, string> = {
  primary: 'border border-primary bg-primary text-white shadow-sm hover:bg-primary/90 active:bg-primary',
  secondary: 'border border-lilac bg-lilac text-primary hover:bg-lilac/70 active:bg-lilac/90',
  outline: 'border border-primary bg-surface text-primary hover:bg-lilac/30 active:bg-lilac/50',
  ghost: 'border border-transparent bg-transparent text-ink hover:bg-lilac/20 active:bg-lilac/40',
  danger: 'border border-danger bg-danger text-white shadow-sm hover:border-danger-strong hover:bg-danger-strong active:bg-danger-strong',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-[44px] min-w-[44px] px-4 text-sm',
  md: 'h-[44px] min-w-[44px] px-4 text-sm sm:h-[48px] sm:min-w-[48px]',
  lg: 'h-[48px] min-w-[48px] px-6 text-base sm:h-[52px]',
};

export function getButtonClassName({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}) {
  return `${baseStyles} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`.trim();
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      label,
      leadingIcon,
      trailingIcon,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      loading = false,
      loadingLabel = 'Loading...',
      fullWidth = false,
      className = '',
      disabled,
      type,
      ...props
    },
    ref,
  ) => {
    const loadingState = isLoading || loading;
    const content = label ?? children;

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loadingState}
        aria-busy={loadingState || undefined}
        data-loading={loadingState || undefined}
        className={getButtonClassName({ variant, size, fullWidth, className })}
        {...props}
      >
        <span className={`inline-flex min-w-0 items-center justify-center gap-1.5 ${loadingState ? 'invisible' : ''}`} aria-hidden={loadingState || undefined}>
          {leadingIcon && <span className="flex shrink-0 items-center" aria-hidden="true">{leadingIcon}</span>}
          {content != null && <span className="min-w-0">{content}</span>}
          {trailingIcon && <span className="flex shrink-0 items-center" aria-hidden="true">{trailingIcon}</span>}
        </span>

        {loadingState && (
          <span className="absolute inset-0 flex items-center justify-center gap-1.5 px-3" role="status">
            <svg className="h-4 w-4 shrink-0 animate-spin motion-reduce:animate-none" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span className="truncate">{loadingLabel}</span>
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
