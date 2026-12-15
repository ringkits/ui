# Button

执行命令或前往另一个地址。内容切换交给 [Tabs](tabs.md)，独立开关用 [Switch](switch.md)。

## 使用

```tsx
import { Button } from '@ringkits/ui/basic';

<Button>保存</Button>
<Button variant="outline">取消</Button>
<Button variant="ghost" disabled>归档</Button>
<Button href="/docs" variant="link">查看文档</Button>
```

按钮基于 Base UI，支持禁用、可见键盘焦点和主题颜色。可用外观为 default、accent、outline、secondary、ghost、destructive、link。

`icon` 与 `iconRight` 接收 ReactNode；图标按钮需要可访问名称。`loading` 显示进度并禁用重复操作，`aria-busy` 对辅助技术公开加载状态。表格单元格默认使用 xs 操作尺寸；显式 size 优先。

| 用途 | Ring UI | 外观 |
| --- | --- | --- |
| 执行主操作 | `variant="default"` | 实心 |
| 筛选、排序、清空 | `variant="outline"` | 用清晰的描边区分相邻操作 |
| 保存副本等次要操作 | `variant="secondary"` | 浅底配较淡的描边 |
| 低优先级操作 | `variant="ghost"` | 静止时透明，悬停和键盘聚焦有反馈 |
| 前往另一个地址 | `<Button href="…">` | 链接语义，支持在新标签页打开 |

`link` 只改变样式。带图标的命令仍然使用 Button；可用 `size="icon-sm"` 设置图标按钮尺寸。
