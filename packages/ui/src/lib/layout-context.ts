import { createContext, createElement, useContext, type ReactNode } from 'react';

export interface LayoutOwnership {
  /** Nearest ancestor in the current surface that already owns content padding. */
  insetOwner: string | null;
  /** Nearest enclosing bordered surface (Panel or Card) within the current portal scope. */
  borderedSurface: string | null;
}

export const ROOT_LAYOUT_OWNERSHIP: LayoutOwnership = {
  insetOwner: null,
  borderedSurface: null,
};

export const LayoutOwnershipContext = createContext<LayoutOwnership>(ROOT_LAYOUT_OWNERSHIP);

export function useLayoutOwnership(): LayoutOwnership {
  return useContext(LayoutOwnershipContext);
}

export type OverlaySize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface OverlayLayout {
  /** Nearest enclosing modal overlay container within the current portal scope. */
  kind: 'dialog' | 'drawer' | null;
  /** Resolved width scale of the nearest enclosing DialogContent or DrawerContent. */
  size: OverlaySize | null;
  /** True only when the enclosing overlay constrains horizontal width to the narrow 'sm' scale. */
  narrow: boolean;
}

export const ROOT_OVERLAY_LAYOUT: OverlayLayout = {
  kind: null,
  size: null,
  narrow: false,
};

export const OverlayLayoutContext = createContext<OverlayLayout>(ROOT_OVERLAY_LAYOUT);

export function useOverlayLayout(): OverlayLayout {
  return useContext(OverlayLayoutContext);
}

export function LayoutOwnershipReset({ children }: { children: ReactNode }) {
  return createElement(
    OverlayLayoutContext.Provider,
    { value: ROOT_OVERLAY_LAYOUT },
    createElement(LayoutOwnershipContext.Provider, { value: ROOT_LAYOUT_OWNERSHIP }, children),
  );
}

const warnedKeys = new Set<string>();

function isDevEnvironment(): boolean {
  const proc = (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process;
  if (proc?.env?.NODE_ENV === 'production') return false;
  if (proc?.env?.NODE_ENV === 'development' || proc?.env?.NODE_ENV === 'test') return true;
  if (typeof window === 'undefined') return false;
  const host = window.location?.hostname;
  return (
    host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host.endsWith('.local')
  );
}

/** Reports structural layout misuse once per key in dev/test while runtime guards still neutralize it everywhere. */
export function warnLayoutMisuse(key: string, message: string): void {
  if (!isDevEnvironment() || warnedKeys.has(key)) return;
  warnedKeys.add(key);
  console.warn(`[Ring UI] ${message}`);
}
