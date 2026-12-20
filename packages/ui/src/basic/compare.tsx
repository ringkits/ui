import { Slider as SliderPrimitive } from '@base-ui/react/slider';
import {
  isValidElement,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { GripHorizontal, GripVertical, ImageOff, RotateCcw } from 'lucide-react';
import { Button } from '../primitives/button.js';
import { Spinner } from '../primitives/spinner.js';
import { cn } from '../lib/utils.js';
import { raisedElevationClassName } from '../recipes/index.js';

export interface CompareSource {
  src: string;
  alt: string;
  label?: string;
  status?: 'loading' | 'error';
  error?: string;
}

export interface CompareProps {
  before: CompareSource | ReactNode;
  after: CompareSource | ReactNode;
  position?: number;
  defaultPosition?: number;
  onPositionChange?: (position: number) => void;
  onRetry?: (side: 'before' | 'after', source: CompareSource) => void;
  orientation?: 'horizontal' | 'vertical';
  step?: number;
  label?: string;
  beforeLabel?: string;
  afterLabel?: string;
  objectFit?: 'cover' | 'contain';
  aspectRatio?: number;
  disabled?: boolean;
  className?: string;
}

function isCompareSource(value: CompareSource | ReactNode): value is CompareSource {
  return (
    typeof value === 'object' &&
    value !== null &&
    !isValidElement(value) &&
    'src' in value &&
    typeof (value as CompareSource).src === 'string'
  );
}

function normalizePosition(value: number) {
  if (!Number.isFinite(value)) return 50;
  return Math.max(0, Math.min(100, value));
}

function CompareImage({
  source,
  fit,
  side,
  retryKey,
}: {
  source: CompareSource;
  fit: 'cover' | 'contain';
  side: 'before' | 'after';
  retryKey: number;
}) {
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  useEffect(() => setState('loading'), [source.src, retryKey]);
  const visibleState = source.status ?? state;
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden bg-muted/30">
      {visibleState === 'loading' && (
        <span
          role="status"
          className="absolute inset-0 flex items-center justify-center gap-[var(--rui-space-2)] text-xs text-muted-foreground"
        >
          <Spinner aria-hidden="true" />
          正在加载{side === 'before' ? '对比前' : '对比后'}图像
        </span>
      )}
      {visibleState === 'error' ? (
        <div className="relative flex flex-col items-center gap-[var(--rui-content-gap-sm)] p-[var(--rui-content-padding)] text-center text-muted-foreground">
          <ImageOff className="size-5" aria-hidden="true" />
          <p role="alert" className="text-xs">
            {source.error ?? `${source.alt}加载失败`}
          </p>
        </div>
      ) : (
        <img
          key={`${source.src}-${retryKey}`}
          src={source.src}
          alt={source.alt}
          draggable={false}
          onLoad={() => setState('ready')}
          onError={() => setState('error')}
          className={cn(
            'size-full select-none transition-opacity duration-[var(--rui-duration-fast)]',
            fit === 'cover' ? 'object-cover' : 'object-contain',
            visibleState === 'ready' ? 'opacity-100' : 'opacity-0',
          )}
        />
      )}
    </div>
  );
}

function ComparePane({
  entry,
  fit,
  side,
  retryKey,
}: {
  entry: CompareSource | ReactNode;
  fit: 'cover' | 'contain';
  side: 'before' | 'after';
  retryKey: number;
}) {
  if (isCompareSource(entry)) {
    return <CompareImage source={entry} fit={fit} side={side} retryKey={retryKey} />;
  }
  return <>{entry}</>;
}

