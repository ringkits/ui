import { themeTokens } from '@ringkits/tokens/themes';
import type { ThemeColors, ThemeMode } from '@ringkits/ui/basic';
export type { ThemeDensity } from '@ringkits/ui/basic';
import type { ThemeDensity } from '@ringkits/ui/basic';

export { densityPosition } from '../../../packages/ui/src/theme-geometry';

export function readThemeDensity(): ThemeDensity {
  try {
    const density = localStorage.getItem('ring-density');
    if (density !== null && density.trim() !== '' && Number.isFinite(Number(density)))
      return Math.max(0, Math.min(1, Number(density)));
    return density === 'comfortable' || density === 'dense' ? density : 'compact';
  } catch {
    return 'compact';
  }
}
export function readThemeColors(): Partial<ThemeColors> {
  try {
    const value = JSON.parse(localStorage.getItem('ring-colors') || '{}');
    if (!value || typeof value !== 'object') return {};
    return {
      ...(value.primary === 'neutral' || Object.hasOwn(themeTokens.colors, value.primary)
        ? { primary: value.primary }
        : {}),
      ...(value.neutral === 'graphite' || Object.hasOwn(themeTokens.neutrals, value.neutral)
        ? { neutral: value.neutral }
        : {}),
    };
  } catch {
    return {};
  }
}

export function readThemeMode(): ThemeMode {
  try {
    const mode = localStorage.getItem('ring-theme');
    return mode === 'light' || mode === 'system' ? mode : 'dark';
  } catch {
    return 'dark';
  }
}
