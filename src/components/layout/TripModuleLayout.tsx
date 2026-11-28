import React from 'react';

/** Approved compact spacing rhythm shared by scoped trip modules. */
export const tripModuleSpacing = {
  page: 'space-y-4',
  section: 'space-y-3',
  cards: 'space-y-3',
  gridGap: 'gap-3',
  cardPadding: 'p-4',
  related: 'gap-1.5',
} as const;

interface LayoutProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  className?: string;
}

export function TripModulePage({ children, className = '', ...props }: LayoutProps) {
  return (
    <div className={`min-w-0 overflow-x-clip ${tripModuleSpacing.page} ${className}`} {...props}>
      {children}
    </div>
  );
}

/**
 * Reusable full-width content boundary for scoped trip modules.
 * The app shell owns the 16px mobile gutter, so this container must not add
 * local horizontal padding. Tablet and desktop retain the shell spacing from
 * the sm breakpoint upward.
 */
export function TripModuleContainer({ children, className = '', ...props }: LayoutProps) {
  return (
    <div className={`w-full min-w-0 space-y-4 overflow-x-clip ${className}`} {...props}>
      {children}
    </div>
  );
}

export function TripModuleSection({ children, className = '', ...props }: LayoutProps) {
  return (
    <section className={`${tripModuleSpacing.section} ${className}`} {...props}>
      {children}
    </section>
  );
}

export function TripCardStack({ children, className = '', ...props }: LayoutProps) {
  return (
    <div className={`${tripModuleSpacing.cards} ${className}`} {...props}>
      {children}
    </div>
  );
}