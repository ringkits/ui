import { useEffect, useRef, useState } from 'react';
import { Palette, Sun, Moon, Monitor, RotateCcw, Braces, SlidersHorizontal } from 'lucide-react';
import { ActionLink } from './site/SiteLink';
import { sitePath } from './routes';
import { TokenReference } from './TokenReference';
import { themeTokens } from '@ringkits/tokens/themes';
import {
  Button,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  Popover,
  PopoverTrigger,
  PopoverContent,
  ScrollArea,
  Theme,
  type ThemeColors,
  type ThemeMode,
} from '@ringkits/ui/basic';
import {
  readThemeColors,
  readThemeDensity,
  type ThemeDensity,
} from './theme-preferences';
import {
  ThemeDensityParameter,
  ThemeParameter,
  themeScaleParameters,
  defaultThemeRadiusRem,
} from '../../../packages/ui/src/basic/theme-parameter';
import {
  primaryColorLabel,
  neutralColorLabel,
} from './theme-color-labels';
import {
  readThemeAdjustments,
  type ThemeAdjustments,
} from './theme-adjustments';

export function useThemeAdjustmentPreferences() {
  const [adjustments, setAdjustments] = useState(readThemeAdjustments);
  useEffect(() => {
    try {
      localStorage.setItem('ring-theme-adjustments', JSON.stringify(adjustments));
    } catch {
      /* Session adjustments remain available. */
    }
  }, [adjustments]);
  return [adjustments, setAdjustments] as const;
}
export function useDensityPreferences() {
  const [density, setDensity] = useState(readThemeDensity);
  useEffect(() => {
    try {
      localStorage.setItem('ring-density', String(density));
    } catch {
      /* Session density remains usable. */
    }
  }, [density]);
  return [density, setDensity] as const;
}
export function useThemePreferences() {
  const [colors, setColors] = useState(readThemeColors);
  useEffect(() => {
    try {
      localStorage.setItem('ring-colors', JSON.stringify(colors));
    } catch {
      /* Session colors remain usable. */
    }
  }, [colors]);
  return [colors, setColors] as const;
}
function ColorDot({ value, action = false }: { value: string; action?: boolean }) {
  const color =
    value === 'graphite'
      ? 'var(--rui-text-muted)'
      : action && value === 'neutral'
        ? 'var(--rui-text)'
        : themeTokens.paletteVariables[value]['500'];
  return (
    <span
      aria-hidden="true"
      className="size-2.5 shrink-0 rounded-full"
      style={{ backgroundColor: color }}
    />
  );
}
const modeOptions = [
  { value: 'light', label: '浅色', Icon: Sun },
  { value: 'dark', label: '深色', Icon: Moon },
  { value: 'system', label: '跟随系统', Icon: Monitor },
] as const;
const surfaceOptions = [
  { value: 'card', label: '标准' },
  { value: 'tactile', label: '立体' },
] as const;
const editorScale = { spacing: 1, size: 1, font: 1 } as const;
export interface ThemeControlPanelProps {
  colors: Partial<ThemeColors>;
  onChange: (colors: Partial<ThemeColors>) => void;
  mode: ThemeMode;
  onModeChange: (mode: ThemeMode) => void;
  density: ThemeDensity;
  onDensityChange: (density: ThemeDensity) => void;
  adjustments: ThemeAdjustments;
  onAdjustmentsChange: (adjustments: ThemeAdjustments) => void;
  editing?: boolean;
  onEditingChange?: (editing: boolean) => void;
  onOpenTokens?: () => void;
  onNavigate?: () => void;
}

