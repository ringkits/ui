import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { useLayoutOwnership } from '../lib/layout-context.js';
import { Label } from '../primitives/label.js';
import {
  hoverSurfaceSubtleClassName,
  interactiveItemTransitionClassName,
  panelSurfaceClassName,
} from '../recipes/index.js';
import { cx } from './shared.js';

export interface SettingsSectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  /** Plain groups keep row separators without nesting another bordered panel. */
  variant?: 'outlined' | 'plain';
}

export function SettingsSection({
  title,
  description,
  actions,
  footer,
  variant: explicitVariant,
  children,
  className,
  ...props
}: SettingsSectionProps) {
  const titleId = useId();
  const { borderedSurface } = useLayoutOwnership();
  const variant = explicitVariant ?? (borderedSurface ? 'plain' : 'outlined');
  return (
    <section
      {...props}
      aria-labelledby={titleId}
      data-slot="settings-section"
      data-variant={variant}
      className={cx(
        '@container/settings min-w-0 space-y-[var(--rui-content-gap-sm)] font-sans text-sm text-foreground',
        className,
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-[var(--rui-content-gap-sm)]">
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="font-semibold">
            {title}
          </h2>
          {description && (
            <div className="mt-1 max-w-prose text-xs leading-normal text-muted-foreground">
              {description}
            </div>
          )}
        </div>
        {actions && <div className="flex max-w-full flex-wrap items-center gap-1">{actions}</div>}
      </header>
      <div
        data-slot="settings-section-content"
        className={cx(
          'divide-y divide-border',
          variant === 'outlined'
            ? cx('overflow-hidden rounded-[var(--rui-radius-surface)]', panelSurfaceClassName)
            : '[&>[data-slot=settings-footer]]:px-0 [&>[data-slot=settings-row]]:px-0',
        )}
      >
        {children}
        {footer && (
          <footer
            data-slot="settings-footer"
            className="flex flex-wrap items-center justify-end gap-2 bg-muted/30 px-[var(--rui-content-padding)] py-[var(--rui-cell-padding-y)]"
          >
            {footer}
          </footer>
        )}
      </div>
    </section>
  );
}

export interface SettingsRowProps {
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** Associate the visible label with one labelable control. Omit for groups. */
  htmlFor?: string;
  /** For a group's aria-labelledby. */
  labelId?: string;
  /** For the control or group's aria-describedby. */
  descriptionId?: string;
  /** Vertical places expanded choices or long controls below the label. */
  orientation?: 'horizontal' | 'vertical';
  tone?: 'default' | 'danger';
  children: ReactNode;
  className?: string;
}
export function SettingsRow({
  label,
  description,
  icon,
  htmlFor,
  labelId,
  descriptionId,
  orientation = 'horizontal',
  tone = 'default',
  children,
  className,
}: SettingsRowProps) {
  const rowId = useId();
  const heading = labelId ?? `${rowId}-label`;
  const detail = description ? (descriptionId ?? `${rowId}-description`) : undefined;
  return (
    <div
      data-slot="settings-row"
      data-orientation={orientation}
      data-tone={tone}
      className={cx(
        'grid min-w-0 grid-cols-1 items-center gap-[var(--rui-content-gap-sm)] px-[var(--rui-content-padding)] py-[var(--rui-space-3)]',
        hoverSurfaceSubtleClassName,
        interactiveItemTransitionClassName,
        orientation === 'horizontal' && '@lg/settings:grid-cols-[minmax(0,1fr)_minmax(0,auto)]',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-[var(--rui-space-3)]">
        {icon && (
          <span
            aria-hidden="true"
            className="flex size-[var(--rui-control-height-sm)] shrink-0 items-center justify-center rounded-[var(--rui-radius-control)] border border-[var(--rui-surface-edge)] bg-[var(--rui-surface-raised)] text-muted-foreground shadow-[var(--rui-control-elevation)] [&>svg]:size-4"
          >
            {icon}
          </span>
        )}
        <div className="min-w-0">
          {htmlFor ? (
            <Label
              id={heading}
              htmlFor={htmlFor}
              className={cx('text-sm font-medium', tone === 'danger' && 'text-destructive')}
            >
              {label}
            </Label>
          ) : (
            <h3
              id={heading}
              className={cx('text-sm font-medium', tone === 'danger' && 'text-destructive')}
            >
              {label}
            </h3>
          )}
          {description && (
            <div id={detail} className="mt-0.5 text-xs leading-normal text-muted-foreground">
              {description}
            </div>
          )}
        </div>
      </div>
      <div
        data-slot="settings-row-control"
        role={htmlFor ? undefined : 'group'}
        aria-labelledby={htmlFor ? undefined : heading}
        aria-describedby={htmlFor ? undefined : detail}
        className={cx(
          'flex min-w-0 max-w-full flex-wrap items-center gap-2 [&>span>svg]:inline-block [&>span>svg]:align-middle',
          orientation === 'horizontal' && '@lg/settings:justify-self-end',
        )}
      >
        {children}
      </div>
    </div>
  );
}
