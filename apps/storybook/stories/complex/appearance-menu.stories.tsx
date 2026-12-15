import { useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../../../packages/ui/src/primitives/button.js';
import {
  Theme,
  type DensityMode,
  type ThemeMode,
  type ThemeScale,
  type ThemeSurfaceStyle,
} from '../../../../packages/ui/src/theme.js';
import {
  AppearanceMenu,
  type AppearanceMenuPlacement,
  type AppearanceMenuSize,
} from '../../../../packages/ui/src/complex/appearance-menu.js';
import { AppearanceMenuDemo } from '../../../../packages/ui/src/complex/catalog.js';
import { booleanControl, choiceControl, textControl } from '../feature-controls.js';

const meta = {
  id: '复杂-appearancemenu-外观菜单',
  title: '复杂/AppearanceMenu 外观菜单',
  component: AppearanceMenu,
  args: {},
  tags: ['autodocs'],
  parameters: {
    docs: {
      story: { inline: false, height: 'var(--rui-container-lg)' },
      description: {
        component:
          '受控/非受控的主题模式、表面风格、密度与缩放倍率切换器，支持弹层、内联面板和原生菜单子项三种组合形态。',
      },
    },
  },
} satisfies Meta<typeof AppearanceMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

type PlaygroundArgs = {
  open: boolean;
  inline: boolean;
  mode: ThemeMode;
  surfaceStyle: ThemeSurfaceStyle;
  density: DensityMode;
  size: AppearanceMenuSize;
  triggerVariant: 'ghost' | 'outline' | 'secondary';
  placement: AppearanceMenuPlacement;
  iconOnly: boolean;
  showReset: boolean;
  disabled: boolean;
  label: string;
};

export const Playground: StoryObj<PlaygroundArgs> = {
  name: '参数调试',
  args: {
    open: false,
    inline: false,
    mode: 'dark',
    surfaceStyle: 'card',
    density: 'compact',
    size: 'default',
    triggerVariant: 'outline',
    placement: 'bottom-start',
    iconOnly: false,
    showReset: true,
    disabled: false,
    label: '外观',
  },
  argTypes: {
    open: booleanControl,
    inline: booleanControl,
    mode: choiceControl(['light', 'dark', 'system']),
    surfaceStyle: choiceControl(['card', 'tactile']),
    density: choiceControl(['dense', 'compact', 'comfortable']),
    size: choiceControl(['sm', 'default', 'lg']),
    triggerVariant: choiceControl(['ghost', 'outline', 'secondary']),
    placement: choiceControl([
      'top-start',
      'top-center',
      'top-end',
      'bottom-start',
      'bottom-center',
      'bottom-end',
      'right-start',
      'right-center',
      'right-end',
      'left-start',
      'left-center',
      'left-end',
    ]),
    iconOnly: booleanControl,
    showReset: booleanControl,
    disabled: booleanControl,
    label: textControl,
  },
  parameters: {
    controls: {
      include: [
        'open',
        'inline',
        'mode',
        'surfaceStyle',
        'density',
        'size',
        'triggerVariant',
        'placement',
        'iconOnly',
        'showReset',
        'disabled',
        'label',
      ],
    },
  },
  render: function PlaygroundRender(args) {
    const [, updateArgs] = useArgs<PlaygroundArgs>();
    return (
      <Theme mode={args.mode} surfaceStyle={args.surfaceStyle} density={args.density}>
        <div className="grid w-[var(--rui-container-xs)] max-w-full gap-[var(--rui-content-gap-sm)] rounded-surface border border-border bg-background p-[var(--rui-content-padding)] text-foreground">
          <AppearanceMenu
            open={args.open}
            onOpenChange={(open) => updateArgs({ open })}
            inline={args.inline}
            mode={args.mode}
            onModeChange={(mode) => updateArgs({ mode })}
            surfaceStyle={args.surfaceStyle}
            onSurfaceStyleChange={(surfaceStyle) => updateArgs({ surfaceStyle })}
            density={args.density}
            onDensityChange={(density) => updateArgs({ density })}
            sections={['mode', 'surface', 'density']}
            size={args.size}
            triggerVariant={args.triggerVariant}
            placement={args.placement}
            iconOnly={args.iconOnly}
            showReset={args.showReset}
            disabled={args.disabled}
            label={args.label}
            onReset={() =>
              updateArgs({ mode: 'dark', surfaceStyle: 'card', density: 'compact' })
            }
          />
          <p role="status" className="text-xs text-muted-foreground">
            当前：{args.mode} · {args.surfaceStyle} · {args.density}
          </p>
        </div>
      </Theme>
    );
  },
};

export const Default: Story = {
  name: '默认本地示例',
  render: () => <AppearanceMenuDemo />,
};

function InlinePreview() {
  const [mode, setMode] = useState<ThemeMode>('light');
  const [surfaceStyle, setSurfaceStyle] = useState<ThemeSurfaceStyle>('tactile');
  const [density, setDensity] = useState<DensityMode>('compact');
  return (
    <Theme mode={mode} surfaceStyle={surfaceStyle} density={density}>
      <div className="grid w-[var(--rui-container-xs)] max-w-full gap-[var(--rui-content-gap-sm)] rounded-surface border border-border bg-background p-[var(--rui-content-padding)] text-foreground">
        <AppearanceMenu
          inline
          mode={mode}
          onModeChange={setMode}
          surfaceStyle={surfaceStyle}
          onSurfaceStyleChange={setSurfaceStyle}
          density={density}
          onDensityChange={setDensity}
          sections={['mode', 'surface', 'density']}
          showReset
          onReset={() => {
            setMode('dark');
            setSurfaceStyle('card');
            setDensity('compact');
          }}
        />
        <div className="flex items-center justify-between gap-[var(--rui-space-2)]">
          <span role="status" className="text-xs text-muted-foreground">
            {mode} · {surfaceStyle} · {density}
          </span>
          <Button type="button" size="sm" variant="secondary">
            预览控件
          </Button>
        </div>
      </div>
    </Theme>
  );
}

export const InlinePanel: Story = {
  name: '内联面板模式',
  render: () => <InlinePreview />,
};

function FullScalePreview() {
  const [mode, setMode] = useState<ThemeMode>('dark');
  const [surfaceStyle, setSurfaceStyle] = useState<ThemeSurfaceStyle>('card');
  const [density, setDensity] = useState<DensityMode>('compact');
  const [scale, setScale] = useState<ThemeScale>({ motion: 1 });
  return (
    <Theme mode={mode} surfaceStyle={surfaceStyle} density={density} scale={scale}>
      <div className="grid w-[var(--rui-container-xs)] max-w-full gap-[var(--rui-content-gap-sm)] rounded-surface border border-border bg-background p-[var(--rui-content-padding)] text-foreground">
        <AppearanceMenu
          inline
          mode={mode}
          onModeChange={setMode}
          surfaceStyle={surfaceStyle}
          onSurfaceStyleChange={setSurfaceStyle}
          density={density}
          onDensityChange={setDensity}
          scale={scale}
          onScaleChange={setScale}
          sections={['mode', 'surface', 'density', 'scale']}
          showReset
          onReset={() => {
            setMode('dark');
            setSurfaceStyle('card');
            setDensity('compact');
            setScale({});
          }}
        />
        <p role="status" className="text-xs text-muted-foreground">
          motion: {scale.motion ?? 1}×
        </p>
      </div>
    </Theme>
  );
}

export const FullScaleControls: Story = {
  name: '含缩放倍率调节',
  render: () => <FullScalePreview />,
};

export const IconTrigger: Story = {
  name: '顶栏图标触发器',
  render: () => (
    <div className="flex items-center gap-[var(--rui-content-gap-sm)]">
      <AppearanceMenu iconOnly triggerVariant="outline" placement="bottom-start" />
    </div>
  ),
};

export const Disabled: Story = {
  name: '禁用状态',
  render: () => <AppearanceMenu disabled triggerVariant="outline" />,
};
