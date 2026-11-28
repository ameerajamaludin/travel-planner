import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  variant?: 'surface' | 'glass' | 'frosted';
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ children, className = '', variant = 'glass', ...props }, ref) => {
    const variantStyles = {
      surface: 'bg-surface border border-lilac/40 shadow-sm',
      glass: 'glass-card',
      frosted: 'bg-frosted border border-lilac/60',
    };

    return (
      <div
        ref={ref}
        className={`rounded-2xl p-4 sm:p-5 lg:p-6 ${variantStyles[variant]} ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
