import { overlayElevationClassName } from '../recipes/index.js';
import { ThemePortalScope } from '../theme.js';
import * as React from 'react';
import { Dialog as DrawerPrimitive } from '@base-ui/react/dialog';
import {
  LayoutOwnershipContext,
  OverlayLayoutContext,
  useLayoutOwnership,
} from '../lib/layout-context.js';
import { cn, mergeStateClassName } from '../lib/utils.js';

import { Button } from './button.js';
import { XIcon } from 'lucide-react';

export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl';

const drawerSizeClassNames: Record<DrawerSize, string> = {
  sm: 'data-[side=left]:w-3/4 data-[side=right]:w-3/4 data-[side=left]:sm:max-w-[var(--rui-container-sm)] data-[side=right]:sm:max-w-[var(--rui-container-sm)]',
  md: 'data-[side=left]:w-[calc(100%-var(--rui-space-8))] data-[side=right]:w-[calc(100%-var(--rui-space-8))] data-[side=left]:sm:max-w-[var(--rui-container-lg)] data-[side=right]:sm:max-w-[var(--rui-container-lg)]',
  lg: 'data-[side=left]:w-[calc(100%-var(--rui-space-8))] data-[side=right]:w-[calc(100%-var(--rui-space-8))] data-[side=left]:sm:max-w-[var(--rui-container-2xl)] data-[side=right]:sm:max-w-[var(--rui-container-2xl)]',
  xl: 'data-[side=left]:w-[calc(100%-var(--rui-space-8))] data-[side=right]:w-[calc(100%-var(--rui-space-8))] data-[side=left]:sm:max-w-[var(--rui-container-4xl)] data-[side=right]:sm:max-w-[var(--rui-container-4xl)]',
};

function Drawer({ ...props }: DrawerPrimitive.Root.Props) {
  return <DrawerPrimitive.Root data-slot="drawer" {...props} />;
}

function DrawerTrigger({ ...props }: DrawerPrimitive.Trigger.Props) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

function DrawerClose({ ...props }: DrawerPrimitive.Close.Props) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />;
}

function DrawerPortal({ ...props }: DrawerPrimitive.Portal.Props) {
  return (
    <DrawerPrimitive.Portal data-slot="drawer-portal" {...props}>
      <ThemePortalScope>{props.children}</ThemePortalScope>
    </DrawerPrimitive.Portal>
  );
}

function DrawerOverlay({ className, ...props }: DrawerPrimitive.Backdrop.Props) {
  return (
    <DrawerPrimitive.Backdrop
      data-slot="drawer-overlay"
      className={mergeStateClassName(
        className,
        'fixed inset-0 z-[var(--rui-z-dialog)] bg-[var(--rui-overlay)] transition-opacity duration-[var(--rui-duration-normal)] data-ending-style:opacity-0 data-starting-style:opacity-0 supports-backdrop-filter:backdrop-blur-[var(--rui-blur-overlay)]',
      )}
      {...props}
    />
  );
}

function DrawerContent({
  className,
  children,
  side = 'right',
  size = 'sm',
  showCloseButton = true,
  ...props
}: DrawerPrimitive.Popup.Props & {
  side?: 'top' | 'right' | 'bottom' | 'left';
  size?: DrawerSize;
  showCloseButton?: boolean;
}) {
  const overlayLayout = React.useMemo(
    () => ({
      kind: 'drawer' as const,
      size,
      narrow: (side === 'left' || side === 'right') && size === 'sm',
    }),
    [side, size],
  );
  return (
    <DrawerPortal>
      <DrawerOverlay />
      <DrawerPrimitive.Popup
        data-slot="drawer-content"
        data-side={side}
        data-size={size}
        className={mergeStateClassName(className, [
          // Layout
          'fixed z-[var(--rui-z-dialog)] flex flex-col',
          // Spacing
          'gap-4',
          // Surface
          'rui-material-floating bg-popover bg-clip-padding',
          // Typography
          'text-sm text-popover-foreground',
          // Surface
          overlayElevationClassName,
          // Motion
          'transition-[opacity,translate] duration-[var(--rui-motion-duration)] ease-[var(--rui-motion-easing)] motion-reduce:transition-none',
          // Component state
          'data-ending-style:opacity-0 data-starting-style:opacity-0 data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:max-h-[calc(100dvh-var(--rui-space-8))] data-[side=bottom]:border-t data-[side=bottom]:data-ending-style:translate-y-10',
          'data-[side=bottom]:data-starting-style:translate-y-10 data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:border-r',
          'data-[side=left]:data-ending-style:-translate-x-10 data-[side=left]:data-starting-style:-translate-x-10 data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full',
          'data-[side=right]:border-l data-[side=right]:data-ending-style:translate-x-10 data-[side=right]:data-starting-style:translate-x-10 data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:max-h-[calc(100dvh-var(--rui-space-8))]',
          'data-[side=top]:border-b data-[side=top]:data-ending-style:-translate-y-10 data-[side=top]:data-starting-style:-translate-y-10',
          // Size
          drawerSizeClassNames[size],
        ])}
        {...props}
      >
        <OverlayLayoutContext.Provider value={overlayLayout}>
          {children}
        </OverlayLayoutContext.Provider>
        {showCloseButton && (
          <DrawerPrimitive.Close
            data-slot="drawer-close"
            render={<Button variant="ghost" className="absolute top-3 right-3" size="icon-sm" />}
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </DrawerPrimitive.Close>
        )}
      </DrawerPrimitive.Popup>
    </DrawerPortal>
  );
}

function DrawerBody({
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
      insetOwner: flush ? null : 'DrawerBody',
    }),
    [flush, parent.borderedSurface],
  );
  return (
    <LayoutOwnershipContext.Provider value={ownership}>
      <div
        data-slot="drawer-body"
        data-flush={flush || undefined}
        tabIndex={tabIndex}
        className={cn(
          'rui-scroll-focus min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain',
          !flush && 'px-4 py-1',
          className,
        )}
        {...props}
      />
    </LayoutOwnershipContext.Provider>
  );
}

function DrawerHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="drawer-header"
      className={cn('flex shrink-0 flex-col gap-0.5 p-4', className)}
      {...props}
    />
  );
}

function DrawerFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn('mt-auto flex shrink-0 flex-col gap-2 p-4', className)}
      {...props}
    />
  );
}

function DrawerTitle({ className, ...props }: DrawerPrimitive.Title.Props) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={mergeStateClassName(
        className,
        'font-heading text-base font-medium text-foreground',
      )}
      {...props}
    />
  );
}

function DrawerDescription({ className, ...props }: DrawerPrimitive.Description.Props) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={mergeStateClassName(className, 'text-sm text-muted-foreground')}
      {...props}
    />
  );
}

export {
  Drawer,
  DrawerBody,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
};