/** Interactive split comparison surface for images or arbitrary visual panels. */
export function Compare({
  before,
  after,
  position,
  defaultPosition = 50,
  onPositionChange,
  onRetry,
  orientation = 'horizontal',
  step = 1,
  label = '前后对比',
  beforeLabel,
  afterLabel,
  objectFit = 'cover',
  aspectRatio,
  disabled = false,
  className,
}: CompareProps) {
  const [internalPosition, setInternalPosition] = useState(normalizePosition(defaultPosition));
  const [retryKeys, setRetryKeys] = useState({ before: 0, after: 0 });
  const current = normalizePosition(position ?? internalPosition);
  const rangeInput = useRef<HTMLInputElement>(null);
  const dragging = useRef<number | undefined>(undefined);
  const horizontal = orientation === 'horizontal';

  function update(next: number) {
    const normalized = normalizePosition(next);
    if (position === undefined) setInternalPosition(normalized);
    if (normalized !== current) onPositionChange?.(normalized);
  }

  function updateFromPointer(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const next = horizontal
      ? ((event.clientX - bounds.left) / bounds.width) * 100
      : ((event.clientY - bounds.top) / bounds.height) * 100;
    update(next);
  }

  function startPointer(event: PointerEvent<HTMLDivElement>) {
    if (disabled || event.button !== 0) return;
    const interactive =
      event.target instanceof Element
        ? event.target.closest('a[href],button,input,select,textarea,[contenteditable],[tabindex]')
        : null;
    if (
      interactive &&
      event.currentTarget.contains(interactive) &&
      interactive !== event.currentTarget
    )
      return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragging.current = event.pointerId;
    updateFromPointer(event);
    rangeInput.current?.focus({ preventScroll: true });
  }

  function movePointer(event: PointerEvent<HTMLDivElement>) {
    if (dragging.current === event.pointerId) updateFromPointer(event);
  }

  function finishPointer(event: PointerEvent<HTMLDivElement>) {
    if (dragging.current === event.pointerId) dragging.current = undefined;
  }

  const beforeSource = isCompareSource(before) ? before : undefined;
  const afterSource = isCompareSource(after) ? after : undefined;
  const images = Boolean(beforeSource && afterSource);
  const ratio =
    aspectRatio && Number.isFinite(aspectRatio) && aspectRatio > 0
      ? aspectRatio
      : images
        ? 16 / 9
        : undefined;
  const beforeText = beforeLabel ?? beforeSource?.label ?? '对比前';
  const afterText = afterLabel ?? afterSource?.label ?? '对比后';
  const clipBefore = horizontal
    ? `inset(0 ${100 - current}% 0 0)`
    : `inset(0 0 ${100 - current}% 0)`;
  const clipAfter = horizontal ? `inset(0 0 0 ${current}%)` : `inset(${current}% 0 0 0)`;
  const paneClassName = cn(
    'min-w-0 overflow-hidden bg-[var(--rui-surface)]',
    ratio ? 'absolute inset-0' : 'relative col-start-1 row-start-1',
  );
  const beforeFailed = beforeSource?.status === 'error';
  const afterFailed = afterSource?.status === 'error';

  function showFocusedPane(event: FocusEvent<HTMLDivElement>, side: 'before' | 'after') {
    if (disabled || !(event.target instanceof HTMLElement)) return;
    const pane = event.currentTarget.getBoundingClientRect();
    const focused = event.target.getBoundingClientRect();
    const start = horizontal ? pane.left : pane.top;
    const size = horizontal ? pane.width : pane.height;
    if (!size) return;
    const edge =
      side === 'before'
        ? horizontal
          ? focused.right
          : focused.bottom
        : horizontal
          ? focused.left
          : focused.top;
    const position = ((edge - start) / size) * 100;
    if (side === 'before' && position > current) update(Math.ceil(position));
    if (side === 'after' && position < current) update(Math.floor(position));
  }

  function retry(side: 'before' | 'after', source: CompareSource) {
    setRetryKeys((keys) => ({ ...keys, [side]: keys[side] + 1 }));
    onRetry?.(side, source);
  }

  return (
    <section
      data-slot="compare"
      role="region"
      aria-label={label}
      className={cn('min-w-0 space-y-[var(--rui-content-gap-sm)]', className)}
    >
      {!images && (beforeLabel || afterLabel) && (
        <div className="flex items-center justify-between gap-[var(--rui-content-gap-sm)] text-xs text-muted-foreground">
          <span>{beforeText}</span>
          <span>{afterText}</span>
        </div>
      )}
      <div
        role="group"
        aria-label={label}
        aria-disabled={disabled || undefined}
        className={cn(
          'relative isolate grid min-h-[var(--rui-control-height)] min-w-0 overflow-hidden rounded-[var(--rui-radius-lg)] border border-border bg-muted/30',
          horizontal ? 'touch-pan-y' : 'touch-pan-x',
          disabled
            ? 'cursor-not-allowed opacity-[var(--rui-opacity-disabled)]'
            : horizontal
              ? 'cursor-col-resize'
              : 'cursor-row-resize',
        )}
        style={{ aspectRatio: ratio }}
        onPointerDown={startPointer}
        onPointerMove={movePointer}
        onPointerUp={finishPointer}
        onPointerCancel={finishPointer}
        onLostPointerCapture={finishPointer}
      >
        <div
          className={paneClassName}
          data-compare-side="before"
          aria-hidden={current === 0 || undefined}
          inert={current === 0}
          style={{ clipPath: clipBefore }}
          onFocusCapture={(event) => showFocusedPane(event, 'before')}
        >
          <ComparePane entry={before} fit={objectFit} side="before" retryKey={retryKeys.before} />
        </div>
        <div
          className={paneClassName}
          data-compare-side="after"
          aria-hidden={current === 100 || undefined}
          inert={current === 100}
          style={{ clipPath: clipAfter }}
          onFocusCapture={(event) => showFocusedPane(event, 'after')}
        >
          <ComparePane entry={after} fit={objectFit} side="after" retryKey={retryKeys.after} />
        </div>
        <SliderPrimitive.Root
          min={0}
          max={100}
          step={Math.max(0.1, Math.abs(step) || 1)}
          orientation={orientation}
          value={current}
          disabled={disabled}
          onValueChange={(value) => update(value as number)}
          className="peer pointer-events-none absolute inset-0 size-full opacity-0"
        >
          <SliderPrimitive.Control className="size-full">
            <SliderPrimitive.Track className="size-full">
              <SliderPrimitive.Thumb
                className="size-1"
                inputRef={rangeInput}
                aria-label={label}
                aria-valuetext={`${beforeText} ${Math.round(current)}%，${afterText} ${Math.round(100 - current)}%`}
              />
            </SliderPrimitive.Track>
          </SliderPrimitive.Control>
        </SliderPrimitive.Root>
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute bg-border-strong peer-has-[:focus-visible]:ring-[length:var(--rui-focus-width)] peer-has-[:focus-visible]:ring-ring',
            horizontal ? 'inset-y-0 w-px -translate-x-1/2' : 'inset-x-0 h-px -translate-y-1/2',
          )}
          style={horizontal ? { left: `${current}%` } : { top: `${current}%` }}
        >
          <span
            className={cn(
              'absolute top-1/2 left-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border-strong bg-popover text-popover-foreground',
              raisedElevationClassName,
            )}
          >
            {horizontal ? (
              <GripVertical className="size-4" />
            ) : (
              <GripHorizontal className="size-4" />
            )}
          </span>
        </span>
        {images && (
          <span
            className={cn(
              'pointer-events-none absolute top-[var(--rui-space-2)] left-[var(--rui-space-2)] rounded-[var(--rui-radius-xs)] bg-popover/90 px-[var(--rui-space-2)] py-[var(--rui-space-1)] text-xs text-popover-foreground',
              raisedElevationClassName,
            )}
          >
            {beforeText}
          </span>
        )}
        {images && (
          <span
            className={cn(
              'pointer-events-none absolute rounded-[var(--rui-radius-xs)] bg-popover/90 px-[var(--rui-space-2)] py-[var(--rui-space-1)] text-xs text-popover-foreground',
              raisedElevationClassName,
              horizontal
                ? 'top-[var(--rui-space-2)] right-[var(--rui-space-2)]'
                : 'bottom-[var(--rui-space-2)] left-[var(--rui-space-2)]',
            )}
          >
            {afterText}
          </span>
        )}
      </div>
      <div className="flex min-w-0 items-center justify-between gap-[var(--rui-content-gap-sm)]">
        <div className="flex min-w-0 flex-wrap items-center gap-[var(--rui-space-1)]">
          {onRetry && beforeFailed && beforeSource && (
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => retry('before', beforeSource)}
            >
              <RotateCcw aria-hidden="true" />
              重试{beforeText}图像
            </Button>
          )}
          {onRetry && afterFailed && afterSource && (
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => retry('after', afterSource)}
            >
              <RotateCcw aria-hidden="true" />
              重试{afterText}图像
            </Button>
          )}
        </div>
        <p role="status" className="shrink-0 text-right text-xs tabular-nums text-muted-foreground">
          {Math.round(current)} / {Math.round(100 - current)}
        </p>
      </div>
    </section>
  );
}
