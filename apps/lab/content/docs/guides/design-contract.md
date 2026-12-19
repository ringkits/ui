# 设计契约

写页面时优先围绕用户要完成的任务选组件：组件库负责交互细节、键盘焦点与表面层次，业务代码只需传入状态和文案。

## 常见页面结构

无论搭建原型还是正式功能，以下几类页面请直接采用推荐骨架：

| 页面类型 | 推荐结构 | 参考文档 |
| --- | --- | --- |
| 带侧栏的工作台 | `DashboardGroup` → `DashboardSidebar` + `DashboardPanel` → `WorkspaceLayout` | [工作台布局](/docs/layouts/dashboard) |
| 列表 + 右侧详情 | 同上，主区放列表或表格，右侧检查区放选中记录，窄屏自动切页签 | [工作台布局](/docs/layouts/dashboard) |
| 设置与偏好页 | `Page` → `Page.Header` + `Page.Content` → `SettingsSection` → `SettingsRow` | [设置页布局](/docs/layouts/settings) |
| 独立页面正文 | `Page inset` → `Page.Header` + `Page.Content` → `Panel` 或 `Grid` | [页面组合](/docs/composition) |
| 需要校验的表单 | `Form` + `FormField`（校验场景）或 `FieldGroup` + `Field`（本地筛选） | 本文「表单组合」 |
| 文档与代码块 | `MarkdownContent`、`CodeBlock`、`ContentToc` | 本文「内容展示」 |

## 按需求挑选组件

基础原语从 `@ringkits/ui/basic` 导入，工作台与数据重组件从 `@ringkits/ui/complex` 导入，富文本展示从 `@ringkits/ui/content` 导入：

| 场景需求 | 推荐组件 | 使用要点 |
| --- | --- | --- |
| 工作台全局外壳 | DashboardGroup、DashboardSidebar、DashboardPanel | 管理全屏高度、响应式侧栏与滚动区域 |
| 整页容器 | Page、Page.Header、Page.Content | 统一管理页面四周边界与头尾留白 |
| 局部标题栏 | PageHeader | 容器自身已有内边距时直接放标题与操作区 |
| 页面切页 | Tabs、TabsList、TabsTrigger、TabsContent | 用 `line` 变体做页内分页导航，长标签页自带横滚 |
| 纵向 / 横向流 | Stack、Inline、Grid | 控制元素间隔、基线对齐与自适应多列折叠 |
| 内容区块 | Panel、Panel.Header、Panel.Content、Panel.Footer | 区块级容器；放表格或列表时加 `flush` |
| 独立挂件 | Card 及 Header / Content / Footer | 适合独立移动的网格卡片，不要把普通列表行包成 Card |
| 文本与标题 | Text、Heading | 区分视觉字号与语义层级，禁止手动拼零散字体类 |
| 局部筛选控件组 | FieldGroup、Field、FieldLabel | 绑定 `htmlFor` 并统一提示与错误文字间距 |
| 提交校验表单 | Form、FormField、FormError、`useForm` | 集中处理表单校验、异步提交与错误汇总 |
| 基础输入控件 | Input、Textarea、SelectInput、NumberField | 默认等高，无需在页面写高度覆盖样式 |
| 条目列表 | ItemGroup、Item、ItemContent、ItemActions | 根据文本高度自适应撑开，保留完整内容 |
| 数据表格 | DataTable | 支持基础表头表体、筛选排序与虚拟滚动 |
| 空状态 | Empty | 直接放进无边距的 `Panel flush` 中展示 |
| 全局命令检索 | Command | 在弹窗或面板里快速过滤页面与指令 |
| 阅读文档 | MarkdownContent、CodeBlock、ContentToc | 共用统一阅读排版和等宽代码高亮 |
| 对话与气泡 | Dialog、AlertDialog、Drawer、Popover、Tooltip | 自动继承最近外层的主题与密度设置 |

## Panel 与 Card 的取舍

| 选择 | 适用判断 |
| --- | --- |
| `Panel` | 页面中的有标题分区：筛选条、图表、一组设置或数据表区块 |
| `Panel flush` | 正文直接就是表格、`ItemGroup`、列表或 `Empty` 的区块 |
| `Card` | 网格里可独立平铺或拖拽的小型看板卡片、摘要预览卡 |
| 无需容器 | 单条记录、消息、普通表单项或单独数字指标 |

请勿把 `Panel` 嵌套进另一个 `Panel`，也不要把 `Card` 套进 `Card`。如果已经处在带有标题栏的 `WorkspacePane` 内，直接用 `Stack inset` 放内容即可。

## 文字层级角色

页面内保持统一的文字角色，不要手工拼写零散的字号与字重类：

| 用途 | 写法 | 说明 |
| --- | --- | --- |
| 页面主标题 | `PageHeader title` 或 `Heading level={1} size="page"` | 每页只出现一次；外层工作区已有标题时可省去 |
| 分区标题 | `Panel.Header title` 或 `Heading size="section"` | 面板与分组区域标题 |
| 列表与条目名称 | `Heading level={3} size="item"` | 条目标题、卡片小标题 |
| 普通正文 | `Text`（默认 `body`） | 段落、说明、正文消息 |
| 控件旁标签 | `Text variant="interface"` | 与控件并排的简短文字 |
| 次要元信息 | `Text variant="caption" tone="muted"` | 时间、数量统计、次要提示 |
| 长文阅读 | `Text variant="reading"` | 指南文章与文档正文 |
| 弱化说明文字 | 在 `Text` 上设置 `tone="muted"` | 让组件统一管理次级文本色彩 |

## 间距与内边距归属

每个方向的留白只由一个组件负责，避免内距层层叠加：

- 页面或面板直接放内容时，由 `Stack inset` 或 `Page inset` 负责最外层边距。
- 带内距的 `Panel.Content`（默认）已拥有边距，内部不要再包一层 `Panel.Content` 或 `Stack inset`（组件运行时与 `@ringkits/ui/eslint` 均会自动拦截重复内距）。
- 表格、列表和 `Empty` 已管理内部留白，请为包裹它们的 `Panel` 或 `Panel.Content` 加上 `flush`。
- 放入带边框 `Panel` 或 `Card` 中的 `SettingsSection` 未显式传 `variant` 时，自动切换为 `plain`，避免双层边框。
- 同组相近元素使用 `Stack gap="small"`，不同大分区之间使用 `Stack gap="section"`。

## 表单组合

- **提交校验表单：** 使用 `Form` + `FormField` + `FormError`，提交失败或使用中文输入法组字时保持输入草稿不丢失。
- **列表顶部筛选行：** 将若干 `Field` 与提交按钮放入同一个 `Inline align="end"`，按钮与输入框自动底部对齐。
- **操作区：** 确认、重置操作用一组 `Inline` 放在表单底部，保持按钮默认高度即可。

## 主题接入示例

```tsx
import { RingThemeProvider, type ThemeTokenOverrides } from '@ringkits/ui/basic';

export const appTheme = {
  semantic: { 'radius-surface': 'var(--rui-radius-lg)' },
  components: { button: { radius: 'var(--rui-radius-md)' } },
} satisfies ThemeTokenOverrides;

export function Root({ children }: { children: React.ReactNode }) {
  return (
    <RingThemeProvider root mode="system" colors={{ primary: 'blue' }} tokens={appTheme}>
      {children}
    </RingThemeProvider>
  );
}
```
