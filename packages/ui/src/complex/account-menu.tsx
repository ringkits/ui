import { Fragment, useState, type ReactNode } from 'react';
import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva } from 'class-variance-authority';
import { ChevronsUpDown, UserRound } from 'lucide-react';
import { tokenMetrics } from '@ringkits/tokens/metrics';
import { cn } from '../lib/utils.js';
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from '../primitives/avatar.js';
import { Badge } from '../primitives/badge.js';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '../primitives/dropdown-menu.js';
import { Tooltip, TooltipContent, TooltipTrigger } from '../primitives/tooltip.js';
import {
  controlSurfaceElevationClassName,
  disabledClassName,
  focusRingClassName,
} from '../recipes/index.js';
import { AppearanceSubmenu, type AppearanceSubmenuProps } from './appearance-menu.js';

export type AccountMenuStatus = 'online' | 'busy' | 'away' | 'offline';

export interface AccountMenuUser {
  name: string;
  subtitle?: string;
  avatar?: string;
  initials?: string;
  badge?: string;
  status?: AccountMenuStatus;
  /** Accessible status text; defaults to a Chinese label matching `status`. */
  statusLabel?: string;
}

export type AccountMenuItemSeverity = 'default' | 'danger';

export interface AccountMenuItemCommandEvent {
  item: AccountMenuItem;
  originalEvent?: Event;
}

/** PrimeVue-aligned MenuItem descriptor for AccountMenu. */
export interface AccountMenuItem {
  key?: string;
  label?: string;
  icon?: ReactNode;
  command?: (event: AccountMenuItemCommandEvent) => void;
  separator?: boolean;
  disabled?: boolean;
  severity?: AccountMenuItemSeverity;
  badge?: ReactNode;
  shortcut?: string;
  /** Optional checked state; renders as a checkable menu item when defined. */
  checked?: boolean;
  /** Nested group items (top-level renders as DropdownMenuGroup; nested renders as submenu). */
  items?: readonly AccountMenuItem[];
  visible?: boolean;
}

export type AccountMenuPlacement =
  | 'top-start'
  | 'top-center'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end'
  | 'right-start'
  | 'right-center'
  | 'right-end'
  | 'left-start'
  | 'left-center'
  | 'left-end';

export type AccountMenuSize = 'sm' | 'default' | 'lg';
export type AccountMenuVariant = 'surface' | 'ghost' | 'outline';

export interface AccountMenuPassThrough {
  root?: { className?: string };
  trigger?: { className?: string };
  avatar?: { className?: string };
  identity?: { className?: string };
  name?: { className?: string };
  subtitle?: { className?: string };
  chevron?: { className?: string };
  content?: { className?: string };
  header?: { className?: string };
  group?: { className?: string };
  groupLabel?: { className?: string };
  item?: { className?: string };
  separator?: { className?: string };
  footer?: { className?: string };
}

export interface AccountMenuProps {
  /** Current account identity shown on the trigger and default popup header. */
  user: AccountMenuUser;
  /** PrimeVue-style declarative menu model supporting groups, submenus, badges, and danger actions. */
  model: readonly AccountMenuItem[];
  /** Custom popup header node; defaults to an identity summary card, pass `false` to hide. */
  header?: ReactNode | false;
  /** Custom popup footer node rendered beneath a separator. */
  footer?: ReactNode;
  /** Optional native appearance submenu embedded inside the menu with full WAI-ARIA compliance. */
  appearance?: AppearanceSubmenuProps;
  /** Popup placement; defaults to `top-start` when expanded and `right-end` when collapsed. */
  placement?: AccountMenuPlacement;
  sideOffset?: number;
  alignOffset?: number;
  /** Trigger visual size. */
  size?: AccountMenuSize;
  /** Trigger surface style. */
  variant?: AccountMenuVariant;
  /** Collapse the trigger to a compact avatar-only button with tooltip (for icon-rail sidebars). */
  collapsed?: boolean;
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Whether the menu blocks outside pointer interaction while open. */
  modal?: boolean;
  disabled?: boolean;
  /** PrimeVue-style Pass-Through slot class overrides. */
  pt?: AccountMenuPassThrough;
  className?: string;
}

