import {
  fieldElevationClassName,
  hoverSurfaceSubtleClassName,
  focusRingInsetClassName,
  selectedSurfaceClassName,
} from '../recipes/index.js';
import {
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronsDown,
  ChevronsUp,
  GripVertical,
  Search,
} from 'lucide-react';
import { Button } from '../primitives/button.js';
import { Input } from '../primitives/input.js';
import { isComposingKey } from '../lib/keyboard.js';
import { cx } from './shared.js';

export interface OrderListItem {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  searchText?: string;
}

export type OrderListMove = 'up' | 'down' | 'top' | 'bottom' | 'drag';

export interface OrderListProps {
  items: readonly OrderListItem[];
  order?: string[];
  defaultOrder?: string[];
  onOrderChange?: (order: string[], detail: { move: OrderListMove; moved: string[] }) => void;
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  label?: string;
  description?: ReactNode;
  multiple?: boolean;
  draggable?: boolean;
  filter?: boolean;
  filterPlaceholder?: string;
  renderItem?: (item: OrderListItem, state: { index: number; selected: boolean }) => ReactNode;
  disabled?: boolean;
  readOnly?: boolean;
  emptyMessage?: ReactNode;
  className?: string;
}

function normalizeOrder(items: readonly OrderListItem[], order: readonly string[]) {
  const known = new Set(items.map((item) => item.id));
  const next = new Set(order.filter((id) => known.has(id)));
  for (const item of items) next.add(item.id);
  return [...next];
}

function moveStep(order: string[], moving: Set<string>, disabled: Set<string>, direction: -1 | 1) {
  const next = [...order];
  const indexes = direction < 0 ? [...next.keys()] : [...next.keys()].reverse();
  for (const index of indexes) {
    const adjacent = index + direction;
    if (
      adjacent < 0 ||
      adjacent >= next.length ||
      !moving.has(next[index]!) ||
      moving.has(next[adjacent]!) ||
      disabled.has(next[index]!) ||
      disabled.has(next[adjacent]!)
    )
      continue;
    [next[index], next[adjacent]] = [next[adjacent]!, next[index]!];
  }
  return next;
}

function moveEdge(
  order: string[],
  moving: Set<string>,
  disabled: Set<string>,
  edge: 'top' | 'bottom',
) {
  const result: string[] = [];
  let segment: string[] = [];
  const flush = () => {
    const picked = segment.filter((id) => moving.has(id));
    const rest = segment.filter((id) => !moving.has(id));
    result.push(...(edge === 'top' ? [...picked, ...rest] : [...rest, ...picked]));
    segment = [];
  };
  for (const id of order) {
    if (disabled.has(id)) {
      flush();
      result.push(id);
    } else segment.push(id);
  }
  flush();
  return result;
}

const moves = [
  ['top', '置顶', ChevronsUp],
  ['up', '上移', ArrowUp],
  ['down', '下移', ArrowDown],
  ['bottom', '置底', ChevronsDown],
] as const;
type StepMove = (typeof moves)[number][0];
const keyMoves: Record<string, StepMove> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  Home: 'top',
  End: 'bottom',
};

function itemText(item: OrderListItem) {
  return (
    item.searchText ??
    [item.label, item.description]
      .filter((text) => typeof text === 'string' || typeof text === 'number')
      .join(' ')
  );
}

