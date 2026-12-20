'use client';

import { isComposingKey } from '../lib/keyboard.js';
import {
  interactiveItemTransitionClassName,
  popupSurfaceClassName,
  selectedSurfaceClassName,
} from '../recipes/index.js';
import * as React from 'react';
import { Command as CommandPrimitive, useCommandState } from 'cmdk';
import { cn } from '../lib/utils.js';

import { Button } from './button.js';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './dialog.js';
import { AlertCircle, CheckIcon, RotateCcw, SearchIcon } from 'lucide-react';

function Command({ className, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        'flex size-full flex-col overflow-hidden rounded-[var(--rui-component-menu-popup-radius)] bg-popover text-popover-foreground',
        popupSurfaceClassName,
        className,
      )}
      {...props}
    />
  );
}

function CommandDialog({
  title = 'Command Palette',
  description = 'Search for a command to run...',
  children,
  className,
  showCloseButton = false,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, 'children'> & {
  title?: string;
  description?: string;
  className?: string;
  showCloseButton?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Dialog {...props}>
      <DialogHeader className="sr-only">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogContent
        className={cn(
          'top-1/3 translate-y-0 overflow-hidden rounded-[var(--rui-component-menu-popup-radius)] p-0 [&>[data-slot=command]]:rounded-none [&>[data-slot=command]]:shadow-none [&>[data-slot=command]]:ring-0',
          className,
        )}
        showCloseButton={showCloseButton}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
}

function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div
      data-slot="command-input-wrapper"
      className="flex shrink-0 items-center gap-[var(--rui-space-2)] border-b border-border px-[var(--rui-compact-surface-padding-x)]"
    >
      <SearchIcon
        aria-hidden="true"
        className="size-[var(--rui-component-menu-icon-size)] shrink-0 text-muted-foreground"
      />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          'h-[var(--rui-control-height-lg)] min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:opacity-[var(--rui-opacity-disabled)]',
          className,
        )}
        {...props}
      />
    </div>
  );
}

function CommandList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        'no-scrollbar max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto px-[var(--rui-component-menu-popup-padding-x)] py-[var(--rui-component-menu-popup-padding-y)] outline-none',
        className,
      )}
      {...props}
    />
  );
}

function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn('py-6 text-center text-sm', className)}
      {...props}
    />
  );
}

function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        [
          // Layout
          'overflow-hidden text-foreground',
          // Group heading
          '**:[[cmdk-group-heading]]:px-[var(--rui-component-menu-item-padding-x)] **:[[cmdk-group-heading]]:py-[var(--rui-component-menu-item-padding-y)]',
          '**:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-foreground',
        ],
        className,
      )}
      {...props}
    />
  );
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn(
        'mx-[var(--rui-component-menu-separator-inset)] my-[var(--rui-component-menu-separator-margin-y)] h-px bg-border',
        className,
      )}
      {...props}
    />
  );
}

function CommandItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        [
          // Layout
          'group/command-item relative flex cursor-default items-center',
          // Spacing
          'gap-[var(--rui-component-menu-item-gap)]',
          // Surface
          'rounded-[var(--rui-component-menu-item-radius)]',
          // Spacing
          'px-[var(--rui-component-menu-item-padding-x)] py-[var(--rui-component-menu-item-padding-y)]',
          // Typography
          'text-[length:var(--rui-component-menu-font-size)] leading-[var(--rui-component-menu-item-line-height)]',
          // Surface
          'outline-hidden',
          // Layout
          'select-none',
          // Component state
          // Disabled state
          'data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-[var(--rui-opacity-disabled)]',
          // Component state
          selectedSurfaceClassName,
          interactiveItemTransitionClassName,
          'data-selected:text-foreground',
          // Child and composition rules
          "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[var(--rui-component-menu-icon-size)]",
          // Component state
          'data-selected:*:[svg]:text-foreground',
        ],
        className,
      )}
      {...props}
    >
      {children}
      <CheckIcon className="ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" />
    </CommandPrimitive.Item>
  );
}

function CommandShortcut({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        'ml-auto text-xs tracking-widest text-muted-foreground group-data-selected/command-item:text-foreground',
        className,
      )}
      {...props}
    />
  );
}

export interface SearchCommand {
  id: string;
  label: string;
  description?: string;
  keywords?: string[];
  shortcut?: string;
  actionLabel?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}
export interface CommandGroupDefinition {
  id: string;
  label: string;
  commands: SearchCommand[];
}
export interface CommandSearchProps {
  groups: CommandGroupDefinition[];
  onSelect: (command: SearchCommand) => void;
  query?: string;
  onQueryChange?: (query: string) => void;
  label?: string;
  placeholder?: string;
  emptyMessage?: string;
  loading?: boolean;
  loadingMessage?: string;
  error?: string;
  onRetry?: () => void;
  disabled?: boolean;
  context?: React.ReactNode;
  contextLabel?: string;
  footer?: React.ReactNode | false;
  className?: string;
}

