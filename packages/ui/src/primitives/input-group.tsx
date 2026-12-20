'use client';

import {
  fieldBorderClassName,
  fieldElevationClassName,
  fieldTransitionClassName,
} from '../recipes/index.js';
import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, mergeStateClassName } from '../lib/utils.js';

import { Button } from './button.js';
import { Input, type ControlSize } from './input.js';
import { Textarea } from './textarea.js';

export interface InputGroupProps extends React.ComponentProps<'div'> {
  /** 输入组高度档位，与 Input、Select、Button 对齐。 */
  size?: ControlSize;
}

function InputGroup({ className, size = 'default', ...props }: InputGroupProps) {
  return (
    <div
      data-slot="input-group"
      data-size={size}
      role="group"
      className={cn(
        [
          // Layout
          'group/input-group relative flex h-[var(--rui-component-input-height)] w-full min-w-0 items-center',
          // Surface
          'rounded-[var(--rui-component-input-radius)] border bg-[var(--rui-component-input-bg-rest)]',
          fieldBorderClassName,
          fieldElevationClassName,
          // Motion
          fieldTransitionClassName,
          // Surface
          'outline-none',
          // Keyboard focus
          'in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0',
          // Toolbar actions have independent availability; only the input disables the group.
          'has-[[data-slot=input-group-control]:disabled]:bg-[var(--rui-component-input-bg-disabled)] has-[[data-slot=input-group-control]:disabled]:opacity-[var(--rui-opacity-disabled)]',
          // Keyboard focus
          'has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-[length:var(--rui-focus-width)] has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50',
          // Validation state
          'rui-validation',
          // Child and composition rules
          'has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5',
        ],
        size === 'xs' &&
          'h-[var(--rui-control-height-xs)] [&_[data-slot=input-group-control]]:text-xs',
        size === 'sm' && 'h-[var(--rui-control-height-sm)]',
        size === 'lg' && 'h-[var(--rui-control-height-lg)]',
        'has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto',
        className,
      )}
      {...props}
    />
  );
}

const inputGroupAddonVariants = cva(
  "flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium text-muted-foreground select-none group-data-[disabled=true]/input-group:opacity-[var(--rui-opacity-disabled)] [&>kbd]:rounded-[var(--rui-component-input-chip-radius)] [&>svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        'inline-start':
          'order-first pl-2 has-[>button]:py-0 has-[>button]:pl-[calc(var(--rui-control-inset)-var(--rui-border-width))] has-[>kbd]:pl-[calc(var(--rui-control-inset)-var(--rui-border-width))]',
        'inline-end':
          'order-last pr-2 has-[>button]:py-0 has-[>button]:pr-[calc(var(--rui-control-inset)-var(--rui-border-width))] has-[>kbd]:pr-[calc(var(--rui-control-inset)-var(--rui-border-width))]',
        'block-start':
          'order-first w-full justify-start px-[var(--rui-component-input-padding-x)] pt-[var(--rui-compact-surface-padding-y)] group-has-[>input]/input-group:pt-[var(--rui-compact-surface-padding-y)] [.border-b]:pb-[var(--rui-compact-surface-padding-y)]',
        'block-end':
          'order-last w-full justify-start px-[var(--rui-component-input-padding-x)] pb-[var(--rui-compact-surface-padding-y)] group-has-[>input]/input-group:pb-[var(--rui-compact-surface-padding-y)] [.border-t]:pt-[var(--rui-compact-surface-padding-y)]',
      },
    },
    defaultVariants: {
      align: 'inline-start',
    },
  },
);

function InputGroupAddon({
  className,
  align = 'inline-start',
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button')) {
          return;
        }
        e.currentTarget.parentElement
          ?.querySelector<HTMLElement>('input:not([type=hidden]), textarea')
          ?.focus();
      }}
      {...props}
    />
  );
}

const inputGroupButtonVariants = cva('flex items-center gap-2 text-sm shadow-none', {
  variants: {
    size: {
      xs: "gap-1 rounded-[var(--rui-component-input-chip-radius)] px-1.5 [&>svg:not([class*='size-'])]:size-3.5",
      sm: 'rounded-[var(--rui-component-input-chip-radius)]',
      'icon-xs': 'rounded-[var(--rui-component-input-chip-radius)] p-0 has-[>svg]:p-0',
      'icon-sm': 'rounded-[var(--rui-component-input-chip-radius)] p-0 has-[>svg]:p-0',
    },
  },
  defaultVariants: {
    size: 'xs',
  },
});

function InputGroupButton({
  className,
  type = 'button',
  variant = 'ghost',
  size = 'xs',
  ...props
}: Omit<React.ComponentProps<typeof Button>, 'size' | 'type'> &
  VariantProps<typeof inputGroupButtonVariants> & {
    type?: 'button' | 'submit' | 'reset';
  }) {
  return (
    <Button
      type={type}
      size={size}
      variant={variant}
      className={mergeStateClassName(className, inputGroupButtonVariants({ size }))}
      {...props}
    />
  );
}

function InputGroupText({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        "flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function InputGroupInput({ className, ...props }: React.ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn(
        'flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent',
        className,
      )}
      {...props}
    />
  );
}

function InputGroupTextarea({
  className,
  resizable = false,
  ...props
}: React.ComponentProps<typeof Textarea>) {
  return (
    <Textarea
      resizable={resizable}
      data-slot="input-group-control"
      className={cn(
        'flex-1 rounded-none border-0 bg-transparent py-[var(--rui-compact-surface-padding-y)] shadow-none ring-0 focus-visible:ring-0 disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent',
        className,
      )}
      {...props}
    />
  );
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
};
