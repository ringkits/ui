import { useId } from 'react';
import type { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import {
  Combobox as Root,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '../primitives/combobox-parts.js';
import { Field, FieldDescription, FieldError } from '../primitives/field.js';
import { AsyncCombobox, type AsyncComboboxProps } from './combobox-remote.js';
import { AsyncMultiSelect, type AsyncMultiSelectProps } from './combobox-remote-multiple.js';
import {
  MultiSelect as LocalMultiSelect,
  type MultiSelectProps as LocalMultiSelectProps,
} from './combobox-multiple.js';
import type { ControlSize } from '../primitives/input.js';
import type { MultiSelectOption } from './combobox-options.js';

type LocalSingle = Pick<
  AsyncComboboxProps,
  | 'label'
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
  | 'disabled'
  | 'required'
  | 'name'
  | 'description'
  | 'error'
  | 'placeholder'
  | 'emptyMessage'
  | 'className'
> & {
  multiple?: false;
  options: MultiSelectOption[];
  size?: ControlSize;
};
export type ComboboxProps =
  | LocalSingle
  | (AsyncComboboxProps & { multiple?: false })
  | ((LocalMultiSelectProps | AsyncMultiSelectProps) & { multiple: true });

function LocalSingleSelect({
  options,
  label,
  placeholder,
  value,
  defaultValue,
  onValueChange,
  name,
  disabled,
  required,
  description,
  error,
  emptyMessage = '没有匹配的选项',
  size = 'default',
  className,
}: LocalSingle) {
  const id = useId();
  const labels = new Map(options.map((option) => [option.value, option]));
  return (
    <Field label={label} htmlFor={id} className={className}>
      <Root<string>
        items={options.map((option) => option.value)}
        itemToStringLabel={(key) => labels.get(key)?.label ?? key}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        name={name}
        required={required}
        disabled={disabled}
      >
        <ComboboxInput
          id={id}
          size={size}
          showClear
          disabled={disabled}
          aria-invalid={!!error || undefined}
          aria-describedby={
            [description && id + '-hint', error && id + '-error'].filter(Boolean).join(' ') ||
            undefined
          }
          placeholder={placeholder}
        />
        <ComboboxContent>
          <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
          <ComboboxList>
            {(key: string) => (
              <ComboboxItem key={key} value={key} disabled={labels.get(key)?.disabled}>
                {labels.get(key)?.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Root>
      {description && <FieldDescription id={id + '-hint'}>{description}</FieldDescription>}
      {error && <FieldError id={id + '-error'}>{error}</FieldError>}
    </Field>
  );
}

function ManagedCombobox(props: ComboboxProps) {
  if (props.multiple === true) {
    return 'loadOptions' in props ? (
      <AsyncMultiSelect {...props} />
    ) : (
      <LocalMultiSelect {...props} />
    );
  }
  return 'loadOptions' in props ? <AsyncCombobox {...props} /> : <LocalSingleSelect {...props} />;
}

/** Supply options or a loader for a managed field, or compose the Base UI parts with items. */
export function Combobox(props: LocalSingle): React.JSX.Element;
export function Combobox(props: LocalMultiSelectProps & { multiple: true }): React.JSX.Element;
export function Combobox(props: AsyncComboboxProps & { multiple?: false }): React.JSX.Element;
export function Combobox(props: AsyncMultiSelectProps & { multiple: true }): React.JSX.Element;
export function Combobox(props: ComboboxProps): React.JSX.Element;
export function Combobox<Value, Multiple extends boolean | undefined = false, Item = Value>(
  props: BaseCombobox.Root.Props<Value, Multiple, Item>,
): React.JSX.Element;
export function Combobox<Value, Multiple extends boolean | undefined = false, Item = Value>(
  props: BaseCombobox.Root.Props<Value, Multiple, Item> | ComboboxProps,
) {
  if ('loadOptions' in props || 'options' in props) {
    return <ManagedCombobox {...props} />;
  }
  return <Root<Value, Multiple, Item> {...props} />;
}

export * from '../primitives/combobox-parts.js';
