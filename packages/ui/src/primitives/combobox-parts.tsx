import {
  fieldBorderClassName,
  fieldElevationClassName,
  fieldTransitionClassName,
  menuItemStateClassName,
  popupMotionClassName,
  popupSurfaceClassName,
} from '../recipes/index.js';
import { ThemePortalScope } from '../theme.js';
import { tokenMetrics } from '@ringkits/tokens/metrics';
import * as React from 'react';
import { Combobox as ComboboxPrimitive } from '@base-ui/react';
import { cn, mergeStateClassName } from '../lib/utils.js';

import { Button } from './button.js';
import type { ControlSize } from './input.js';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from './input-group.js';
import { ChevronDownIcon, XIcon, CheckIcon } from 'lucide-react';

const Combobox = ComboboxPrimitive.Root;

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />;
}

function ComboboxTrigger({ className, children, ...props }: ComboboxPrimitive.Trigger.Props) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={mergeStateClassName(className, "[&_svg:not([class*='size-'])]:size-4")}
      {...props}
    >
      {children}
      <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
    </ComboboxPrimitive.Trigger>
  );
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      aria-label="Clear selection"
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      className={className}
      {...props}
    >
      <XIcon className="pointer-events-none" />
    </ComboboxPrimitive.Clear>
  );
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  size = 'default',
  triggerLabel = 'Toggle options',
  ...props
}: Omit<ComboboxPrimitive.Input.Props, 'size'> & {
  showTrigger?: boolean;
  showClear?: boolean;
  size?: ControlSize;
  triggerLabel?: string;
}) {
  return (
    <InputGroup
      size={size}
      className={cn('w-auto', typeof className === 'string' ? className : undefined)}
    >
      <ComboboxPrimitive.Input
        render={<InputGroupInput disabled={disabled} />}
        className={typeof className === 'function' ? className : undefined}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            aria-label={triggerLabel}
            render={<ComboboxTrigger />}
            data-slot="input-group-button"
            className="group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent"
            disabled={disabled}
          />
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  );
}

function ComboboxContent({
  className,
  side = 'bottom',
  sideOffset = tokenMetrics['space-1'] * 1.5,
  align = 'start',
  alignOffset = 0,
  anchor,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    'side' | 'align' | 'sideOffset' | 'alignOffset' | 'anchor'
  >) {
  return (
    <ComboboxPrimitive.Portal>
      <ThemePortalScope>
        <ComboboxPrimitive.Positioner
          side={side}
          sideOffset={sideOffset}
          align={align}
          alignOffset={alignOffset}
          anchor={anchor}
          className="isolate z-[var(--rui-z-popover)]"
        >
          <ComboboxPrimitive.Popup
            data-slot="combobox-content"
            data-chips={!!anchor}
            className={mergeStateClassName(className, [
              // Layout
              'group/combobox-content relative max-h-(--available-height) w-max min-w-[min(var(--available-width),var(--anchor-width))] max-w-(--available-width) wrap-anywhere origin-(--transform-origin) overflow-hidden',
              // Surface
              'rounded-[var(--rui-component-menu-popup-radius)] bg-popover',
              // Typography
              'text-popover-foreground',
              // Surface
              popupSurfaceClassName,
              // Motion
              popupMotionClassName,
              // Component state
              'data-[chips=true]:min-w-[min(var(--available-width),var(--anchor-width))]',
              // Child and composition rules
              '*:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-[var(--rui-control-height)] *:data-[slot=input-group]:border-[var(--rui-component-input-border-rest)]/30 *:data-[slot=input-group]:bg-input/30',
              '*:data-[slot=input-group]:shadow-none',
            ])}
            {...props}
          />
        </ComboboxPrimitive.Positioner>
      </ThemePortalScope>
    </ComboboxPrimitive.Portal>
  );
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={mergeStateClassName(
        className,
        'no-scrollbar max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1 overflow-y-auto overscroll-contain px-[var(--rui-component-menu-popup-padding-x)] py-[var(--rui-component-menu-popup-padding-y)] data-empty:p-0',
      )}
      {...props}
    />
  );
}

