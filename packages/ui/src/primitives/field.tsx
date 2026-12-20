import { useMemo } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../lib/utils.js';

import { Label } from './label.js';
import { Separator } from './separator.js';

function FieldSet({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'fieldset'> & { variant?: 'default' | 'outline' }) {
  return (
    <fieldset
      data-slot="field-set"
      data-variant={variant}
      className={cn(
        'm-0 flex min-w-0 flex-col gap-[var(--rui-content-gap)] has-[>[data-slot=checkbox-group]]:gap-[var(--rui-content-gap-sm)] has-[>[data-slot=radio-group]]:gap-[var(--rui-content-gap-sm)]',
        variant === 'outline' &&
          'rounded-surface border p-[var(--rui-content-padding)] [&>[data-slot=field-legend]]:mb-0 [&>[data-slot=field-legend]]:px-1',
        className,
      )}
      {...props}
    />
  );
}

function FieldLegend({
  className,
  variant = 'legend',
  ...props
}: React.ComponentProps<'legend'> & { variant?: 'legend' | 'label' }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        'mb-1.5 font-medium data-[variant=label]:text-sm data-[variant=legend]:text-base',
        className,
      )}
      {...props}
    />
  );
}

function FieldGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        'group/field-group @container/field-group flex min-w-0 w-full flex-col gap-[var(--rui-content-gap)] data-[slot=checkbox-group]:gap-[var(--rui-content-gap-sm)]',
        className,
      )}
      {...props}
    />
  );
}

const fieldVariants = cva(
  'group/field flex min-w-0 w-full gap-[var(--rui-space-1)] data-[invalid=true]:text-destructive',
  {
    variants: {
      orientation: {
        vertical: 'flex-col *:w-full [&>.sr-only]:w-auto',
        horizontal: [
          'flex-row items-center gap-[var(--rui-space-2)]',
          'has-[>[data-slot=field-content]>[data-slot=field-description]]:items-start',
          'has-[>[data-slot=field-content]>[data-slot=field-error]]:items-start',
          '*:data-[slot=field-label]:flex-auto',
          'has-[>[data-slot=field-content]>[data-slot=field-description]]:[&>[role=checkbox],[role=radio]]:mt-px',
        ],
        responsive: [
          // Layout
          'flex-col',
          // Child and composition rules
          '*:w-full',
          // Layout
          '@md/field-group:flex-row @md/field-group:items-center @md/field-group:gap-[var(--rui-space-2)] @md/field-group:*:w-auto',
          '@md/field-group:has-[>[data-slot=field-content]>[data-slot=field-description]]:items-start',
          '@md/field-group:has-[>[data-slot=field-content]>[data-slot=field-error]]:items-start',
          '@md/field-group:*:data-[slot=field-label]:flex-auto',
          // Child and composition rules
          '[&>.sr-only]:w-auto @md/field-group:has-[>[data-slot=field-content]>[data-slot=field-description]]:[&>[role=checkbox],[role=radio]]:mt-px',
        ],
      },
    },
    defaultVariants: {
      orientation: 'vertical',
    },
  },
);

function Field({
  className,
  orientation = 'vertical',
  label,
  htmlFor,
  children,
  ...props
}: React.ComponentProps<'div'> &
  VariantProps<typeof fieldVariants> & {
    label?: React.ReactNode;
    htmlFor?: string;
  }) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    >
      {label != null && <FieldLabel htmlFor={htmlFor}>{label}</FieldLabel>}
      {children}
    </div>
  );
}

function FieldContent({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="field-content"
      className={cn(
        'group/field-content flex min-w-0 flex-1 flex-col gap-0.5 leading-snug',
        className,
      )}
      {...props}
    />
  );
}

/** Align actions with the control itself, independent of labels and help text. */
function FieldControlRow({
  className,
  children,
  actions,
  ...props
}: React.ComponentProps<'div'> & { actions?: React.ReactNode }) {
  const hasActions = actions != null && typeof actions !== 'boolean' && actions !== '';
  return (
    <div
      data-slot="field-control-row"
      data-actions={hasActions || undefined}
      className={cn(
        'grid min-w-0 grid-cols-1 items-center gap-[var(--rui-content-gap-sm)] data-[actions=true]:grid-cols-[minmax(0,1fr)_auto]',
        className,
      )}
      {...props}
    >
      {children}
      {hasActions && (
        <div data-slot="field-control-actions" className="flex shrink-0 items-center gap-1">
          {actions}
        </div>
      )}
    </div>
  );
}

function FieldLabel({ className, ...props }: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        [
          // Layout
          'group/field-label peer/field-label flex w-fit',
          // Spacing
          'gap-2',
          // Typography
          'leading-[var(--rui-line-interface)]',
          // Disabled state
          'group-data-[disabled=true]/field:opacity-[var(--rui-opacity-disabled)]',
          // Child and composition rules
          'has-data-checked:border-primary/30 has-data-checked:bg-primary/5 has-[>[data-slot=field]]:rounded-surface has-[>[data-slot=field]]:border',
          // Disabled state
          'has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:bg-[var(--rui-hover)]/50',
          // Keyboard focus
          'has-[>[data-slot=field]]:has-[:focus-visible]:border-ring has-[>[data-slot=field]]:has-[:focus-visible]:ring-[length:var(--rui-focus-width)] has-[>[data-slot=field]]:has-[:focus-visible]:ring-ring/50',
          // Child and composition rules
          '*:data-[slot=field]:p-2.5',
          // Dark theme
          'dark:has-data-checked:border-primary/20 dark:has-data-checked:bg-primary/10',
        ],
        'has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col',
        className,
      )}
      {...props}
    />
  );
}

function FieldTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="field-label"
      className={cn(
        'flex w-fit items-center gap-2 text-sm font-medium group-data-[disabled=true]/field:opacity-[var(--rui-opacity-disabled)]',
        className,
      )}
      {...props}
    />
  );
}

function FieldDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return (
    <p
      data-slot="field-description"
      className={cn(
        'm-0 text-left text-sm leading-normal font-normal text-muted-foreground group-has-data-horizontal/field:text-balance',
        '[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
        className,
      )}
      {...props}
    />
  );
}

function FieldSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<'div'> & {
  children?: React.ReactNode;
}) {
  return (
    <div
      data-slot="field-separator"
      data-content={!!children}
      className={cn(
        'relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2',
        className,
      )}
      {...props}
    >
      <Separator className="absolute inset-0 top-1/2" />
      {children && (
        <span
          className="relative mx-auto block w-fit bg-background px-2 text-muted-foreground"
          data-slot="field-separator-content"
        >
          {children}
        </span>
      )}
    </div>
  );
}

function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<'div'> & {
  errors?: Array<{ message?: string } | undefined>;
}) {
  const content = useMemo(() => {
    if (children) {
      return children;
    }

    if (!errors?.length) {
      return null;
    }

    const uniqueErrors = [...new Map(errors.map((error) => [error?.message, error])).values()];

    if (uniqueErrors?.length == 1) {
      return uniqueErrors[0]?.message;
    }

    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {uniqueErrors.map((error, index) => error?.message && <li key={index}>{error.message}</li>)}
      </ul>
    );
  }, [children, errors]);

  if (!content) {
    return null;
  }

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={cn('rui-motion-blur-down text-sm font-normal text-destructive', className)}
      {...props}
    >
      {content}
    </div>
  );
}

export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldControlRow,
  FieldTitle,
};
