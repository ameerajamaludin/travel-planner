import React from 'react';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { getButtonClassName, type ButtonVariant } from '@/components/ui/Button';

export type AskDubuButtonMode = 'contextual' | 'draft' | 'featured';

export interface AskDubuButtonProps {
  tripId: string;
  mode?: AskDubuButtonMode;
  label?: string;
  className?: string;
}

const modeConfig: Record<AskDubuButtonMode, { variant: ButtonVariant; label: string }> = {
  contextual: { variant: 'outline', label: 'Ask Dubu' },
  draft: { variant: 'secondary', label: 'Ask Dubu to draft' },
  featured: { variant: 'primary', label: 'Ask Dubu' },
};

/** Trip-aware Ask Dubu navigation preserving the canonical Sparkles icon and chat route. */
export function AskDubuButton({
  tripId,
  mode = 'contextual',
  label,
  className = '',
}: AskDubuButtonProps) {
  const config = modeConfig[mode];

  return (
    <Link
      href={`/trips/${tripId}/chat`}
      className={getButtonClassName({
        variant: config.variant,
        size: 'sm',
        className: `${mode === 'contextual' ? 'font-medium' : ''} ${className}`,
      })}
    >
      <Sparkles size={14} className="shrink-0 text-primary" aria-hidden="true" />
      <span>{label ?? config.label}</span>
    </Link>
  );
}