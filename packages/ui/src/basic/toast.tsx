import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Toast as ToastPrimitive } from '@base-ui/react/toast';
import { CheckCircle2, CircleAlert, Info, LoaderCircle, TriangleAlert, X } from 'lucide-react';
import { Button } from '../primitives/button.js';
import { cn } from '../lib/utils.js';
import { focusRingBorderlessClassName, popupSurfaceClassName } from '../recipes/index.js';

export interface ToastProviderProps extends ToastPrimitive.Provider.Props {
  position?:
    | 'top-left'
    | 'top-center'
    | 'top-right'
    | 'bottom-left'
    | 'bottom-center'
    | 'bottom-right';
  /** Attach to a positioned parent. Otherwise the viewport is fixed. */
  inline?: boolean;
  duration?: number;
  visibleToasts?: number;
  expand?: boolean;
  offset?: number;
  gap?: number;
  closeButton?: boolean;
  viewportLabel?: string;
  viewportClassName?: string;
  closeLabel?: string;
  /** Number of recent notifications kept after dismissal. Defaults to zero. */
  historyLimit?: number;
}

export interface ToastPresentation {
  icon?: ReactNode;
  closeButton?: boolean;
  action?: { label: string; onClick?: (event: MouseEvent<HTMLButtonElement>) => void };
}

export interface ToastHistoryEntry {
  id: string;
  title?: ReactNode;
  description?: ReactNode;
  type?: string;
}

const emptyHistory: readonly ToastHistoryEntry[] = [];
const HistoryContext = createContext(emptyHistory);

export function useToastHistory() {
  return useContext(HistoryContext);
}

function ToastHistoryProvider({ limit, children }: { limit: number; children: ReactNode }) {
  const { toasts } = ToastPrimitive.useToastManager();
  const [history, setHistory] = useState<ToastHistoryEntry[]>([]);
  const visible = useRef(new Set<string>());
  useEffect(() => {
    const previouslyVisible = visible.current;
    visible.current = new Set(toasts.map((toast) => toast.id));
    setHistory((previous) => {
      const byId = new Map(previous.map((entry) => [entry.id, entry]));
      const added: ToastHistoryEntry[] = [];
      for (const { id, title, description, type } of toasts) {
        const entry = byId.get(id);
        if (!entry) {
          if (!previouslyVisible.has(id)) added.push({ id, title, description, type });
        } else if (
          entry.title !== title ||
          entry.description !== description ||
          entry.type !== type
        ) {
          byId.set(id, { id, title, description, type });
        }
      }
      const next = [...added, ...byId.values()].slice(0, limit);
      return next.length === previous.length && next.every((entry, i) => entry === previous[i])
        ? previous
        : next;
    });
  }, [toasts, limit]);
  return <HistoryContext.Provider value={history}>{children}</HistoryContext.Provider>;
}

/** One provider and viewport per notification region; Base UI owns timers, focus and announcements. */
export function ToastProvider({
  children,
  position = 'bottom-right',
  inline = false,
  duration,
  visibleToasts,
  expand = false,
  offset,
  gap,
  closeButton = true,
  viewportLabel = '通知',
  viewportClassName,
  closeLabel = '关闭通知',
  historyLimit = 0,
  timeout,
  limit,
  ...props
}: ToastProviderProps) {
  const viewport = (
    <ToastPrimitive.Viewport
      aria-label={viewportLabel}
      data-slot="toast-viewport"
      data-position={position}
      data-always-expanded={expand || undefined}
      className={cn(
        'rui-toast-viewport z-[var(--rui-z-toast)] isolate flex w-80 outline-none',
        inline ? 'absolute' : 'fixed',
        viewportClassName,
      )}
      style={
        {
          '--toast-viewport-offset': Number.isFinite(offset)
            ? `${Math.max(0, offset!)}px`
            : undefined,
          '--toast-viewport-gap': Number.isFinite(gap) ? `${Math.max(0, gap!)}px` : undefined,
        } as CSSProperties
      }
    >
      <ToastList
        closeLabel={closeLabel}
        closeButton={closeButton}
        direction={position.startsWith('top') ? 'up' : 'down'}
      />
    </ToastPrimitive.Viewport>
  );
  return (
    <ToastPrimitive.Provider
      {...props}
      timeout={duration === Infinity ? 0 : (duration ?? timeout)}
      limit={visibleToasts ?? limit}
    >
      {Number.isFinite(historyLimit) && historyLimit >= 1 ? (
        <ToastHistoryProvider limit={Math.floor(historyLimit)}>{children}</ToastHistoryProvider>
      ) : (
        <HistoryContext.Provider value={emptyHistory}>{children}</HistoryContext.Provider>
      )}
      {inline ? viewport : <ToastPrimitive.Portal>{viewport}</ToastPrimitive.Portal>}
    </ToastPrimitive.Provider>
  );
}

