# AccountMenu

`AccountMenu` 为侧栏底栏（`DashboardSidebarFooter` / `SidebarFooter`）或应用顶栏提供账号触发器与声明式浮动菜单。相比静态的 [`User`](/docs/components/user)，`AccountMenu` 把身份摘要、折叠态纯头像入口、Base UI 键盘菜单导航与危险操作视觉隔离统一在一个组件中。

```tsx
import { AccountMenu, type AccountMenuItem } from '@ringkits/ui/complex';
import { KeyRound, LogOut, Settings, UserRound } from 'lucide-react';

const model: AccountMenuItem[] = [
  {
    key: 'account',
    label: '账号',
    items: [
      { key: 'profile', label: '个人资料', icon: <UserRound />, command: openProfile },
      { key: 'security', label: '安全与密钥', icon: <KeyRound />, badge: '2', command: openKeys },
      { key: 'settings', label: '工作区设置', icon: <Settings />, shortcut: '⌘,', command: openSettings },
    ],
  },
  { key: 'sep', separator: true },
  { key: 'logout', label: '退出登录', icon: <LogOut />, severity: 'danger', command: signOut },
];

<AccountMenu
  user={{
    name: '林明',
    subtitle: 'lin.ming@ringkits.dev',
    badge: '管理员',
    status: 'online',
  }}
  model={model}
  placement="top-start"
/>
```

## 何时使用

- 侧边栏左下角或应用顶栏的当前用户菜单，支持展开卡片与折叠态纯头像两种触发形态。
- 需要声明式分组、分隔线、徽标、快捷键、危险操作以及可选的内嵌外观子菜单。
- 若只需静态展示成员信息及并排独立动作按钮，请改用 [`User`](/docs/components/user)；若只需通用下拉菜单，请使用 [`DropdownMenu`](/docs/components/dropdown-menu)。

## 触发器、折叠态与表面风格

- `variant="surface | ghost | outline"`：默认 `surface` 读取 `--rui-surface-fill`、`--rui-surface-edge`，在 `card`（标准）与 `tactile`（立体）两种表面风格下自动适配层次；`ghost` 适合安静的侧栏无边框行。
- `collapsed`：开启后触发器收敛为居中正方形纯头像按钮，保留包含姓名、副标题与状态文字的可访问名称，并通过 `Tooltip` 在悬停或聚焦时提示身份信息；未显式传入 `placement` 时自动切换为 `right-end`。
- `size="sm | default | lg"`：同步调整触发器内距、头像尺寸与折叠态方形触发器边长，并随 `dense` / `compact` / `comfortable` 密度缩放。

## 动效与减少动态效果

- 触发器使用共享 `--rui-motion-duration` 与 `--rui-motion-easing-emphasized`（遵循 `scale.motion`），按下时轻量压缩，展开指示器随菜单状态平滑旋转。
- 浮动菜单复用 `popupMotionClassName` 与 `popupSurfaceClassName`，从锚点按 `--rui-motion-popup-scale` 与 `--rui-motion-shift` 缩放淡入，菜单行继承 `menuItemStateClassName` 高亮与立体边缘。
- 当系统启用 `prefers-reduced-motion: reduce` 或主题设置 `scale.motion = 0` 时，位移与过渡自动归零并保留清晰静态反馈。

## 与 PrimeVue Menu / TieredMenu API 对照

| PrimeVue 概念 | Ring UI `AccountMenu` 对应接口 | 说明 |
| --- | --- | --- |
| `model: MenuItem[]` | `model: readonly AccountMenuItem[]` | 支持 `key`、`label`、`icon`、`command`、`separator`、`disabled`、`badge`、`items`、`visible` |
| `MenuItem.command` | `command?: ({ item, originalEvent }) => void` | 点击或键盘 Enter/Space 触发 |
| `severity` | `severity?: 'default' \| 'danger'` | `danger` 映射为语义危险高亮与前景 token |
| `start` / `end` 模板 | `header?: ReactNode \| false`、`footer?: ReactNode` | 默认 `header` 展示身份摘要卡片，传 `false` 可关闭 |
| `pt` (Pass-Through) | `pt?: AccountMenuPassThrough` | 为 `root`、`trigger`、`avatar`、`identity`、`content`、`header`、`item`、`footer` 等槽位注入类名 |

## 嵌入外观切换

为保持严格的 WAI-ARIA `role="menu"` 语义（避免在菜单内部嵌套非 `menuitem` 的交互控件），可直接传入 `appearance` 属性渲染原生的 [`AppearanceSubmenu`](/docs/components/appearance-menu)，通过方向键与单选菜单项切换主题与表面风格。连续密度与缩放由独立的 [AppearanceMenu](/docs/components/appearance-menu) 面板提供。

分组的 `disabled` 会向下传递到所有命令、勾选项和子菜单。隐藏所有子项后，分组与多余的分隔线会一起隐藏。
