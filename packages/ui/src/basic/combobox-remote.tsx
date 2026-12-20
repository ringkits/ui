import { AsyncOptionsFeedback } from './async-options-feedback.js';
import { useId, useMemo, type ReactNode } from 'react';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '../primitives/combobox-parts.js';
import { Label } from '../primitives/label.js';
import type { ControlSize } from '../primitives/input.js';
import { cn } from '../lib/utils.js';
import {
  useAsyncOptions,
  type AsyncOptionsLoadContext,
  type AsyncOptionsLoader,
  type AsyncOptionsStatus,
  type AsyncSelectOption,
} from './async-options.js';

export type AsyncComboboxOption = AsyncSelectOption;
export type AsyncComboboxLoadContext = AsyncOptionsLoadContext;
export type AsyncComboboxLoader = AsyncOptionsLoader;
export type AsyncComboboxStatus = AsyncOptionsStatus;

export interface AsyncComboboxProps {
  label: string;
  loadOptions: AsyncComboboxLoader;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  initialOptions?: AsyncComboboxOption[];
  selectedOption?: AsyncComboboxOption | null;
  minQueryLength?: number;
  debounceMs?: number;
  name?: string;
  placeholder?: string;
  idleMessage?: string;
  loadingMessage?: string;
  emptyMessage?: string;
  retryLabel?: string;
  description?: ReactNode;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  size?: ControlSize;
  className?: string;
  onLoadError?: (error: unknown, query: string) => void;
}

/** Host-loaded single select with controlled query, cancellation and stale-result protection. */
export function AsyncCombobox({
  label,
  loadOptions,
  value,
  defaultValue,
  onValueChange,
  query: controlledQuery,
  defaultQuery,
  onQueryChange,
  initialOptions = [],
  selectedOption,
  minQueryLength = 0,
  debounceMs = 200,
  name,
  placeholder = '输入关键词搜索…',
  idleMessage,
  loadingMessage = '正在查询…',
  emptyMessage = '没有匹配的选项',
  retryLabel = '重试',
  description,
  error,
  disabled = false,
  required = false,
  size = 'default',
  className,
  onLoadError,
}: AsyncComboboxProps) {
  const id = useId();
  const initialSelection =
    selectedOption ?? initialOptions.find((option) => option.value === (value ?? defaultValue));
  const { query, changeQuery, options, status, loadError, retry, cache } = useAsyncOptions({
    loadOptions,
    query: controlledQuery,
    defaultQuery: defaultQuery ?? initialSelection?.label,
    onQueryChange,
    initialOptions,
    selectedOptions: selectedOption ? [selectedOption] : [],
    minQueryLength,
    debounceMs,
    onLoadError,
  });

  const optionMap = useMemo(
    () => new Map(options.map((option) => [option.value, option])),
    [options],
  );
  const items = useMemo(() => options.map((option) => option.value), [options]);
  const describedBy =
    [description ? `${id}-description` : '', error ? `${id}-error` : '']
      .filter(Boolean)
      .join(' ') || undefined;
  const resolvedIdle = idleMessage ?? `请输入至少 ${Math.max(1, minQueryLength)} 个字符`;

  return (
    <div
      data-slot="async-combobox"
      data-status={status}
      className={cn('grid min-w-0 gap-2 text-sm', className)}
    >
      <Label htmlFor={id}>{label}</Label>
      <Combobox<string>
        items={items}
        filteredItems={items}
        filter={null}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => {
          const option = next ? (optionMap.get(next) ?? cache.current.get(next)) : undefined;
          if (option) cache.current.set(option.value, option);
          changeQuery(option?.label ?? '');
          onValueChange?.(next);
        }}
        inputValue={query}
        onInputValueChange={(next, details) => {
          if (
            details.reason === 'input-change' ||
            details.reason === 'input-clear' ||
            details.reason === 'clear-press'
          )
            changeQuery(next);
        }}
        itemToStringLabel={(item) => cache.current.get(item)?.label ?? item}
        disabled={disabled}
        name={name}
      >
        <ComboboxInput
          id={id}
          size={size}
          aria-label={label}
          placeholder={placeholder}
          showClear
          showTrigger={false}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          aria-busy={status === 'loading'}
        />
        <ComboboxContent>
          <AsyncOptionsFeedback
            status={status}
            idleMessage={resolvedIdle}
            loadingMessage={loadingMessage}
            error={loadError}
            retryLabel={retryLabel}
            onRetry={retry}
          >
            <>
              <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
              <ComboboxList>
                {(item: string) => {
                  const option = optionMap.get(item);
                  return (
                    <ComboboxItem key={item} value={item} disabled={option?.disabled}>
                      <span className="min-w-0">
                        <span className="block truncate">{option?.label ?? item}</span>
                        {option?.description && (
                          <span className="block truncate text-xs text-muted-foreground">
                            {option.description}
                          </span>
                        )}
                      </span>
                    </ComboboxItem>
                  );
                }}
              </ComboboxList>
            </>
          </AsyncOptionsFeedback>
        </ComboboxContent>
      </Combobox>
      {description && (
        <p id={`${id}-description`} className="text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
