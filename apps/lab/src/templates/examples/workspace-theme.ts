import type {
  ThemeColors,
  ThemeConfig,
  ThemeMode,
  ThemeScale,
  ThemeTokenOverrides,
} from '@ringkits/ui/basic';
import { themeTokens } from '@ringkits/tokens/themes';
import { primaryColorLabel, neutralColorLabel } from '../../theme-color-labels';
import { resolveThemeStyle } from '../../../../../packages/ui/src/theme';

export type Scheme = 'light' | 'dark';
export const colorFields = [
  ['primary', '主按钮'],
  ['on-primary', '主按钮文字'],
  ['primary-hover', '主按钮悬停'],
  ['bg', '画布'],
  ['surface', '面板'],
  ['elevated', '弹层'],
  ['text', '正文'],
  ['text-muted', '次要文字'],
  ['border', '边界'],
  ['focus', '焦点'],
] as const;
type ColorKey = (typeof colorFields)[number][0];
export type Palette = {
  primary: ThemeColors['primary'];
  neutral: ThemeColors['neutral'];
  overrides: Partial<Record<ColorKey, string>>;
};
export const fonts = {
  default: '随组件库',
  system: '系统字体',
  serif: '衬线字体',
} as const;
export type Font = keyof typeof fonts;
export const easings = {
  default: '默认',
  standard: '标准',
  emphasized: '强调',
  spring: '回弹',
} as const;
const easingValues = {
  standard: 'var(--rui-motion-easing-standard)',
  emphasized: 'var(--rui-motion-easing-emphasized)',
  spring: 'var(--rui-motion-easing-spring)',
} as const;
export type WorkspaceTheme = {
  palette: Record<Scheme, Palette>;
  density: NonNullable<ThemeConfig['density']>;
  scale: ThemeScale;
  font: Font;
  lineHeight?: number;
  weight?: number;
  radius?: number;
  shadow?: number;
  shadowBlur?: number;
  easing?: keyof typeof easings;
  surface: NonNullable<ThemeConfig['surfaceStyle']>;
  button: 'default' | 'outline' | 'secondary';
};
const fontStacks = {
  system: 'system-ui, "Microsoft YaHei UI", sans-serif',
  serif: 'Georgia, "Songti SC", SimSun, serif',
};
export const primaryOptions = ['neutral', ...Object.keys(themeTokens.colors)].map((value) => ({
  value,
  label: primaryColorLabel(value),
}));
export const neutralOptions = ['graphite', ...Object.keys(themeTokens.neutrals)].map((value) => ({
  value,
  label: neutralColorLabel(value),
}));
const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value && typeof value === 'object' && !Array.isArray(value));
const inRange = (value: unknown, min: number, max: number) =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
function isPalette(value: unknown): value is Palette {
  return (
    isRecord(value) &&
    primaryOptions.some((o) => o.value === value.primary) &&
    neutralOptions.some((o) => o.value === value.neutral) &&
    isRecord(value.overrides) &&
    Object.entries(value.overrides).every(
      ([key, color]) =>
        colorFields.some(([name]) => name === key) &&
        typeof color === 'string' &&
        /^#[\da-f]{6}$/i.test(color),
    )
  );
}
export function migrateWorkspaceTheme(value: unknown): unknown {
  return isRecord(value) && value.surface === 'flat' ? { ...value, surface: 'card' } : value;
}

