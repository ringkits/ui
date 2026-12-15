'use client';
import {
  menuItemStateClassName,
  popupMotionClassName,
  popupSurfaceClassName,
} from '../recipes/index.js';
import { ThemePortalScope } from '../theme.js';

import { tokenMetrics } from '@ringkits/tokens/metrics';
import * as React from 'react';
import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu';
import { cn, mergeStateClassName } from '../lib/utils.js';
import { ChevronRightIcon, CheckIcon } from 'lucide-react';

function ContextMenu({ ...props }: ContextMenuPrimitive.Root.Props) {
  return <ContextMenuPrimitive.Root data-slot="context-menu" {...props} />;
}

function ContextMenuPortal({ ...props }: ContextMenuPrimitive.Portal.Props) {
  return (
    <ContextMenuPrimitive.Portal data-slot="context-menu-portal" {...props}>
      <ThemePortalScope>{props.children}</ThemePortalScope>
    </ContextMenuPrimitive.Portal>
  );
}

function ContextMenuTrigger({ className, ...props }: ContextMenuPrimitive.Trigger.Props) {
  return (
    <ContextMenuPrimitive.Trigger
      data-slot="context-menu-trigger"
      className={mergeStateClassName(className, 'select-none')}
      {...props}
    />
  );
}

function ContextMenuContent({
  className,
  align = 'start',
  alignOffset = tokenMetrics['space-1'],
  side = 'right',
  sideOffset = 0,
  ...props
}: ContextMenuPrimitive.Popup.Props &
  Pick<ContextMenuPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'>) {
  return (
    <ContextMenuPrimitive.Portal>
      <ThemePortalScope>
        <ContextMenuPrimitive.Positioner
          className="isolate z-[var(--rui-z-popover)] outline-none"
          align={align}
          alignOffset={alignOffset}
          side={side}
          sideOffset={sideOffset}
        >
          <ContextMenuPrimitive.Popup
            data-slot="context-menu-content"
            className={mergeStateClassName(className, [
              // Layout
              'z-[var(--rui-z-popover)] max-h-(--available-height) w-max min-w-36 max-w-(--available-width) wrap-anywhere origin-(--transform-origin) overflow-x-hidden overflow-y-auto',
              // Surface
              'rounded-[var(--rui-component-menu-popup-radius)] bg-popover',
              // Spacing
              'px-[var(--rui-component-menu-popup-padding-x)] py-[var(--rui-component-menu-popup-padding-y)]',
              // Typography
              'text-popover-foreground',
              // Surface
              popupSurfaceClassName,
              // Surface
              'outline-none',
              // Motion
              popupMotionClassName,
            ])}
            {...props}
          />
        </ContextMenuPrimitive.Positioner>
      </ThemePortalScope>
    </ContextMenuPrimitive.Portal>
  );
}

function ContextMenuGroup({ ...props }: ContextMenuPrimitive.Group.Props) {
  return <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />;
}

function ContextMenuLabel({
  className,
  inset,
  ...props
}: ContextMenuPrimitive.GroupLabel.Props & {
  inset?: boolean;
}) {
  return (
    <ContextMenuPrimitive.GroupLabel
      data-slot="context-menu-label"
      data-inset={inset}
      className={mergeStateClassName(
        className,
        'px-[var(--rui-component-menu-item-padding-x)] py-[var(--rui-component-menu-item-padding-y)] text-xs font-medium text-muted-foreground data-inset:pl-[var(--rui-component-menu-inset-padding-x)]',
      )}
      {...props}
    />
  );
}

function ContextMenuItem({
  className,
  inset,
  variant = 'default',
  ...props
}: ContextMenuPrimitive.Item.Props & {
  inset?: boolean;
  variant?: 'default' | 'destructive';
}) {
  return (
    <ContextMenuPrimitive.Item
      data-slot="context-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={mergeStateClassName(className, [
        // Layout
        'group/context-menu-item relative flex cursor-default items-center',
        // Spacing
        'gap-[var(--rui-component-menu-item-gap)]',
        // Surface
        'rounded-[var(--rui-component-menu-item-radius)]',
        // Spacing
        'px-[var(--rui-component-menu-item-padding-x)] py-[var(--rui-component-menu-item-padding-y)]',
        // Typography
        'text-[length:var(--rui-component-menu-font-size)] leading-[var(--rui-component-menu-item-line-height)]',
        // Surface
        'outline-hidden',
        // Layout
        'select-none',
        menuItemStateClassName,
        // Component state
        'data-inset:pl-[var(--rui-component-menu-inset-padding-x)]',
        // Disabled state
        'data-disabled:pointer-events-none',
        // Child and composition rules
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[var(--rui-component-menu-icon-size)]",
      ])}
      {...props}
    />
  );
}

