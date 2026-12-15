import { useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Bell,
  KeyRound,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { Badge } from '../../../../packages/ui/src/primitives/badge.js';
import { Button } from '../../../../packages/ui/src/primitives/button.js';
import {
  Theme,
  useRingTheme,
  type ThemeMode,
  type ThemeSurfaceStyle,
} from '../../../../packages/ui/src/theme.js';
import {
  AccountMenu,
  type AccountMenuItem,
  type AccountMenuPlacement,
  type AccountMenuSize,
  type AccountMenuStatus,
  type AccountMenuVariant,
} from '../../../../packages/ui/src/complex/account-menu.js';
import { AccountMenuDemo } from '../../../../packages/ui/src/complex/catalog.js';
import { booleanControl, choiceControl, textControl } from '../feature-controls.js';

const meta = {
  id: '复杂-accountmenu-账号菜单',
  title: '复杂/AccountMenu 账号菜单',
  component: AccountMenu,
  args: {
    user: { name: '林明', subtitle: 'lin.ming@ringkits.dev', status: 'online' },
    model: [],
  },
  tags: ['autodocs'],
  parameters: {
    docs: {
      story: { inline: false, height: 'var(--rui-container-lg)' },
      description: {
        component:
          '面向侧栏左下角与顶栏的账号触发器与声明式菜单，支持展开/折叠态、分组与危险项、card/tactile 表面风格及 Pass-Through 槽位。',
      },
    },
  },
} satisfies Meta<typeof AccountMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

function buildModel(onAction: (label: string) => void): AccountMenuItem[] {
  return [
    {
      key: 'account',
      label: '账号',
      items: [
        {
          key: 'profile',
          label: '个人资料',
          icon: <UserRound aria-hidden="true" />,
          command: () => onAction('个人资料'),
        },
        {
          key: 'security',
          label: '安全与密钥',
          icon: <KeyRound aria-hidden="true" />,
          badge: '2',
          command: () => onAction('安全与密钥'),
        },
        {
          key: 'notifications',
          label: '通知偏好',
          icon: <Bell aria-hidden="true" />,
          disabled: true,
          command: () => onAction('通知偏好'),
        },
      ],
    },
    { key: 'sep-workspace', separator: true },
    {
      key: 'workspace',
      label: '工作区',
      items: [
        {
          key: 'settings',
          label: '工作区设置',
          icon: <Settings aria-hidden="true" />,
          shortcut: '⌘,',
          command: () => onAction('工作区设置'),
        },
        {
          key: 'audit',
          label: '权限审计',
          icon: <ShieldCheck aria-hidden="true" />,
          command: () => onAction('权限审计'),
        },
      ],
    },
    { key: 'sep-danger', separator: true },
    {
      key: 'sign-out',
      label: '退出登录',
      icon: <LogOut aria-hidden="true" />,
      severity: 'danger',
      command: () => onAction('退出登录'),
    },
  ];
}

type PlaygroundArgs = {
  open: boolean;
  name: string;
  subtitle: string;
  badge: string;
  status: AccountMenuStatus;
  variant: AccountMenuVariant;
  size: AccountMenuSize;
  placement: AccountMenuPlacement;
  collapsed: boolean;
  disabled: boolean;
  showHeader: boolean;
  surfaceStyle: ThemeSurfaceStyle;
};

export const Playground: StoryObj<PlaygroundArgs> = {
  name: '参数调试',
  args: {
    open: false,
    name: '林明',
    subtitle: 'lin.ming@ringkits.dev',
    badge: '管理员',
    status: 'online',
    variant: 'surface',
    size: 'default',
    placement: 'top-start',
    collapsed: false,
    disabled: false,
    showHeader: true,
    surfaceStyle: 'card',
  },
  argTypes: {
    open: booleanControl,
    name: textControl,
    subtitle: textControl,
    badge: textControl,
    status: choiceControl(['online', 'busy', 'away', 'offline']),
    variant: choiceControl(['surface', 'ghost', 'outline']),
    size: choiceControl(['sm', 'default', 'lg']),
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
    collapsed: booleanControl,
    disabled: booleanControl,
    showHeader: { ...booleanControl, table: { category: '组合示例' } },
    surfaceStyle: {
      ...choiceControl(['card', 'tactile']),
      table: { category: '组合示例' },
    },
  },
  parameters: {
    controls: {
      include: [
        'open',
        'name',
        'subtitle',
        'badge',
        'status',
        'variant',
        'size',
        'placement',
        'collapsed',
        'disabled',
        'showHeader',
        'surfaceStyle',
      ],
    },
  },
  render: function PlaygroundRender(args) {
    const [, updateArgs] = useArgs<PlaygroundArgs>();
    const [lastCommand, setLastCommand] = useState('尚未执行菜单动作');
    return (
      <Theme surfaceStyle={args.surfaceStyle}>
        <div className="flex min-h-[var(--rui-container-2xs)] flex-col justify-end gap-[var(--rui-content-gap-sm)]">
          <div
            className={args.collapsed ? 'inline-flex' : 'w-[var(--rui-container-2xs)] max-w-full'}
          >
            <AccountMenu
              open={args.open}
              onOpenChange={(open) => updateArgs({ open })}
              user={{
                name: args.name,
                subtitle: args.subtitle || undefined,
                badge: args.badge || undefined,
                status: args.status,
              }}
              model={buildModel((label) => setLastCommand(`已执行：${label}`))}
              variant={args.variant}
              size={args.size}
              placement={args.placement}
              collapsed={args.collapsed}
              disabled={args.disabled}
              header={args.showHeader ? undefined : false}
            />
          </div>
          <p role="status" className="text-xs text-muted-foreground">
            {lastCommand}
          </p>
        </div>
      </Theme>
    );
  },
};

export const Default: Story = {
  name: '默认本地示例',
  render: () => (
    <div className="flex min-h-[var(--rui-container-2xs)] items-end">
      <AccountMenuDemo />
    </div>
  ),
};

function SidebarFooterExample() {
  const [collapsed, setCollapsed] = useState(false);
  const [lastCommand, setLastCommand] = useState('等待侧栏账号操作');
  return (
    <div className="flex items-end gap-[var(--rui-content-gap)]">
      <aside
        aria-label="侧栏预览"
        className={`flex h-[var(--rui-container-2xs)] flex-col justify-between rounded-surface border border-border bg-sidebar p-[var(--rui-space-2)] transition-[width] duration-[var(--rui-motion-duration)] ease-[var(--rui-motion-easing-emphasized)] ${collapsed ? 'w-[var(--rui-sidebar-width-icon)] items-center' : 'w-[var(--rui-sidebar-width)]'}`}
      >
        <div className="flex w-full items-center justify-between gap-[var(--rui-space-1)]">
          {!collapsed && (
            <span className="truncate px-1 text-xs font-medium text-muted-foreground">
              工作区导航
            </span>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={collapsed ? '展开侧栏' : '折叠侧栏'}
            onClick={() => setCollapsed((current) => !current)}
          >
            {collapsed ? (
              <PanelLeftOpen aria-hidden="true" />
            ) : (
              <PanelLeftClose aria-hidden="true" />
            )}
          </Button>
        </div>
        <div
          className={`w-full border-t border-sidebar-border pt-[var(--rui-space-2)] ${collapsed ? 'flex justify-center' : ''}`}
        >
          <AccountMenu
            collapsed={collapsed}
            user={{
              name: '林明',
              subtitle: 'lin.ming@ringkits.dev',
              badge: 'Pro',
              status: 'online',
            }}
            model={buildModel((label) => setLastCommand(`已执行：${label}`))}
          />
        </div>
      </aside>
      <p role="status" className="text-xs text-muted-foreground">
        {collapsed ? '折叠态' : '展开态'} · {lastCommand}
      </p>
    </div>
  );
}

export const SidebarFooter: Story = {
  name: '侧栏展开与折叠',
  render: () => <SidebarFooterExample />,
};

export const CollapsedTrigger: Story = {
  name: '折叠纯头像触发器',
  render: () => {
    const [lastCommand, setLastCommand] = useState('尚未执行');
    return (
      <div className="flex items-center gap-[var(--rui-content-gap)]">
        <AccountMenu
          collapsed
          user={{
            name: '陈昭',
            subtitle: 'chen.zhao@ringkits.dev',
            status: 'away',
          }}
          model={buildModel((label) => setLastCommand(`已执行：${label}`))}
        />
        <p role="status" className="text-xs text-muted-foreground">
          {lastCommand}
        </p>
      </div>
    );
  },
};

export const SurfaceStyles: Story = {
  name: '表面风格对比',
  render: () => (
    <div className="grid gap-[var(--rui-content-gap)] sm:grid-cols-2">
      {(['card', 'tactile'] as const).map((style) => (
        <Theme key={style} surfaceStyle={style}>
          <div className="grid gap-[var(--rui-space-2)] rounded-surface border border-border bg-background p-[var(--rui-content-padding)]">
            <span className="text-xs font-medium text-muted-foreground">
              {style === 'card' ? '标准表面（card）' : '立体表面（tactile）'}
            </span>
            <AccountMenu
              user={{
                name: '林明',
                subtitle: 'lin.ming@ringkits.dev',
                badge: style === 'card' ? 'Card' : 'Tactile',
                status: 'online',
              }}
              model={buildModel(() => undefined)}
            />
          </div>
        </Theme>
      ))}
    </div>
  ),
};

export const DensitiesAndSizes: Story = {
  name: '密度与尺寸对比',
  render: () => (
    <div className="grid gap-[var(--rui-content-gap)]">
      {(['dense', 'compact', 'comfortable'] as const).map((density) => (
        <Theme key={density} density={density}>
          <div className="grid gap-[var(--rui-space-2)] rounded-surface border border-border bg-background p-[var(--rui-content-padding)]">
            <span className="text-xs font-medium text-muted-foreground">{density}</span>
            <div className="grid gap-[var(--rui-space-2)] sm:grid-cols-3">
              {(['sm', 'default', 'lg'] as const).map((size) => (
                <AccountMenu
                  key={size}
                  size={size}
                  user={{
                    name: '林明',
                    subtitle: `size="${size}"`,
                    status: 'online',
                  }}
                  model={buildModel(() => undefined)}
                />
              ))}
            </div>
          </div>
        </Theme>
      ))}
    </div>
  ),
};

function AppearanceIntegratedExample() {
  const theme = useRingTheme();
  const [selectedMode, setMode] = useState<ThemeMode>();
  const mode = selectedMode ?? theme?.mode ?? 'dark';
  const [surfaceStyle, setSurfaceStyle] = useState<ThemeSurfaceStyle>('tactile');
  const [lastCommand, setLastCommand] = useState('');
  return (
    <Theme mode={mode} surfaceStyle={surfaceStyle}>
      <div className="grid w-[var(--rui-container-xs)] max-w-full gap-[var(--rui-content-gap-sm)] rounded-surface border border-border bg-background p-[var(--rui-content-padding)] text-foreground">
        <AccountMenu
          user={{
            name: '林明',
            subtitle: 'lin.ming@ringkits.dev',
            badge: '管理员',
            status: 'online',
          }}
          model={buildModel((label) => setLastCommand(`已执行：${label}`))}
          appearance={{
            mode,
            onModeChange: setMode,
            surfaceStyle,
            onSurfaceStyleChange: setSurfaceStyle,
          }}
        />
        <p role="status" className="text-xs text-muted-foreground">
          {mode} · {surfaceStyle}
          {lastCommand && ' · ' + lastCommand}
        </p>
      </div>
    </Theme>
  );
}

export const WithAppearanceSubmenu: Story = {
  name: '内嵌外观子菜单',
  render: () => <AppearanceIntegratedExample />,
};

export const RestrictedGroup: Story = {
  name: '受限操作',
  render: function RestrictedGroupExample() {
    const [message, setMessage] = useState('');
    const command = () => setMessage('已执行');
    return (
      <div className="w-[var(--rui-container-2xs)] max-w-full">
        <AccountMenu
          user={{ name: '林明' }}
          header={false}
          model={[
            { label: '不可见分组', items: [{ label: '隐藏', visible: false }] },
            { separator: true },
            {
              label: '受限操作',
              disabled: true,
              items: [
                { label: '邀请成员', command },
                { label: '自动同步', checked: false, command },
                { label: '管理', items: [{ label: '管理权限', command }] },
              ],
            },
            { separator: true },
            { label: '个人资料', command },
          ]}
        />
        <span role="status">{message}</span>
      </div>
    );
  },
};

export const CustomSlots: Story = {
  name: '自定义头尾与槽位透传',
  render: () => (
    <div className="w-[var(--rui-container-2xs)] max-w-full">
      <AccountMenu
        user={{
          name: '林明',
          subtitle: '安全研发',
          status: 'busy',
        }}
        header={
          <div className="flex items-center justify-between gap-[var(--rui-space-2)]">
            <span className="text-xs font-medium text-foreground">当前工作区</span>
            <Badge size="xs" variant="outline">
              <Sparkles aria-hidden="true" />
              企业版
            </Badge>
          </div>
        }
        footer={
          <div className="flex items-center justify-between text-2xs text-muted-foreground">
            <span>会话状态</span>
            <span>本地示例</span>
          </div>
        }
        pt={{
          trigger: { className: 'rounded-control' },
        }}
        model={buildModel(() => undefined)}
      />
    </div>
  ),
};

export const Disabled: Story = {
  name: '禁用状态',
  render: () => (
    <div className="w-[var(--rui-container-2xs)] max-w-full">
      <AccountMenu
        disabled
        user={{
          name: '只读访客',
          subtitle: 'guest@ringkits.dev',
          status: 'offline',
        }}
        model={buildModel(() => undefined)}
      />
    </div>
  ),
};
