import { Tree } from './tree.js';
import { TreeDemo, demoNodes } from './tree-demo.js';
import { VirtualScrollerDemo } from './virtual-scroller-demo.js';
import { DatePickerDemo } from './date-picker-demo.js';
import { useId, useMemo, useState, type ComponentType } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Bold,
  Eye,
  FileCheck2,
  FilePenLine,
  FileText,
  Globe,
  Hammer,
  Italic,
  KeyRound,
  LogOut,
  Mail,
  MoreHorizontal,
  PackageCheck,
  PanelRightOpen,
  ScanEye,
  Search,
  Settings,
  ShieldCheck,
  Terminal,
  Trash2,
  Undo2,
  UserRound,
} from 'lucide-react';
import { Button } from '../primitives/button.js';
import { Badge } from '../primitives/badge.js';
import { Input } from '../primitives/input.js';
import { DashboardNavbar, DashboardPanel } from '../basic/dashboard.js';
import { Switch } from '../primitives/switch.js';
import { DiffViewer, type DiffHunk } from './diff-viewer.js';
import { LogViewer, type LogEntry } from './log-viewer.js';
import { ActivityTimeline, type ActivityTimelineEvent } from './activity-timeline.js';
import { KeyValueEditor, type KeyValueEntry } from './key-value-editor.js';
import { FormDemo } from './form-demo.js';
import { ChartDemo } from './chart-demo.js';
import { SchedulerDemo } from './scheduler-demo.js';
import { KanbanDemo } from './kanban-demo.js';
import { OrganizationChart, type OrganizationChartNode } from './organization-chart.js';
import { TerminalPrompt, type TerminalPromptEntry } from './terminal-prompt.js';
import { TerminalSessionDemo } from './terminal-session-demo.js';
import { ConfirmPopover } from './confirm-popover.js';
import { User } from './user.js';
import { AccountMenu, type AccountMenuItem } from './account-menu.js';
import { AppearanceMenu } from './appearance-menu.js';
import { Banner } from './banner.js';
import { densityPosition } from '../theme-geometry.js';
import { Theme, useRingTheme, type ThemeMode, type ThemeSurfaceStyle } from '../theme.js';
import { Toolbar, type ToolbarGroup } from './toolbar.js';
import { InlineEdit } from './inline-edit.js';
import { OverlayProvider, useOverlay } from './overlay-provider.js';
import type { CommandGroupDefinition } from '../primitives/command.js';
export { FormDemo } from './form-demo.js';
import {
  Cascader,
  ContentToc,
  DataTable,
  FileUpload,
  OrderList,
  Transfer,
  TreeSelect,
  TreeTable,
  ResizableWorkspace,
  SettingsRow,
  SettingsSection,
  Stepper,
  Timeline,
  WorkspacePane,
  type TimelineEvent,
} from './index.js';

export interface DemoRecord {
  id: string;
  name: string;
  owner: string;
  status: string;
  updated: string;
}
export const demoRecords: DemoRecord[] = [
  {
    id: 'TASK-01',
    name: '整理设计 tokens',
    owner: 'Ring',
    status: '已完成',
    updated: '2026-09-01',
  },
  { id: 'TASK-02', name: '实现导航组件', owner: 'Lin', status: '进行中', updated: '2026-09-02' },
  { id: 'TASK-03', name: '验证键盘操作', owner: 'Ring', status: '待开始', updated: '2026-09-03' },
  { id: 'TASK-04', name: '编写使用文档', owner: 'Ming', status: '进行中', updated: '2026-09-04' },
  { id: 'TASK-05', name: '检查深浅主题', owner: 'Lin', status: '已完成', updated: '2026-09-05' },
  { id: 'TASK-06', name: '完善日期范围', owner: 'Ring', status: '待开始', updated: '2026-09-06' },
  { id: 'TASK-07', name: '补充表格空态', owner: 'Ming', status: '进行中', updated: '2026-09-07' },
  { id: 'TASK-08', name: '发布本地预览', owner: 'Lin', status: '待开始', updated: '2026-09-08' },
];
export const demoColumns: ColumnDef<DemoRecord>[] = [
  {
    accessorKey: 'name',
    header: '任务',
    cell: (info) => <span className="font-medium">{String(info.getValue())}</span>,
  },
  { accessorKey: 'owner', header: '负责人' },
  {
    accessorKey: 'status',
    header: '状态',
    cell: (info) => <Badge variant="secondary">{String(info.getValue())}</Badge>,
  },
  { accessorKey: 'updated', header: '更新日期' },
];
export function DataTableDemo() {
  return (
    <DataTable
      data={demoRecords}
      columns={demoColumns}
      getRowId={(row) => row.id}
      caption="本地任务"
    />
  );
}

