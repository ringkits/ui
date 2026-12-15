# AppearanceMenu

`AppearanceMenu` 提供受控与非受控的外观设置入口，用于调节 Ring UI 的明暗模式（`mode`）、表面风格（`surfaceStyle`）、界面密度（`density`）与连续缩放倍率（`scale`）。支持独立弹层、内联面板，以及可原生嵌入 `AccountMenu` / `DropdownMenu` 的 `AppearanceSubmenu`。

```tsx
import { useState } from 'react';
import { RingThemeProvider, type ThemeMode, type ThemeSurfaceStyle } from '@ringkits/ui/basic';
import { AppearanceMenu } from '@ringkits/ui/complex';

function AppShell() {
  const [mode, setMode] = useState<ThemeMode>('dark');
  const [surfaceStyle, setSurfaceStyle] = useState<ThemeSurfaceStyle>('card');

  return (
    <RingThemeProvider root mode={mode} surfaceStyle={surfaceStyle}>
      <AppearanceMenu
        mode={mode}
        onModeChange={setMode}
        surfaceStyle={surfaceStyle}
        onSurfaceStyleChange={setSurfaceStyle}
      />
    </RingThemeProvider>
  );
}
```

## 默认分段与按需显露

遵循 Ring UI 设计原则：界面密度是样式能力而非所有应用的默认产品控件。未指定 `sections` 时，`AppearanceMenu` 默认仅展示 `mode` 与 `surface`（或在传入 `density` / `scale` 相关属性时自动展示对应分区）。需要完整调试或允许用户自定义密度与缩放时，可显式设置：

```tsx
<AppearanceMenu
  sections={['mode', 'surface', 'density', 'scale']}
  showReset
  onReset={resetTheme}
/>
```

## 三种组合形态

1. **顶栏 / 工具栏弹层（默认 `inline={false}`）**：使用共享 `Button` 与 `Popover`，支持 `iconOnly` 图标按钮、自定义 `trigger` 与 `placement`。
2. **内联面板（`inline={true}`）**：不渲染弹层触发器，直接作为 `role="region"` 面板嵌入设置页或侧栏抽屉。
3. **菜单子项（`AppearanceSubmenu`）**：基于 `DropdownMenuSub` 与 `DropdownMenuRadioGroup`，可直接放入 [`AccountMenu`](/docs/components/account-menu) 或 [`DropdownMenu`](/docs/components/dropdown-menu)，完整保留菜单键盘导航与无障碍角色。

## 动效与单选契约

- 分段选择复用 `ToggleGroup` 弹性滑动指示器（`--rui-motion-duration-lead` / `--rui-motion-duration-trail` / `--rui-motion-easing-emphasized`），在选项之间平滑移动选中底色，并确保单选组不会被意外清空。
- 弹层继承 `popupSurfaceClassName` 与 `popupMotionClassName`，在 `card` 与 `tactile` 表面风格、`light` 与 `dark` 主题以及 `prefers-reduced-motion` 下保持一致体验。
