import type { ComponentProps, MouseEventHandler, ReactNode } from 'react';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva, type VariantProps } from 'class-variance-authority';
import { ChevronDown, LoaderCircle } from 'lucide-react';
import { cn, mergeStateClassName } from '../lib/utils.js';
import { controlSurfaceElevationClassName } from '../recipes/index.js';

import { Button } from './button.js';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from './dropdown-menu.js';
import { Separator } from './separator.js';

const buttonGroupVariants = cva(
  "isolate flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-[var(--rui-z-sticky)] has-[>[data-slot=button-group]]:gap-2 [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
  {
    variants: {
      orientation: {
        horizontal:
          '*:data-slot:rounded-e-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-e-[var(--rui-component-button-radius)]! [&>[data-slot]~[data-slot]]:rounded-s-none [&>[data-slot]~[data-slot]]:border-s-0 [&>[data-slot]:has(~[data-slot]):not([data-variant=outline])]:border-e-0',
        vertical:
          'flex-col *:data-slot:rounded-b-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-[var(--rui-component-button-radius)]! [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-slot]~[data-slot]]:border-t-0 [&>[data-slot]:has(~[data-slot]):not([data-variant=outline])]:border-b-0',
      },
    },
    defaultVariants: {
      orientation: 'horizontal',
    },
  },
);

function GroupRoot({
  className,
  orientation,
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  );
}

function ButtonGroupText({ className, render, ...props }: useRender.ComponentProps<'div'>) {
  return useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(
      {
        className: cn(
          [
            'flex items-center gap-[var(--rui-space-2)] rounded-[var(--rui-component-button-radius)]',
            'border border-[var(--rui-component-button-outline-border)] bg-[var(--rui-component-button-outline-bg-rest)]',
            controlSurfaceElevationClassName,
            'px-[var(--rui-space-3)] text-[length:var(--rui-component-button-font-size)] font-normal text-muted-foreground tabular-nums',
            "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
          ],
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: 'button-group-text',
      variant: 'outline',
    },
  });
}

function ButtonGroupSeparator({
  className,
  orientation = 'vertical',
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={mergeStateClassName(className, [
        'pointer-events-none relative self-stretch bg-[var(--rui-border-control)]',
        'data-vertical:-ml-px data-vertical:my-1.5 data-vertical:h-auto',
        'data-horizontal:-mt-px data-horizontal:mx-1.5 data-horizontal:w-auto',
        'in-[:has(>[data-variant=default])]:bg-primary-foreground/20',
        'in-[:has(>[data-variant=destructive])]:bg-[var(--rui-component-button-destructive-fg)]/20',
        'in-[:has(>[data-variant=accent])]:bg-[var(--rui-component-button-accent-fg)]/20',
      ])}
      {...props}
    />
  );
}

type GroupActionVariant = 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive';
type GroupActionSize = 'xs' | 'sm' | 'default' | 'lg';

export interface ButtonGroupAction {
  id: string;
  label: ReactNode;
  /** Plain text used by menu typeahead when label is not a string. */
  textValue?: string;
  icon?: ReactNode;
  shortcut?: string;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'default' | 'destructive';
  closeOnSelect?: boolean;
  onSelect?: () => void;
}

interface SplitActionsProps {
  label: ReactNode;
  items: readonly ButtonGroupAction[];
  onAction: MouseEventHandler<HTMLButtonElement>;
  onItemSelect?: (item: ButtonGroupAction) => void;
  variant?: GroupActionVariant;
  size?: GroupActionSize;
  disabled?: boolean;
  actionDisabled?: boolean;
  menuDisabled?: boolean;
  loading?: boolean;
  menuLoading?: boolean;
  actionLabel?: string;
  menuLabel?: string;
  groupLabel?: string;
  actionShortcut?: string;
  menuShortcut?: string;
  emptyLabel?: ReactNode;
  loadingLabel?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: ComponentProps<typeof DropdownMenu>['onOpenChange'];
  side?: ComponentProps<typeof DropdownMenuContent>['side'];
  align?: ComponentProps<typeof DropdownMenuContent>['align'];
  className?: string;
  contentClassName?: string;
}

