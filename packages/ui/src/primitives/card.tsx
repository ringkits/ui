import * as React from 'react';
import {
  LayoutOwnershipContext,
  useLayoutOwnership,
  warnLayoutMisuse,
} from '../lib/layout-context.js';
import { cn } from '../lib/utils.js';
import { panelSurfaceClassName } from '../recipes/index.js';

const CARD_OWNERSHIP = { insetOwner: null, borderedSurface: 'Card' } as const;

function Card({
  className,
  size = 'default',
  ...props
}: React.ComponentProps<'div'> & { size?: 'default' | 'sm' }) {
  const parent = useLayoutOwnership();
  if (parent.borderedSurface === 'Card') {
    warnLayoutMisuse(
      'nested-card',
      'Avoid nesting <Card> inside another <Card>. Use flat sections or <Separator> inside <CardContent> instead.',
    );
  }
  return (
    <LayoutOwnershipContext.Provider value={CARD_OWNERSHIP}>
      <div
        data-slot="card"
        data-size={size}
        className={cn(
          [
            // Layout
            'group/card flex flex-col',
            // Spacing
            'gap-0',
            // Layout
            'overflow-hidden',
            // Surface
            'rounded-[var(--rui-component-card-radius)]',
            panelSurfaceClassName,
            // Typography
            'text-sm',
            // Child and composition rules
            '[&>[data-slot=card-header]:not(.border-b):has(+[data-slot=card-content])]:pb-0 [&>[data-slot=card-header]:not(.border-b)+[data-slot=card-content]]:pt-[var(--rui-component-card-text-gap)]',
          ],
          className,
        )}
        {...props}
      />
    </LayoutOwnershipContext.Provider>
  );
}

function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        [
          'group/card-header @container/card-header grid auto-rows-min items-start',
          'gap-[var(--rui-component-card-text-gap)]',
          'px-[var(--rui-component-card-padding-x)] py-[var(--rui-component-card-padding-y)]',
          'has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]',
        ],
        className,
      )}
      {...props}
    />
  );
}

function CardTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        'font-heading text-base leading-snug font-medium group-data-[size=sm]/card:text-sm dense:text-sm',
        className,
      )}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-description"
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  );
}

function CardAction({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-action"
      className={cn('col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  const parent = useLayoutOwnership();
  const duplicateInset = parent.insetOwner === 'CardContent';
  if (duplicateInset) {
    warnLayoutMisuse(
      'nested-card-content',
      '<CardContent> cannot be nested inside another <CardContent>. Remove the inner <CardContent> to avoid double padding.',
    );
  }
  return (
    <LayoutOwnershipContext.Provider
      value={{
        borderedSurface: parent.borderedSurface ?? 'Card',
        insetOwner: 'CardContent',
      }}
    >
      <div
        data-slot="card-content"
        className={cn(
          !duplicateInset &&
            'px-[var(--rui-component-card-padding-x)] py-[var(--rui-component-card-padding-y)]',
          className,
        )}
        {...props}
      />
    </LayoutOwnershipContext.Provider>
  );
}

function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        'flex items-center border-t bg-muted/50 px-[var(--rui-component-card-padding-x)] py-[var(--rui-component-card-padding-y)]',
        className,
      )}
      {...props}
    />
  );
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent };
