import { Fragment, useState, type ReactElement, type ReactNode } from 'react';
import { Monitor, Moon, Palette, RotateCcw, Sun } from 'lucide-react';
import { tokenMetrics } from '@ringkits/tokens/metrics';
import { cn } from '../lib/utils.js';
import {
  useRingTheme,
  type DensityMode,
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
import { ThemeParameter, themeScaleParameters } from '../basic/theme-parameter.js';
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
  /** Controlled density (`dense` | `compact` | `comfortable`). */
  density?: DensityMode;
  defaultDensity?: DensityMode;
  onDensityChange?: (density: DensityMode) => void;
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
  /** Trigger label text; omit or set `iconOnly` for a compact icon trigger. */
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

export interface AppearanceSubmenuProps extends AppearanceStateProps {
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

const DENSITY_OPTIONS: ReadonlyArray<{ value: DensityMode; label: string }> = [
  { value: 'dense', label: '高密' },
  { value: 'compact', label: '紧凑' },
  { value: 'comfortable', label: '舒适' },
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

function resolveDensityMode(value: unknown): DensityMode {
  if (value === 'dense' || value === 'compact' || value === 'comfortable') return value;
  if (typeof value === 'number') {
    if (value <= 0.25) return 'dense';
    if (value >= 0.75) return 'comfortable';
  }
  return 'compact';
}

function resolveSections(
  props: AppearanceStateProps,
  allowScale = true,
): readonly AppearanceMenuSection[] {
  if (props.sections && props.sections.length > 0) {
    return allowScale ? props.sections : props.sections.filter((section) => section !== 'scale');
  }
  const derived: AppearanceMenuSection[] = ['mode'];
  const hasExplicitDensity =
    props.density !== undefined ||
    props.defaultDensity !== undefined ||
    props.onDensityChange !== undefined;
  const hasExplicitScale =
    allowScale &&
    (props.scale !== undefined ||
      props.defaultScale !== undefined ||
      props.onScaleChange !== undefined);
  const hasExplicitSurface =
    props.surfaceStyle !== undefined ||
    props.defaultSurfaceStyle !== undefined ||
    props.onSurfaceStyleChange !== undefined;

  if (hasExplicitSurface || (!hasExplicitDensity && !hasExplicitScale)) {
    derived.push('surface');
  }
  if (hasExplicitDensity) {
    derived.push('density');
  }
  if (hasExplicitScale) {
    derived.push('scale');
  }
  return derived;
}

function useAppearanceState(props: AppearanceStateProps) {
  const theme = useRingTheme();
  const [internalMode, setInternalMode] = useState<ThemeMode>(
    () => props.defaultMode ?? theme?.mode ?? 'dark',
  );
  const [internalSurface, setInternalSurface] = useState<ThemeSurfaceStyle>(
    () => props.defaultSurfaceStyle ?? theme?.surfaceStyle ?? 'card',
  );
  const [internalDensity, setInternalDensity] = useState<DensityMode>(
    () => props.defaultDensity ?? resolveDensityMode(theme?.density),
  );
  const [internalScale, setInternalScale] = useState<ThemeScale>(
    () => props.defaultScale ?? theme?.scale ?? {},
  );

  const mode = props.mode ?? internalMode;
  const surfaceStyle = props.surfaceStyle ?? internalSurface;
  const density = props.density ?? internalDensity;
  const scale = props.scale ?? internalScale;

  const setMode = (next: ThemeMode) => {
    if (props.mode === undefined) setInternalMode(next);
    props.onModeChange?.(next);
  };

  const setSurfaceStyle = (next: ThemeSurfaceStyle) => {
    if (props.surfaceStyle === undefined) setInternalSurface(next);
    props.onSurfaceStyleChange?.(next);
  };

  const setDensity = (next: DensityMode) => {
    if (props.density === undefined) setInternalDensity(next);
    props.onDensityChange?.(next);
  };

  const setScale = (next: ThemeScale) => {
    if (props.scale === undefined) setInternalScale(next);
    props.onScaleChange?.(next);
  };

  const reset = (onReset?: () => void) => {
    const nextMode = props.defaultMode ?? 'dark';
    const nextSurface = props.defaultSurfaceStyle ?? 'card';
    const nextDensity = props.defaultDensity ?? 'compact';
    const nextScale = props.defaultScale ?? {};
    setMode(nextMode);
    setSurfaceStyle(nextSurface);
    setDensity(nextDensity);
    setScale(nextScale);
    onReset?.();
  };

  return {
    mode,
    surfaceStyle,
    density,
    scale,
    setMode,
    setSurfaceStyle,
    setDensity,
    setScale,
    reset,
  };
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
export function AppearanceMenu({
  mode: modeProp,
  defaultMode,
  onModeChange,
  surfaceStyle: surfaceProp,
  defaultSurfaceStyle,
  onSurfaceStyleChange,
  density: densityProp,
  defaultDensity,
  onDensityChange,
  scale: scaleProp,
  defaultScale,
  onScaleChange,
  sections: sectionsProp,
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
}: AppearanceMenuProps) {
  const stateProps: AppearanceStateProps = {
    mode: modeProp,
    defaultMode,
    onModeChange,
    surfaceStyle: surfaceProp,
    defaultSurfaceStyle,
    onSurfaceStyleChange,
    density: densityProp,
    defaultDensity,
    onDensityChange,
    scale: scaleProp,
    defaultScale,
    onScaleChange,
    sections: sectionsProp,
  };
  const state = useAppearanceState(stateProps);
  const sections = resolveSections(stateProps, true);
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
              <span
                data-slot="appearance-menu-label"
                className={cn(
                  'text-xs font-medium text-muted-foreground',
                  pt?.sectionLabel?.className,
                )}
              >
                界面密度
              </span>
              <ToggleGroup
                aria-label="界面密度"
                multiple={false}
                spacing={1}
                size={toggleSize}
                disabled={disabled}
                value={[state.density]}
                onValueChange={(next) => {
                  const chosen = next[next.length - 1] as DensityMode | undefined;
                  if (chosen) state.setDensity(chosen);
                }}
                className={cn(
                  'w-full rounded-surface bg-[var(--rui-sunken)] p-1',
                  pt?.segmented?.className,
                )}
              >
                {DENSITY_OPTIONS.map(({ value, label: optionLabel }) => (
                  <ToggleGroupItem key={value} value={value} className="min-w-0 flex-1">
                    {optionLabel}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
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
              onClick={() => state.reset(onReset)}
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
export function AppearanceSubmenu({
  mode: modeProp,
  defaultMode,
  onModeChange,
  surfaceStyle: surfaceProp,
  defaultSurfaceStyle,
  onSurfaceStyleChange,
  density: densityProp,
  defaultDensity,
  onDensityChange,
  sections: sectionsProp,
  label = '外观',
  icon,
  disabled = false,
}: AppearanceSubmenuProps) {
  const stateProps: AppearanceStateProps = {
    mode: modeProp,
    defaultMode,
    onModeChange,
    surfaceStyle: surfaceProp,
    defaultSurfaceStyle,
    onSurfaceStyleChange,
    density: densityProp,
    defaultDensity,
    onDensityChange,
    sections: sectionsProp,
  };
  const state = useAppearanceState(stateProps);
  const sections = resolveSections(stateProps, false);

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger data-slot="appearance-submenu-trigger" disabled={disabled}>
        {icon ?? <Palette aria-hidden="true" />}
        <span>{label}</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent
        data-slot="appearance-submenu-content"
        className="min-w-[var(--rui-container-3xs)]"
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
                      <DropdownMenuRadioItem key={value} value={value} closeOnClick={false}>
                        <Icon aria-hidden="true" />
                        <span>{shortLabel}</span>
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
              </Fragment>
            );
          }

          if (section === 'surface') {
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
                      <DropdownMenuRadioItem key={value} value={value} closeOnClick={false}>
                        <span>{optionLabel}</span>
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
              </Fragment>
            );
          }

          return (
            <Fragment key="density">
              {separator}
              <DropdownMenuGroup>
                <DropdownMenuLabel>界面密度</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={state.density}
                  onValueChange={(value) => state.setDensity(value as DensityMode)}
                >
                  {DENSITY_OPTIONS.map(({ value, label: optionLabel }) => (
                    <DropdownMenuRadioItem key={value} value={value} closeOnClick={false}>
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
