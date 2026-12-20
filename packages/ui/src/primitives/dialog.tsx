import { ThemePortalScope } from '../theme.js';
import { popupSurfaceClassName } from '../recipes/index.js';
import * as React from 'react';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import {
  LayoutOwnershipContext,
  OverlayLayoutContext,
  useLayoutOwnership,
} from '../lib/layout-context.js';
import { cn, mergeStateClassName } from '../lib/utils.js';

import { Button } from './button.js';
import { XIcon } from 'lucide-react';

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

const dialogSizeClassNames: Record<DialogSize, string> = {
  sm: 'max-w-[min(calc(100%-var(--rui-space-8)),var(--rui-container-sm))]',
  md: 'max-w-[min(calc(100%-var(--rui-space-8)),var(--rui-container-lg))]',
  lg: 'max-w-[min(calc(100%-var(--rui-space-8)),var(--rui-container-2xl))]',
  xl: 'max-w-[min(calc(100%-var(--rui-space-8)),var(--rui-container-4xl))]',
  full: 'max-w-[calc(100%-var(--rui-space-8))]',
};

function Dialog({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return (
    <DialogPrimitive.Portal data-slot="dialog-portal" {...props}>
      <ThemePortalScope>{props.children}</ThemePortalScope>
    </DialogPrimitive.Portal>
  );
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({ className, ...props }: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={mergeStateClassName(
        className,
        'fixed inset-0 isolate z-[var(--rui-z-dialog)] bg-[var(--rui-overlay)] duration-[var(--rui-duration-fast)] supports-backdrop-filter:backdrop-blur-[var(--rui-blur-overlay)] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0',
      )}
      {...props}
    />
  );
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  keepMounted = false,
  variant = 'default',
  size,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean;
  keepMounted?: boolean;
  variant?: 'default' | 'compact';
  size?: DialogSize;
}) {
  const resolvedSize: DialogSize = size ?? (variant === 'compact' ? 'md' : 'sm');
  const overlayLayout = React.useMemo(
    () => ({ kind: 'dialog' as const, size: resolvedSize, narrow: resolvedSize === 'sm' }),
    [resolvedSize],
  );
  return (
    <DialogPortal keepMounted={keepMounted}>
      <DialogOverlay className={keepMounted ? 'data-closed:hidden' : undefined} />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        data-variant={variant}
        data-size={resolvedSize}
        className={mergeStateClassName(
          className,
          [
            // Layout
            'group/dialog-content fixed top-1/2 left-1/2 z-[var(--rui-z-dialog)] flex w-full max-h-[calc(100dvh-var(--rui-space-8))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto has-[[data-slot=dialog-body]]:overflow-hidden',
            // Spacing
            'gap-4',
            // Surface
            'rounded-surface bg-popover',
            // Spacing
            'p-4',
            // Typography
            'text-sm text-popover-foreground',
            // Surface
            popupSurfaceClassName,
            // Motion
            'duration-[var(--rui-duration-fast)]',
            // Surface
            'outline-none',
            // Layout
            dialogSizeClassNames[resolvedSize],
            // Component state
            'data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
          ],
          keepMounted && 'data-closed:hidden',
          variant === 'compact' && 'gap-0 rounded-surface p-0 shadow-[var(--rui-shadow-dialog)]',
        )}
        {...props}
      >
        <OverlayLayoutContext.Provider value={overlayLayout}>
          {children}
        </OverlayLayoutContext.Provider>
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={<Button variant="ghost" className="absolute top-2 right-2" size="icon-sm" />}
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  );
}

function DialogBody({
  className,
  flush = false,
  tabIndex = 0,
  ...props
}: React.ComponentProps<'div'> & {
  flush?: boolean;
}) {
  const parent = useLayoutOwnership();
  const ownership = React.useMemo(
    () => ({
      borderedSurface: parent.borderedSurface,
      insetOwner: flush ? null : 'DialogBody',
    }),
    [flush, parent.borderedSurface],
  );
  return (
    <LayoutOwnershipContext.Provider value={ownership}>
      <div
        data-slot="dialog-body"
        data-flush={flush || undefined}
        tabIndex={tabIndex}
        className={cn(
          'rui-scroll-focus min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain',
          !flush
            ? '-mx-4 px-4 py-1 group-data-[variant=compact]/dialog-content:mx-0 group-data-[variant=compact]/dialog-content:px-[var(--rui-compact-surface-padding-x)] group-data-[variant=compact]/dialog-content:py-[var(--rui-compact-surface-padding-y)]'
            : '-mx-4 group-data-[variant=compact]/dialog-content:mx-0',
          className,
        )}
        {...props}
      />
    </LayoutOwnershipContext.Provider>
  );
}

function DialogHeader({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'div'> & {
  variant?: 'default' | 'compact';
}) {
  return (
    <div
      data-slot="dialog-header"
      data-variant={variant}
      className={cn(
        'flex shrink-0 flex-col gap-2 group-data-[variant=compact]/dialog-content:gap-[var(--rui-compact-surface-gap)] group-data-[variant=compact]/dialog-content:px-[var(--rui-compact-surface-padding-x)] group-data-[variant=compact]/dialog-content:py-[var(--rui-compact-surface-padding-y)]',
        variant === 'compact' &&
          'gap-[var(--rui-compact-surface-gap)] px-[var(--rui-compact-surface-padding-x)] py-[var(--rui-compact-surface-padding-y)]',
        className,
      )}
      {...props}
    />
  );
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  variant = 'default',
  ...props
}: React.ComponentProps<'div'> & {
  showCloseButton?: boolean;
  variant?: 'default' | 'compact';
}) {
  return (
    <div
      data-slot="dialog-footer"
      data-variant={variant}
      className={cn(
        '-mx-4 -mb-4 flex shrink-0 flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 px-4 py-[var(--rui-action-footer-padding-y)] sm:flex-row sm:justify-end',
        variant === 'compact' &&
          'mx-0 mb-0 flex-row flex-wrap justify-end rounded-b-md bg-transparent px-[var(--rui-compact-surface-padding-x)] py-[var(--rui-compact-surface-padding-y)]',
        className,
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>Close</DialogPrimitive.Close>
      )}
    </div>
  );
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={mergeStateClassName(
        className,
        'font-heading text-base leading-none font-medium group-data-[variant=compact]/dialog-content:text-sm group-data-[variant=compact]/dialog-content:leading-[var(--rui-line-interface)] group-data-[variant=compact]/dialog-content:font-semibold',
      )}
      {...props}
    />
  );
}

function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={mergeStateClassName(
        className,
        'text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground',
      )}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