function ToastList({
  closeLabel,
  closeButton,
  direction,
}: {
  closeLabel: string;
  closeButton: boolean;
  direction: 'up' | 'down';
}) {
  const { toasts, close } = ToastPrimitive.useToastManager<ToastPresentation>();
  return toasts.map((toast, index) => {
    let icon: ReactNode = (
      <Info className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    );
    if (toast.type === 'success')
      icon = <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden="true" />;
    if (toast.type === 'error')
      icon = <CircleAlert className="size-4 shrink-0 text-destructive" aria-hidden="true" />;
    if (toast.type === 'warning')
      icon = <TriangleAlert className="size-4 shrink-0 text-warning" aria-hidden="true" />;
    if (toast.type === 'loading')
      icon = (
        <LoaderCircle
          className="size-4 shrink-0 text-muted-foreground motion-safe:animate-spin"
          aria-hidden="true"
        />
      );
    const action = toast.data?.action;
    const showClose = toast.data?.closeButton ?? closeButton;
    const hasBody = Boolean(toast.description || action || toast.actionProps);
    return (
      <ToastPrimitive.Root
        key={toast.id}
        toast={toast}
        swipeDirection={direction}
        data-slot="toast"
        data-stack-behind={index > 0 || undefined}
        className={cn(
          'relative rounded-surface px-[var(--rui-content-padding)] py-[var(--rui-cell-padding-y)] text-popover-foreground outline-none data-limited:hidden',
          popupSurfaceClassName,
          focusRingBorderlessClassName,
        )}
      >
        <ToastPrimitive.Content
          data-slot="toast-content"
          className={cn(
            'flex gap-[var(--rui-content-gap-sm)]',
            hasBody ? 'items-start' : 'items-center',
          )}
        >
          <div className={cn('flex shrink-0 items-center', hasBody && 'pt-0.5')}>
            {toast.data?.icon ?? icon}
          </div>
          <div className={cn('min-w-0 flex-1 wrap-anywhere', hasBody && 'space-y-0.5')}>
            {toast.title && <ToastPrimitive.Title className="text-sm font-medium leading-snug" />}
            {toast.description && (
              <ToastPrimitive.Description className="text-xs leading-normal text-muted-foreground" />
            )}
            {(action || toast.actionProps) && (
              <ToastPrimitive.Action
                render={<Button type="button" variant="outline" size="xs" className="mt-1" />}
                onClick={
                  action
                    ? (event) => {
                        action.onClick?.(event);
                        if (!event.defaultPrevented) close(toast.id);
                      }
                    : undefined
                }
              >
                {action?.label}
              </ToastPrimitive.Action>
            )}
          </div>
          {showClose && (
            <ToastPrimitive.Close
              aria-label={closeLabel}
              render={
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className={hasBody ? '-mt-0.5' : undefined}
                />
              }
            >
              <X aria-hidden="true" />
            </ToastPrimitive.Close>
          )}
        </ToastPrimitive.Content>
      </ToastPrimitive.Root>
    );
  });
}

export const useToastManager = ToastPrimitive.useToastManager;
export const createToastManager = ToastPrimitive.createToastManager;
