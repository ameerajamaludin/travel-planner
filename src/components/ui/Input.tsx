import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  labelClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, labelClassName, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className={labelClassName || "block text-xs sm:text-sm font-bold text-ink mb-1.5"}>
            {label}
          </label>
        )}
        <input
          id={inputId}
          ref={ref}
          className={`w-full px-4 py-2.5 rounded-xl border bg-surface text-ink text-sm placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent h-[44px] sm:h-[48px] ${
            error ? 'border-red-400 focus:ring-red-400' : 'border-lilac/60'
          } ${className}`}
          {...props}
        />
        {error && <p className="mt-1 text-xs text-red-500 font-medium">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

