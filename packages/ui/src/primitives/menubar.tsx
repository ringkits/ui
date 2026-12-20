'use client';

import {
  activeSurfaceClassName,
  controlTransitionClassName,
  hoverSurfaceClassName,
  menuItemStateClassName,
  popupSurfaceClassName,
} from '../recipes/index.js';
import { tokenMetrics } from '@ringkits/tokens/metrics';
import * as React from 'react';
import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import { Menubar as MenubarPrimitive } from '@base-ui/react/menubar';
import { cn, mergeStateClassName } from '../lib/utils.js';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from './dropdown-menu.js';
import { CheckIcon } from 'lucide-react';

function Menubar({ className, ...props }: MenubarPrimitive.Props) {
  return (
    <MenubarPrimitive
      data-slot="menubar"
      className={mergeStateClassName(
        className,
        'flex h-[var(--rui-button-height)] items-center gap-0.5 rounded-[var(--rui-component-menu-popup-radius)] border p-[var(--rui-control-inset)]',
      )}
      {...props}
    />
  );
}

function MenubarMenu({ ...props }: React.ComponentProps<typeof DropdownMenu>) {
  return <DropdownMenu data-slot="menubar-menu" {...props} />;
}

function MenubarGroup({ ...props }: React.ComponentProps<typeof DropdownMenuGroup>) {
  return <DropdownMenuGroup data-slot="menubar-group" {...props} />;
}

function MenubarPortal({ ...props }: React.ComponentProps<typeof DropdownMenuPortal>) {
  return <DropdownMenuPortal data-slot="menubar-portal" {...props} />;
}

function MenubarTrigger({ className, ...props }: React.ComponentProps<typeof DropdownMenuTrigger>) {
  return (
    <DropdownMenuTrigger
      data-slot="menubar-trigger"
      className={mergeStateClassName(
        className,
        'flex items-center h-full rounded-[var(--rui-component-menu-bar-item-radius)] px-2 text-[length:var(--rui-action-font-size)] font-normal outline-hidden select-none',
        hoverSurfaceClassName,
        activeSurfaceClassName,
        controlTransitionClassName,
      )}
      {...props}
    />
  );
}

function MenubarContent({
  className,
  align = 'start',
  alignOffset = -tokenMetrics['space-1'],
  sideOffset = tokenMetrics['space-2'],
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      data-slot="menubar-content"
      align={align}
      alignOffset={alignOffset}
      sideOffset={sideOffset}
      className={mergeStateClassName(className, [
        // Layout
        'min-w-36',
        // Surface
        'rounded-[var(--rui-component-menu-popup-radius)] bg-popover',
        // Spacing
        'px-[var(--rui-component-menu-popup-padding-x)] py-[var(--rui-component-menu-popup-padding-y)]',
        // Typography
        'text-popover-foreground',
        // Surface
        popupSurfaceClassName,
        // Motion is inherited from DropdownMenuContent.
      ])}
      {...props}
    />
  );
}

function MenubarItem({
  className,
  inset,
  variant = 'default',
  ...props
}: React.ComponentProps<typeof DropdownMenuItem>) {
  return (
    <DropdownMenuItem
      data-slot="menubar-item"
      data-inset={inset}
      data-variant={variant}
      className={mergeStateClassName(className, [
        // Layout
        'group/menubar-item',
        // Spacing
        'gap-[var(--rui-component-menu-item-gap)]',
        // Surface
        'rounded-[var(--rui-component-menu-item-radius)]',
        // Spacing
        'px-[var(--rui-component-menu-item-padding-x)] py-[var(--rui-component-menu-item-padding-y)]',
        // Typography
        'text-[length:var(--rui-component-menu-font-size)] leading-[var(--rui-component-menu-item-line-height)]',
        // Component state
        'data-inset:pl-[var(--rui-component-menu-inset-padding-x)]',
        // Child and composition rules
        "[&_svg:not([class*='size-'])]:size-[var(--rui-component-menu-icon-size)]",
        // Component state
        'data-[variant=destructive]:*:[svg]:text-[var(--rui-component-menu-item-fg-destructive)]!',
      ])}
      {...props}
    />
  );
}

function MenubarCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: MenuPrimitive.CheckboxItem.Props & {
  inset?: boolean;
}) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="menubar-checkbox-item"
      data-inset={inset}
      className={mergeStateClassName(className, [
        // Layout
        'relative flex cursor-default items-center',
        // Spacing
        'gap-[var(--rui-component-menu-item-gap)]',
        // Surface
        'rounded-[var(--rui-component-menu-item-radius)]',
        // Spacing
        'py-[var(--rui-component-menu-item-padding-y)] pr-[var(--rui-component-menu-item-padding-x)] pl-[var(--rui-component-menu-inset-padding-x)]',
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
        '[&_svg]:pointer-events-none [&_svg]:shrink-0',
      ])}
      checked={checked}
      {...props}
    >
      <span className="pointer-events-none absolute left-[var(--rui-component-menu-item-padding-x)] flex size-[var(--rui-component-menu-icon-size)] items-center justify-center [&_svg:not([class*='size-'])]:size-[var(--rui-component-menu-icon-size)]">
        <MenuPrimitive.CheckboxItemIndicator>
          <CheckIcon />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

