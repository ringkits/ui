'use client';

import { focusRingClassName, interactiveItemTransitionClassName } from '../recipes/index.js';
import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';
import { cva, type VariantProps } from 'class-variance-authority';
import { mergeStateClassName } from '../lib/utils.js';

function Tabs({ className, orientation = 'horizontal', ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={mergeStateClassName(
        className,
        'group/tabs flex min-w-0 gap-[var(--rui-content-gap)] data-horizontal:flex-col',
      )}
      {...props}
    />
  );
}

const tabsListVariants = cva(
  [
    // Layout
    'group/tabs-list inline-flex w-fit max-w-full items-center justify-center',
    'group-data-horizontal/tabs:justify-start group-data-horizontal/tabs:overflow-x-auto',
    'group-data-horizontal/tabs:[scrollbar-width:none]',
    // Surface
    'rounded-[var(--rui-radius-track)]',
    // Spacing
    'p-[var(--rui-control-inset)]',
    // Typography
    'text-muted-foreground',
    // Component state
    'group-data-horizontal/tabs:h-[var(--rui-button-height)]',
    'group-data-horizontal/tabs:data-[variant=line]:h-[calc(var(--rui-button-height)+var(--rui-border-width))]',
    'data-[variant=line]:p-0 group-data-vertical/tabs:h-fit',
    'group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none',
  ],
  {
    variants: {
      variant: {
        default: ['bg-[var(--rui-hover)] dark:bg-muted'],
        line: [
          'gap-[var(--rui-content-gap-sm)] bg-transparent',
          'group-data-horizontal/tabs:w-full',
          'group-data-horizontal/tabs:border-b group-data-horizontal/tabs:border-border',
          'group-data-vertical/tabs:border-r group-data-vertical/tabs:border-border',
        ],
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

function TabsList({
  className,
  variant = 'default',
  animated = false,
  children,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants> & { animated?: boolean }) {
  const showIndicator = animated && variant === 'default';
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      data-animated={showIndicator || undefined}
      className={mergeStateClassName(
        className,
        tabsListVariants({ variant }),
        showIndicator && 'relative isolate',
      )}
      {...props}
    >
      {children}
      {showIndicator && <TabsPrimitive.Indicator data-slot="tabs-indicator" aria-hidden="true" />}
    </TabsPrimitive.List>
  );
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={mergeStateClassName(
        className,
        [
          // Layout
          'relative inline-flex group-data-horizontal/tabs:h-full group-data-vertical/tabs:h-[var(--rui-button-height)] flex-1 items-center justify-center',
          'group-data-[variant=line]/tabs-list:flex-none',
          // Spacing
          'gap-1.5',
          // Surface
          'rounded-[var(--rui-radius-track-inset)] border border-transparent',
          // Spacing
          'px-[var(--rui-button-padding-x)] py-0',
          // Typography
          'text-[length:var(--rui-action-font-size)] font-normal whitespace-nowrap text-muted-foreground',
          // Motion
          interactiveItemTransitionClassName,
          // Component state
          'group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start',
          // Pointer interaction
          'hover:text-foreground',
          // Keyboard focus
          focusRingClassName,
          'focus-visible:outline-1 focus-visible:outline-ring',
          // Disabled state
          'disabled:pointer-events-none disabled:opacity-[var(--rui-opacity-disabled)]',
          // Child and composition rules
          'has-data-[icon=inline-end]:pr-1 has-data-[icon=inline-start]:pl-1',
          // Disabled state
          'aria-disabled:pointer-events-none aria-disabled:opacity-[var(--rui-opacity-disabled)]',
          // Dark theme
          'dark:text-muted-foreground dark:hover:text-foreground',
          // Component state
          'group-data-[variant=default]/tabs-list:data-active:shadow-[var(--rui-control-elevation)]',
          'group-data-[variant=line]/tabs-list:data-active:shadow-none',
          // Child and composition rules
          '[&_svg]:pointer-events-none [&_svg]:shrink-0',
          "[&_svg:not([class*='size-'])]:size-3",
        ],
        'group-data-[variant=line]/tabs-list:rounded-none group-data-[variant=line]/tabs-list:border-0',
        'group-data-[variant=line]/tabs-list:bg-transparent',
        'group-data-[variant=line]/tabs-list:data-active:bg-transparent',
        'dark:group-data-[variant=line]/tabs-list:data-active:border-transparent',
        'dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent',
        'data-active:bg-[var(--rui-elevated)] data-active:font-medium data-active:text-foreground',
        'dark:data-active:bg-[var(--rui-component-tabs-active-bg)]',
        [
          // Layout
          'after:absolute after:bg-foreground after:opacity-0 after:transition-opacity',
          // Component state
          'group-data-horizontal/tabs:after:inset-x-0',
          'group-data-horizontal/tabs:after:bottom-[calc(-1*var(--rui-border-width))]',
          'group-data-horizontal/tabs:after:h-[var(--rui-outline-width)]',
          'group-data-vertical/tabs:after:inset-y-0',
          'group-data-vertical/tabs:after:right-[calc(-1*var(--rui-border-width))]',
          'group-data-vertical/tabs:after:w-[var(--rui-outline-width)]',
          'group-data-[variant=line]/tabs-list:data-active:after:opacity-100',
        ],
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={mergeStateClassName(className, 'rui-scroll-focus min-w-0 flex-1 text-sm')}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
