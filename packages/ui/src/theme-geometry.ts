import { themeTokens, type DensityMode } from '@ringkits/tokens/themes';

/** 0 = dense, 0.5 = compact, 1 = comfortable. Intermediate values interpolate. */
export type ThemeDensity = DensityMode | number;
export type ThemeSurfaceStyle = keyof typeof themeTokens.surfaceBindings;
/** Independent multipliers. Density never uses CSS zoom or transforms. */
export type ThemeScale = {
  spacing?: number;
  size?: number;
  font?: number;
  motion?: number;
};

export function densityPosition(density: ThemeDensity): number {
  return typeof density === 'number'
    ? Math.max(0, Math.min(1, density))
    : density === 'dense'
      ? 0
      : density === 'comfortable'
        ? 1
        : 0.5;
}

export function densityValues(density: ThemeDensity): Record<string, string> {
  if (typeof density !== 'number') return themeTokens.densityValues[density];
  if (!Number.isFinite(density)) throw new RangeError('Theme density must be a finite number.');
  const position = Math.max(0, Math.min(1, density));
  const from = themeTokens.densityValues[position < 0.5 ? 'dense' : 'compact'];
  const to = themeTokens.densityValues[position < 0.5 ? 'compact' : 'comfortable'];
  const progress = position < 0.5 ? position * 2 : (position - 0.5) * 2;
  return Object.fromEntries(
    Object.entries(from).map(([name, value]) => {
      const end = to[name];
      if (progress === 0 || value === end) return [name, value];
      if (progress === 1) return [name, end];
      // Aliased radii/fonts remain live; dimensional endpoints share the same role.
      return [name, `calc(${value} + (${end} - ${value}) * ${progress})`];
    }),
  );
}

export function scaleValues(scale: ThemeScale): Record<string, string> {
  return Object.fromEntries(
    (['spacing', 'size', 'font', 'motion'] as const).map((key) => {
      const value = scale[key] ?? 1;
      if (!Number.isFinite(value) || value < 0 || (key !== 'motion' && value === 0))
        throw new RangeError(
          `Theme scale.${key} must be ${key === 'motion' ? 'non-negative' : 'positive'} and finite.`,
        );
      return [`scale-${key}`, String(value)];
    }),
  );
}