export const organizationDemoNodes: OrganizationChartNode[] = [
  {
    id: 'lead',
    label: 'Ring',
    description: '产品与组件系统',
    children: [
      {
        id: 'design',
        label: '界面设计',
        description: 'Graphite 视觉与交互',
        children: [
          { id: 'tokens', label: '设计令牌', description: '主题、密度与语义角色' },
          { id: 'stories', label: '组件示例', description: 'Storybook 变体与检查' },
        ],
      },
      {
        id: 'engineering',
        label: '工程实现',
        description: 'React 与桌面工作区',
        children: [
          { id: 'runtime', label: '本地运行时', description: '进程与文件集成' },
          { id: 'quality', label: '质量验证', description: '类型、交互与可访问性' },
        ],
      },
    ],
  },
];
export function OrganizationChartDemo() {
  const [selected, setSelected] = useState<string | null>('lead');
  const [collapsed, setCollapsed] = useState<string[]>([]);
  return (
    <div className="space-y-[var(--rui-content-gap)]">
      <OrganizationChart
        nodes={organizationDemoNodes}
        selectedId={selected}
        onSelectedIdChange={setSelected}
        collapsedIds={collapsed}
        onCollapsedIdsChange={setCollapsed}
        label="组件团队结构"
      />
      <p role="status" className="text-xs text-muted-foreground">
        当前节点：{selected ?? '无'} · 折叠 {collapsed.length} 项
      </p>
    </div>
  );
}

const terminalDemoEntries: TerminalPromptEntry[] = [
  {
    id: 'welcome',
    command: 'help',
    output: '本地示例：输入内容只会写入当前页面状态。',
    status: 'success',
    time: '09:41',
  },
];
export function TerminalPromptDemo() {
  const [entries, setEntries] = useState(terminalDemoEntries);
  return (
    <TerminalPrompt
      entries={entries}
      onSubmit={(command) =>
        setEntries((current) => [
          ...current,
          {
            id: `${Date.now()}`,
            command,
            output: `本地示例已记录“${command}”；没有调用 shell、进程或 PTY。`,
            status: 'success',
            time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          },
        ])
      }
      onClear={() => setEntries([])}
      label="本地示例命令"
      outputLabel="本地命令记录"
    />
  );
}

