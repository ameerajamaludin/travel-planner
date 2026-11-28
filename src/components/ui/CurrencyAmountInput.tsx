'use client';

import React from 'react';

export type CurrencyAmountInputCurrency = 'MYR' | 'KRW';

export interface CurrencyAmountInputProps {
  value: string;
  currency: CurrencyAmountInputCurrency;
  onValueChange: (value: string) => void;
  onCurrencyChange: (currency: CurrencyAmountInputCurrency) => void;
  onCommit?: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

/**
 * Combined currency and numeric amount field used by Trip Budget controls.
 * The selector and input share one rounded border with an internal divider.
 */
export function CurrencyAmountInput({
  value,
  currency,
  onValueChange,
  onCurrencyChange,
  onCommit,
  disabled = false,
  ariaLabel = 'Budget amount',
  className = '',
}: CurrencyAmountInputProps) {
  return (
    <div
      className={`flex h-[44px] min-w-0 items-stretch overflow-hidden rounded-xl border border-lilac/60 bg-surface transition-shadow focus-within:border-transparent focus-within:ring-2 focus-within:ring-primary ${
        disabled ? 'opacity-50' : ''
      } ${className}`}
    >
      <select
        value={currency}
        onChange={(event) => onCurrencyChange(event.target.value as CurrencyAmountInputCurrency)}
        disabled={disabled}
        aria-label={`${ariaLabel} currency`}
        className="w-[68px] flex-shrink-0 cursor-pointer bg-transparent px-3 text-xs font-semibold text-ink focus:outline-none disabled:cursor-not-allowed"
      >
        <option value="MYR">RM</option>
        <option value="KRW">₩</option>
      </select>

      <span className="my-2 w-px flex-shrink-0 bg-lilac/70" aria-hidden="true" />

      <input
        type="number"
        min="0"
        step={currency === 'MYR' ? '0.01' : '1'}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        onBlur={onCommit}
        placeholder="0"
        disabled={disabled}
        aria-label={ariaLabel}
        className="min-w-0 flex-1 bg-transparent px-3 text-xs font-semibold text-ink placeholder:text-ink/40 focus:outline-none disabled:cursor-not-allowed"
      />
    </div>
  );
}