const STATUS_META: Record<AccountMenuStatus, { dotClass: string; label: string }> = {
  online: { dotClass: 'bg-success', label: '在线' },
  busy: { dotClass: 'bg-destructive', label: '忙碌' },
  away: { dotClass: 'bg-warning', label: '暂离' },
  offline: { dotClass: 'bg-muted-foreground', label: '离线' },
};

const accountMenuTriggerVariants = cva(
  [
    // Layout
    'group/account-trigger relative inline-flex min-w-0 items-center overflow-hidden text-left select-none',
    // Surface
    'rounded-surface border outline-none',
    // Motion (affectUI micro-lift, press compression, reduced-motion safe)
    'transition-[background-color,border-color,color,box-shadow,transform,scale]',
    'duration-[var(--rui-motion-duration)] ease-[var(--rui-motion-easing-emphasized)]',
    'motion-reduce:transition-none',
    'motion-safe:active:translate-y-[var(--rui-motion-press-distance)]',
    'motion-safe:active:scale-[var(--rui-motion-press-scale)]',
    // Keyboard focus
    focusRingClassName,
    // Disabled state
    disabledClassName,
  ],
  {
    variants: {
      variant: {
        surface: [
          'border-[var(--rui-surface-edge)] bg-[var(--rui-surface-fill)] text-foreground',
          controlSurfaceElevationClassName,
          'hover:border-[var(--rui-border-strong)] hover:bg-[var(--rui-hover)]',
          'data-[popup-open]:border-[var(--rui-border-strong)] data-[popup-open]:bg-[var(--rui-hover)]',
        ].join(' '),
        ghost: [
          'border-transparent bg-transparent text-foreground',
          'hover:bg-[var(--rui-hover)]',
          'data-[popup-open]:bg-[var(--rui-hover)]',
        ].join(' '),
        outline: [
          'border-[var(--rui-component-button-outline-border)] bg-[var(--rui-component-button-outline-bg-rest)] text-foreground',
          controlSurfaceElevationClassName,
          'hover:bg-[var(--rui-component-button-outline-bg-hover)]',
          'data-[popup-open]:bg-[var(--rui-component-button-outline-bg-expanded)]',
        ].join(' '),
      },
      size: {
        sm: 'gap-[var(--rui-space-2)] px-[var(--rui-space-2)] py-[var(--rui-space-1)]',
        default:
          'gap-[var(--rui-content-gap-sm)] px-[var(--rui-space-2)] py-[var(--rui-cell-padding-y)]',
        lg: 'gap-[var(--rui-content-gap-sm)] px-[var(--rui-compact-surface-padding-x)] py-[var(--rui-compact-surface-padding-y)]',
      },
      collapsed: {
        true: 'w-auto shrink-0 justify-center rounded-control p-0',
        false: 'w-full',
      },
    },
    compoundVariants: [
      { collapsed: true, size: 'sm', className: 'size-[var(--rui-control-height-sm)]' },
      { collapsed: true, size: 'default', className: 'size-[var(--rui-control-height)]' },
      { collapsed: true, size: 'lg', className: 'size-[var(--rui-control-height-lg)]' },
    ],
    defaultVariants: {
      variant: 'surface',
      size: 'default',
      collapsed: false,
    },
  },
);

const triggerNameSize: Record<AccountMenuSize, string> = {
  sm: 'text-xs',
  default: 'text-sm',
  lg: 'text-sm',
};

function deriveInitials(name: string): ReactNode {
  const trimmed = name.trim();
  if (!trimmed) return <UserRound aria-hidden="true" className="size-3.5" />;
  const parts = trimmed.split(/\s+/u).filter(Boolean);
  if (parts.length >= 2) {
    return parts
      .slice(0, 2)
      .map((part) => part.at(0) ?? '')
      .join('')
      .toLocaleUpperCase();
  }
  return Array.from(trimmed).slice(0, 2).join('').toLocaleUpperCase();
}

