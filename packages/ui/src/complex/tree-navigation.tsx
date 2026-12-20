import { hoverSurfaceClassName } from '../recipes/index.js';
import { useState } from 'react';
import { ChevronRight, File, Folder } from 'lucide-react';
import { Button } from '../primitives/button.js';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../primitives/collapsible.js';
import { cx } from './shared.js';

import type { TreeDisclosureProps, TreeNode } from './tree-types.js';

/** Disclosure list: Tab traverses rows; Enter/Space toggles shared Base UI triggers. This is not an ARIA tree widget. */
export function TreeNavigation({
  nodes,
  value,
  onValueChange,
  defaultValue,
  expanded: controlledExpanded,
  onExpandedChange,
  defaultExpanded = [],
  label = '文件目录',
  emptyMessage = '目录为空',
  className,
}: TreeDisclosureProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [internalExpanded, setExpanded] = useState(() => new Set(defaultExpanded));
  const expanded = controlledExpanded ? new Set(controlledExpanded) : internalExpanded;
  const selected = value ?? internalValue;
  const rowClass = `rui-navigation-row flex min-h-[var(--rui-control-height-xs)] min-w-0 w-full items-center gap-1 rounded-[var(--rui-radius-surface-inset)] px-1 text-left text-sm leading-5 outline-none ${hoverSurfaceClassName}`;
  function select(id: string) {
    if (value === undefined) setInternalValue(id);
    onValueChange?.(id);
  }
  function labelContent(node: TreeNode) {
    return (
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <span className="min-w-0 truncate">{node.label}</span>
        {node.description && (
          <span className="min-w-0 flex-1 truncate text-xs font-normal text-muted-foreground">
            {node.description}
          </span>
        )}
      </span>
    );
  }
  function renderNodes(items: TreeNode[]) {
    return (
      <ul className="min-w-0">
        {items.map((node) => (
          <li key={node.id} className="min-w-0">
            {node.children ? (
              <Collapsible
                className="min-w-0"
                open={expanded.has(node.id)}
                disabled={node.disabled}
                onOpenChange={(open) => {
                  const next = new Set(expanded);
                  if (open) next.add(node.id);
                  else next.delete(node.id);
                  if (controlledExpanded === undefined) setExpanded(next);
                  onExpandedChange?.([...next]);
                }}
              >
                <CollapsibleTrigger
                  title={[node.label, node.description].filter(Boolean).join('\n')}
                  className={cx(rowClass, 'cursor-pointer')}
                >
                  <ChevronRight
                    className={cx(
                      'size-3 shrink-0 text-muted-foreground',
                      expanded.has(node.id) && 'rotate-90',
                    )}
                    aria-hidden="true"
                  />
                  <Folder className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  {labelContent(node)}
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="ml-3 min-w-0 border-l border-border pl-1">
                    {node.children.length ? (
                      renderNodes(node.children)
                    ) : (
                      <p className="px-1 py-1 text-xs text-muted-foreground">{emptyMessage}</p>
                    )}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            ) : (
              <Button
                variant="ghost"
                title={[node.label, node.description].filter(Boolean).join('\n')}
                disabled={node.disabled}
                aria-pressed={selected === node.id}
                onClick={() => select(node.id)}
                className={cx(
                  rowClass,
                  'disabled:pointer-events-none disabled:opacity-50',
                  selected === node.id && 'bg-muted font-medium',
                )}
              >
                <span className="size-3 shrink-0" aria-hidden="true" />
                <File className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                {labelContent(node)}
              </Button>
            )}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <nav
      aria-label={label}
      data-slot="tree"
      data-mode="disclosure"
      className={cx('min-w-0 p-1 font-sans text-foreground', className)}
    >
      {nodes.length ? (
        renderNodes(nodes)
      ) : (
        <p className="p-[var(--rui-content-padding)] text-sm text-muted-foreground">
          {emptyMessage}
        </p>
      )}
    </nav>
  );
}