export function isWorkspaceTheme(value: unknown): value is WorkspaceTheme {
  return (
    isRecord(value) &&
    isRecord(value.palette) &&
    isPalette(value.palette.dark) &&
    isPalette(value.palette.light) &&
    (['dense', 'compact', 'comfortable'].some((d) => d === value.density) ||
      inRange(value.density, 0, 1)) &&
    typeof value.font === 'string' &&
    Object.hasOwn(fonts, value.font) &&
    (value.surface === 'card' || value.surface === 'tactile') &&
    ['default', 'outline', 'secondary'].some((b) => b === value.button) &&
    (value.lineHeight === undefined || inRange(value.lineHeight, 1.1, 2)) &&
    (value.weight === undefined || inRange(value.weight, 400, 700)) &&
    (value.radius === undefined || inRange(value.radius, 0, 1.25)) &&
    (value.shadow === undefined || inRange(value.shadow, 0, 0.6)) &&
    (value.shadowBlur === undefined || inRange(value.shadowBlur, 0, 3)) &&
    (value.easing === undefined ||
      (typeof value.easing === 'string' && Object.hasOwn(easings, value.easing))) &&
    isRecord(value.scale) &&
    Object.entries(value.scale).every(
      ([key, n]) => ['spacing', 'size', 'font', 'motion'].includes(key) && inRange(n, 0, 2),
    )
  );
}
export function defaultColor(palette: Palette, scheme: Scheme, key: ColorKey) {
  if (palette.primary !== 'neutral') {
    const role = { primary: 'solid', 'on-primary': 'on-solid', 'primary-hover': 'hover' } as const;
    if (key in role)
      return themeTokens.colors[palette.primary][scheme][role[key as keyof typeof role]];
  }
  const neutral =
    palette.neutral === 'graphite' ? undefined : themeTokens.neutrals[palette.neutral][scheme];
  if (neutral && key === 'primary') return neutral.text;
  if (neutral && key === 'on-primary') return neutral.bg;
  return (
    (neutral as Partial<Record<ColorKey, string>> | undefined)?.[key] ??
    themeTokens.themes[scheme][key]
  );
}
export function configFor(theme: WorkspaceTheme, scheme: Scheme): ThemeConfig {
  const { primary, neutral, overrides } = theme.palette[scheme];
  const semantic: NonNullable<ThemeTokenOverrides['semantic']> = { ...overrides };
  if (theme.font !== 'default') semantic['font-sans'] = fontStacks[theme.font];
  if (theme.lineHeight !== undefined) semantic['line-reading'] = String(theme.lineHeight);
  if (theme.weight !== undefined) {
    semantic['font-weight-medium'] = String(theme.weight);
    semantic['font-weight-semibold'] = String(Math.min(700, theme.weight + 100));
  }
  if (theme.easing && theme.easing !== 'default') {
    semantic['motion-easing'] = easingValues[theme.easing];
    semantic['motion-easing-lg'] = semantic['motion-easing'];
  }
  if (theme.radius !== undefined) semantic.radius = `${theme.radius}rem`;
  if (theme.shadow !== undefined || theme.shadowBlur !== undefined) {
    semantic['shadow-subtle'] =
      `0 var(--rui-space-1) calc(var(--rui-space-3) * ${theme.shadowBlur ?? 1}) color-mix(in srgb, var(--rui-color-space-black) ${Math.round((theme.shadow ?? 0.12) * 100)}%, transparent)`;
    semantic['shadow-popover'] = semantic['shadow-subtle'];
  }
  return {
    mode: scheme,
    colors: { primary, neutral },
    density: theme.density,
    scale: theme.scale,
    surfaceStyle: theme.surface,
    tokens: { semantic },
    defaults: theme.button === 'default' ? {} : { Button: { variant: theme.button } },
  };
}
export function themeExport(theme: WorkspaceTheme) {
  const configs = { light: configFor(theme, 'light'), dark: configFor(theme, 'dark') };
  const json = JSON.stringify(configs, null, 2);
  const css = (['light', 'dark'] as const)
    .map((scheme) => {
      const defaults = resolveThemeStyle(scheme, {}) as Record<string, string>;
      const values = resolveThemeStyle(scheme, configs[scheme]) as Record<string, string>;
      const lines = Object.entries(values)
        .filter(([key, value]) => key.startsWith('--rui-') && value !== defaults[key])
        .map(([key, value]) => `  ${key}: ${value};`);
      return `[data-theme="${scheme}"] {\n  color-scheme: ${scheme};${lines.length ? '\n' + lines.join('\n') : ''}\n}`;
    })
    .join('\n\n');
  const react = `import '@ringkits/tokens/css';\nimport '@ringkits/ui/styles.css';\nimport { Button, Page, Panel, RingThemeProvider, type ThemeConfig } from '@ringkits/ui/basic';\n\nconst themes = ${json} satisfies Record<'light' | 'dark', ThemeConfig>;\n\nexport function Workspace({ mode = 'dark' }: { mode?: keyof typeof themes }) {\n  return (\n    <RingThemeProvider root theme={themes[mode]}>\n      <Page inset>\n        <Page.Header title="运营工作台" />\n        <Page.Content>\n          <Panel>\n            <Panel.Header title="订单" actions={<Button>新建订单</Button>} />\n            <Panel.Content>暂无待处理订单。</Panel.Content>\n          </Panel>\n        </Page.Content>\n      </Page>\n    </RingThemeProvider>\n  );\n}\n`;
  return { json, css, react };
}
export function workspaceScheme(mode: ThemeMode): Scheme {
  return mode === 'system'
    ? window.matchMedia('(prefers-color-scheme: light)').matches
      ? 'light'
      : 'dark'
    : mode;
}
