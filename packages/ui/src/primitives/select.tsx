'use client';
import {
  fieldStateClassName,
  focusRingClassName,
  menuItemStateClassName,
  popupMotionClassName,
  popupSurfaceClassName,
} from '../recipes/index.js';
import { ThemePortalScope } from '../theme.js';

import { tokenMetrics } from '@ringkits/tokens/metrics';
import * as React from 'react';
import { Select as SelectPrimitive } from '@base-ui/react/select';
import { mergeStateClassName } from '../lib/utils.js';
import { ChevronDownIcon, CheckIcon, ChevronUpIcon } from 'lucide-react';

/** Graphite-themed product select. The browser picker lives in the separate native entry. */
const Select = SelectPrimitive.Root;

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={mergeStateClassName(
        className,
        'scroll-my-1 px-[var(--rui-component-menu-popup-padding-x)] py-[var(--rui-component-menu-popup-padding-y)]',
      )}
      {...props}
    />
  );
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={mergeStateClassName(className, 'flex min-w-0 flex-1 truncate text-left')}
      {...props}
    />
  );
}

function SelectTrigger({
  className,
  size = 'default',
  children,
  ...props
}: SelectPrimitive.Trigger.Props & {
  size?: 'xs' | 'sm' | 'default' | 'lg';
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={mergeStateClassName(className, [
        // Layout
        'flex min-w-0 w-fit max-w-full items-center justify-between',
        // Spacing
        'gap-1.5',
        // Surface
        'rounded-[var(--rui-component-input-radius)] border',
        fieldStateClassName,
        // Spacing
        'py-0 px-[var(--rui-component-input-padding-x)]',
        // Typography
        'text-[length:var(--rui-component-input-font-size)] whitespace-nowrap',
        // Surface
        'outline-none',
        // Layout
        'select-none',
        // Keyboard focus
        focusRingClassName,
        // Disabled state
        'disabled:cursor-not-allowed disabled:opacity-[var(--rui-opacity-disabled)]',
        // Validation state
        'rui-validation',
        // Component state
        'data-placeholder:text-muted-foreground data-[size=default]:h-[var(--rui-component-input-height)] data-[size=lg]:h-[var(--rui-control-height-lg)] data-[size=sm]:h-[var(--rui-control-height-sm)] data-[size=xs]:h-[var(--rui-control-height-xs)] data-[size=xs]:py-0 data-[size=xs]:text-xs',
        // Child and composition rules
        'data-[size=xs]:[&_svg]:size-3',
        // Component state
        // Child and composition rules
        '*:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5',
        // Validation state
        // Child and composition rules
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      ])}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon
        children={null}
        render={<ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />}
      />
    </SelectPrimitive.Trigger>
  );
}

function SelectContent({
  header,
  className,
  children,
  side = 'bottom',
  sideOffset = tokenMetrics['space-1'],
  align = 'start',
  alignOffset = 0,
  alignItemWithTrigger = false,
  ...props
}: SelectPrimitive.Popup.Props & { header?: React.ReactNode } & Pick<
    SelectPrimitive.Positioner.Props,
    'align' | 'alignOffset' | 'side' | 'sideOffset' | 'alignItemWithTrigger'
  >) {
  return (
    <SelectPrimitive.Portal>
      <ThemePortalScope>
        <SelectPrimitive.Positioner
          side={side}
          sideOffset={sideOffset}
          align={align}
          alignOffset={alignOffset}
          alignItemWithTrigger={alignItemWithTrigger}
          className="isolate z-[var(--rui-z-popover)]"
        >
          <SelectPrimitive.Popup
            data-slot="select-content"
            data-align-trigger={alignItemWithTrigger}
            className={mergeStateClassName(className, [
              // Layout
              'relative isolate z-[var(--rui-z-popover)] max-h-(--available-height) w-max min-w-[min(var(--available-width),max(--spacing(36),var(--anchor-width)))] max-w-(--available-width) wrap-anywhere origin-(--transform-origin) overflow-x-hidden overflow-y-auto',
              // Surface
              'rounded-[var(--rui-component-menu-popup-radius)] bg-popover',
              // Typography
              'text-popover-foreground',
              // Surface
              popupSurfaceClassName,
              // Motion
              popupMotionClassName,
              'data-[align-trigger=true]:transition-none',
            ])}
            {...props}
          >
            {header}
            <SelectScrollUpButton />
            <SelectPrimitive.List className="px-[var(--rui-component-menu-popup-padding-x)] py-[var(--rui-component-menu-popup-padding-y)]">
              {children}
            </SelectPrimitive.List>
            <SelectScrollDownButton />
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </ThemePortalScope>
    </SelectPrimitive.Portal>
  );
}

function SelectLabel({ className, ...props }: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={mergeStateClassName(
        className,
        'px-[var(--rui-component-menu-item-padding-x)] py-1 text-xs text-muted-foreground',
      )}
      {...props}
    />
  );
}

function SelectItem({ className, children, ...props }: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={mergeStateClassName(className, [
        // Layout
        'relative flex min-h-[var(--rui-component-menu-item-height)] w-full cursor-default items-center',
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
        menuItemStateClassName,
        // Disabled state
        'data-disabled:pointer-events-none',
        // Child and composition rules
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[var(--rui-component-menu-icon-size)] *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
      ])}
      {...props}
    >
      <SelectPrimitive.ItemText className="flex min-w-0 flex-1 gap-2 break-words whitespace-normal">
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-[var(--rui-component-menu-item-padding-x)] flex size-[var(--rui-component-menu-icon-size)] items-center justify-center" />
        }
      >
        <CheckIcon className="pointer-events-none" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

function SelectSeparator({ className, ...props }: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={mergeStateClassName(
        className,
        'pointer-events-none mx-[var(--rui-component-menu-separator-inset)] my-[var(--rui-component-menu-separator-margin-y)] h-px bg-border',
      )}
      {...props}
    />
  );
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={mergeStateClassName(
        className,
        "top-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
      )}
      {...props}
    >
      <ChevronUpIcon />
    </SelectPrimitive.ScrollUpArrow>
  );
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={mergeStateClassName(
        className,
        "bottom-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
      )}
      {...props}
    >
      <ChevronDownIcon />
    </SelectPrimitive.ScrollDownArrow>
  );
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};
