import {
  createContext,
  useContext,
  useEffect,
  useInsertionEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import {
  themeTokens,
  type ColorPalette,
  type NeutralPalette,
  type ThemeTokenOverrides,
} from '@ringkits/tokens/themes';
import type { VariantProps } from 'class-variance-authority';
import type { buttonVariants } from './primitives/button.js';
import { ButtonSizeContext } from './lib/button-size-context.js';
import { LayoutOwnershipReset } from './lib/layout-context.js';
import {
  densityValues,
  scaleValues,
  type ThemeDensity,
  type ThemeScale,
  type ThemeSurfaceStyle,
} from './theme-geometry.js';
export type { ThemeDensity, ThemeScale, ThemeSurfaceStyle } from './theme-geometry.js';

export type {
  ColorPalette,
  DensityMode,
  NeutralPalette,
  ThemeTokenOverrides,
} from '@ringkits/tokens/themes';
export type ThemeMode = 'dark' | 'light' | 'system';
export type ThemeColor =
  | ColorPalette
  | 'primary'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';
export type ThemeColors = {
  primary: ColorPalette | 'neutral';
  neutral: NeutralPalette;
  success: ColorPalette;
  warning: ColorPalette;
  danger: ColorPalette;
  info: ColorPalette;
};
/** Prop defaults a theme scope feeds to descendants. Props passed to a component always win. */
export type ThemeComponentDefaults = {
  Button?: VariantProps<typeof buttonVariants> & { color?: ThemeColor };
  Panel?: { flush?: boolean };
  SelectInput?: { placeholder?: string };
};
/** A shareable theme preset. Build one with createTheme and pass it to a provider's theme prop. */
export type ThemeConfig = {
  mode?: ThemeMode;
  colors?: Partial<ThemeColors>;
  density?: ThemeDensity;
  scale?: ThemeScale;
  surfaceStyle?: ThemeSurfaceStyle;
  tokens?: ThemeTokenOverrides;
  defaults?: ThemeComponentDefaults;
};
type ThemeState = {
  mode: ThemeMode;
  scheme: 'dark' | 'light';
  density: ThemeDensity;
  scale: ThemeScale;
  surfaceStyle: ThemeSurfaceStyle;
  colors: ThemeColors;
  tokens: ThemeTokenOverrides;
  defaults: ThemeComponentDefaults;
  style: CSSProperties;
  documentRoot: boolean;
};
const defaultColors: ThemeColors = {
  primary: 'neutral',
  neutral: 'graphite',
  success: 'green',
  warning: 'amber',
  danger: 'red',
  info: 'blue',
};
const ThemeContext = createContext<ThemeState | null>(null);
const ThemeDefaultsContext = createContext<ThemeComponentDefaults | null>(null);
const ThemeColorsContext = createContext<ThemeColors | null>(null);
const getSystemScheme = (): 'dark' | 'light' =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark';
const getServerScheme = () => 'dark' as const;
const noSubscribe = () => () => {};
const subscribeSystem = (onChange: () => void) => {
  const media = window.matchMedia('(prefers-color-scheme: light)');
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};
const getReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const subscribeReducedMotion = (onChange: () => void) => {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};
// Root variables must exist before descendants measure geometry in layout effects.
const useBrowserThemeEffect = typeof window === 'undefined' ? useEffect : useInsertionEffect;
const aliases = (values: Record<string, string>): CSSProperties =>
  Object.fromEntries([
    ...Object.entries(values).map(([key, value]) => ['--rui-' + key, value]),
    ...Object.entries(themeTokens.aliases).map(([key, value]) => [
      '--' + key,
      `var(--rui-${value})`,
    ]),
  ]) as CSSProperties;

function mergeTokens(
  parent?: ThemeTokenOverrides,
  local?: ThemeTokenOverrides,
): ThemeTokenOverrides {
  const components = { ...parent?.components };
  for (const key of Object.keys(local?.components ?? {}) as Array<keyof typeof components>) {
    Object.assign(components, { [key]: { ...components[key], ...local?.components?.[key] } });
  }
  return { semantic: { ...parent?.semantic, ...local?.semantic }, components };
}

function mergeDefaults(
  parent?: ThemeComponentDefaults,
  local?: ThemeComponentDefaults,
): ThemeComponentDefaults {
  const merged: ThemeComponentDefaults = { ...parent };
  for (const key of Object.keys(local ?? {}) as Array<keyof ThemeComponentDefaults>) {
    Object.assign(merged, { [key]: { ...parent?.[key], ...local?.[key] } });
  }
  return merged;
}

/**
 * Builds a typed theme preset from ordered layers; later layers win, like extending a base preset.
 * Colors and component defaults merge per field, token overrides merge per component.
 */
export function createTheme(...layers: ThemeConfig[]): ThemeConfig {
  return layers.reduce<ThemeConfig>(
    (theme, layer) => ({
      mode: layer.mode ?? theme.mode,
      colors: { ...theme.colors, ...layer.colors },
      density: layer.density ?? theme.density,
      scale: { ...theme.scale, ...layer.scale },
      surfaceStyle: layer.surfaceStyle ?? theme.surfaceStyle,
      tokens: mergeTokens(theme.tokens, layer.tokens),
      defaults: mergeDefaults(theme.defaults, layer.defaults),
    }),
    {},
  );
}

function themeStyle(
  scheme: 'dark' | 'light',
  colors: ThemeColors,
  density: ThemeDensity,
  tokens: ThemeTokenOverrides,
  scale: ThemeScale,
  surfaceStyle: ThemeSurfaceStyle,
) {
  const values = {
    ...themeTokens.bindings,
    ...densityValues(density),
    ...scaleValues(scale),
    ...themeTokens.themeBindings[scheme],
    ...(colors.neutral === 'graphite' ? {} : themeTokens.neutralBindings[colors.neutral][scheme]),
    ...themeTokens.surfaceBindings[surfaceStyle],
  };
  // Neutral actions invert the current neutral surface; status colors remain independent.
  if (colors.neutral !== 'graphite') {
    values.primary = values.text;
    values['on-primary'] = values.bg;
  }
  if (colors.primary !== 'neutral') {
    const color = themeTokens.colorBindings[colors.primary][scheme];
    values.primary = color.solid;
    values['on-primary'] = color['on-solid'];
    values['primary-hover'] = color.hover;
    values['action-accent'] = color.solid;
    values['action-accent-hover'] = color.hover;
    values['on-action-accent'] = color['on-solid'];
    values.selection = color.solid;
    values['on-selection'] = color['on-solid'];
  }
  if (colors.primary !== 'neutral' || colors.neutral !== 'graphite' || tokens.semantic?.primary) {
    Object.assign(
      values,
      buttonStateAliases('var(--rui-primary)', 'var(--rui-primary-hover)', 'var(--rui-on-primary)'),
    );
  }
  for (const role of ['success', 'warning', 'danger', 'info'] as const) {
    const color = themeTokens.colorBindings[colors[role]][scheme];
    const key = role === 'info' ? 'accent' : role;
    values[key] = color.text;
    values[key + '-soft'] = color.soft;
  }
  Object.assign(values, tokens.semantic);
  for (const [component, overrides] of Object.entries(tokens.components ?? {})) {
    for (const [key, value] of Object.entries(overrides ?? {})) {
      values[`component-${component}-${key}`] = value;
    }
  }
  return { ...aliases(values), colorScheme: scheme };
}

/** Resolve a standalone preset using the same variables as a root theme provider. */
export function resolveThemeStyle(scheme: 'light' | 'dark', config: ThemeConfig): CSSProperties {
  return themeStyle(
    scheme,
    { ...defaultColors, ...config.colors },
    config.density ?? 'compact',
    config.tokens ?? {},
    config.scale ?? {},
    config.surfaceStyle ?? 'card',
  );
}

export type RingThemeProviderProps = Omit<HTMLAttributes<HTMLDivElement>, 'color'> &
  ThemeConfig & {
    /** A createTheme preset. The individual props above override its fields. */
    theme?: ThemeConfig;
    /**
     * Curvature base (`--rui-radius`); every radius step and control/surface role scales
     * from it. Shorthand for `tokens.semantic.radius`.
     */
    radius?: string;
    root?: boolean;
    children?: ReactNode;
  };
export type ThemeProps = Omit<RingThemeProviderProps, 'root'>;

/**
 * A theme scope. Merge order is parent scope, then `theme`, then individual props.
 * `root` also themes document chrome and non-React surfaces.
 */
export function RingThemeProvider({
  theme,
  mode: modeProp,
  colors,
  density: densityProp,
  scale,
  surfaceStyle,
  radius,
  tokens,
  defaults,
  root = false,
  children,
  style,
  className,
  ...props
}: RingThemeProviderProps) {
  const parent = useContext(ThemeContext);
  const mode = modeProp ?? theme?.mode;
  const density = densityProp ?? theme?.density;
  const selectedMode = mode ?? parent?.mode ?? 'dark';
  const systemScheme = useSyncExternalStore(
    selectedMode === 'system' ? subscribeSystem : noSubscribe,
    getSystemScheme,
    getServerScheme,
  );
  const scheme = selectedMode === 'system' ? systemScheme : selectedMode;
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
  const mergedColors = useMemo(
    () => ({ ...defaultColors, ...parent?.colors, ...theme?.colors, ...colors }),
    [
      parent?.colors,
      theme?.colors,
      colors?.primary,
      colors?.neutral,
      colors?.success,
      colors?.warning,
      colors?.danger,
      colors?.info,
    ],
  );
  const mergedTokens = useMemo(
    () =>
      mergeTokens(
        mergeTokens(parent?.tokens, theme?.tokens),
        radius === undefined ? tokens : mergeTokens(tokens, { semantic: { radius } }),
      ),
    [parent?.tokens, theme?.tokens, radius, tokens],
  );
  const mergedDensity = density ?? parent?.density ?? 'compact';
  const spacingScale = scale?.spacing ?? theme?.scale?.spacing ?? parent?.scale?.spacing;
  const sizeScale = scale?.size ?? theme?.scale?.size ?? parent?.scale?.size;
  const fontScale = scale?.font ?? theme?.scale?.font ?? parent?.scale?.font;
  const motionScale = scale?.motion ?? theme?.scale?.motion ?? parent?.scale?.motion;
  const mergedScale = useMemo<ThemeScale>(
    () => ({
      ...(spacingScale !== undefined ? { spacing: spacingScale } : {}),
      ...(sizeScale !== undefined ? { size: sizeScale } : {}),
      ...(fontScale !== undefined ? { font: fontScale } : {}),
      ...(motionScale !== undefined ? { motion: motionScale } : {}),
    }),
    [spacingScale, sizeScale, fontScale, motionScale],
  );
  const mergedSurface = surfaceStyle ?? theme?.surfaceStyle ?? parent?.surfaceStyle ?? 'card';
  const mergedDefaults = useMemo(
    () => mergeDefaults(mergeDefaults(parent?.defaults, theme?.defaults), defaults),
    [parent?.defaults, theme?.defaults, defaults],
  );
  const state = useMemo<ThemeState>(() => {
    return {
      mode: selectedMode,
      scheme,
      density: mergedDensity,
      scale: mergedScale,
      surfaceStyle: mergedSurface,
      colors: mergedColors,
      tokens: mergedTokens,
      defaults: mergedDefaults,
      style: themeStyle(
        scheme,
        mergedColors,
        mergedDensity,
        mergedTokens,
        reducedMotion ? { ...mergedScale, motion: 0 } : mergedScale,
        mergedSurface,
      ),
      documentRoot: root,
    };
  }, [
    selectedMode,
    reducedMotion,
    scheme,
    mergedDensity,
    mergedScale,
    mergedSurface,
    mergedColors,
    mergedTokens,
    mergedDefaults,
    root,
  ]);
  const initialRootRef = useRef<{
    theme: string | null;
    density: string | null;
    surface: string | null;
    props: Map<string, string>;
  } | null>(null);
  const appliedStyleRef = useRef<Map<string, string>>(new Map());
  useBrowserThemeEffect(() => {
    if (!root) return;
    const html = document.documentElement;
    initialRootRef.current = {
      theme: html.getAttribute('data-theme'),
      density: html.getAttribute('data-density'),
      surface: html.getAttribute('data-surface-style'),
      props: new Map(),
    };
    const applied = appliedStyleRef.current;
    return () => {
      const initial = initialRootRef.current;
      if (!initial) return;
      for (const [cssKey, value] of initial.props) {
        if (value) html.style.setProperty(cssKey, value);
        else html.style.removeProperty(cssKey);
      }
      if (initial.theme === null) html.removeAttribute('data-theme');
      else html.setAttribute('data-theme', initial.theme);
      if (initial.density === null) html.removeAttribute('data-density');
      else html.setAttribute('data-density', initial.density);
      if (initial.surface === null) html.removeAttribute('data-surface-style');
      else html.setAttribute('data-surface-style', initial.surface);
      applied.clear();
      initialRootRef.current = null;
    };
  }, [root]);
  useBrowserThemeEffect(() => {
    if (!root) return;
    const initial = initialRootRef.current;
    if (!initial) return;
    const html = document.documentElement;
    const nextDensity = String(state.density);
    if (html.dataset.theme !== state.scheme) html.dataset.theme = state.scheme;
    if (html.dataset.density !== nextDensity) html.dataset.density = nextDensity;
    if (html.dataset.surfaceStyle !== state.surfaceStyle)
      html.dataset.surfaceStyle = state.surfaceStyle;
    const applied = appliedStyleRef.current;
    const nextMap = new Map<string, string>();
    for (const [key, rawValue] of Object.entries(state.style)) {
      nextMap.set(key === 'colorScheme' ? 'color-scheme' : key, String(rawValue));
    }
    for (const cssKey of applied.keys()) {
      if (!nextMap.has(cssKey)) {
        const previous = initial.props.get(cssKey);
        if (previous) html.style.setProperty(cssKey, previous);
        else html.style.removeProperty(cssKey);
        applied.delete(cssKey);
      }
    }
    for (const [cssKey, nextValue] of nextMap) {
      if (applied.get(cssKey) === nextValue) continue;
      if (!initial.props.has(cssKey)) {
        initial.props.set(cssKey, html.style.getPropertyValue(cssKey));
      }
      html.style.setProperty(cssKey, nextValue);
      applied.set(cssKey, nextValue);
    }
  }, [root, state]);
  return (
    <ThemeContext.Provider value={state}>
      <ThemeDefaultsContext.Provider value={mergedDefaults}>
        <ThemeColorsContext.Provider value={mergedColors}>
          <div
            {...props}
            className={'ring-root' + (className ? ' ' + className : '')}
            data-rui-theme=""
            data-theme={root ? undefined : scheme}
            data-density={!root && density !== undefined ? density : undefined}
            data-surface-style={root ? undefined : state.surfaceStyle}
            style={{ display: 'contents', ...(!root ? state.style : {}), ...style }}
          >
            {children}
          </div>
        </ThemeColorsContext.Provider>
      </ThemeDefaultsContext.Provider>
    </ThemeContext.Provider>
  );
}

/** Carries the nearest React theme through a Base UI portal without adding layout. */
export function ThemePortalScope({ children }: { children: ReactNode }) {
  const theme = useContext(ThemeContext);
  // 弹层是独立操作区域，不继承表格的行内按钮尺寸与外层表面/内距归属；用户主题仍完整保留。
  const content = (
    <LayoutOwnershipReset>
      <ButtonSizeContext.Provider value={undefined}>{children}</ButtonSizeContext.Provider>
    </LayoutOwnershipReset>
  );
  if (!theme) return content;
  return (
    <div
      className="ring-root contents"
      data-rui-theme="portal"
      data-theme={theme.documentRoot ? undefined : theme.scheme}
      data-surface-style={theme.documentRoot ? undefined : theme.surfaceStyle}
      data-density={theme.documentRoot ? undefined : theme.density}
      style={theme.documentRoot ? undefined : theme.style}
    >
      {content}
    </div>
  );
}

/**
 * Local theme scope for a subtree: colors, mode, density, tokens and component prop defaults
 * apply to descendants only. Use RingThemeProvider root once for the application.
 */
export function Theme(props: ThemeProps) {
  return <RingThemeProvider {...props} root={false} />;
}

export function useRingTheme() {
  return useContext(ThemeContext);
}

const noDefaults = {};
/** Theme-provided defaults for a component; apply them only to props the caller left undefined. */
export function useThemeDefaults<Name extends keyof ThemeComponentDefaults>(
  name: Name,
): NonNullable<ThemeComponentDefaults[Name]> {
  return (useContext(ThemeDefaultsContext)?.[name] ?? noDefaults) as NonNullable<
    ThemeComponentDefaults[Name]
  >;
}

/** Shared component color recipe; explicit colors never alter geometry or focus. */
export function useThemeColor(color?: ThemeColor): CSSProperties | undefined {
  const settings = useContext(ThemeColorsContext) ?? defaultColors;
  if (!color) return undefined;
  const family =
    color === 'primary'
      ? settings.primary
      : color === 'success' || color === 'warning' || color === 'danger' || color === 'info'
        ? settings[color]
        : color;
  if (family === 'neutral')
    return aliases({
      primary: 'var(--rui-text)',
      'primary-hover': 'var(--rui-text-secondary)',
      'action-accent-hover': 'var(--rui-text-secondary)',
      'on-primary': 'var(--rui-bg)',
      'action-accent': 'var(--rui-text)',
      'on-action-accent': 'var(--rui-bg)',
      'color-text': 'var(--rui-text)',
      'color-soft': 'var(--rui-hover)',
      'color-border': 'var(--rui-border-strong)',
      // State tokens resolve where they are set. Rebind them on this element so
      // a local color is not stuck with the ancestor's already-resolved fill.
      ...buttonStateAliases('var(--rui-text)', 'var(--rui-text-secondary)', 'var(--rui-bg)'),
    });
  const light = themeTokens.colorBindings[family].light,
    dark = themeTokens.colorBindings[family].dark;
  const value = (role: string) => `light-dark(${light[role]}, ${dark[role]})`;
  return aliases({
    primary: value('solid'),
    'primary-hover': value('hover'),
    'action-accent-hover': value('hover'),
    'on-primary': value('on-solid'),
    'color-text': value('text'),
    'color-soft': value('soft'),
    'color-border': value('border'),
    'action-accent': value('solid'),
    'on-action-accent': value('on-solid'),
    ...buttonStateAliases(value('solid'), value('hover'), value('on-solid')),
  });
}

function buttonStateAliases(rest: string, hover: string, foreground: string) {
  return {
    'component-button-primary-bg-rest': rest,
    'component-button-primary-bg-hover': hover,
    'component-button-primary-bg-pressed': hover,
    'component-button-primary-bg-disabled': rest,
    'component-button-primary-fg': foreground,
    'component-button-accent-bg-rest': rest,
    'component-button-accent-bg-hover': hover,
    'component-button-accent-bg-pressed': hover,
    'component-button-accent-bg-disabled': rest,
    'component-button-accent-fg': foreground,
    'component-button-link-fg': rest,
  };
}
