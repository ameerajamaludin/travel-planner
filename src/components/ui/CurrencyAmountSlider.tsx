'use client';

import React from 'react';
import { Input } from '@/components/ui/Input';
import { CurrencyAmountInput } from '@/components/ui/CurrencyAmountInput';

export type SupportedCurrency = 'MYR' | 'KRW';

interface CurrencyAmountSliderProps {
  label?: string;
  value: string;
  currency: SupportedCurrency;
  krwPerMyr?: number;
  onValueChange: (value: string) => void;
  onCurrencyChange: (currency: SupportedCurrency, convertedValue: string) => void;
  onCommit?: (value: string, currency: SupportedCurrency) => void;
  disabled?: boolean;
  defaultMaxMyr?: number;
  maxMyr?: number;
  ariaLabel?: string;
  size?: 'sm' | 'md';
  variant?: 'row' | 'card';
  inputLayout?: 'separate' | 'combined';
}

function convertValue(value: string, from: SupportedCurrency, to: SupportedCurrency, rate: number): string {
  if (!value.trim()) return '';
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0 || rate <= 0 || from === to) return value;
  return to === 'KRW'
    ? String(Math.round(amount * rate))
    : String(Number((amount / rate).toFixed(2)));
}

export function CurrencyAmountSlider({
  label,
  value,
  currency,
  krwPerMyr = 330,
  onValueChange,
  onCurrencyChange,
  onCommit,
  disabled = false,
  defaultMaxMyr = 10000,
  maxMyr,
  ariaLabel = 'Budget amount',
  variant = 'row',
  inputLayout = 'separate',
}: CurrencyAmountSliderProps) {
  const rate = Number.isFinite(krwPerMyr) && krwPerMyr > 0 ? krwPerMyr : 330;
  const numericValue = Number(value);
  const validValue = Number.isFinite(numericValue) && numericValue >= 0 ? numericValue : 0;
  const sliderStep = currency === 'MYR' ? 10 : Math.max(1, Math.round(10 * rate));
  const effectiveMaxMyr = maxMyr ?? defaultMaxMyr;
  const baseMax = currency === 'MYR' ? effectiveMaxMyr : Math.round(effectiveMaxMyr * rate);
  const sliderMax = Math.max(baseMax, Math.ceil(validValue / sliderStep) * sliderStep);
  const sliderValue = Math.max(0, Math.min(sliderMax, Math.round(validValue / sliderStep) * sliderStep));
  const converted = value.trim() && Number.isFinite(numericValue) && numericValue >= 0
    ? currency === 'MYR'
      ? `≈ ₩${Math.round(numericValue * rate).toLocaleString()}`
      : `≈ MYR ${(numericValue / rate).toFixed(2)}`
    : null;

  const handleCurrencyChange = (nextCurrency: SupportedCurrency) => {
    const convertedValue = convertValue(value, currency, nextCurrency, rate);
    onCurrencyChange(nextCurrency, convertedValue);
    onValueChange(convertedValue);
  };

  if (variant === 'card') {
    return (
      <div className="w-full min-w-0 space-y-2">
        {label && (
          <label className="block text-xs font-medium text-ink/70">
            {label}
          </label>
        )}
        <CurrencyAmountInput
          value={value}
          currency={currency}
          onValueChange={onValueChange}
          onCurrencyChange={handleCurrencyChange}
          onCommit={() => onCommit?.(value, currency)}
          disabled={disabled}
          ariaLabel={ariaLabel}
        />
        <div className="flex min-h-[44px] items-center sm:min-h-0">
          <input
            type="range"
            min="0"
            max={sliderMax}
            step={sliderStep}
            value={sliderValue}
            onChange={(event) => onValueChange(event.target.value)}
            onPointerUp={(event) => onCommit?.(event.currentTarget.value, currency)}
            onKeyUp={(event) => {
              if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                onCommit?.(event.currentTarget.value, currency);
              }
            }}
            disabled={disabled}
            aria-label={`Adjust ${ariaLabel.toLowerCase()}`}
            className="w-full h-2.5 bg-lilac/30 rounded-full accent-primary cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>
        {converted && (
          <p className="break-words text-xs font-medium text-ink/60">
            {converted}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5 sm:flex sm:items-center">
      <div className="col-span-2 flex min-h-[44px] min-w-0 items-center sm:min-h-0 sm:min-w-[120px] sm:flex-1">
        <input
          type="range"
          min="0"
          max={sliderMax}
          step={sliderStep}
          value={sliderValue}
          onChange={(event) => onValueChange(event.target.value)}
          onPointerUp={(event) => onCommit?.(event.currentTarget.value, currency)}
          onKeyUp={(event) => {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
              onCommit?.(event.currentTarget.value, currency);
            }
          }}
          disabled={disabled}
          aria-label={`Adjust ${ariaLabel.toLowerCase()}`}
          className="w-full h-2.5 bg-lilac/30 rounded-full accent-primary cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      <div className="col-span-2 flex min-w-0 flex-col items-end sm:col-span-1 sm:min-w-[150px] sm:flex-shrink-0">
        {inputLayout === 'combined' ? (
          <CurrencyAmountInput
            value={value}
            currency={currency}
            onValueChange={onValueChange}
            onCurrencyChange={handleCurrencyChange}
            onCommit={() => onCommit?.(value, currency)}
            disabled={disabled}
            ariaLabel={ariaLabel}
            className="w-full"
          />
        ) : (
          <div className="grid w-full grid-cols-[auto_minmax(0,1fr)] gap-2">
            <select
              value={currency}
              onChange={(event) => handleCurrencyChange(event.target.value as SupportedCurrency)}
              disabled={disabled}
              aria-label={`${ariaLabel} currency`}
              className="h-[44px] flex-shrink-0 cursor-pointer rounded-full border border-lilac/60 bg-surface px-3 text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 sm:h-8 sm:px-2.5"
            >
              <option value="MYR">RM</option>
              <option value="KRW">₩</option>
            </select>
            <Input
              type="number"
              min="0"
              step={currency === 'MYR' ? '0.01' : '1'}
              value={value}
              onChange={(event) => onValueChange(event.target.value)}
              onBlur={() => onCommit?.(value, currency)}
              placeholder="0"
              disabled={disabled}
              aria-label={ariaLabel}
              className="h-[44px] w-full min-w-0 rounded-full border border-lilac/60 bg-surface px-2 text-center text-xs font-semibold sm:h-8"
            />
          </div>
        )}
        {converted && (
          <span className="mt-0.5 max-w-full break-words text-right text-[11px] font-normal text-ink/60 sm:whitespace-nowrap">
            {converted}
          </span>
        )}
      </div>
    </div>
  );
}