function ComboboxItem({ className, children, ...props }: ComboboxPrimitive.Item.Props) {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={mergeStateClassName(className, [
        // Layout
        'relative flex w-full cursor-default items-center',
        // Spacing
        'gap-[var(--rui-component-menu-item-gap)]',
        // Surface
        'rounded-[var(--rui-component-menu-item-radius)]',
        // Spacing
        'py-[var(--rui-component-menu-item-padding-y)] pr-[var(--rui-component-menu-inset-padding-x)] pl-[var(--rui-component-menu-item-padding-x)]',
        // Typography
        'text-[length:var(--rui-component-menu-font-size)] leading-[var(--rui-component-menu-item-line-height)]',
        // Surface
        'outline-hidden',
        // Layout
        'select-none',
        // Component state
        menuItemStateClassName,
        // Disabled state
        'data-disabled:pointer-events-none',
        // Child and composition rules
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[var(--rui-component-menu-icon-size)]",
      ])}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-[var(--rui-component-menu-item-padding-x)] flex size-[var(--rui-component-menu-icon-size)] items-center justify-center" />
        }
      >
        <CheckIcon className="pointer-events-none" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  );
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return <ComboboxPrimitive.Group data-slot="combobox-group" className={className} {...props} />;
}

function ComboboxLabel({ className, ...props }: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={mergeStateClassName(
        className,
        'px-[var(--rui-component-menu-item-padding-x)] py-1.5 text-xs text-muted-foreground',
      )}
      {...props}
    />
  );
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />;
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={mergeStateClassName(
        className,
        'hidden w-full justify-center py-2 text-center text-sm text-muted-foreground group-data-empty/combobox-content:flex',
      )}
      {...props}
    />
  );
}

function ComboboxSeparator({ className, ...props }: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={mergeStateClassName(
        className,
        'mx-[var(--rui-component-menu-separator-inset)] my-[var(--rui-component-menu-separator-margin-y)] h-px bg-border',
      )}
      {...props}
    />
  );
}

function ComboboxChips({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips> & ComboboxPrimitive.Chips.Props) {
  return (
    <ComboboxPrimitive.Chips
      data-slot="combobox-chips"
      className={mergeStateClassName(className, [
        // Layout
        'flex min-h-[var(--rui-control-height)] flex-wrap items-center',
        // Spacing
        'gap-1',
        // Surface
        'rounded-[var(--rui-component-input-radius)] border bg-[var(--rui-component-input-bg-rest)] bg-clip-padding',
        fieldBorderClassName,
        fieldElevationClassName,
        // Spacing
        'px-2.5 py-[calc(var(--rui-control-inset)-var(--rui-border-width))]',
        // Typography
        'text-sm',
        // Motion
        fieldTransitionClassName,
        // Keyboard focus
        'focus-within:border-ring focus-within:ring-[length:var(--rui-focus-width)] focus-within:ring-ring/50',
        // Validation state
        'rui-validation',
        // Child and composition rules
        'has-data-[slot=combobox-chip]:px-[calc(var(--rui-control-inset)-var(--rui-border-width))]',
        // Validation state
      ])}
      {...props}
    />
  );
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  showRemove?: boolean;
}) {
  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      className={mergeStateClassName(className, [
        // Layout
        'flex min-h-[calc(var(--rui-component-input-height)-var(--rui-control-inset)*2)] w-fit items-center justify-center',
        // Spacing
        'gap-1',
        // Surface
        'rounded-[var(--rui-component-input-chip-radius)] bg-muted',
        // Spacing
        'px-1.5',
        // Typography
        'text-xs font-medium whitespace-nowrap text-foreground',
        // Disabled state
        'has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-[var(--rui-opacity-disabled)]',
        // Child and composition rules
        'has-data-[slot=combobox-chip-remove]:pr-0',
      ])}
      {...props}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          render={<Button variant="ghost" size="icon-xs" />}
          className="-ml-1 rounded-[inherit] opacity-50 hover:opacity-100"
          data-slot="combobox-chip-remove"
        >
          <XIcon className="pointer-events-none" />
        </ComboboxPrimitive.ChipRemove>
      )}
    </ComboboxPrimitive.Chip>
  );
}

function ComboboxChipsInput({ className, ...props }: ComboboxPrimitive.Input.Props) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      className={mergeStateClassName(className, 'min-w-16 flex-1 outline-none')}
      {...props}
    />
  );
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null);
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
};