function parsePlacement(placement: AccountMenuPlacement): {
  side: 'top' | 'bottom' | 'left' | 'right';
  align: 'start' | 'center' | 'end';
} {
  const [side, align] = placement.split('-') as [
    'top' | 'bottom' | 'left' | 'right',
    'start' | 'center' | 'end',
  ];
  return { side, align };
}

function itemKey(item: AccountMenuItem, index: number, prefix: string): string {
  return item.key ?? `${prefix}-${item.label ?? (item.separator ? 'sep' : 'item')}-${index}`;
}

function renderItemBadge(badge: ReactNode) {
  if (badge == null || badge === false) return null;
  if (typeof badge === 'string' || typeof badge === 'number') {
    return (
      <Badge size="xs" variant="secondary" className="ml-auto">
        {badge}
      </Badge>
    );
  }
  return <span className="ml-auto inline-flex shrink-0 items-center">{badge}</span>;
}

// Resolve visibility before placing separators, including when an entire group is hidden.
function visibleEntries(items: readonly AccountMenuItem[]): AccountMenuItem[] {
  const entries: AccountMenuItem[] = [];
  for (const item of items) {
    if (item.visible === false) continue;
    if (item.separator) {
      if (entries.length && !entries.at(-1)?.separator) entries.push(item);
    } else if (item.items) {
      const children = visibleEntries(item.items);
      if (children.length) entries.push({ ...item, items: children });
    } else {
      entries.push(item);
    }
  }
  if (entries.at(-1)?.separator) entries.pop();
  return entries;
}

function renderMenuEntries(
  items: readonly AccountMenuItem[],
  pt: AccountMenuPassThrough | undefined,
  depth: number,
  prefix: string,
  parentDisabled: boolean,
): ReactNode[] {
  return items.map((item, index) => {
    const disabled = parentDisabled || item.disabled === true;
    const key = itemKey(item, index, prefix);

    if (item.separator) {
      return <DropdownMenuSeparator key={key} className={pt?.separator?.className} />;
    }

    if (item.items && item.items.length > 0) {
      if (depth === 0) {
        return (
          <DropdownMenuGroup key={key} className={pt?.group?.className}>
            {item.label && (
              <DropdownMenuLabel className={pt?.groupLabel?.className}>
                {item.label}
              </DropdownMenuLabel>
            )}
            {renderMenuEntries(item.items, pt, depth + 1, key, disabled)}
          </DropdownMenuGroup>
        );
      }

      return (
        <DropdownMenuSub key={key}>
          <DropdownMenuSubTrigger disabled={disabled} className={pt?.item?.className}>
            {item.icon}
            <span className="min-w-0 flex-1 wrap-anywhere">{item.label}</span>
            {renderItemBadge(item.badge)}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="min-w-[min(var(--available-width),var(--rui-container-3xs))]">
            {renderMenuEntries(item.items, pt, depth + 1, key, disabled)}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      );
    }

    if (item.checked !== undefined) {
      return (
        <DropdownMenuCheckboxItem
          key={key}
          checked={item.checked}
          disabled={disabled}
          className={pt?.item?.className}
          onClick={(event) => {
            if (disabled) return;
            item.command?.({ item, originalEvent: event.nativeEvent });
          }}
        >
          {item.icon}
          <span className="min-w-0 flex-1 wrap-anywhere">{item.label}</span>
        </DropdownMenuCheckboxItem>
      );
    }

    return (
      <DropdownMenuItem
        key={key}
        disabled={disabled}
        variant={item.severity === 'danger' ? 'destructive' : 'default'}
        className={pt?.item?.className}
        onClick={(event) => {
          if (disabled) return;
          item.command?.({ item, originalEvent: event.nativeEvent });
        }}
      >
        {item.icon}
        <span className="min-w-0 flex-1 wrap-anywhere">{item.label}</span>
        {renderItemBadge(item.badge)}
        {item.shortcut && <DropdownMenuShortcut>{item.shortcut}</DropdownMenuShortcut>}
      </DropdownMenuItem>
    );
  });
}