const menuButtonSize: Record<GroupActionSize, ComponentProps<typeof Button>['size']> = {
  xs: 'icon-xs',
  sm: 'icon-sm',
  default: 'icon',
  lg: 'icon-lg',
};

/** A primary command paired with a keyboard-accessible menu of related commands. */
function SplitActions({
  label,
  items,
  onAction,
  onItemSelect,
  variant = 'default',
  size = 'default',
  disabled = false,
  actionDisabled = false,
  menuDisabled = false,
  loading = false,
  menuLoading = false,
  actionLabel,
  menuLabel = '更多操作',
  groupLabel = '拆分操作',
  actionShortcut,
  menuShortcut,
  emptyLabel = '没有更多操作',
  loadingLabel = '正在加载操作…',
  open,
  defaultOpen,
  onOpenChange,
  side = 'bottom',
  align = 'end',
  className,
  contentClassName,
}: SplitActionsProps) {
  const actionUnavailable = disabled || actionDisabled || loading;
  const menuUnavailable = disabled || menuDisabled;

  return (
    <DropdownMenu
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      disabled={menuUnavailable}
    >
      <GroupRoot
        data-slot="split-button"
        data-loading={loading || menuLoading || undefined}
        aria-label={groupLabel}
        className={className}
      >
        <Button
          type="button"
          variant={variant}
          size={size}
          disabled={actionUnavailable}
          aria-label={actionLabel}
          aria-keyshortcuts={actionShortcut}
          aria-busy={loading || undefined}
          onClick={onAction}
        >
          {loading && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
          {label}
        </Button>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant={variant}
              size={menuButtonSize[size]}
              disabled={menuUnavailable}
              aria-label={menuLabel}
              title={menuLabel}
              aria-keyshortcuts={menuShortcut}
              aria-busy={menuLoading || undefined}
              className={
                variant !== 'outline'
                  ? 'relative before:absolute before:inset-y-1 before:left-0 before:border-l before:border-current before:opacity-20'
                  : undefined
              }
            />
          }
        >
          {menuLoading ? (
            <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
          ) : (
            <ChevronDown aria-hidden="true" />
          )}
        </DropdownMenuTrigger>
      </GroupRoot>
      <DropdownMenuContent side={side} align={align} className={cn('w-max', contentClassName)}>
        {menuLoading ? (
          <DropdownMenuItem
            disabled
            label={typeof loadingLabel === 'string' ? loadingLabel : undefined}
          >
            <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
            <span role="status">{loadingLabel}</span>
          </DropdownMenuItem>
        ) : items.length === 0 ? (
          <DropdownMenuItem
            disabled
            label={typeof emptyLabel === 'string' ? emptyLabel : undefined}
          >
            {emptyLabel}
          </DropdownMenuItem>
        ) : (
          items.map((item) => {
            const itemUnavailable = item.disabled || item.loading;
            const textValue =
              item.textValue ?? (typeof item.label === 'string' ? item.label : undefined);
            return (
              <DropdownMenuItem
                key={item.id}
                data-split-button-item={item.id}
                disabled={itemUnavailable}
                variant={item.variant}
                label={textValue}
                aria-label={item.loading && textValue ? `${textValue}，正在执行` : undefined}
                aria-keyshortcuts={item.shortcut}
                aria-busy={item.loading || undefined}
                closeOnClick={item.closeOnSelect}
                onClick={() => {
                  if (itemUnavailable) return;
                  item.onSelect?.();
                  onItemSelect?.(item);
                }}
              >
                {item.loading ? (
                  <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
                ) : (
                  item.icon
                )}
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.shortcut && <DropdownMenuShortcut>{item.shortcut}</DropdownMenuShortcut>}
              </DropdownMenuItem>
            );
          })
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export type ButtonGroupProps =
  | (React.ComponentProps<typeof GroupRoot> & { mode?: 'group' })
  | (SplitActionsProps & { mode: 'split' });

export function ButtonGroup(props: ButtonGroupProps) {
  if (props.mode === 'split') return <SplitActions {...props} />;
  const { mode: _mode, ...group } = props;
  return <GroupRoot {...group} />;
}

export { ButtonGroupSeparator, ButtonGroupText, buttonGroupVariants };
