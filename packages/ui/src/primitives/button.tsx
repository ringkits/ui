import { useThemeColor, useThemeDefaults, type ThemeColor } from '../theme.js';
import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, mergeStateClassName } from '../lib/utils.js';
import {
  useCallback,
  useContext,
  useRef,
  type ComponentProps,
  type ReactNode,
  type Ref,
} from 'react';
import { LoaderCircle } from 'lucide-react';
import { ButtonSizeContext } from '../lib/button-size-context.js';
import { useMounted, useWidthMorph } from '../hooks/use-width-morph.js';
import {
  controlDestructiveElevationClassName,
  controlPressClassName,
  controlSolidElevationClassName,
  controlSurfaceElevationClassName,
  controlTransitionClassName,
  focusRingClassName,
} from '../recipes/index.js';

const buttonVariants = cva(
  [
    // Layout
    'group/button inline-flex shrink-0 items-center justify-center overflow-hidden',
    // Surface
    'rounded-[var(--rui-component-button-radius)] border bg-clip-padding',
    // Typography
    'text-[length:var(--rui-component-button-font-size)] leading-[var(--rui-line-interface)] font-normal whitespace-nowrap',
    // Motion
    controlTransitionClassName,
    // Surface
    'outline-none',
    // Layout
    'select-none',
    // Keyboard focus
    focusRingClassName,
    // Pointer interaction
    controlPressClassName,
    // Disabled state
    'disabled:pointer-events-none disabled:opacity-[var(--rui-opacity-disabled)]',
    // Validation state
    'rui-validation',
    // Child and composition rules
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default: [
          'border-transparent bg-[var(--rui-component-button-primary-bg-rest)] text-[var(--rui-component-button-primary-fg)]',
          controlSolidElevationClassName,
          'hover:bg-[var(--rui-component-button-primary-bg-hover)]',
          'active:not-aria-[haspopup]:bg-[var(--rui-component-button-primary-bg-pressed)]',
          'disabled:bg-[var(--rui-component-button-primary-bg-disabled)]',
        ].join(' '),
        accent: [
          'border-transparent bg-[var(--rui-component-button-accent-bg-rest)] text-[var(--rui-component-button-accent-fg)]',
          controlSolidElevationClassName,
          'hover:bg-[var(--rui-component-button-accent-bg-hover)]',
          'active:not-aria-[haspopup]:bg-[var(--rui-component-button-accent-bg-pressed)]',
          'disabled:bg-[var(--rui-component-button-accent-bg-disabled)]',
        ].join(' '),
        outline: [
          'border-[var(--rui-component-button-outline-border)] bg-[var(--rui-component-button-outline-bg-rest)]',
          controlSurfaceElevationClassName,
          'text-[var(--rui-component-button-outline-fg)]',
          'hover:bg-[var(--rui-component-button-outline-bg-hover)]',
          'active:not-aria-[haspopup]:bg-[var(--rui-component-button-outline-bg-pressed)]',
          'aria-expanded:bg-[var(--rui-component-button-outline-bg-expanded)]',
          'disabled:bg-[var(--rui-component-button-outline-bg-rest)]',
        ].join(' '),
        secondary: [
          'border-[var(--rui-component-button-secondary-border)] bg-[var(--rui-component-button-secondary-bg-rest)] text-[var(--rui-component-button-secondary-fg)]',
          controlSurfaceElevationClassName,
          'hover:bg-[var(--rui-component-button-secondary-bg-hover)]',
          'active:not-aria-[haspopup]:bg-[var(--rui-component-button-secondary-bg-pressed)]',
          'aria-expanded:bg-[var(--rui-component-button-secondary-bg-expanded)]',
          'disabled:bg-[var(--rui-component-button-secondary-bg-rest)]',
        ].join(' '),
        ghost: [
          'border-transparent bg-[var(--rui-component-button-ghost-bg-rest)] text-[var(--rui-component-button-ghost-fg)]',
          'hover:bg-[var(--rui-component-button-ghost-bg-hover)]',
          'active:not-aria-[haspopup]:bg-[var(--rui-component-button-ghost-bg-pressed)]',
          'aria-expanded:bg-[var(--rui-component-button-ghost-bg-expanded)]',
          'disabled:bg-[var(--rui-component-button-ghost-bg-rest)]',
        ].join(' '),
        destructive: [
          'border-[var(--rui-component-button-destructive-border)] bg-[var(--rui-component-button-destructive-bg-rest)] text-[var(--rui-component-button-destructive-fg)]',
          controlDestructiveElevationClassName,
          'hover:bg-[var(--rui-component-button-destructive-bg-hover)]',
          'active:not-aria-[haspopup]:bg-[var(--rui-component-button-destructive-bg-pressed)]',
          'disabled:bg-[var(--rui-component-button-destructive-bg-disabled)]',
          'focus-visible:border-destructive/40 focus-visible:ring-destructive/20',
          'dark:focus-visible:ring-destructive/40',
        ].join(' '),
        link: 'border-transparent text-[var(--rui-component-button-link-fg)] underline-offset-4 hover:underline',
      },
      size: {
        default:
          "h-[var(--rui-component-button-height)] gap-1.5 px-[var(--rui-component-button-padding-x)] [&_svg:not([class*='size-'])]:size-3.5",
        xs: "text-sm h-[var(--rui-control-height-xs)] gap-1 px-2 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-[var(--rui-control-height-sm)] gap-1 px-2 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        md: 'h-[var(--rui-control-height)] gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        lg: 'h-[var(--rui-control-height-lg)] gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        xl: 'h-[var(--rui-control-height-xl)] gap-[var(--rui-space-3)] px-[var(--rui-space-6)] text-[length:var(--rui-text-lg)] font-medium [&_svg:not([class*="size-"])]:size-4',
        icon: "size-[var(--rui-component-button-height)] [&_svg:not([class*='size-'])]:size-3.5",
        'icon-xs': "size-[var(--rui-control-height-xs)] [&_svg:not([class*='size-'])]:size-3",
        'icon-sm': "size-[var(--rui-control-height-sm)] [&_svg:not([class*='size-'])]:size-3.5",
        'icon-md': 'size-[var(--rui-control-height)]',
        'icon-lg': 'size-[var(--rui-control-height-lg)]',
        'icon-xl': 'size-[var(--rui-control-height-xl)]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

type VisualProps = VariantProps<typeof buttonVariants> & {
  /** @default 'default' (可由主题覆盖) */
  variant?: VariantProps<typeof buttonVariants>['variant'];
  /** @default 'default' (可由主题或表格上下文覆盖) */
  size?: VariantProps<typeof buttonVariants>['size'];
  color?: ThemeColor;
  icon?: ReactNode;
  iconRight?: ReactNode;
  /** @default false */
  loading?: boolean;
  children?: ReactNode;
};
type CommandProps = Omit<ButtonPrimitive.Props, 'color'> & VisualProps;
export type ButtonLinkProps = Omit<ComponentProps<'a'>, 'color' | 'href'> &
  VisualProps & {
    href: string;
    disabled?: boolean;
  };
export type ButtonProps = CommandProps | ButtonLinkProps;

function useButtonAppearance<T extends HTMLElement>(
  {
    color: colorProp,
    variant: variantProp,
    size: sizeProp,
    children,
    loading = false,
    icon,
    iconRight,
  }: VisualProps,
  ref: Ref<T> | undefined,
) {
  const themed = useThemeDefaults('Button');
  const scopedSize = useContext(ButtonSizeContext);
  const color = colorProp ?? themed.color;
  const variant = variantProp ?? themed.variant ?? 'default';
  const size = sizeProp ?? themed.size ?? scopedSize ?? 'default';
  const colorStyle = useThemeColor(color);
  const innerRef = useRef<HTMLElement | null>(null);
  const mounted = useMounted();
  const labelText = typeof children === 'string' ? children : '';
  const morphKey = `${loading}|${labelText}|${Boolean(icon)}|${Boolean(iconRight)}`;
  useWidthMorph(innerRef, morphKey);
  const setButtonRef = useCallback(
    (node: T | null) => {
      innerRef.current = node;
      if (typeof ref === 'function') {
        const cleanup = ref(node);
        if (typeof cleanup === 'function') {
          return () => {
            innerRef.current = null;
            cleanup();
          };
        }
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref],
  );
  return { variant, color, size, colorStyle, mounted, setButtonRef };
}

function ButtonContent({
  loading,
  icon,
  iconRight,
  children,
  mounted,
}: VisualProps & { mounted: boolean }) {
  return (
    <>
      {loading ? (
        <span
          key="loading"
          data-icon="inline-start"
          className="rui-motion-blur-in inline-flex items-center justify-center"
        >
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        </span>
      ) : (
        icon && (
          <span
            key="icon"
            data-icon="inline-start"
            className="rui-motion-blur-in inline-flex items-center justify-center"
          >
            {icon}
          </span>
        )
      )}
      {mounted && typeof children === 'string' ? (
        <span
          key={children}
          className="rui-motion-blur-in inline-flex items-center whitespace-nowrap"
        >
          {children}
        </span>
      ) : (
        children
      )}
      {iconRight && (
        <span data-icon="inline-end" className="inline-flex items-center justify-center">
          {iconRight}
        </span>
      )}
    </>
  );
}

function CommandButton({
  className,
  color,
  variant,
  size,
  style,
  icon,
  iconRight,
  children,
  loading,
  disabled,
  ref,
  ...props
}: CommandProps) {
  const visual = { color, variant, size, icon, iconRight, children, loading };
  const view = useButtonAppearance(visual, ref);
  return (
    <ButtonPrimitive
      ref={view.setButtonRef}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-rui-color={view.color}
      style={
        typeof style === 'function'
          ? (state) => ({ ...view.colorStyle, ...style(state) })
          : { ...view.colorStyle, ...style }
      }
      data-slot="button"
      data-rui-button=""
      data-size={view.size}
      data-variant={view.variant}
      className={mergeStateClassName(
        className,
        buttonVariants({ variant: view.variant, size: view.size }),
      )}
      {...props}
    >
      <ButtonContent {...visual} mounted={view.mounted} />
    </ButtonPrimitive>
  );
}

function NavigationButton({
  href,
  className,
  color,
  variant,
  size,
  icon,
  iconRight,
  children,
  loading,
  disabled,
  ref,
  style,
  onClick,
  tabIndex,
  ...props
}: ButtonLinkProps) {
  const visual = { color, variant, size, icon, iconRight, children, loading };
  const view = useButtonAppearance(visual, ref);
  const unavailable = disabled || loading;
  return (
    <a
      {...props}
      ref={view.setButtonRef}
      href={unavailable ? undefined : href}
      role={unavailable ? 'link' : props.role}
      tabIndex={unavailable ? -1 : tabIndex}
      aria-disabled={unavailable || undefined}
      aria-busy={loading || undefined}
      onClick={unavailable ? (event) => event.preventDefault() : onClick}
      data-slot="button"
      data-rui-button=""
      data-rui-color={view.color}
      data-variant={view.variant}
      data-size={view.size}
      style={{ ...view.colorStyle, ...style }}
      className={cn(
        buttonVariants({ variant: view.variant, size: view.size }),
        'aria-disabled:opacity-[var(--rui-opacity-disabled)]',
        className,
      )}
    >
      <ButtonContent {...visual} mounted={view.mounted} />
    </a>
  );
}

function Button(props: ButtonLinkProps): React.JSX.Element;
function Button(props: CommandProps): React.JSX.Element;
function Button(props: ButtonProps) {
  return 'href' in props ? <NavigationButton {...props} /> : <CommandButton {...props} />;
}

export { Button, buttonVariants };