function AccountAvatar({
  user,
  size,
  className,
}: {
  user: AccountMenuUser;
  size: AccountMenuSize;
  className?: string;
}) {
  const statusInfo = user.status ? STATUS_META[user.status] : undefined;
  const statusText = user.statusLabel ?? statusInfo?.label;
  return (
    <span
      data-slot="account-menu-avatar"
      data-size={size}
      className={cn('group/avatar relative inline-flex shrink-0', className)}
    >
      <Avatar size={size}>
        {user.avatar && <AvatarImage src={user.avatar} alt="" />}
        <AvatarFallback className="text-xs font-medium">
          {user.initials ?? deriveInitials(user.name)}
        </AvatarFallback>
      </Avatar>
      {statusInfo && (
        <AvatarBadge
          data-slot="account-menu-status"
          data-status={user.status}
          title={statusText}
          aria-hidden="true"
          className={statusInfo.dotClass}
        />
      )}
    </span>
  );
}

/** Interactive account trigger and floating menu for sidebar footers and application headers. */
export function AccountMenu({
  user,
  model,
  header,
  footer,
  appearance,
  placement,
  sideOffset = tokenMetrics['space-1'],
  alignOffset = 0,
  size = 'default',
  variant = 'surface',
  collapsed = false,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  modal,
  disabled = false,
  pt,
  className,
}: AccountMenuProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = !disabled && (openProp ?? internalOpen);
  const handleOpenChange = (next: boolean) => {
    if (openProp === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const resolvedPlacement: AccountMenuPlacement =
    placement ?? (collapsed ? 'right-end' : 'top-start');
  const { side, align } = parsePlacement(resolvedPlacement);

  const statusInfo = user.status ? STATUS_META[user.status] : undefined;
  const statusText = user.statusLabel ?? statusInfo?.label;
  const accessibleTriggerName = [user.name, user.subtitle, statusText].filter(Boolean).join(' · ');

  const triggerButton = (
    <ButtonPrimitive
      data-slot="account-menu-trigger"
      data-size={size}
      data-variant={variant}
      data-collapsed={collapsed ? 'true' : undefined}
      disabled={disabled}
      aria-label={collapsed ? accessibleTriggerName : undefined}
      className={cn(
        accountMenuTriggerVariants({ variant, size, collapsed }),
        pt?.trigger?.className,
      )}
    >
      <AccountAvatar
        user={user}
        size={collapsed && size === 'lg' ? 'default' : size}
        className={pt?.avatar?.className}
      />
      {!collapsed && (
        <>
          <span
            data-slot="account-menu-identity"
            className={cn('grid min-w-0 flex-1 leading-tight', pt?.identity?.className)}
          >
            <span className="flex min-w-0 items-center gap-[var(--rui-space-1)]">
              <span
                data-slot="account-menu-name"
                title={user.name}
                className={cn(
                  'min-w-0 truncate font-medium text-foreground',
                  triggerNameSize[size],
                  pt?.name?.className,
                )}
              >
                {user.name}
              </span>
              {user.badge && (
                <Badge size="xs" variant="secondary" className="shrink-0">
                  {user.badge}
                </Badge>
              )}
            </span>
            {user.subtitle && (
              <span
                data-slot="account-menu-subtitle"
                title={user.subtitle}
                className={cn(
                  'min-w-0 truncate text-xs text-muted-foreground',
                  pt?.subtitle?.className,
                )}
              >
                {user.subtitle}
              </span>
            )}
            {statusText && <span className="sr-only">{statusText}</span>}
          </span>
          <ChevronsUpDown
            aria-hidden="true"
            data-slot="account-menu-chevron"
            className={cn(
              'size-[var(--rui-icon-size)] shrink-0 text-muted-foreground',
              'transition-[transform,color] duration-[var(--rui-motion-duration)] ease-[var(--rui-motion-easing-spring)] motion-reduce:transition-none',
              'group-data-[popup-open]/account-trigger:rotate-180 group-data-[popup-open]/account-trigger:text-foreground',
              pt?.chevron?.className,
            )}
          />
        </>
      )}
    </ButtonPrimitive>
  );

  const visibleModel = visibleEntries(model);
  const showDefaultHeader = header === undefined;
  const showCustomHeader = header != null && header !== false;
  const hasHeader = showDefaultHeader || showCustomHeader;

  return (
    <div
      data-slot="account-menu"
      data-size={size}
      data-variant={variant}
      data-collapsed={collapsed ? 'true' : 'false'}
      className={cn(
        collapsed ? 'inline-flex' : 'flex w-full min-w-0',
        pt?.root?.className,
        className,
      )}
    >
      <DropdownMenu open={isOpen} onOpenChange={handleOpenChange} modal={modal}>
        {collapsed ? (
          <Tooltip>
            <DropdownMenuTrigger
              disabled={disabled}
              render={<TooltipTrigger render={triggerButton} />}
            />
            <TooltipContent side="right" align="center" hidden={isOpen}>
              <span className="font-medium">{user.name}</span>
              {user.subtitle && <span className="text-background/75"> · {user.subtitle}</span>}
            </TooltipContent>
          </Tooltip>
        ) : (
          <DropdownMenuTrigger disabled={disabled} render={triggerButton} />
        )}

        <DropdownMenuContent
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          aria-label={`${user.name}账号菜单`}
          className={cn(
            'w-auto min-w-[min(var(--available-width),var(--rui-container-2xs))] max-w-[min(var(--available-width),var(--rui-container-xs))]',
            pt?.content?.className,
          )}
        >
          {showDefaultHeader && (
            <div
              role="none"
              data-slot="account-menu-header"
              className={cn(
                'flex items-center gap-[var(--rui-content-gap-sm)]',
                'px-[var(--rui-component-menu-item-padding-x)] py-[var(--rui-cell-padding-y)]',
                pt?.header?.className,
              )}
            >
              <AccountAvatar user={user} size="default" />
              <div className="grid min-w-0 flex-1 leading-tight">
                <div className="flex min-w-0 items-center gap-[var(--rui-space-1)]">
                  <span className="min-w-0 truncate text-sm font-medium text-foreground">
                    {user.name}
                  </span>
                  {user.badge && (
                    <Badge size="xs" variant="secondary" className="shrink-0">
                      {user.badge}
                    </Badge>
                  )}
                </div>
                {user.subtitle && (
                  <span className="min-w-0 truncate text-xs text-muted-foreground">
                    {user.subtitle}
                  </span>
                )}
                {statusInfo && statusText && (
                  <span className="mt-0.5 inline-flex items-center gap-[var(--rui-space-1)] text-2xs text-muted-foreground">
                    <span
                      aria-hidden="true"
                      className={cn('size-1.5 rounded-full', statusInfo.dotClass)}
                    />
                    <span>{statusText}</span>
                  </span>
                )}
              </div>
            </div>
          )}

          {showCustomHeader && (
            <div
              role="none"
              data-slot="account-menu-header"
              className={cn(
                'px-[var(--rui-component-menu-item-padding-x)] py-[var(--rui-cell-padding-y)]',
                pt?.header?.className,
              )}
            >
              {header}
            </div>
          )}

          {hasHeader && (visibleModel.length > 0 || appearance || footer != null) && (
            <DropdownMenuSeparator className={pt?.separator?.className} />
          )}

          {renderMenuEntries(visibleModel, pt, 0, 'item', disabled)}

          {appearance && (
            <>
              {visibleModel.length > 0 && (
                <DropdownMenuSeparator className={pt?.separator?.className} />
              )}
              <AppearanceSubmenu {...appearance} />
            </>
          )}

          {footer != null && (
            <Fragment>
              {(visibleModel.length > 0 || appearance) && (
                <DropdownMenuSeparator className={pt?.separator?.className} />
              )}
              <div
                role="none"
                data-slot="account-menu-footer"
                className={cn(
                  'px-[var(--rui-component-menu-item-padding-x)] py-[var(--rui-cell-padding-y)]',
                  pt?.footer?.className,
                )}
              >
                {footer}
              </div>
            </Fragment>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export { accountMenuTriggerVariants };