function ContextMenuSub({ ...props }: ContextMenuPrimitive.SubmenuRoot.Props) {
  return <ContextMenuPrimitive.SubmenuRoot data-slot="context-menu-sub" {...props} />;
}

function ContextMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: ContextMenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean;
}) {
  return (
    <ContextMenuPrimitive.SubmenuTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset}
      className={mergeStateClassName(className, [
        // Layout
        'flex cursor-default items-center',
        // Spacing
        'gap-[var(--rui-component-menu-item-gap)]',
        // Surface
        'rounded-[var(--rui-component-menu-item-radius)]',
        // Spacing
        'px-[var(--rui-component-menu-item-padding-x)] py-[var(--rui-component-menu-item-padding-y)]',
        // Typography
        'text-[length:var(--rui-component-menu-font-size)] leading-[var(--rui-component-menu-item-line-height)]',
        // Surface
        'outline-hidden',
        // Layout
        'select-none',
        menuItemStateClassName,
        // Component state
        'data-inset:pl-[var(--rui-component-menu-inset-padding-x)]',
        // Child and composition rules
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[var(--rui-component-menu-icon-size)]",
      ])}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto" />
    </ContextMenuPrimitive.SubmenuTrigger>
  );
}

function ContextMenuSubContent({ ...props }: React.ComponentProps<typeof ContextMenuContent>) {
  return <ContextMenuContent data-slot="context-menu-sub-content" side="right" {...props} />;
}

function ContextMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: ContextMenuPrimitive.CheckboxItem.Props & {
  inset?: boolean;
}) {
  return (
    <ContextMenuPrimitive.CheckboxItem
      data-slot="context-menu-checkbox-item"
      data-inset={inset}
      className={mergeStateClassName(className, [
        // Layout
        'relative flex cursor-default items-center',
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
        // Component state
        'data-inset:pl-[var(--rui-component-menu-inset-padding-x)]',
        // Disabled state
        'data-disabled:pointer-events-none',
        // Child and composition rules
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[var(--rui-component-menu-icon-size)]",
      ])}
      checked={checked}
      {...props}
    >
      <span className="pointer-events-none absolute right-[var(--rui-component-menu-item-padding-x)]">
        <ContextMenuPrimitive.CheckboxItemIndicator>
          <CheckIcon />
        </ContextMenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.CheckboxItem>
  );
}

function ContextMenuRadioGroup({ ...props }: ContextMenuPrimitive.RadioGroup.Props) {
  return <ContextMenuPrimitive.RadioGroup data-slot="context-menu-radio-group" {...props} />;
}

function ContextMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: ContextMenuPrimitive.RadioItem.Props & {
  inset?: boolean;
}) {
  return (
    <ContextMenuPrimitive.RadioItem
      data-slot="context-menu-radio-item"
      data-inset={inset}
      className={mergeStateClassName(className, [
        // Layout
        'relative flex cursor-default items-center',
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
        // Component state
        'data-inset:pl-[var(--rui-component-menu-inset-padding-x)]',
        // Disabled state
        'data-disabled:pointer-events-none',
        // Child and composition rules
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[var(--rui-component-menu-icon-size)]",
      ])}
      {...props}
    >
      <span className="pointer-events-none absolute right-[var(--rui-component-menu-item-padding-x)]">
        <ContextMenuPrimitive.RadioItemIndicator>
          <CheckIcon />
        </ContextMenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.RadioItem>
  );
}

function ContextMenuSeparator({ className, ...props }: ContextMenuPrimitive.Separator.Props) {
  return (
    <ContextMenuPrimitive.Separator
      data-slot="context-menu-separator"
      className={mergeStateClassName(
        className,
        'mx-[var(--rui-component-menu-separator-inset)] my-[var(--rui-component-menu-separator-margin-y)] h-px bg-border',
      )}
      {...props}
    />
  );
}

function ContextMenuShortcut({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="context-menu-shortcut"
      className={cn(
        'ml-auto text-xs tracking-widest text-muted-foreground group-focus/context-menu-item:text-accent-foreground',
        className,
      )}
      {...props}
    />
  );
}

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
};