/** Ordered list with batch controls, keyboard equivalents and disabled barriers. */
export function OrderList({
  items,
  order,
  defaultOrder = items.map((item) => item.id),
  onOrderChange,
  selected,
  defaultSelected = [],
  onSelectedChange,
  label = '可排序列表',
  description = '空格选择。Alt + 方向键移动，Alt + Home / End 置顶或置底。',
  multiple = true,
  draggable = true,
  filter = false,
  filterPlaceholder = '筛选项目…',
  renderItem,
  disabled = false,
  readOnly = false,
  emptyMessage = '没有可排序的项目',
  className,
}: OrderListProps) {
  const itemMap = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);
  const generatedId = useId();
  const descriptionId = 'order-list-' + generatedId + '-description';
  const disabledIds = useMemo(
    () => new Set(items.filter((item) => item.disabled).map((item) => item.id)),
    [items],
  );
  const [internalOrder, setInternalOrder] = useState(() => normalizeOrder(items, defaultOrder));
  const currentOrder = normalizeOrder(items, order ?? internalOrder);
  const orderedItems = currentOrder
    .map((id) => itemMap.get(id))
    .filter((item): item is OrderListItem => Boolean(item));
  const [query, setQuery] = useState('');
  const needle = filter ? query.trim().toLocaleLowerCase() : '';
  const visibleItems = needle
    ? orderedItems.filter((item) => itemText(item).toLocaleLowerCase().includes(needle))
    : orderedItems;
  const visibleIds = new Set(visibleItems.map((item) => item.id));
  const enabledIds = visibleItems.filter((item) => !item.disabled).map((item) => item.id);
  // Preserve hidden slots and disabled barriers when reordering filtered results.
  const reorderableIds = new Set([...visibleIds, ...disabledIds]);
  const reorderableOrder = currentOrder.filter((id) => reorderableIds.has(id));
  const indices = new Map(currentOrder.map((id, index) => [id, index]));
  const [internalSelected, setInternalSelected] = useState(defaultSelected);
  const validSelection = [...new Set(selected ?? internalSelected)].filter(
    (id) => itemMap.has(id) && !disabledIds.has(id),
  );
  const currentSelected = multiple ? validSelection : validSelection.slice(0, 1);
  const selectedSet = new Set(currentSelected);
  const selectedResults = currentSelected.filter((id) => visibleIds.has(id));
  const [activeId, setActiveId] = useState<string | undefined>(
    () => currentSelected[0] ?? orderedItems.find((item) => !item.disabled)?.id,
  );
  const currentActiveId =
    activeId && enabledIds.includes(activeId) ? activeId : (selectedResults[0] ?? enabledIds[0]);
  const [announcement, setAnnouncement] = useState('');
  const [dragTarget, setDragTarget] = useState<{ id: string; after: boolean }>();
  const draggedId = useRef<string | undefined>(undefined);
  const selectionAnchor = useRef<string | undefined>(undefined);
  const rows = useRef(new Map<string, HTMLDivElement>());
  const locked = disabled || readOnly;

  const setSelection = (ids: string[]) => {
    const chosen = new Set(ids);
    const next = multiple
      ? currentOrder.filter((id) => chosen.has(id) && !disabledIds.has(id))
      : ids.filter((id) => !disabledIds.has(id)).slice(-1);
    if (selected === undefined) setInternalSelected(next);
    onSelectedChange?.(next);
  };
  const emitOrder = (projected: string[], move: OrderListMove, moved: string[]) => {
    let index = 0;
    const next = currentOrder.map((id) => (reorderableIds.has(id) ? projected[index++]! : id));
    const positions = new Map(next.map((id, index) => [id, index]));
    const changed = moved.filter((id) => indices.get(id) !== positions.get(id));
    if (!changed.length) return;
    if (order === undefined) setInternalOrder(next);
    onOrderChange?.(next, { move, moved: changed });
    setAnnouncement(`已移动 ${changed.length} 项`);
  };
  const reordered = (kind: StepMove, ids: string[]) => {
    const moving = new Set(ids);
    if (kind === 'top' || kind === 'bottom')
      return moveEdge(reorderableOrder, moving, disabledIds, kind);
    return moveStep(reorderableOrder, moving, disabledIds, kind === 'up' ? -1 : 1);
  };
  const focus = useCallback((id: string | undefined) => {
    if (!id) return;
    setActiveId(id);
    requestAnimationFrame(() => rows.current.get(id)?.focus());
  }, []);
  const selectRange = (from: string, to: string) => {
    const previous = selectionAnchor.current ?? from;
    const start = enabledIds.includes(previous) ? previous : from;
    selectionAnchor.current = start;
    const first = enabledIds.indexOf(start);
    const last = enabledIds.indexOf(to);
    setSelection([
      ...currentSelected.filter((id) => !visibleIds.has(id)),
      ...enabledIds.slice(Math.min(first, last), Math.max(first, last) + 1),
    ]);
  };
  const toggle = (id: string, extend = false) => {
    if (locked || disabledIds.has(id)) return;
    if (multiple && extend) {
      selectRange(id, id);
      return;
    }
    selectionAnchor.current = id;
    if (!multiple) setSelection([id]);
    else
      setSelection(
        selectedSet.has(id)
          ? currentSelected.filter((value) => value !== id)
          : [...currentSelected, id],
      );
  };
  const handleKey = (event: KeyboardEvent<HTMLDivElement>, item: OrderListItem) => {
    if (isComposingKey(event.nativeEvent) || event.target !== event.currentTarget) return;
    const kind = keyMoves[event.key];
    if (event.altKey && kind) {
      if (locked || item.disabled) return;
      event.preventDefault();
      if (!selectedSet.has(item.id)) setSelection([item.id]);
      const moving = selectedSet.has(item.id) ? selectedResults : [item.id];
      emitOrder(reordered(kind, moving), kind, moving);
      focus(item.id);
      return;
    }
    if (kind) {
      event.preventDefault();
      const index = enabledIds.indexOf(item.id);
      const target =
        kind === 'top'
          ? enabledIds[0]
          : kind === 'bottom'
            ? enabledIds.at(-1)
            : enabledIds[index + (kind === 'up' ? -1 : 1)];
      if (target && multiple && !locked && event.shiftKey) selectRange(item.id, target);
      focus(target);
      return;
    }
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === 'a' &&
      multiple &&
      !locked
    ) {
      event.preventDefault();
      setSelection([...currentSelected, ...enabledIds]);
      return;
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      toggle(item.id, event.shiftKey);
    }
  };
  const drop = (event: DragEvent<HTMLDivElement>, target: OrderListItem) => {
    event.preventDefault();
    const sourceId = draggedId.current;
    setDragTarget(undefined);
    draggedId.current = undefined;
    if (!sourceId || sourceId === target.id || locked || target.disabled) return;
    const sourceIndex = reorderableOrder.indexOf(sourceId);
    const targetIndex = reorderableOrder.indexOf(target.id);
    if (sourceIndex < 0 || targetIndex < 0) return;
    if (
      reorderableOrder
        .slice(Math.min(sourceIndex, targetIndex), Math.max(sourceIndex, targetIndex) + 1)
        .some((id) => disabledIds.has(id))
    )
      return;
    const moving = selectedSet.has(sourceId)
      ? selectedResults.filter((id) => {
          const index = reorderableOrder.indexOf(id);
          return !reorderableOrder
            .slice(Math.min(sourceIndex, index), Math.max(sourceIndex, index) + 1)
            .some((candidate) => disabledIds.has(candidate));
        })
      : [sourceId];
    const movingSet = new Set(moving);
    if (movingSet.has(target.id)) return;
    const next = reorderableOrder.filter((id) => !movingSet.has(id));
    const bounds = event.currentTarget.getBoundingClientRect();
    const after = event.clientY > bounds.top + bounds.height / 2;
    next.splice(
      next.indexOf(target.id) + Number(after),
      0,
      ...reorderableOrder.filter((id) => movingSet.has(id)),
    );
    emitOrder(next, 'drag', moving);
    focus(sourceId);
  };

  return (
    <section
      data-slot="order-list"
      className={cx('grid min-w-0 gap-[var(--rui-content-gap-sm)]', className)}
    >
      <header className="flex min-w-0 items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-medium">{label}</h3>
          {description && (
            <p id={descriptionId} className="text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {currentSelected.length > 0 && (
          <span className="shrink-0 text-xs text-muted-foreground">
            已选 {currentSelected.length} 项
          </span>
        )}
      </header>
      {filter && (
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 start-2 size-3.5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            aria-label={`筛选${label}`}
            placeholder={filterPlaceholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            disabled={disabled}
            size="sm"
            className="ps-7"
          />
        </div>
      )}
      <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-2">
        <div className="flex flex-col gap-1" role="group" aria-label="排序操作">
          {moves.map(([kind, title, Icon]) => {
            const next = reordered(kind, selectedResults);
            const canMove = next.some((id, index) => id !== reorderableOrder[index]);
            return (
              <Button
                key={kind}
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={title}
                title={title}
                disabled={locked || !canMove}
                onClick={() => emitOrder(next, kind, selectedResults)}
              >
                <Icon aria-hidden="true" />
              </Button>
            );
          })}
        </div>
        {visibleItems.length ? (
          <div
            role="listbox"
            aria-label={label}
            aria-describedby={description ? descriptionId : undefined}
            aria-multiselectable={multiple || undefined}
            aria-disabled={disabled || undefined}
            aria-readonly={readOnly || undefined}
            className={cx(
              'min-w-0 overflow-hidden rounded-lg border border-border',
              fieldElevationClassName,
            )}
          >
            {visibleItems.map((item) => {
              const isSelected = selectedSet.has(item.id);
              const isActive = currentActiveId === item.id;
              return (
                <div
                  key={item.id}
                  ref={(element) => {
                    if (element) rows.current.set(item.id, element);
                    else rows.current.delete(item.id);
                  }}
                  role="option"
                  tabIndex={isActive ? 0 : -1}
                  aria-selected={isSelected}
                  aria-disabled={item.disabled || undefined}
                  data-item-id={item.id}
                  data-selected={isSelected || undefined}
                  data-drop-before={(dragTarget?.id === item.id && !dragTarget.after) || undefined}
                  data-drop-after={(dragTarget?.id === item.id && dragTarget.after) || undefined}
                  draggable={draggable && !locked && !item.disabled}
                  className={cx([
                    // Layout
                    'group relative flex min-h-[var(--rui-control-height)] min-w-0 items-center',
                    // Spacing
                    'gap-2',
                    // Surface
                    'border-t border-border',
                    // Spacing
                    'px-[var(--rui-cell-padding-x)] py-[var(--rui-cell-padding-y)]',
                    // Surface
                    'outline-none',
                    // Layout
                    'first:border-t-0',
                    // Pointer interaction
                    hoverSurfaceSubtleClassName,
                    // Keyboard focus
                    focusRingInsetClassName,
                    // Component state
                    selectedSurfaceClassName,
                    'after:pointer-events-none after:absolute after:inset-x-0 after:border-ring data-[drop-before=true]:after:top-0 data-[drop-before=true]:after:border-t data-[drop-after=true]:after:bottom-0 data-[drop-after=true]:after:border-b',
                    // Disabled state
                    'aria-disabled:opacity-[var(--rui-opacity-disabled)]',
                  ])}
                  onFocus={() => setActiveId(item.id)}
                  onClick={(event) => toggle(item.id, event.shiftKey)}
                  onKeyDown={(event) => handleKey(event, item)}
                  onDragStart={(event) => {
                    draggedId.current = item.id;
                    event.dataTransfer.effectAllowed = 'move';
                    event.dataTransfer.setData('text/plain', item.id);
                  }}
                  onDragOver={(event) => {
                    if (!draggedId.current || locked || item.disabled) return;
                    event.preventDefault();
                    const rectangle = event.currentTarget.getBoundingClientRect();
                    setDragTarget({
                      id: item.id,
                      after: event.clientY > rectangle.top + rectangle.height / 2,
                    });
                  }}
                  onDragEnd={() => {
                    draggedId.current = undefined;
                    setDragTarget(undefined);
                  }}
                  onDrop={(event) => drop(event, item)}
                >
                  {draggable && (
                    <GripVertical
                      aria-hidden="true"
                      className="size-4 shrink-0 text-muted-foreground"
                    />
                  )}
                  {item.icon && (
                    <span
                      aria-hidden="true"
                      className="flex size-4 shrink-0 items-center justify-center text-muted-foreground"
                    >
                      {item.icon}
                    </span>
                  )}
                  {renderItem ? (
                    <div className="min-w-0 flex-1">
                      {renderItem(item, { index: indices.get(item.id)!, selected: isSelected })}
                    </div>
                  ) : (
                    <span className="grid min-w-0 flex-1 gap-0.5">
                      <span className="truncate">{item.label}</span>
                      {item.description && (
                        <span className="truncate text-xs text-muted-foreground">
                          {item.description}
                        </span>
                      )}
                    </span>
                  )}
                  <Check
                    aria-hidden="true"
                    className={cx('size-3.5 shrink-0', !isSelected && 'invisible')}
                  />
                  <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                    {(indices.get(item.id) ?? 0) + 1}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div
            className="rounded-lg border border-border p-[var(--rui-empty-padding)] text-center text-sm text-muted-foreground"
            role="status"
          >
            {needle ? '没有匹配的项目' : emptyMessage}
          </div>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
