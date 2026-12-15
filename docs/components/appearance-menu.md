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

## 连续密度与缩放

默认显示明暗和表面风格。传入密度或缩放参数会追加相应分区，也可以用 `sections` 指定可见分区和顺序。密度值从 0 到 1，输入 36% 对应 0.36。回调始终返回数值。

```tsx
const [density, setDensity] = useState(0.36);

<AppearanceMenu inline density={density} onDensityChange={setDensity} showReset />
```

重置只更新可见分区，依次使用各自的默认属性或库默认值，随后触发 `onReset`。禁用时数值框和滑块都不可编辑。

[账号菜单](/docs/components/account-menu) 中的 `AppearanceSubmenu` 仅包含明暗和表面风格两组单选项。连续参数放在弹层或内联面板中，避免滑块与菜单争用方向键。
