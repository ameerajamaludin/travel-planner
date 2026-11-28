import React from 'react';

export interface FormActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  align?: 'start' | 'end' | 'between';
  withDivider?: boolean;
}

const alignments = {
  start: 'justify-start',
  end: 'justify-end',
  between: 'justify-between',
} as const;

/** Responsive form footer based on the approved Trip Budget action layout. */
export function FormActions({
  children,
  align = 'end',
  withDivider = true,
  className = '',
  ...props
}: FormActionsProps) {
  return (
    <div
      className={`flex flex-wrap items-center gap-2 pt-3 ${alignments[align]} ${
        withDivider ? 'border-t border-lilac/30' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}