export function ThemeControlPanel({
  colors,
  onChange,
  mode,
  onModeChange,
  density,
  onDensityChange,
  adjustments,
  onAdjustmentsChange,
  editing: controlledEditing,
  onEditingChange,
  onOpenTokens,
  onNavigate,
}: ThemeControlPanelProps) {
  const [internalEditing, setInternalEditing] = useState(false);
  const editing = controlledEditing ?? internalEditing;
  const setEditing = onEditingChange ?? setInternalEditing;
  return (
    <div className="min-w-0 p-3">
      {editing ? (
        <div
          key="parameters"
          className="rui-surface-enter grid gap-3"
          role="group"
          aria-label="主题参数"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-medium">主题参数</h2>
            <div className="flex items-center gap-1">
              <Button
                size="xs"
                variant="ghost"
                aria-label="重置主题参数"
                onClick={() => {
                  onDensityChange(0.5);
                  onAdjustmentsChange({
                    ...(adjustments.surfaceStyle
                      ? { surfaceStyle: adjustments.surfaceStyle }
                      : {}),
                    scale: {},
                  });
                }}
              >
                <RotateCcw aria-hidden="true" />
                重置
              </Button>
              <Button size="xs" variant="ghost" onClick={() => setEditing(false)}>
                返回
              </Button>
            </div>
          </div>
          <ThemeDensityParameter value={density} onChange={onDensityChange} />
          {themeScaleParameters.map(({ key, ...field }) => (
            <ThemeParameter
              key={key}
              {...field}
              unit="×"
              value={adjustments.scale[key] ?? 1}
              onChange={(value) =>
                onAdjustmentsChange({
                  ...adjustments,
                  scale: { ...adjustments.scale, [key]: value },
                })
              }
            />
          ))}
          <ThemeParameter
            label="圆角基准"
            min={0}
            max={1.25}
            unit="rem"
            value={adjustments.radius ?? defaultThemeRadiusRem}
            onChange={(radius) => onAdjustmentsChange({ ...adjustments, radius })}
          />
        </div>
      ) : (
        <div key="appearance" className="rui-surface-enter grid min-w-0 gap-3">
          <div className="-mx-2 grid gap-0.5">
            {(['primary', 'neutral'] as const).map((role) => {
              const primary = role === 'primary';
              const selected = colors[role] ?? (primary ? 'neutral' : 'graphite');
              const label = primary ? '主色' : '底色色系';
              const name = (value: string) =>
                primary ? primaryColorLabel(value) : neutralColorLabel(value);
              return (
                <DropdownMenu key={role}>
                  <DropdownMenuTrigger
                    render={<Button variant="ghost" className="w-full justify-between px-2" />}
                    aria-label={label + ' ' + name(selected)}
                  >
                    <span>{label}</span>
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      <ColorDot value={selected} action={primary} />
                      {name(selected)}
                    </span>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-44"
                    aria-label={primary ? '选择主色' : '选择底色色系'}
                  >
                    <DropdownMenuRadioGroup
                      value={selected}
                      onValueChange={(value) => onChange({ ...colors, [role]: value })}
                    >
                      {(primary
                        ? ['neutral', ...Object.keys(themeTokens.colors)]
                        : ['graphite', ...Object.keys(themeTokens.neutrals)]
                      ).map((value) => (
                        <DropdownMenuRadioItem
                          key={value}
                          value={value}
                          closeOnClick={false}
                          label={name(value)}
                        >
                          <ColorDot value={value} action={primary} />
                          {name(value)}
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              );
            })}
          </div>
          <div className="grid gap-2" role="group" aria-label="明暗模式">
            <span className="text-sm font-medium">外观</span>
            <div className="flex gap-1 rounded-lg bg-muted/50 p-1">
              {modeOptions.map(({ value, label, Icon }) => (
                <Button
                  key={value}
                  variant={mode === value ? 'secondary' : 'ghost'}
                  size="sm"
                  className="flex-1 gap-1"
                  aria-label={label}
                  aria-pressed={mode === value}
                  onClick={() => onModeChange(value)}
                >
                  <Icon aria-hidden="true" />
                  <span>{value === 'system' ? '系统' : label}</span>
                </Button>
              ))}
            </div>
          </div>
          <div className="grid gap-2" role="group" aria-label="表面风格">
            <span className="text-sm font-medium">表面风格</span>
            <div className="flex gap-1 rounded-lg bg-muted/50 p-1">
              {surfaceOptions.map(({ value, label }) => {
                const selected = (adjustments.surfaceStyle ?? 'card') === value;
                return (
                  <Button
                    key={value}
                    variant={selected ? 'secondary' : 'ghost'}
                    size="sm"
                    className="flex-1"
                    aria-label={label}
                    aria-pressed={selected}
                    onClick={() => onAdjustmentsChange({ ...adjustments, surfaceStyle: value })}
                  >
                    {label}
                  </Button>
                );
              })}
            </div>
          </div>
          <ThemeDensityParameter value={density} onChange={onDensityChange} />
          <div className="grid grid-cols-2 gap-1 border-t border-border pt-2 [&>*]:justify-start">
            <Button
              variant="ghost"
              size="xs"
              aria-label="恢复默认主题"
              onClick={() => {
                onChange({ ...colors, primary: 'neutral', neutral: 'graphite' });
                onModeChange('dark');
                onDensityChange(0.5);
                onAdjustmentsChange({ scale: {} });
              }}
            >
              <RotateCcw aria-hidden="true" />
              重置
            </Button>
            <Button
              variant="ghost"
              size="xs"
              aria-label="调整主题参数"
              onClick={() => setEditing(true)}
            >
              <SlidersHorizontal aria-hidden="true" />
              调整参数
            </Button>
            <ActionLink
              href={sitePath('templates?theme=1')}
              variant="ghost"
              size="xs"
              className="no-underline"
              onClick={onNavigate}
            >
              <Palette aria-hidden="true" />
              主题编辑器
            </ActionLink>
            {onOpenTokens && (
              <Button
                variant="ghost"
                size="xs"
                aria-label="查看设计变量"
                onClick={onOpenTokens}
              >
                <Braces aria-hidden="true" />
                设计变量
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function ThemeControls({
  colors,
  onChange,
  mode,
  onModeChange,
  density,
  onDensityChange,
  adjustments,
  onAdjustmentsChange,
}: {
  colors: Partial<ThemeColors>;
  onChange: (colors: Partial<ThemeColors>) => void;
  mode: ThemeMode;
  onModeChange: (mode: ThemeMode) => void;
  density: ThemeDensity;
  onDensityChange: (density: ThemeDensity) => void;
  adjustments: ThemeAdjustments;
  onAdjustmentsChange: (adjustments: ThemeAdjustments) => void;
}) {
  const [open, setOpen] = useState(false);
  const [tokensOpen, setTokensOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setEditing(false);
        }}
      >
        <PopoverTrigger render={<Button ref={trigger} variant="ghost" aria-label="主题" />}>
          <Palette className="text-primary" aria-hidden="true" />
          主题
        </PopoverTrigger>
        <Theme
          density="compact"
          scale={editorScale}
          radius={`${defaultThemeRadiusRem}rem`}
        >
          <PopoverContent
            align="end"
            className="w-80 min-w-0 max-w-[var(--available-width)] overflow-hidden p-0"
            aria-label="主题选择"
          >
            <ScrollArea
              viewportProps={{ className: 'max-h-[var(--available-height)] overscroll-contain' }}
            >
              <ThemeControlPanel
                colors={colors}
                onChange={onChange}
                mode={mode}
                onModeChange={onModeChange}
                density={density}
                onDensityChange={onDensityChange}
                adjustments={adjustments}
                onAdjustmentsChange={onAdjustmentsChange}
                editing={editing}
                onEditingChange={setEditing}
                onNavigate={() => setOpen(false)}
                onOpenTokens={() => {
                  setOpen(false);
                  setTokensOpen(true);
                }}
              />
            </ScrollArea>
          </PopoverContent>
        </Theme>
      </Popover>
      <TokenReference open={tokensOpen} onOpenChange={setTokensOpen} finalFocus={trigger} />
    </>
  );
}