export function ConfirmPopoverDemo() {
  const [message, setMessage] = useState('尚未删除本地草稿。');
  return (
    <div className="grid justify-items-start gap-[var(--rui-content-gap-sm)]">
      <ConfirmPopover
        trigger={
          <Button type="button" variant="outline">
            <Trash2 aria-hidden="true" />
            删除草稿
          </Button>
        }
        title="删除这份草稿？"
        description="删除后无法从当前本地示例恢复。"
        destructive
        confirmLabel="删除"
        onConfirm={() => setMessage('已删除本地示例草稿。')}
      />
      {message && (
        <p role="status" className="text-xs text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  );
}

export function UserDemo() {
  const [message, setMessage] = useState('');
  return (
    <div className="grid gap-[var(--rui-content-gap-sm)]">
      <User
        name="Ring"
        description="组件系统维护者"
        fallback="R"
        status="在线"
        statusTone="success"
        statusPlacement="avatar"
        variant="muted"
        actions={[
          {
            id: 'message',
            label: '发送本地示例消息',
            icon: <Mail aria-hidden="true" />,
            onSelect: () => setMessage('已触发消息操作（本地示例）。'),
          },
          {
            id: 'more',
            label: '更多用户操作',
            icon: <MoreHorizontal aria-hidden="true" />,
            disabled: true,
            onSelect: () => undefined,
          },
        ]}
      />
      {message && (
        <p role="status" className="text-xs text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  );
}

function useDemoAppearance() {
  const theme = useRingTheme();
  const [localMode, setMode] = useState<ThemeMode>();
  const [localSurface, setSurfaceStyle] = useState<ThemeSurfaceStyle>();
  const mode = localMode ?? theme?.mode ?? 'dark';
  const surfaceStyle = localSurface ?? theme?.surfaceStyle ?? 'card';
  return { theme, mode, setMode, surfaceStyle, setSurfaceStyle };
}

export function AccountMenuDemo() {
  const [message, setMessage] = useState('');
  const { mode, setMode, surfaceStyle, setSurfaceStyle } = useDemoAppearance();
  const model: AccountMenuItem[] = [
    {
      key: 'account',
      label: '账号',
      items: [
        {
          key: 'profile',
          label: '个人资料',
          icon: <UserRound aria-hidden="true" />,
          command: () => setMessage('已打开个人资料（本地示例）。'),
        },
        {
          key: 'security',
          label: '安全与密钥',
          icon: <KeyRound aria-hidden="true" />,
          badge: '2',
          command: () => setMessage('已查看安全与密钥（本地示例）。'),
        },
        {
          key: 'settings',
          label: '工作区设置',
          icon: <Settings aria-hidden="true" />,
          shortcut: '⌘,',
          command: () => setMessage('已打开工作区设置（本地示例）。'),
        },
      ],
    },
    { key: 'sep-1', separator: true },
    {
      key: 'sign-out',
      label: '退出登录',
      icon: <LogOut aria-hidden="true" />,
      severity: 'danger',
      command: () => setMessage('已触发退出登录（本地示例）。'),
    },
  ];
  return (
    <div className="grid w-[var(--rui-container-2xs)] max-w-full gap-[var(--rui-content-gap-sm)]">
      <Theme mode={mode} surfaceStyle={surfaceStyle}>
        <AccountMenu
          user={{
            name: '林明',
            subtitle: 'lin.ming@ringkits.dev',
            badge: '管理员',
            status: 'online',
          }}
          model={model}
          appearance={{
            mode,
            onModeChange: setMode,
            surfaceStyle,
            onSurfaceStyleChange: setSurfaceStyle,
          }}
        />
      </Theme>
      {message && (
        <p role="status" className="text-xs text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  );
}

export function AppearanceMenuDemo() {
  const { theme, mode, setMode, surfaceStyle, setSurfaceStyle } = useDemoAppearance();
  const [localDensity, setDensity] = useState<number>();
  const density = localDensity ?? densityPosition(theme?.density ?? 'compact');
  return (
    <Theme mode={mode} surfaceStyle={surfaceStyle} density={density}>
      <div className="flex items-center gap-[var(--rui-content-gap-sm)]">
        <AppearanceMenu
          mode={mode}
          onModeChange={setMode}
          surfaceStyle={surfaceStyle}
          onSurfaceStyleChange={setSurfaceStyle}
          density={density}
          onDensityChange={setDensity}
          sections={['mode', 'surface', 'density']}
          triggerVariant="outline"
          showReset
        />
        <span role="status" className="sr-only">
          {mode} · {surfaceStyle} · {density}
        </span>
      </div>
    </Theme>
  );
}

export function BannerDemo() {
  const [message, setMessage] = useState('本地通知尚未处理。');
  return (
    <div className="grid gap-[var(--rui-content-gap-sm)]">
      <Banner
        title="组件索引可以更新"
        description="这是本地示例，不会请求远端服务。"
        tone="info"
        action={{ label: '查看', onSelect: () => setMessage('已触发查看操作（本地示例）。') }}
        onDismiss={() => setMessage('已关闭本地通知。')}
      />
      {message && (
        <p role="status" className="text-xs text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  );
}

export function ToolbarDemo() {
  const [bold, setBold] = useState(true);
  const [message, setMessage] = useState('');
  const [italic, setItalic] = useState(false);
  const groups: ToolbarGroup[] = [
    {
      id: 'history',
      label: '历史',
      items: [
        {
          id: 'undo',
          label: '撤销',
          icon: <Undo2 aria-hidden="true" />,
          shortcut: 'Control+Z',
          onSelect: () => setMessage('已触发撤销（本地示例）。'),
        },
      ],
    },
    {
      id: 'format',
      label: '格式',
      items: [
        {
          id: 'bold',
          label: '加粗',
          icon: <Bold aria-hidden="true" />,
          kind: 'toggle',
          pressed: bold,
          onPressedChange: setBold,
        },
        {
          id: 'italic',
          label: '斜体',
          icon: <Italic aria-hidden="true" />,
          kind: 'toggle',
          pressed: italic,
          onPressedChange: setItalic,
        },
      ],
    },
    {
      id: 'view',
      label: '视图',
      items: [
        {
          id: 'preview',
          label: '预览',
          icon: <Eye aria-hidden="true" />,
          overflow: 'always',
          onSelect: () => setMessage('已打开本地预览。'),
        },
        {
          id: 'inspector',
          label: '检查器',
          icon: <PanelRightOpen aria-hidden="true" />,
          overflow: 'always',
          onSelect: () => setMessage('已打开本地检查器。'),
        },
      ],
    },
  ];
  return (
    <div className="grid gap-[var(--rui-content-gap-sm)]">
      <Toolbar
        label="编辑操作"
        groups={groups}
        overflow="menu"
        maxVisibleItems={3}
        onItemSelect={(item) =>
          item.kind === 'toggle' &&
          setMessage(`${String(item.label)}：${item.pressed ? '关闭' : '打开'}`)
        }
      />
      {message && (
        <p role="status" className="text-xs text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  );
}

export function InlineEditDemo() {
  const [value, setValue] = useState('Graphite 工作区');
  return (
    <div className="grid gap-[var(--rui-content-gap-sm)]">
      <InlineEdit
        label="工作区名称"
        value={value}
        onValueChange={(next) => setValue(String(next))}
        required
        validate={(next) => (String(next).length < 2 ? '名称至少需要 2 个字符' : undefined)}
      />
      <p role="status" className="text-xs text-muted-foreground">
        当前名称：{value}
      </p>
    </div>
  );
}

function OverlayProviderDemoLauncher() {
  const overlay = useOverlay();
  const [status, setStatus] = useState('尚未打开浮层');
  async function open() {
    const handle = overlay.open<boolean>({
      title: '应用本地设置？',
      description: '这个示例只更新下方状态，不会写入外部服务。',
      content: '命令式入口与声明式 Dialog、Drawer、AlertDialog 使用同一套基础组件。',
      confirmLabel: '应用',
      confirmValue: true,
    });
    const outcome = await handle.result;
    setStatus(outcome.status === 'closed' ? '已应用本地设置' : `已关闭：${outcome.reason}`);
  }
  return (
    <div className="grid justify-items-start gap-[var(--rui-content-gap-sm)]">
      <Button type="button" variant="outline" onClick={open}>
        打开设置浮层
      </Button>
      <p role="status" className="text-xs text-muted-foreground">
        {status}
      </p>
    </div>
  );
}

export function OverlayProviderDemo() {
  return (
    <OverlayProvider>
      <OverlayProviderDemoLauncher />
    </OverlayProvider>
  );
}

export function TreeSelectDemo() {
  const [value, setValue] = useState<string | undefined>('button');
  return (
    <div className="space-y-[var(--rui-content-gap)]">
      <TreeSelect
        nodes={demoNodes}
        value={value}
        onValueChange={setValue}
        defaultExpanded={['src', 'components']}
        label="入口文件"
        description="从当前项目树中选择一个节点。"
      />
      <p role="status" className="text-xs text-muted-foreground">
        当前节点：{value || '未选择'}
      </p>
    </div>
  );
}

export const cascaderOptions = [
  {
    id: 'frontend',
    label: '前端',
    description: '浏览器与桌面界面',
    children: [
      {
        id: 'react',
        label: 'React',
        children: [
          { id: 'component-library', label: '组件库' },
          { id: 'desktop-app', label: '桌面应用' },
        ],
      },
      {
        id: 'vue',
        label: 'Vue',
        children: [
          { id: 'admin-console', label: '管理后台' },
          { id: 'documentation', label: '文档站' },
        ],
      },
    ],
  },
  {
    id: 'backend',
    label: '后端',
    children: [
      { id: 'node', label: 'Node.js', children: [{ id: 'api-service', label: 'API 服务' }] },
      {
        id: 'rust',
        label: 'Rust',
        disabled: true,
        children: [{ id: 'native-service', label: '原生服务' }],
      },
    ],
  },
];

export function CascaderDemo() {
  const [value, setValue] = useState<string[] | undefined>([
    'frontend',
    'react',
    'component-library',
  ]);
  return (
    <div className="space-y-[var(--rui-content-gap)]">
      <Cascader
        options={cascaderOptions}
        value={value}
        onValueChange={setValue}
        label="工程类型"
        description="按技术栈逐级选择目标工程。"
      />
      <p role="status" className="text-xs text-muted-foreground">
        当前路径：{value?.join(' / ') || '未选择'}
      </p>
    </div>
  );
}

export interface TreeTableDemoData {
  name: string;
  kind: string;
  status: '就绪' | '变更' | '忽略';
}
export const treeTableNodes = [
  {
    id: 'src',
    data: { name: 'src', kind: '目录', status: '变更' as const },
    children: [
      {
        id: 'components',
        data: { name: 'components', kind: '目录', status: '变更' as const },
        children: [
          { id: 'button', data: { name: 'button.tsx', kind: 'React', status: '就绪' as const } },
          { id: 'input', data: { name: 'input.tsx', kind: 'React', status: '变更' as const } },
        ],
      },
      { id: 'app', data: { name: 'App.tsx', kind: 'React', status: '就绪' as const } },
    ],
  },
  {
    id: 'docs',
    data: { name: 'docs', kind: '目录', status: '就绪' as const },
    children: [
      { id: 'readme', data: { name: 'README.md', kind: 'Markdown', status: '就绪' as const } },
      {
        id: 'archive',
        data: { name: 'archive.md', kind: 'Markdown', status: '忽略' as const },
        disabled: true,
      },
    ],
  },
];
export const treeTableColumns = [
  { id: 'name', header: '名称', cell: (node: { data: TreeTableDemoData }) => node.data.name },
  { id: 'kind', header: '类型', cell: (node: { data: TreeTableDemoData }) => node.data.kind },
  {
    id: 'status',
    header: '状态',
    cell: (node: { data: TreeTableDemoData }) => (
      <Badge variant="secondary">{node.data.status}</Badge>
    ),
  },
];

export function TreeTableDemo() {
  const [checked, setChecked] = useState(['button']);
  return (
    <TreeTable
      nodes={treeTableNodes}
      columns={treeTableColumns}
      selectionMode="checkbox"
      checked={checked}
      onCheckedChange={setChecked}
      defaultExpanded={['src', 'components']}
      caption="项目文件"
    />
  );
}

export const transferItems = [
  {
    value: 'read',
    icon: <FileText />,
    label: '读取文件',
    description: '查看工作区内容',
    group: '文件',
  },
  {
    value: 'write',
    icon: <FilePenLine />,
    label: '写入文件',
    description: '修改工作区内容',
    group: '文件',
  },
  {
    value: 'terminal',
    icon: <Terminal />,
    label: '运行终端',
    description: '执行本地命令',
    group: '工具',
  },
  {
    value: 'browser',
    icon: <Globe />,
    label: '使用浏览器',
    description: '打开本地预览',
    group: '工具',
  },
  {
    value: 'admin',
    icon: <ShieldCheck />,
    label: '管理策略',
    description: '由宿主锁定',
    group: '系统',
    disabled: true,
  },
];

export function TransferDemo() {
  const [value, setValue] = useState(['read']);
  return (
    <Transfer
      items={transferItems}
      value={value}
      onValueChange={setValue}
      sourceLabel="可用权限"
      targetLabel="已授予权限"
    />
  );
}

export const orderListItems = [
  { id: 'context', label: '读取上下文', description: '收集当前工作区文件' },
  { id: 'plan', label: '生成计划', description: '拆分可执行步骤' },
  { id: 'approval', label: '等待批准', description: '锁定的流程边界', disabled: true },
  { id: 'execute', label: '执行变更', description: '修改并验证代码' },
  { id: 'report', label: '汇报结果', description: '记录验证证据' },
];

export function OrderListDemo() {
  const [order, setOrder] = useState(orderListItems.map((item) => item.id));
  return (
    <OrderList
      items={orderListItems}
      order={order}
      onOrderChange={setOrder}
      defaultSelected={['plan']}
      label="任务顺序"
    />
  );
}

export function FileUploadDemo() {
  return <FileUpload accept=".txt,.md,.json" maxSize={1024 * 1024} maxFiles={3} />;
}

export const demoEvents: TimelineEvent[] = [
  {
    id: '1',
    title: '工作区已创建',
    description: '加载本地示例数据。',
    time: '09:30',
    dateTime: '2026-09-06T09:30:00+08:00',
    status: 'complete',
  },
  {
    id: '2',
    title: '组件检查完成',
    description: '按钮、输入和菜单的类型检查通过。',
    time: '09:34',
    status: 'complete',
  },
  {
    id: '3',
    title: '交互验证',
    description: '演示进行中状态，不会发起外部请求。',
    time: '09:36',
    status: 'current',
  },
  { id: '4', title: '等待人工确认', description: '确认后再进入发布步骤。', status: 'pending' },
];
export function TimelineDemo() {
  return <Timeline events={demoEvents} />;
}

const demoSteps = [
  { id: 'details', title: '填写信息', description: '确认工作区名称' },
  { id: 'preferences', title: '选择偏好', description: '调整本地设置' },
  { id: 'review', title: '确认配置', description: '完成示例流程' },
];
export function StepperDemo() {
  const [current, setCurrent] = useState('details');
  const [name, setName] = useState('我的工作区');
  const [notifications, setNotifications] = useState(true);
  const [complete, setComplete] = useState(false);
  const active = demoSteps.findIndex((step) => step.id === current);
  const id = useId();
  return (
    <div className="space-y-[var(--rui-content-gap)]">
      <Stepper
        steps={demoSteps.map((step, index) => ({ ...step, disabled: index > 0 && !name.trim() }))}
        value={current}
        onValueChange={(value) => {
          setCurrent(value);
          setComplete(false);
        }}
      />
      <div className="min-h-28 rounded-lg border border-border p-[var(--rui-content-padding)]">
        {current === 'details' ? (
          <label htmlFor={id} className="space-y-2 text-sm">
            工作区名称
            <Input
              id={id}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="输入名称"
            />
          </label>
        ) : current === 'preferences' ? (
          <SettingsRow label="本地通知" description="仅切换此示例中的偏好">
            <Switch
              aria-label="本地通知"
              checked={notifications}
              onCheckedChange={setNotifications}
            />
          </SettingsRow>
        ) : (
          <p className="text-sm leading-relaxed">
            名称：{name}
            <br />
            本地通知：{notifications ? '开启' : '关闭'}
          </p>
        )}
      </div>
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="outline"
          disabled={active === 0}
          onClick={() => {
            setCurrent(demoSteps[active - 1].id);
            setComplete(false);
          }}
        >
          上一步
        </Button>
        {active < demoSteps.length - 1 ? (
          <Button disabled={!name.trim()} onClick={() => setCurrent(demoSteps[active + 1].id)}>
            下一步
          </Button>
        ) : (
          <Button disabled={complete} onClick={() => setComplete(true)}>
            {complete ? '已完成' : '完成配置'}
          </Button>
        )}
      </div>
      {complete && (
        <p role="status" className="text-sm text-muted-foreground">
          本地配置已确认。
        </p>
      )}
    </div>
  );
}

export function SettingsSectionDemo() {
  const [enabled, setEnabled] = useState(true);
  const [name, setName] = useState('Graphite');
  const [saved, setSaved] = useState(false);
  return (
    <div className="space-y-[var(--rui-content-gap)]">
      <SettingsSection
        title="工作区偏好"
        description="所有修改仅影响此示例。"
        actions={
          <Button size="sm" disabled={!name.trim() || saved} onClick={() => setSaved(true)}>
            <span className="inline-grid">
              <span aria-hidden="true" className="invisible col-start-1 row-start-1">
                保存设置
              </span>
              <span className="col-start-1 row-start-1">{saved ? '已保存' : '保存设置'}</span>
            </span>
          </Button>
        }
      >
        <SettingsRow label="工作区名称" description="显示在侧边栏和最近列表中">
          <Input
            aria-label="工作区名称"
            className="w-44"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setSaved(false);
            }}
          />
        </SettingsRow>
        <SettingsRow label="桌面提醒" description="在任务完成时显示提醒">
          <Switch
            aria-label="桌面提醒"
            checked={enabled}
            onCheckedChange={(value) => {
              setEnabled(value);
              setSaved(false);
            }}
          />
        </SettingsRow>
        <SettingsRow label="云端同步" description="本地原型没有外部服务">
          <Switch aria-label="云端同步" checked={false} disabled />
        </SettingsRow>
      </SettingsSection>
      <p role="status" className="min-h-[var(--rui-line-interface)] text-xs text-muted-foreground">
        {saved ? '偏好已保存在此示例中。' : ''}
      </p>
    </div>
  );
}

export function WorkspaceDemo({ thumbnail = false }: { thumbnail?: boolean } = {}) {
  const [selected, setSelected] = useState('button');
  const [sizes, setSizes] = useState({ primary: 36, secondary: 64 });
  return (
    <DashboardPanel
      className={`flex-none rounded-lg border border-border ${thumbnail ? 'h-[var(--rui-container-2xs)]' : 'h-[var(--rui-container-lg)]'}`}
      scroll={false}
      header={<DashboardNavbar title="本地工作区" toggle={false} />}
      footer={
        thumbnail
          ? undefined
          : `拖动分隔线或聚焦后使用方向键调整 · 主面板 ${Math.round(sizes.primary)}%`
      }
    >
      <ResizableWorkspace
        orientation={thumbnail ? 'horizontal' : 'auto'}
        defaultPrimaryPercent={thumbnail ? 40 : 36}
        primaryLabel="文件目录"
        secondaryLabel="文件预览"
        onSizesChange={setSizes}
        primary={
          <WorkspacePane title="文件目录" className="h-full">
            <Tree
              mode="disclosure"
              nodes={demoNodes}
              defaultExpanded={['src', 'components']}
              value={selected}
              onValueChange={setSelected}
            />
          </WorkspacePane>
        }
        secondary={
          <WorkspacePane title="文件预览" className="h-full">
            <div className="space-y-[var(--rui-content-gap-sm)] p-[var(--rui-content-padding)]">
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 className="text-sm font-medium">{selected}</h3>
              </div>
              <pre className="overflow-auto rounded-lg bg-muted/40 p-[var(--rui-content-padding)] text-xs leading-relaxed">
                <code>{`// ${selected}\nexport const example = {\n  local: true,\n  theme: 'graphite',\n};`}</code>
              </pre>
            </div>
          </WorkspacePane>
        }
      />
    </DashboardPanel>
  );
}

export const demoContentSections = [
  { id: 'overview', title: '概览', content: <p>文档目录与正文共享一个受控当前位置。</p> },
  {
    id: 'usage',
    title: '使用方式',
    content: <p>选择目录项目会滚动正文；阅读正文也会更新目录。</p>,
    children: [
      {
        id: 'keyboard',
        title: '键盘操作',
        content: <p>目录沿用 Tree 的方向键、Home、End 与 Enter。</p>,
      },
    ],
  },
  {
    id: 'boundary',
    title: '宿主边界',
    content: <p>路由、Markdown 解析和远程内容仍由宿主提供。</p>,
  },
];
export function ContentTocDemo({ thumbnail = false }: { thumbnail?: boolean } = {}) {
  const [current, setCurrent] = useState('overview');
  return (
    <ContentToc
      className={thumbnail ? 'h-[var(--rui-container-2xs)]' : 'h-[var(--rui-container-lg)]'}
      sections={thumbnail ? demoContentSections.slice(0, 2) : demoContentSections}
      value={current}
      onValueChange={setCurrent}
      title="组件指南"
      contentTitle="设计语言"
    />
  );
}

export const demoDiffHunks: DiffHunk[] = [
  {
    id: 'workspace-options',
    header: '@@ -1,4 +1,4 @@',
    rows: [
      {
        id: 'open',
        kind: 'context',
        before: { lineNumber: 1, text: 'export const workspace = {' },
        after: { lineNumber: 1, text: 'export const workspace = {' },
      },
      {
        id: 'density',
        kind: 'change',
        before: { lineNumber: 2, text: '  density: "comfortable",' },
        after: { lineNumber: 2, text: '  density: "compact",' },
      },
      { id: 'remove', kind: 'change', before: { lineNumber: 3, text: '  legacyToolbar: true,' } },
      { id: 'add', kind: 'change', after: { lineNumber: 3, text: '  readableContent: true,' } },
      {
        id: 'close',
        kind: 'context',
        before: { lineNumber: 4, text: '};' },
        after: { lineNumber: 4, text: '};' },
      },
    ],
  },
];

export function DiffViewerDemo() {
  return <DiffViewer filename="workspace.ts" hunks={demoDiffHunks} />;
}

export const demoLogEntries: LogEntry[] = [
  ...Array.from(
    { length: 24 },
    (_, index): LogEntry => ({
      id: `event-${index}`,
      level: index % 3 === 0 ? 'debug' : 'info',
      time: `09:${String(index).padStart(2, '0')}`,
      source: 'local-preview',
      message: `本地记录 ${index + 1}：已读取组件示例。`,
    }),
  ),
  {
    id: 'auth-error',
    level: 'error',
    time: '09:25',
    source: 'configuration',
    message: '认证失败：本地示例尚未配置服务。',
  },
];

export function LogViewerDemo() {
  const [entries, setEntries] = useState(demoLogEntries);
  const [serial, setSerial] = useState(1);
  return (
    <div className="space-y-[var(--rui-content-gap)]">
      <LogViewer entries={entries} onClear={() => setEntries([])} viewportClassName="h-56" />
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          setEntries((current) => [
            ...current,
            {
              id: `added-${serial}`,
              level: 'warning',
              time: '09:30',
              message: `新增本地日志 ${serial}`,
            },
          ]);
          setSerial((current) => current + 1);
        }}
      >
        添加示例日志
      </Button>
      <p className="text-xs text-muted-foreground">日志由本地数组提供，不执行终端命令。</p>
    </div>
  );
}

export function KeyValueEditorDemo() {
  const [entries, setEntries] = useState<KeyValueEntry[]>([
    { id: 'workspace', key: 'WORKSPACE', value: 'Graphite' },
    { id: 'example', key: 'DEMO_SECRET', value: 'local-example-only', secret: true },
  ]);
  const [receipt, setReceipt] = useState('');
  return (
    <div className="space-y-[var(--rui-content-gap)]">
      <KeyValueEditor
        value={entries}
        onValueChange={(next) => {
          setEntries(next);
          setReceipt('');
        }}
        onSubmit={(next) => setReceipt(`已应用 ${next.length} 项本地配置`)}
        requireValues
        maxRows={6}
      />
      <p role="status" className="text-xs text-muted-foreground">
        {receipt || '配置仅保存在当前示例内存中。敏感值遮罩只影响显示。'}
      </p>
    </div>
  );
}

export interface ComplexCatalogEntry {
  id: string;
  name: string;
  description: string;
  component: ComponentType | { module: string; exportName: string };
}
const activityLanes = [
  { id: 'build', label: '构建', icon: <Hammer className="size-3" /> },
  { id: 'typecheck', label: '类型检查', icon: <FileCheck2 className="size-3" /> },
  { id: 'visual', label: '视觉比对', icon: <ScanEye className="size-3" /> },
  { id: 'package', label: '打包归档', icon: <PackageCheck className="size-3" /> },
];
const activityEvents: ActivityTimelineEvent[] = [
  { id: 'index', lane: 'build', label: '读取索引', start: 0, end: 1600, tone: 'info' },
  { id: 'compile', lane: 'build', label: '编译组件', start: 1800, end: 5800, tone: 'success' },
  { id: 'types', lane: 'typecheck', label: '类型检查', start: 1400, end: 3900, tone: 'success' },
  { id: 'visual', lane: 'visual', label: '截图比对', start: 3100, end: 6900, tone: 'warning' },
  { id: 'archive', lane: 'package', label: '生成归档', start: 6900, end: 9400, tone: 'success' },
];

export function ActivityTimelineDemo() {
  return (
    <ActivityTimeline
      label="本地构建轨迹"
      lanes={activityLanes}
      events={activityEvents}
      range={{ start: 0, end: 10000 }}
      defaultValue="compile"
    />
  );
}

export const complexCatalog: ComplexCatalogEntry[] = [
  {
    id: 'date-picker',
    name: 'DatePicker 日期选择',
    description: '选择日期、时间和区间，或内联显示日历。',
    component: DatePickerDemo,
  },
  {
    id: 'activity-timeline',
    name: 'ActivityTimeline 活动时间线',
    description: '在同一时间尺度上查看各通道的事件、时长和重叠活动。',
    component: ActivityTimelineDemo,
  },
  {
    id: 'kanban',
    name: 'Kanban 看板',
    description: '任务卡片、跨列移动与受控保存',
    component: KanbanDemo,
  },
  {
    id: 'scheduler',
    name: 'Scheduler 排程',
    description: '日周月排程、受控编辑和保存恢复',
    component: SchedulerDemo,
  },
  {
    id: 'chart',
    name: 'Chart 图表',
    description: '趋势、对比与占比，键盘访问及替代数据表',
    component: ChartDemo,
  },
  {
    id: 'overlay-provider',
    name: 'OverlayProvider 命令式浮层',
    description: 'Dialog、Drawer 与 AlertDialog 的命令式打开、结果、关闭、并发栈和卸载收口。',
    component: OverlayProviderDemo,
  },
  {
    id: 'inline-edit',
    name: 'InlineEdit 行内编辑',
    description: '显示与编辑槽、草稿提交取消、异步错误、只读和焦点恢复。',
    component: InlineEditDemo,
  },
  {
    id: 'toolbar',
    name: 'Toolbar 工具栏',
    description: '操作分组、切换状态、可达溢出菜单与方向键漫游焦点。',
    component: ToolbarDemo,
  },
  {
    id: 'banner',
    name: 'Banner 通知条',
    description: '信息、动作、关闭、长内容和可控 live region 的紧凑通知。',
    component: BannerDemo,
  },
  {
    id: 'user',
    name: 'User 用户',
    description: '头像、主辅文字、状态和独立宿主操作的紧凑组合。',
    component: UserDemo,
  },
  {
    id: 'account-menu',
    name: 'AccountMenu 账号菜单',
    description: '从侧栏或顶栏打开账号操作，侧栏折叠时只显示头像。',
    component: AccountMenuDemo,
  },
  {
    id: 'appearance-menu',
    name: 'AppearanceMenu 外观菜单',
    description: '切换明暗与表面风格，按需调节密度和缩放。',
    component: AppearanceMenuDemo,
  },
  {
    id: 'confirm-popover',
    name: 'ConfirmPopover 锚点确认',
    description: '贴近触发器的确认、取消、异步进度、错误与焦点恢复。',
    component: ConfirmPopoverDemo,
  },
  {
    id: 'form',
    name: 'Form 表单管理',
    description: 'Schema、跨字段与异步校验、提交重置、嵌套字段和数组。',
    component: FormDemo,
  },
  {
    id: 'virtual-scroller',
    name: 'VirtualScroller 虚拟滚动',
    description: '按视口渲染长列表与网格。',
    component: VirtualScrollerDemo,
  },
  {
    id: 'tree',
    name: 'Tree 树',
    description: '折叠、选择、勾选、按需加载与拖动节点。',
    component: TreeDemo,
  },
  {
    id: 'tree-select',
    name: 'TreeSelect 树选择',
    description: '弹层树搜索、单选/复选、级联半选、懒加载与焦点恢复。',
    component: TreeSelectDemo,
  },
  {
    id: 'cascader',
    name: 'Cascader 级联选择',
    description: '任意层级的路径选择、叶节点边界、懒加载和方向键导航。',
    component: CascaderDemo,
  },
  {
    id: 'tree-table',
    name: 'TreeTable 树表格',
    description: '层级表格、筛选、列视图、根分页、lazy 子节点与稳定选择。',
    component: TreeTableDemo,
  },
  {
    id: 'transfer',
    name: 'Transfer 穿梭选择',
    description: '双侧搜索、选择与批量转移，保持稳定值和目标顺序。',
    component: TransferDemo,
  },
  {
    id: 'order-list',
    name: 'OrderList 排序列表',
    description: '受控顺序、批量移动、键盘等价操作与拖放边界。',
    component: OrderListDemo,
  },
  {
    id: 'organization-chart',
    name: 'OrganizationChart 组织结构图',
    description: '层级关系布局、受控折叠选择、模板与树键盘导航。',
    component: OrganizationChartDemo,
  },
  {
    id: 'terminal',
    name: 'Terminal 终端',
    description:
      '基于 @xterm/xterm（WebGL 加速、Unicode11 宽字符与链接识别）的终端视图与宿主命令交互。',
    component: TerminalSessionDemo,
  },
  {
    id: 'rich-text-editor',
    name: 'RichTextEditor 富文本编辑',
    description:
      'Tiptap schema 文档模型，支持受控多格式内容、块操作、图片上传、宿主补全审阅、任务列表、建议、链接与历史。',
    component: { module: './rich-text-editor-demo.js', exportName: 'RichTextEditorDemo' },
  },
  {
    id: 'data-table',
    name: 'DataTable 数据表格',
    description: '真实排序、跨页选中、筛选与分页，使用稳定行 ID。',
    component: DataTableDemo,
  },
  {
    id: 'file-upload',
    name: 'FileUpload 文件上传',
    description: '本地校验、受控上传生命周期，以及会释放资源的图片缩略图和文件回退。',
    component: FileUploadDemo,
  },
  {
    id: 'timeline',
    name: 'Timeline 时间线',
    description: '按时间呈现完成、进行、失败和等待状态。',
    component: TimelineDemo,
  },
  {
    id: 'stepper',
    name: 'Stepper 分步流程',
    description: '可导航步骤、必填门槛与本地确认流程。',
    component: StepperDemo,
  },
  {
    id: 'settings-section',
    name: 'SettingsSection 设置分组',
    description: '标题、说明、行布局与真实受控表单。',
    component: SettingsSectionDemo,
  },
  {
    id: 'workspace',
    name: 'Workspace 工作区布局',
    description: '应用外壳、基础分栏、响应式三槽预设与版本化视图持久化。',
    component: WorkspaceDemo,
  },
  {
    id: 'content-toc',
    name: 'ContentToc 文档目录',
    description: '目录与阅读位置联动、受控路由、窄布局、长标题和空章节。',
    component: ContentTocDemo,
  },
  {
    id: 'diff-viewer',
    name: 'DiffViewer 差异查看',
    description: '显式结构化行与宿主配对，统一/并排切换与长行处理。',
    component: DiffViewerDemo,
  },
  {
    id: 'log-viewer',
    name: 'LogViewer 日志查看',
    description: '动态虚拟日志、查询、稳定增量加载、暂停跟随与受控视图偏好。',
    component: LogViewerDemo,
  },
  {
    id: 'key-value-editor',
    name: 'KeyValueEditor 键值编辑',
    description: '稳定 ID 的受控草稿，支持富类型值、嵌套路径、逐项状态、校验、遮罩与提交。',
    component: KeyValueEditorDemo,
  },
];