function MenubarRadioGroup({ ...props }: React.ComponentProps<typeof DropdownMenuRadioGroup>) {
  return <DropdownMenuRadioGroup data-slot="menubar-radio-group" {...props} />;
}

function MenubarRadioItem({
  className,
  children,
  inset,
  ...props
}: MenuPrimitive.RadioItem.Props & {
  inset?: boolean;
}) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="menubar-radio-item"
      data-inset={inset}
      className={mergeStateClassName(className, [
        // Layout
        'relative flex cursor-default items-center',
        // Spacing
        'gap-[var(--rui-component-menu-item-gap)]',
        // Surface
        'rounded-[var(--rui-component-menu-item-radius)]',
        // Spacing
        'py-[var(--rui-component-menu-item-padding-y)] pr-[var(--rui-component-menu-item-padding-x)] pl-[var(--rui-component-menu-inset-padding-x)]',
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
      <span className="pointer-events-none absolute left-[var(--rui-component-menu-item-padding-x)] flex size-[var(--rui-component-menu-icon-size)] items-center justify-center [&_svg:not([class*='size-'])]:size-[var(--rui-component-menu-icon-size)]">
        <MenuPrimitive.RadioItemIndicator>
          <CheckIcon />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  );
}

function MenubarLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuLabel> & {
  inset?: boolean;
}) {
  return (
    <DropdownMenuLabel
      data-slot="menubar-label"
      data-inset={inset}
      className={mergeStateClassName(
        className,
        'px-[var(--rui-component-menu-item-padding-x)] py-[var(--rui-component-menu-item-padding-y)] text-xs font-medium data-inset:pl-[var(--rui-component-menu-inset-padding-x)]',
      )}
      {...props}
    />
  );
}

function MenubarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuSeparator>) {
  return (
    <DropdownMenuSeparator
      data-slot="menubar-separator"
      className={mergeStateClassName(
        className,
        'mx-[var(--rui-component-menu-separator-inset)] my-[var(--rui-component-menu-separator-margin-y)] h-px bg-border',
      )}
      {...props}
    />
  );
}

function MenubarShortcut({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuShortcut>) {
  return (
    <DropdownMenuShortcut
      data-slot="menubar-shortcut"
      className={cn(
        'ml-auto text-xs tracking-widest text-muted-foreground group-focus/menubar-item:text-accent-foreground',
        className,
      )}
      {...props}
    />
  );
}

function MenubarSub({ ...props }: React.ComponentProps<typeof DropdownMenuSub>) {
  return <DropdownMenuSub data-slot="menubar-sub" {...props} />;
}

function MenubarSubTrigger({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuSubTrigger> & {
  inset?: boolean;
}) {
  return (
    <DropdownMenuSubTrigger
      data-slot="menubar-sub-trigger"
      data-inset={inset}
      className={mergeStateClassName(className, [
        'gap-[var(--rui-component-menu-item-gap)] rounded-[var(--rui-component-menu-item-radius)] px-[var(--rui-component-menu-item-padding-x)] py-[var(--rui-component-menu-item-padding-y)]',
        'text-[length:var(--rui-component-menu-font-size)] leading-[var(--rui-component-menu-item-line-height)]',
        'data-inset:pl-[var(--rui-component-menu-inset-padding-x)]',
        "[&_svg:not([class*='size-'])]:size-[var(--rui-component-menu-icon-size)]",
      ])}
      {...props}
    />
  );
}

function MenubarSubContent({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuSubContent>) {
  return (
    <DropdownMenuSubContent
      data-slot="menubar-sub-content"
      className={mergeStateClassName(className, [
        // Layout
        'min-w-32',
        // Surface
        'rounded-[var(--rui-component-menu-popup-radius)] bg-popover',
        // Spacing
        'px-[var(--rui-component-menu-popup-padding-x)] py-[var(--rui-component-menu-popup-padding-y)]',
        // Typography
        'text-popover-foreground',
        // Surface
        popupSurfaceClassName,
        // Motion is inherited from DropdownMenuSubContent.
      ])}
      {...props}
    />
  );
}

export {
  Menubar,
  MenubarPortal,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarGroup,
  MenubarSeparator,
  MenubarLabel,
  MenubarItem,
  MenubarShortcut,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
};
