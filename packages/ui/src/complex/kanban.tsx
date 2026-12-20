import {
  fieldElevationClassName,
  focusRingBorderlessClassName,
  panelSurfaceClassName,
} from '../recipes/index.js';
import { isComposingKey } from '../lib/keyboard.js';
import { useMemo, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { GripVertical, Search } from 'lucide-react';
import { Button } from '../primitives/button.js';
import { Input } from '../primitives/input.js';
import { cn } from '../lib/utils.js';
import {
  moveKanbanCard,
  validateKanban,
  type KanbanCard,
  type KanbanColumn,
  type KanbanMove,
} from './kanban-model.js';
export type { KanbanCard, KanbanColumn, KanbanMove } from './kanban-model.js';
export interface KanbanColumnContext {
  column: KanbanColumn;
  visible: readonly KanbanCard[];
  count: number;
}

export interface KanbanProps {
  label: string;
  cards: readonly KanbanCard[];
  columns: readonly KanbanColumn[];
  onMove?: (columns: KanbanColumn[], move: KanbanMove) => void | Promise<void>;
  /** Additional card content, such as assignee, priority and detail actions. */
  renderCard?: (card: KanbanCard) => ReactNode;
  renderColumnHeader?: (context: KanbanColumnContext) => ReactNode;
  renderColumnFooter?: (context: KanbanColumnContext) => ReactNode;
  renderEmptyColumn?: (context: KanbanColumnContext) => ReactNode;
  onCardOpen?: (card: KanbanCard, column: KanbanColumn) => void;
  canMove?: (move: KanbanMove, card: KanbanCard, destination: KanbanColumn) => boolean | string;
  query?: string;
  onQueryChange?: (query: string) => void;
  readOnly?: boolean;
  loading?: boolean;
  className?: string;
}
export function Kanban({
  label,
  cards,
  columns,
  onMove,
  renderCard,
  renderColumnHeader,
  renderColumnFooter,
  renderEmptyColumn,
  onCardOpen,
  canMove,
  query: queryProp,
  onQueryChange,
  readOnly = false,
  loading = false,
  className,
}: KanbanProps) {
  const [internalQuery, setInternalQuery] = useState('');
  const query = queryProp ?? internalQuery;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState<KanbanMove | null>(null);
  const [notice, setNotice] = useState('');
  const busy = useRef(false);
  const [actions, setActions] = useState<string | null>(null);
  const dragged = useRef<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{
    columnId: string;
    anchor?: string;
    side?: 'before' | 'after';
  }>();
  const handles = useRef(new Map<string, HTMLButtonElement>());
  const invalid = validateKanban(cards, columns);
  const cardById = useMemo(() => new Map(cards.map((card) => [card.id, card])), [cards]);
  const visibleByColumn = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return columns.map((column) =>
      column.cardIds.flatMap((id) => {
        const card = cardById.get(id);
        return card &&
          `${card.title} ${card.description ?? ''}`.toLocaleLowerCase().includes(needle)
          ? [card]
          : [];
      }),
    );
  }, [cardById, columns, query]);
  const locked = readOnly || pending || loading || !onMove;
  function resetDrag() {
    dragged.current = null;
    setDropTarget(undefined);
  }

  async function move(request: KanbanMove) {
    if (locked || busy.current) return;
    let next: KanbanColumn[];
    try {
      next = moveKanbanCard(cards, columns, request);
      const card = cardById.get(request.cardId)!;
      const destination = columns.find((column) => column.id === request.columnId)!;
      const allowed = canMove?.(request, card, destination);
      if (allowed === false || typeof allowed === 'string')
        throw new Error(typeof allowed === 'string' ? allowed : '这次移动不符合看板规则');
    } catch (error) {
      setError((error as Error).message);
      return;
    }
    if (
      next.every(
        (column, i) =>
          column.cardIds.length === columns[i]?.cardIds.length &&
          column.cardIds.every((id, j) => id === columns[i]?.cardIds[j]),
      )
    )
      return;
    busy.current = true;
    setPending(true);
    setError('');
    setRetry(null);
    try {
      await onMove?.(next, request);
      setNotice(`已移动 ${cardById.get(request.cardId)?.title}`);
      requestAnimationFrame(() => handles.current.get(request.cardId)?.focus());
    } catch (error) {
      setError(error instanceof Error ? error.message : '移动保存失败');
      setRetry(request);
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  function step(cardId: string, columnIndex: number, direction: 'up' | 'down' | 'left' | 'right') {
    const column = columns[columnIndex];
    const index = column.cardIds.indexOf(cardId);
    if (direction === 'up' && index > 0)
      void move({ cardId, columnId: column.id, beforeId: column.cardIds[index - 1] });
    if (direction === 'down' && index < column.cardIds.length - 1)
      void move({ cardId, columnId: column.id, beforeId: column.cardIds[index + 2] });
    const target =
      columns[columnIndex + (direction === 'left' ? -1 : direction === 'right' ? 1 : 0)];
    if ((direction === 'left' || direction === 'right') && target)
      void move({ cardId, columnId: target.id });
  }
  function cardSide(event: DragEvent<HTMLLIElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    return event.clientY > bounds.top + bounds.height / 2 ? 'after' : 'before';
  }

  function drop(event: DragEvent, column: KanbanColumn, beforeId?: string) {
    if (!dragged.current || locked || column.disabled) return;
    event.preventDefault();
    event.stopPropagation();
    const cardId = dragged.current;
    resetDrag();
    void move({ cardId, columnId: column.id, beforeId });
  }
  return (
    <section
      aria-label={label}
      data-slot="kanban"
      className={cn('grid min-w-0 gap-[var(--rui-content-gap-sm)]', className)}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium">{label}</h3>
        <div className="relative w-64 max-w-full">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            aria-label="筛选卡片"
            value={query}
            size="sm"
            className="ps-7"
            placeholder="搜索标题或描述"
            onChange={(event) => {
              if (queryProp === undefined) setInternalQuery(event.target.value);
              onQueryChange?.(event.target.value);
            }}
          />
        </div>
      </header>
      <p className="sr-only">聚焦卡片后按 Alt 和上下方向键排序，按 Alt 和左右方向键跨列移动。</p>
      {invalid ? (
        <p role="alert">{invalid}</p>
      ) : loading ? (
        <p role="status">正在加载看板…</p>
      ) : (
        <div
          role="region"
          aria-label="看板列滚动区域"
          tabIndex={0}
          className={cn(
            'flex min-w-0 gap-[var(--rui-content-gap)] overflow-x-auto pb-[var(--rui-space-2)] outline-none',
            focusRingBorderlessClassName,
          )}
        >
          {columns.map((column, columnIndex) => {
            const visible = visibleByColumn[columnIndex] ?? [];
            const context = { column, visible, count: column.cardIds.length };
            const full = column.wipLimit !== undefined && context.count >= column.wipLimit;
            return (
              <section
                key={column.id}
                aria-label={column.title}
                data-slot="kanban-column"
                data-drop-target={dropTarget?.columnId === column.id || undefined}
                className={cn(
                  'flex w-64 shrink-0 flex-col rounded-lg border border-border bg-muted/40 data-[drop-target=true]:border-ring',
                  fieldElevationClassName,
                )}
                onDragOver={(event) => {
                  if (dragged.current && !locked && !column.disabled) {
                    event.preventDefault();
                    setDropTarget((current) =>
                      current?.columnId === column.id && !current.anchor
                        ? current
                        : { columnId: column.id },
                    );
                  }
                }}
                onDrop={(event) => drop(event, column)}
              >
                <header className="border-b border-border px-[var(--rui-content-padding)] py-[var(--rui-cell-padding-y)]">
                  {renderColumnHeader ? (
                    renderColumnHeader(context)
                  ) : (
                    <div className="flex min-w-0 items-center justify-between gap-2">
                      <h4 className="min-w-0 truncate text-sm font-medium" title={column.title}>
                        {column.title}
                      </h4>
                      <span
                        className={cn(
                          'shrink-0 text-xs tabular-nums text-muted-foreground',
                          full && 'text-warning',
                        )}
                      >
                        {query.trim() ? `${visible.length}/${context.count}` : context.count}
                        {column.wipLimit !== undefined && ` · 上限 ${column.wipLimit}`}
                      </span>
                    </div>
                  )}
                </header>
                <ol className="grid gap-[var(--rui-content-gap-sm)] p-[var(--rui-cell-padding-y)]">
                  {visible.map((card) => (
                    <li
                      key={card.id}
                      data-slot="kanban-card"
                      data-drop-side={dropTarget?.anchor === card.id ? dropTarget.side : undefined}
                      className={cn(
                        'relative rounded-md px-[var(--rui-compact-surface-padding-x)] py-[var(--rui-compact-surface-padding-y)]',
                        panelSurfaceClassName,
                        'after:pointer-events-none after:absolute after:inset-x-0 after:border-ring',
                        'data-[drop-side=before]:after:top-0 data-[drop-side=before]:after:border-t data-[drop-side=after]:after:bottom-0 data-[drop-side=after]:after:border-b',
                      )}
                      onDragOver={(event) => {
                        if (!dragged.current || locked || column.disabled) return;
                        event.preventDefault();
                        event.stopPropagation();
                        const side = cardSide(event);
                        setDropTarget((current) =>
                          current?.anchor === card.id && current.side === side
                            ? current
                            : { columnId: column.id, anchor: card.id, side },
                        );
                      }}
                      onDrop={(event) => {
                        const index = column.cardIds.indexOf(card.id);
                        drop(
                          event,
                          column,
                          cardSide(event) === 'before' ? card.id : column.cardIds[index + 1],
                        );
                      }}
                    >
                      <div className="flex min-w-0 items-start gap-1">
                        {onCardOpen && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-auto min-w-0 flex-1 justify-start px-0 whitespace-normal text-left"
                            onClick={() => onCardOpen(card, column)}
                          >
                            {card.title}
                          </Button>
                        )}
                        <Button
                          ref={(node) => {
                            if (node) handles.current.set(card.id, node);
                            else handles.current.delete(card.id);
                          }}
                          variant="ghost"
                          size={onCardOpen ? 'icon-xs' : 'sm'}
                          className={
                            onCardOpen
                              ? 'shrink-0'
                              : 'h-auto w-full justify-start border-0 px-0 whitespace-normal text-left'
                          }
                          aria-label={`移动 ${card.title}`}
                          aria-expanded={actions === card.id}
                          onClick={() =>
                            setActions((current) => (current === card.id ? null : card.id))
                          }
                          disabled={locked || card.disabled || column.disabled}
                          draggable={!locked && !card.disabled && !column.disabled}
                          onDragStart={(event) => {
                            dragged.current = card.id;
                            event.dataTransfer.setData('text/plain', card.id);
                            event.dataTransfer.effectAllowed = 'move';
                          }}
                          onDragEnd={resetDrag}
                          onKeyDown={(event) => {
                            if (!event.altKey || isComposingKey(event.nativeEvent)) return;
                            const direction = (
                              {
                                ArrowUp: 'up',
                                ArrowDown: 'down',
                                ArrowLeft: 'left',
                                ArrowRight: 'right',
                              } as const
                            )[event.key as 'ArrowUp'];
                            if (direction) {
                              event.preventDefault();
                              event.stopPropagation();
                              step(card.id, columnIndex, direction);
                            }
                          }}
                        >
                          <GripVertical className="text-muted-foreground" aria-hidden="true" />
                          {!onCardOpen && card.title}
                        </Button>
                      </div>
                      {card.description && (
                        <p className="mt-[var(--rui-space-1)] break-words text-xs text-muted-foreground">
                          {card.description}
                        </p>
                      )}
                      {renderCard?.(card)}
                      {actions === card.id && (
                        <div
                          aria-label={`${card.title}移动操作`}
                          className="mt-[var(--rui-space-2)] flex flex-wrap gap-[var(--rui-space-1)]"
                        >
                          {(['up', 'down', 'left', 'right'] as const).map((direction) => (
                            <Button
                              key={direction}
                              size="xs"
                              variant="outline"
                              disabled={
                                locked ||
                                card.disabled ||
                                column.disabled ||
                                (direction === 'up' && column.cardIds[0] === card.id) ||
                                (direction === 'down' && column.cardIds.at(-1) === card.id) ||
                                (direction === 'left' && columnIndex === 0) ||
                                (direction === 'right' && columnIndex === columns.length - 1)
                              }
                              onClick={() => step(card.id, columnIndex, direction)}
                            >
                              {
                                { up: '上移', down: '下移', left: '上一列', right: '下一列' }[
                                  direction
                                ]
                              }
                            </Button>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
                {!visible.length && (
                  <div className="px-[var(--rui-content-padding)] pb-2 text-xs text-muted-foreground">
                    {renderEmptyColumn
                      ? renderEmptyColumn(context)
                      : column.cardIds.length
                        ? '没有匹配卡片'
                        : '暂无卡片'}
                  </div>
                )}
                {renderColumnFooter && (
                  <footer className="mt-auto border-t border-border px-[var(--rui-content-padding)] py-[var(--rui-cell-padding-y)]">
                    {renderColumnFooter(context)}
                  </footer>
                )}
              </section>
            );
          })}
        </div>
      )}
      {error && (
        <div className="flex flex-wrap gap-[var(--rui-content-gap-sm)]">
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
          {retry && (
            <Button disabled={locked} onClick={() => void move(retry)}>
              重试移动
            </Button>
          )}
        </div>
      )}
      <p role="status" className="text-xs text-muted-foreground">
        {pending ? '正在保存移动…' : notice}
      </p>
    </section>
  );
}
