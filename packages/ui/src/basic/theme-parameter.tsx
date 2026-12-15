import { useEffect, useId, useRef, useState } from 'react';
import { densityPosition, type ThemeDensity } from '../theme-geometry.js';
import { NumberField } from '@base-ui/react/number-field';
import { Input } from '../primitives/input.js';
import { Slider } from '../primitives/slider.js';
import { tokenMetrics } from '@ringkits/tokens/metrics';
import { cn } from '../lib/utils.js';
import { hoverSurfaceClassName } from '../recipes/index.js';

export const defaultThemeRadiusRem = tokenMetrics.radius / 16;

export const themeScaleParameters = [
  { key: 'spacing', label: '间距倍率', min: 0.5, max: 1.75 },
  { key: 'size', label: '控件倍率', min: 0.75, max: 1.5 },
  { key: 'font', label: '文字倍率', min: 0.85, max: 1.3 },
  { key: 'motion', label: '动效时长倍率', min: 0, max: 2 },
] as const;

export function ThemeDensityParameter({
  value,
  onChange,
  inline,
  disabled,
}: {
  value: ThemeDensity;
  onChange: (density: number) => void;
  inline?: boolean;
  disabled?: boolean;
}) {
  return (
    <ThemeParameter
      label="界面密度"
      percentage
      inline={inline}
      disabled={disabled}
      value={densityPosition(value)}
      onChange={onChange}
      min={0}
      max={1}
      largeStep={0.1}
    />
  );
}

/** Internal theme-editor composition; NumberField owns parsing, drafts and keyboard stepping. */
export function ThemeParameter({
  label,
  value,
  onChange,
  min,
  max,
  step = 0.01,
  largeStep,
  unit,
  inline = false,
  percentage = false,
  disabled = false,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  largeStep?: number;
  unit?: string;
  inline?: boolean;
  percentage?: boolean;
  disabled?: boolean;
}) {
  const id = useId();
  const fractionalDigits = step >= 1 ? 0 : 2;
  const [draft, setDraft] = useState<number | null>(value);
  const rafRef = useRef<number | null>(null);
  const pendingRef = useRef<number | null>(null);
  useEffect(() => {
    if (pendingRef.current === null && rafRef.current === null) setDraft(value);
  }, [value]);
  useEffect(() => {
    if (disabled) setDraft(value);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      pendingRef.current = null;
    };
  }, [disabled]);
  const fieldLabel = (
    <label
      id={`${id}-label`}
      htmlFor={id}
      className={cn('text-sm font-medium', inline && 'col-span-2')}
    >
      {label}
    </label>
  );
  return (
    <NumberField.Root
      disabled={disabled}
      className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1"
      data-slot="theme-parameter"
      value={draft}
      min={min}
      max={max}
      step={step}
      largeStep={largeStep}
      format={
        percentage
          ? { style: 'percent', maximumFractionDigits: 2, useGrouping: false }
          : {
              minimumFractionDigits: fractionalDigits,
              maximumFractionDigits: fractionalDigits,
              useGrouping: false,
            }
      }
      onValueChange={(next) => {
        setDraft(next);
        if (next !== null && Number.isFinite(next) && next >= min && next <= max) onChange(next);
      }}
      onValueCommitted={(next) => {
        if (next === null) setDraft(value);
        else if (next < min || next > max) {
          const bounded = Math.max(min, Math.min(max, next));
          setDraft(bounded);
          onChange(bounded);
        }
      }}
    >
      {fieldLabel}
      <div className={cn('flex items-center gap-2', inline && 'col-start-2 row-start-2')}>
        <NumberField.Input
          id={id}
          aria-label={`${label}数值`}
          render={
            <Input
              className={cn(
                'h-[var(--rui-control-height-xs)] border-[var(--rui-border)] bg-[var(--rui-sunken)] px-2 text-right font-mono text-xs tabular-nums shadow-none hover:border-[var(--rui-border-strong)] focus-visible:border-[var(--rui-focus)] focus-visible:bg-background',
                percentage ? 'w-16' : 'w-14',
                hoverSurfaceClassName,
              )}
            />
          }
        />
        {(unit || inline) && (
          <span className={cn('text-xs text-muted-foreground', inline && 'w-6')}>{unit}</span>
        )}
      </div>
      <Slider
        disabled={disabled}
        className={cn(
          'py-2 [&_[data-slot=slider-track]]:bg-[var(--rui-border-strong)]',
          inline ? 'col-start-1 row-start-2' : 'col-span-2',
        )}
        aria-labelledby={`${id}-label`}
        value={draft ?? value}
        min={min}
        max={max}
        step={step}
        largeStep={largeStep}
        onValueChange={(next) => {
          const numeric = Number(next);
          setDraft(numeric);
          pendingRef.current = numeric;
          if (rafRef.current === null) {
            rafRef.current = requestAnimationFrame(() => {
              rafRef.current = null;
              const committed = pendingRef.current;
              pendingRef.current = null;
              if (committed !== null) onChange(committed);
            });
          }
        }}
        onValueCommitted={(next) => {
          if (rafRef.current !== null) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
          }
          pendingRef.current = null;
          const numeric = Number(next);
          setDraft(numeric);
          onChange(numeric);
        }}
      />
    </NumberField.Root>
  );
}
