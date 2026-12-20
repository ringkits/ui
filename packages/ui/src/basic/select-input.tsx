'use client';

import * as React from 'react';
import type { Select as SelectPrimitive } from '@base-ui/react/select';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '../primitives/select.js';
import { Input } from '../primitives/input.js';
import { Spinner } from '../primitives/spinner.js';
import { isComposingKey } from '../lib/keyboard.js';
import { useThemeDefaults } from '../theme.js';

export interface SelectOption<Value extends string | number = string> {
  value: Value;
  label: React.ReactNode;
  disabled?: boolean;
  group?: string;
  textValue?: string;
}

export type SelectInputProps<Value extends string | number = string> = Pick<
  SelectPrimitive.Root.Props<Value>,
  'value' | 'defaultValue' | 'name' | 'form' | 'autoComplete' | 'required' | 'readOnly' | 'disabled'
> &
  Omit<
    React.ComponentProps<typeof SelectTrigger>,
    | 'value'
    | 'defaultValue'
    | 'name'
    | 'form'
    | 'autoComplete'
    | 'disabled'
    | 'children'
    | 'render'
    | 'onChange'
  > & {
    options: readonly SelectOption<Value>[];
    filter?: boolean;
    filterLabel?: string;
    loading?: boolean;
    emptyMessage?: React.ReactNode;
    placeholder?: React.ReactNode;
    clearLabel?: string;
  } & (
    | {
        showClear?: false;
        onValueChange?: (value: Value, details: SelectPrimitive.Root.ChangeEventDetails) => void;
      }
    | {
        showClear: true;
        onValueChange?: (
          value: Value | null,
          details: SelectPrimitive.Root.ChangeEventDetails,
        ) => void;
      }
  );

/**
 * Data-driven single select for application forms and toolbars.
 * Uses the same Graphite Select parts as compound compositions, including its portalled menu.
 * Null represents no selection; selecting an option reports its non-null value.
 * The ref, id, label and validation attributes belong to the focusable trigger.
 */
export function SelectInput<Value extends string | number = string>({
  options,
  showClear,
  clearLabel = '清除选择',
  filter = false,
  filterLabel = '筛选选项',
  loading = false,
  emptyMessage = '没有匹配的选项',
  value,
  defaultValue,
  onValueChange,
  placeholder: placeholderProp,
  name,
  form,
  autoComplete,
  required,
  readOnly,
  disabled,
  ...triggerProps
}: SelectInputProps<Value>) {
  const themed = useThemeDefaults('SelectInput');
  const placeholder = placeholderProp ?? themed.placeholder ?? '请选择';
  const filterInput = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState('');
  const groups = new Map<string, SelectOption<Value>[]>();
  const term = filter ? query.trim().toLocaleLowerCase() : '';
  for (const option of options) {
    const text =
      option.textValue ?? (typeof option.label === 'string' ? option.label : String(option.value));
    if (term && !text.toLocaleLowerCase().includes(term)) continue;
    const key = option.group ?? '';
    const group = groups.get(key);
    if (group) group.push(option);
    else groups.set(key, [option]);
  }
  return (
    <Select<Value>
      items={options}
      value={value}
      defaultValue={defaultValue}
      name={name}
      form={form}
      autoComplete={autoComplete}
      required={required}
      readOnly={readOnly}
      disabled={disabled || loading}
      onOpenChangeComplete={(open) => {
        if (filter && open) filterInput.current?.focus();
      }}
      onOpenChange={(open) => {
        if (!open) setQuery('');
      }}
      onValueChange={(next, details) => {
        if (next !== null) onValueChange?.(next, details);
        else if (showClear) onValueChange?.(null, details);
      }}
    >
      <SelectTrigger {...triggerProps} aria-busy={loading || undefined}>
        {loading && <Spinner aria-hidden="true" />}
        <SelectValue placeholder={placeholder}>
          {(selected) => options.find((option) => option.value === selected)?.label ?? placeholder}
        </SelectValue>
      </SelectTrigger>
      <SelectContent
        align="start"
        alignItemWithTrigger={false}
        header={
          filter ? (
            <div className="p-1">
              <Input
                ref={filterInput}
                aria-label={filterLabel}
                placeholder={filterLabel}
                value={query}
                size="sm"
                className="rounded-[var(--rui-component-menu-item-radius)]"
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    isComposingKey(event.nativeEvent) ||
                    !['ArrowDown', 'ArrowUp', 'Escape', 'Tab'].includes(event.key)
                  ) {
                    event.stopPropagation();
                    return;
                  }
                  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                    event.preventDefault();
                    event.stopPropagation();
                    const items = event.currentTarget
                      .closest('[data-slot="select-content"]')
                      ?.querySelectorAll<HTMLElement>('[role="option"]:not([data-disabled])');
                    items?.[event.key === 'ArrowDown' ? 0 : items.length - 1]?.focus();
                  }
                }}
              />
            </div>
          ) : undefined
        }
      >
        {groups.size === 0 && (
          <div role="status" className="px-3 py-2 text-sm text-muted-foreground">
            {emptyMessage}
          </div>
        )}
        {Array.from(groups, ([group, members]) => (
          <SelectGroup key={group}>
            {group && <SelectLabel>{group}</SelectLabel>}
            {members.map((option) => (
              <SelectItem
                key={`${typeof option.value}:${option.value}`}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
        {showClear && !query.trim() && (
          <SelectGroup>
            <SelectItem value={null}>{clearLabel}</SelectItem>
          </SelectGroup>
        )}
      </SelectContent>
    </Select>
  );
}