interface CommandSearchContentProps
  extends Pick<
    CommandSearchProps,
    | 'groups'
    | 'onSelect'
    | 'label'
    | 'placeholder'
    | 'emptyMessage'
    | 'loading'
    | 'loadingMessage'
    | 'error'
    | 'onRetry'
    | 'disabled'
  > {
  value: string;
  onValueChange: (value: string) => void;
  composing: { current: boolean };
}

function CommandSearchContent({
  groups,
  onSelect,
  label,
  placeholder,
  emptyMessage,
  loading,
  loadingMessage,
  error,
  onRetry,
  disabled,
  value,
  onValueChange,
  composing,
}: CommandSearchContentProps) {
  const resultCount = useCommandState((state) => state.filtered.count);
  const selectedItemId = useCommandState((state) => state.selectedItemId);
  const statusId = React.useId();
  const showResults = !loading && !error && resultCount > 0;
  return (
    <>
      <CommandInput
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onValueChange={onValueChange}
        onCompositionStart={() => {
          composing.current = true;
        }}
        onCompositionEnd={() => {
          composing.current = false;
        }}
        disabled={disabled}
        aria-busy={loading || undefined}
        aria-expanded={showResults}
        aria-activedescendant={showResults ? selectedItemId : undefined}
        aria-describedby={!showResults ? statusId : undefined}
      />
      {/* Keep items registered for cmdk filtering; expose a listbox only while it has results. */}
      <CommandList label={`${label}结果`} hidden={!showResults}>
        {groups.map((group) => (
          <CommandGroup key={group.id} heading={group.label}>
            {group.commands.map((command) => (
              <CommandItem
                key={command.id}
                value={command.id}
                keywords={[command.label, command.description ?? '', ...(command.keywords ?? [])]}
                disabled={disabled || loading || command.disabled}
                onSelect={() => onSelect(command)}
              >
                {command.icon}
                <span className="min-w-0 flex-1">
                  <span className="block truncate" title={command.label}>
                    {command.label}
                  </span>
                  {command.description && (
                    <span
                      className="mt-0.5 block truncate text-xs text-muted-foreground"
                      title={command.description}
                    >
                      {command.description}
                    </span>
                  )}
                </span>
                {command.actionLabel && (
                  <span className="shrink-0 text-xs text-muted-foreground group-data-selected/command-item:text-foreground">
                    {command.actionLabel}
                  </span>
                )}
                {command.shortcut && <CommandShortcut>{command.shortcut}</CommandShortcut>}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
      {!showResults && (
        <div
          id={statusId}
          role={error ? 'alert' : 'status'}
          className="flex flex-col items-center justify-center gap-[var(--rui-content-gap-sm)] px-[var(--rui-content-padding)] py-[var(--rui-empty-padding)] text-center text-sm text-muted-foreground"
        >
          {error ? (
            <>
              <AlertCircle className="size-4 text-destructive" aria-hidden="true" />
              <span>{error}</span>
              {onRetry && (
                <Button type="button" size="xs" variant="outline" onClick={onRetry}>
                  <RotateCcw />
                  重试
                </Button>
              )}
            </>
          ) : (
            <span>{loading ? loadingMessage : emptyMessage}</span>
          )}
        </div>
      )}
    </>
  );
}

function CommandSearch({
  groups,
  onSelect,
  query,
  onQueryChange,
  label = '搜索命令',
  placeholder = '搜索命令或关键词…',
  emptyMessage = '没有找到匹配的命令',
  loading = false,
  loadingMessage = '正在加载命令…',
  error,
  onRetry,
  disabled = false,
  context,
  contextLabel = '当前范围',
  footer,
  className,
}: CommandSearchProps) {
  const [internalQuery, setInternalQuery] = React.useState('');
  const composing = React.useRef(false);
  return (
    <Command
      label={label}
      data-state={error ? 'error' : loading ? 'loading' : 'ready'}
      className={cn(
        'rounded-[var(--rui-component-menu-popup-radius)] border border-border font-sans',
        className,
      )}
      onKeyDownCapture={(event: React.KeyboardEvent) => {
        if (event.key === 'Enter' && (composing.current || isComposingKey(event.nativeEvent))) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    >
      {context && (
        <div
          data-slot="command-search-context"
          className="flex min-w-0 items-center gap-[var(--rui-content-gap-sm)] border-b border-border px-[var(--rui-content-padding)] py-[var(--rui-cell-padding-y)] text-xs"
        >
          <span className="shrink-0 text-muted-foreground">{contextLabel}</span>
          <span
            className="truncate font-medium"
            title={typeof context === 'string' ? context : undefined}
          >
            {context}
          </span>
        </div>
      )}
      <CommandSearchContent
        groups={groups}
        onSelect={onSelect}
        label={label}
        placeholder={placeholder}
        emptyMessage={emptyMessage}
        loading={loading}
        loadingMessage={loadingMessage}
        error={error}
        onRetry={onRetry}
        disabled={disabled}
        value={query ?? internalQuery}
        onValueChange={(text) => {
          if (query === undefined) setInternalQuery(text);
          onQueryChange?.(text);
        }}
        composing={composing}
      />
      {footer !== false && (
        <div className="border-t border-border px-[var(--rui-content-padding)] py-[var(--rui-content-gap-sm)] text-xs text-muted-foreground">
          {footer ?? '↑ ↓ 选择 · Enter 执行 · 中文输入法候选确认不会执行'}
        </div>
      )}
    </Command>
  );
}

function matchesShortcut(event: KeyboardEvent, shortcut: string) {
  if (isComposingKey(event)) return false;
  const parts = shortcut
    .toLowerCase()
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean);
  const key = parts.at(-1);
  if (!key || event.key.toLowerCase() !== key) return false;
  const mod = parts.includes('mod');
  if (mod && !(event.ctrlKey || event.metaKey)) return false;
  if (parts.includes('ctrl') !== event.ctrlKey && !mod) return false;
  if (parts.includes('meta') !== event.metaKey && !mod) return false;
  if (parts.includes('shift') !== event.shiftKey) return false;
  if (parts.includes('alt') !== event.altKey) return false;
  return true;
}

export interface ApplicationSearchProps extends Omit<CommandSearchProps, 'onSelect'> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect: (command: SearchCommand) => void | Promise<void>;
  shortcut?: string | false;
  shortcutLabel?: string;
  title?: string;
  description?: string;
  closeOnSelect?: boolean;
  actionErrorMessage?: string;
}

/** A dashboard search dialog. The host owns groups, search transport and selected command effects. */
function ApplicationSearch({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onSelect,
  shortcut = 'mod+k',
  shortcutLabel = 'Ctrl K',
  title = '应用搜索',
  description = '搜索当前应用提供的文件、任务和操作。',
  closeOnSelect = true,
  actionErrorMessage = '操作未完成，请重试。',
  loadingMessage = '正在搜索…',
  footer,
  disabled,
  ...searchProps
}: ApplicationSearchProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const [actionPending, setActionPending] = React.useState(false);
  const [actionError, setActionError] = React.useState('');
  const open = openProp ?? internalOpen;
  const request = React.useRef(0);
  React.useLayoutEffect(() => {
    if (!open) {
      setActionPending(false);
      setActionError('');
    }
    return () => {
      request.current += 1;
    };
  }, [open]);
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange, openProp],
  );

  React.useEffect(() => {
    if (!shortcut || disabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (!matchesShortcut(event, shortcut)) return;
      event.preventDefault();
      setOpen(true);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disabled, setOpen, shortcut]);

  const select = React.useCallback(
    async (command: SearchCommand) => {
      if (actionPending) return;
      const current = ++request.current;
      setActionPending(true);
      setActionError('');
      try {
        await onSelect(command);
        if (request.current !== current) return;
        setActionPending(false);
        if (closeOnSelect) setOpen(false);
      } catch {
        if (request.current !== current) return;
        setActionPending(false);
        setActionError(actionErrorMessage);
      }
    },
    [actionErrorMessage, actionPending, closeOnSelect, onSelect, setOpen],
  );

  const searchError = actionError || searchProps.error;
  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title={title}
      description={description}
      className="h-[min(var(--rui-container-md),calc(100vh-var(--rui-space-8)))] max-w-2xl gap-0"
    >
      <CommandSearch
        {...searchProps}
        disabled={disabled || actionPending}
        loading={searchProps.loading || actionPending}
        loadingMessage={actionPending ? '正在执行操作…' : loadingMessage}
        error={searchError}
        onRetry={actionError ? () => setActionError('') : searchProps.onRetry}
        onSelect={select}
        className="min-h-0 flex-1 rounded-none border-0"
        footer={
          footer ?? (
            <>
              <span>{shortcutLabel} 打开</span>
              <span className="px-2">·</span>
              <span>Esc 关闭</span>
            </>
          )
        }
      />
    </CommandDialog>
  );
}

export {
  ApplicationSearch,
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSearch,
  CommandShortcut,
  CommandSeparator,
};
