import { Fragment, useState, type ReactElement, type ReactNode } from 'react';
import { Monitor, Moon, Palette, RotateCcw, Sun } from 'lucide-react';
import { tokenMetrics } from '@ringkits/tokens/metrics';
import { densityPosition } from '../theme-geometry.js';
import { cn } from '../lib/utils.js';
import {
  useRingTheme,
  type ThemeDensity,
  type ThemeMode,
  type ThemeScale,
  type ThemeSurfaceStyle,
} from '../theme.js';
import { Button, type ButtonProps } from '../primitives/button.js';
import {
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '../primitives/dropdown-menu.js';
import { Popover, PopoverContent, PopoverTrigger } from '../primitives/popover.js';
import { Separator } from '../primitives/separator.js';
import { ToggleGroup, ToggleGroupItem } from '../primitives/toggle-group.js';
import {
  ThemeDensityParameter,
  ThemeParameter,
  themeScaleParameters,
} from '../basic/theme-parameter.js';
import { panelSurfaceClassName, surfaceTransitionClassName } from '../recipes/index.js';

export type AppearanceMenuSection = 'mode' | 'surface' | 'density' | 'scale';

export type AppearanceMenuPlacement =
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

export type AppearanceMenuSize = 'sm' | 'default' | 'lg';

export interface AppearanceMenuPassThrough {
  root?: { className?: string };
  trigger?: { className?: string };
  content?: { className?: string };
  section?: { className?: string };
  sectionLabel?: { className?: string };
  segmented?: { className?: string };
  footer?: { className?: string };
}

export interface AppearanceStateProps {
  /** Controlled theme mode (`light` | `dark` | `system`). */
  mode?: ThemeMode;
  defaultMode?: ThemeMode;
  onModeChange?: (mode: ThemeMode) => void;
  /** Controlled surface style (`card` | `tactile`). */
  surfaceStyle?: ThemeSurfaceStyle;
  defaultSurfaceStyle?: ThemeSurfaceStyle;
  onSurfaceStyleChange?: (surfaceStyle: ThemeSurfaceStyle) => void;
  /** Position between 0 and 1. Named theme anchors are also accepted. */
  density?: ThemeDensity;
  defaultDensity?: ThemeDensity;
  onDensityChange?: (density: number) => void;
  /** Controlled continuous scale multipliers (`spacing`, `size`, `font`, `motion`). */
  scale?: ThemeScale;
  defaultScale?: ThemeScale;
  onScaleChange?: (scale: ThemeScale) => void;
  /** Visible control sections. Density and scale are opt-in unless configured. */
  sections?: readonly AppearanceMenuSection[];
}

export interface AppearanceMenuProps extends AppearanceStateProps {
  /** Render the controls inline as a panel instead of a popover trigger. */
  inline?: boolean;
  /** Controlled popover open state (popover mode only). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Popover placement relative to the trigger. */
  placement?: AppearanceMenuPlacement;
  sideOffset?: number;
  alignOffset?: number;
  /** Visual size for trigger and segmented controls. */
  size?: AppearanceMenuSize;
  /** Trigger button variant in popover mode. */
  triggerVariant?: 'ghost' | 'outline' | 'secondary';
  /** Trigger text. Use iconOnly for a compact trigger. */
  label?: string;
  iconOnly?: boolean;
  /** Custom trigger element; replaces the default trigger button in popover mode. */
  trigger?: ReactElement;
  /** Show a reset button at the bottom of the panel. */
  showReset?: boolean;
  resetLabel?: string;
  onReset?: () => void;
  disabled?: boolean;
  /** Accessible name for the panel or trigger. */
  ariaLabel?: string;
  /** PrimeVue-style Pass-Through class overrides per slot. */
  pt?: AppearanceMenuPassThrough;
  className?: string;
}

type ChoiceProps = Pick<
  AppearanceStateProps,
  | 'mode'
  | 'defaultMode'
  | 'onModeChange'
  | 'surfaceStyle'
  | 'defaultSurfaceStyle'
  | 'onSurfaceStyleChange'
>;
type ChoiceSection = 'mode' | 'surface';

export interface AppearanceSubmenuProps extends ChoiceProps {
  /** Menu radio groups only. Continuous adjustments belong in AppearanceMenu. */
  sections?: readonly ChoiceSection[];
  /** Submenu trigger label inside a DropdownMenu or AccountMenu. */
  label?: string;
  /** Submenu icon. */
  icon?: ReactNode;
  disabled?: boolean;
}

const MODE_OPTIONS: ReadonlyArray<{
  value: ThemeMode;
  label: string;
  shortLabel: string;
  Icon: typeof Sun;
}> = [
  { value: 'light', label: '浅色模式', shortLabel: '浅色', Icon: Sun },
  { value: 'dark', label: '深色模式', shortLabel: '深色', Icon: Moon },
  { value: 'system', label: '跟随系统', shortLabel: '系统', Icon: Monitor },
];

const SURFACE_OPTIONS: ReadonlyArray<{ value: ThemeSurfaceStyle; label: string }> = [
  { value: 'card', label: '标准' },
  { value: 'tactile', label: '立体' },
];

function parsePlacement(placement: AppearanceMenuPlacement): {
  side: 'top' | 'bottom' | 'left' | 'right';
  align: 'start' | 'center' | 'end';
} {
  const [side, align] = placement.split('-') as [
    'top' | 'bottom' | 'left' | 'right',
    'start' | 'center' | 'end',
  ];
  return { side, align };
}

const defaultChoices: readonly ChoiceSection[] = ['mode', 'surface'];

function resolveSections(props: AppearanceStateProps): readonly AppearanceMenuSection[] {
  if (props.sections?.length) return [...new Set(props.sections)];
  const sections: AppearanceMenuSection[] = [...defaultChoices];
  if (props.density !== undefined || props.defaultDensity !== undefined || props.onDensityChange)
    sections.push('density');
  if (props.scale || props.defaultScale || props.onScaleChange) sections.push('scale');
  return sections;
}

function usePreference<T>(
  controlled: T | undefined,
  initial: T | undefined,
  fallback: T,
  onChange?: (value: T) => void,
) {
  const [local, setLocal] = useState(initial);
  return [
    controlled ?? local ?? fallback,
    (value: T) => {
      if (controlled === undefined) setLocal(value);
      onChange?.(value);
    },
  ] as const;
}

function useChoices(props: ChoiceProps) {
  const theme = useRingTheme();
  const [mode, setMode] = usePreference<ThemeMode>(
    props.mode,
    props.defaultMode,
    theme?.mode ?? 'dark',
    props.onModeChange,
  );
  const [surfaceStyle, setSurfaceStyle] = usePreference<ThemeSurfaceStyle>(
    props.surfaceStyle,
    props.defaultSurfaceStyle,
    theme?.surfaceStyle ?? 'card',
    props.onSurfaceStyleChange,
  );
  return { mode, setMode, surfaceStyle, setSurfaceStyle };
}

function useAppearanceState(props: AppearanceStateProps) {
  const theme = useRingTheme();
  const choices = useChoices(props);
  const [density, setDensity] = usePreference<number>(
    props.density === undefined ? undefined : densityPosition(props.density),
    props.defaultDensity === undefined ? undefined : densityPosition(props.defaultDensity),
    densityPosition(theme?.density ?? 'compact'),
    props.onDensityChange,
  );
  const [scale, setScale] = usePreference<ThemeScale>(
    props.scale,
    props.defaultScale,
    theme?.scale ?? {},
    props.onScaleChange,
  );
  const sections = resolveSections(props);
  const reset = () => {
    if (sections.includes('mode')) choices.setMode(props.defaultMode ?? 'dark');
    if (sections.includes('surface')) choices.setSurfaceStyle(props.defaultSurfaceStyle ?? 'card');
    if (sections.includes('density'))
      setDensity(densityPosition(props.defaultDensity ?? 'compact'));
    if (sections.includes('scale')) setScale(props.defaultScale ?? {});
  };
  return { ...choices, sections, density, setDensity, scale, setScale, reset };
}

const toggleSizeByMenuSize: Record<AppearanceMenuSize, 'xs' | 'sm' | 'default'> = {
  sm: 'xs',
  default: 'sm',
  lg: 'default',
};

const buttonSizeByMenuSize: Record<AppearanceMenuSize, ButtonProps['size']> = {
  sm: 'sm',
  default: 'default',
  lg: 'lg',
};

const iconButtonSizeByMenuSize: Record<AppearanceMenuSize, ButtonProps['size']> = {
  sm: 'icon-sm',
  default: 'icon',
  lg: 'icon-lg',
};

/** Controlled/uncontrolled appearance switcher for theme mode, surface style, density, and scale. */
export function AppearanceMenu(props: AppearanceMenuProps) {
  const {
    inline = false,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    placement = 'bottom-end',
    sideOffset = tokenMetrics['space-1'],
    alignOffset = 0,
    size = 'default',
    triggerVariant = 'ghost',
    label = '外观',
    iconOnly = false,
    trigger,
    showReset,
    resetLabel = '恢复默认',
    onReset,
    disabled = false,
    ariaLabel = '外观设置',
    pt,
    className,
  } = props;
  const state = useAppearanceState(props);
  const { sections } = state;
  const toggleSize = toggleSizeByMenuSize[size];
  const shouldShowReset = showReset ?? Boolean(onReset);
  const { side, align } = parsePlacement(placement);

  const ModeIcon = state.mode === 'light' ? Sun : state.mode === 'dark' ? Moon : Monitor;

  const panelBody = (
    <div
      data-slot="appearance-menu-panel"
      className={cn(
        // Layout
        'grid min-w-0',
        // Spacing
        'gap-[var(--rui-content-gap)]',
        // Motion
        'rui-surface-enter',
      )}
    >
      {sections.map((section) => {
        if (section === 'mode') {
          return (
            <div
              key="mode"
              data-slot="appearance-menu-section"
              data-section="mode"
              className={cn('grid gap-[var(--rui-space-2)]', pt?.section?.className)}
            >
              <span
                data-slot="appearance-menu-label"
                className={cn(
                  'text-xs font-medium text-muted-foreground',
                  pt?.sectionLabel?.className,
                )}
              >
                主题
              </span>
              <ToggleGroup
                aria-label="主题模式"
                multiple={false}
                spacing={1}
                size={toggleSize}
                disabled={disabled}
                value={[state.mode]}
                onValueChange={(next) => {
                  const chosen = next[next.length - 1] as ThemeMode | undefined;
                  if (chosen) state.setMode(chosen);
                }}
                className={cn(
                  'w-full rounded-surface bg-[var(--rui-sunken)] p-1',
                  pt?.segmented?.className,
                )}
              >
                {MODE_OPTIONS.map(({ value, label: optionLabel, shortLabel, Icon }) => (
                  <ToggleGroupItem
                    key={value}
                    value={value}
                    aria-label={optionLabel}
                    className="min-w-0 flex-1"
                  >
                    <Icon aria-hidden="true" />
                    <span>{shortLabel}</span>
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
          );
        }

        if (section === 'surface') {
          return (
            <div
              key="surface"
              data-slot="appearance-menu-section"
              data-section="surface"
              className={cn('grid gap-[var(--rui-space-2)]', pt?.section?.className)}
            >
              <span
                data-slot="appearance-menu-label"
                className={cn(
                  'text-xs font-medium text-muted-foreground',
                  pt?.sectionLabel?.className,
                )}
              >
                表面风格
              </span>
              <ToggleGroup
                aria-label="表面风格"
                multiple={false}
                spacing={1}
                size={toggleSize}
                disabled={disabled}
                value={[state.surfaceStyle]}
                onValueChange={(next) => {
                  const chosen = next[next.length - 1] as ThemeSurfaceStyle | undefined;
                  if (chosen) state.setSurfaceStyle(chosen);
                }}
                className={cn(
                  'w-full rounded-surface bg-[var(--rui-sunken)] p-1',
                  pt?.segmented?.className,
                )}
              >
                {SURFACE_OPTIONS.map(({ value, label: optionLabel }) => (
                  <ToggleGroupItem key={value} value={value} className="min-w-0 flex-1">
                    {optionLabel}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
          );
        }

        if (section === 'density') {
          return (
            <div
              key="density"
              data-slot="appearance-menu-section"
              data-section="density"
              className={cn('grid gap-[var(--rui-space-2)]', pt?.section?.className)}
            >
              <ThemeDensityParameter
                disabled={disabled}
                value={state.density}
                onChange={state.setDensity}
              />
            </div>
          );
        }

        return (
          <div
            key="scale"
            data-slot="appearance-menu-section"
            data-section="scale"
            className={cn('grid gap-[var(--rui-content-gap-sm)]', pt?.section?.className)}
          >
            <span
              data-slot="appearance-menu-label"
              className={cn(
                'text-xs font-medium text-muted-foreground',
                pt?.sectionLabel?.className,
              )}
            >
              缩放倍率
            </span>
            <div className="grid gap-[var(--rui-space-2)]">
              {themeScaleParameters.map(({ key, ...field }) => (
                <ThemeParameter
                  key={key}
                  {...field}
                  disabled={disabled}
                  unit="×"
                  value={state.scale[key] ?? 1}
                  onChange={(value) => state.setScale({ ...state.scale, [key]: value })}
                />
              ))}
            </div>
          </div>
        );
      })}

      {shouldShowReset && (
        <>
          <Separator />
          <div
            data-slot="appearance-menu-footer"
            className={cn('flex items-center justify-end', pt?.footer?.className)}
          >
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={disabled}
              onClick={() => {
                state.reset();
                onReset?.();
              }}
            >
              <RotateCcw aria-hidden="true" />
              {resetLabel}
            </Button>
          </div>
        </>
      )}
    </div>
  );

  if (inline) {
    return (
      <div
        data-slot="appearance-menu"
        data-inline="true"
        data-size={size}
        role="region"
        aria-label={ariaLabel}
        className={cn(
          // Layout
          'min-w-0',
          // Surface
          'rounded-surface',
          panelSurfaceClassName,
          // Spacing
          'px-[var(--rui-compact-surface-padding-x)] py-[var(--rui-compact-surface-padding-y)]',
          // Motion
          surfaceTransitionClassName,
          pt?.root?.className,
          pt?.content?.className,
          className,
        )}
      >
        {panelBody}
      </div>
    );
  }

  return (
    <div
      data-slot="appearance-menu"
      data-size={size}
      className={cn('inline-flex', pt?.root?.className, className)}
    >
      <Popover open={openProp} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <PopoverTrigger
          disabled={disabled}
          render={
            trigger ?? (
              <Button
                type="button"
                variant={triggerVariant}
                size={iconOnly ? iconButtonSizeByMenuSize[size] : buttonSizeByMenuSize[size]}
                disabled={disabled}
                aria-label={iconOnly ? ariaLabel : undefined}
                className={pt?.trigger?.className}
              >
                <ModeIcon aria-hidden="true" />
                {!iconOnly && <span>{label}</span>}
              </Button>
            )
          }
        />
        <PopoverContent
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          aria-label={ariaLabel}
          className={cn(
            'w-[var(--rui-container-2xs)] max-w-[var(--available-width)]',
            pt?.content?.className,
          )}
        >
          {panelBody}
        </PopoverContent>
      </Popover>
    </div>
  );
}

/** Native WAI-ARIA submenu for embedding appearance switching inside DropdownMenu or AccountMenu. */
export function AppearanceSubmenu(props: AppearanceSubmenuProps) {
  const { label = '外观', icon, disabled = false } = props;
  const state = useChoices(props);
  const choices = [...new Set(props.sections)].filter((key) => key === 'mode' || key === 'surface');
  const sections = choices.length ? choices : defaultChoices;

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger data-slot="appearance-submenu-trigger" disabled={disabled}>
        {icon ?? <Palette aria-hidden="true" />}
        <span>{label}</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent
        data-slot="appearance-submenu-content"
        className="min-w-[min(var(--available-width),var(--rui-container-3xs))]"
      >
        {sections.map((section, index) => {
          const separator = index > 0 ? <DropdownMenuSeparator /> : null;
          if (section === 'mode') {
            return (
              <Fragment key="mode">
                {separator}
                <DropdownMenuGroup>
                  <DropdownMenuLabel>主题</DropdownMenuLabel>
                  <DropdownMenuRadioGroup
                    value={state.mode}
                    onValueChange={(value) => state.setMode(value as ThemeMode)}
                  >
                    {MODE_OPTIONS.map(({ value, shortLabel, Icon }) => (
                      <DropdownMenuRadioItem
                        key={value}
                        value={value}
                        disabled={disabled}
                        closeOnClick={false}
                      >
                        <Icon aria-hidden="true" />
                        <span>{shortLabel}</span>
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
              </Fragment>
            );
          }

          return (
            <Fragment key="surface">
              {separator}
              <DropdownMenuGroup>
                <DropdownMenuLabel>表面风格</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={state.surfaceStyle}
                  onValueChange={(value) => state.setSurfaceStyle(value as ThemeSurfaceStyle)}
                >
                  {SURFACE_OPTIONS.map(({ value, label: optionLabel }) => (
                    <DropdownMenuRadioItem
                      key={value}
                      value={value}
                      disabled={disabled}
                      closeOnClick={false}
                    >
                      <span>{optionLabel}</span>
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
            </Fragment>
          );
        })}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}
