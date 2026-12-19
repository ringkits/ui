import { useState, useSyncExternalStore } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import {
  ArrowUpLeft,
  BarChart3,
  Columns3,
  Blocks,
  CalendarDays,
  Inbox,
  LayoutDashboard,
  List,
  MessageSquare,
  PackageCheck,
  Palette,
  Search,
  Settings2,
  Store,
  Users,
} from 'lucide-react';
import {
  ApplicationSearch,
  Button,
  DashboardGroup,
  DashboardSidebar,
  DashboardSidebarHeader,
  DashboardSidebarContent,
  DashboardSidebarFooter,
  DashboardPanel,
  DashboardNavbar,
  DashboardNavigationMenu,
  Heading,
  Inline,
  RingThemeProvider,
  TooltipProvider,
} from '@ringkits/ui/basic';
import { ActionLink } from '../../site/SiteLink';
import { sitePath } from '../../routes';
import { useExamplePrefs } from '../prefs';
import { useStoredExample } from './shared';
import { ThemeEditor } from './ThemeEditor';
import { componentCommands, previewCount, ThemeComponentPreview } from './ThemeComponentPreview';
import {
  configFor,
  isWorkspaceTheme,
  migrateWorkspaceTheme,
  workspaceScheme,
  type Scheme,
  type WorkspaceTheme,
} from './workspace-theme';

const sections = [
  {
    label: '运营',
    items: [
      { label: '工作台总览', path: '', icon: LayoutDashboard },
      { label: '店铺运营', path: '/operations', icon: Store },
      { label: '订单履约', path: '/operations?view=orders', icon: PackageCheck },
      { label: '产品分析', path: '/analytics', icon: BarChart3 },
      { label: '获客渠道', path: '/analytics?view=channels', icon: BarChart3 },
      { label: '客户', path: '/dashboard/customers', icon: Users },
    ],
  },
  {
    label: '协作',
    items: [
      { label: '任务看板', path: '/projects', icon: Columns3 },
      { label: '任务列表', path: '/projects?view=list', icon: List },
      { label: '排程', path: '/schedule', icon: CalendarDays },
      { label: '收件箱', path: '/dashboard/inbox', icon: Inbox },
      { label: '本地助手', path: '/chat', icon: MessageSquare },
    ],
  },
  {
    label: '管理',
    items: [
      { label: '服务方案', path: '/landing', icon: Store },
      { label: '组件总览', path: '/components', icon: Blocks },
      { label: '设置', path: '/dashboard/settings', icon: Settings2 },
    ],
  },
];
const route = (path: string) => `/templates${path}`;
const url = (path: string) => sitePath(`templates${path}`);
const commands = sections.map((group) => ({
  id: group.label,
  label: group.label,
  commands: group.items.map(({ label, path, icon: Icon }) => ({
    label,
    id: route(path),
    icon: <Icon />,
  })),
}));

export function WorkspaceExample() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const query = new URLSearchParams(search);
  const view = query.get('view');
  const current = pathname.replace(/\/$/, '') + (view ? `?view=${view}` : '');
  const matches = (path: string) =>
    current === route(path) ||
    (path === '' && [route('/dashboard'), route('/dashboard/home')].includes(current));
  const title =
    sections.flatMap((group) => group.items).find((item) => matches(item.path))?.label ?? '工作台';
  const prefs = useExamplePrefs(`${title} · Ring UI`);
  const systemScheme = useSyncExternalStore(
    subscribeScheme,
    () => workspaceScheme('system'),
    () => 'dark' as const,
  );
  const defaultPalette = {
    primary: prefs.colors.primary ?? 'neutral',
    neutral: prefs.colors.neutral ?? 'graphite',
    overrides: {},
  } as const;
  const defaults: WorkspaceTheme = {
    palette: { dark: defaultPalette, light: defaultPalette },
    density: prefs.density,
    scale: prefs.adjustments.scale,
    radius: prefs.adjustments.radius,
    font: 'default',
    surface: prefs.adjustments.surfaceStyle ?? 'card',
    button: 'default',
  };
  const [applied, setApplied] = useStoredExample<WorkspaceTheme | null>(
    'ring-workspace-theme-v1',
    null,
    (value): value is WorkspaceTheme | null => value === null || isWorkspaceTheme(value),
    migrateWorkspaceTheme,
  );
  const [draft, setDraft] = useState<WorkspaceTheme | null>(() =>
    query.has('theme') ? (applied ?? defaults) : null,
  );
  const [previewMode, setPreviewMode] = useState<Scheme>(() => workspaceScheme(prefs.theme));
  const [searchOpen, setSearchOpen] = useState(false);
  const [componentsOpen, setComponentsOpen] = useState(false);
  const [previewComponent, setPreviewComponent] = useState<string | null>(null);
  const editing = draft !== null;
  const overview = matches('/components');
  const preview = editing && !overview ? previewComponent : null;
  const activeScheme = editing
    ? previewMode
    : prefs.theme === 'system'
      ? systemScheme
      : prefs.theme;
  return (
    <RingThemeProvider root theme={configFor(draft ?? applied ?? defaults, activeScheme)}>
      <TooltipProvider>
        <DashboardGroup>
          <DashboardSidebar>
            <DashboardSidebarHeader>
              <Heading level={2} size="item">
                Ring UI 工作台
              </Heading>
            </DashboardSidebarHeader>
            <DashboardSidebarContent>
              <DashboardNavigationMenu
                groups={sections.map((group) => ({
                  label: group.label,
                  items: group.items.map(({ label, path, icon: Icon }) => ({
                    label,
                    href: url(path),
                    icon: <Icon />,
                    active: matches(path),
                  })),
                }))}
                onNavigate={(item, event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
                  setPreviewComponent(null);
                  navigate(item.href.slice(base.length));
                }}
              />
            </DashboardSidebarContent>
            <DashboardSidebarFooter>
              <ActionLink href={sitePath('docs/components')} size="sm" variant="ghost">
                <ArrowUpLeft />
                组件文档
              </ActionLink>
            </DashboardSidebarFooter>
          </DashboardSidebar>
          <DashboardPanel
            id="site-main"
            header={
              <DashboardNavbar
                title={<span className="lg:hidden">{title}</span>}
                actions={
                  <Inline>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="搜索工作台"
                      onClick={() => setSearchOpen(true)}
                    >
                      <Search />
                    </Button>
                    <Button
                      size="sm"
                      variant={editing ? 'secondary' : 'outline'}
                      aria-pressed={editing}
                      onClick={() => {
                        if (!editing) setPreviewMode(activeScheme);
                        setDraft(editing ? null : (applied ?? defaults));
                      }}
                    >
                      <Palette />
                      主题编辑
                    </Button>
                  </Inline>
                }
              />
            }
          >
            <div
              className={
                editing
                  ? 'grid min-w-0 lg:grid-cols-[minmax(0,1fr)_var(--rui-inspector-width)]'
                  : 'min-w-0'
              }
            >
              {draft && (
                <aside
                  aria-label="主题编辑"
                  className="rui-surface-enter min-w-0 border-b bg-card lg:sticky lg:top-0 lg:order-last lg:flex lg:h-[calc(100dvh-var(--rui-titlebar-height))] lg:flex-col lg:overflow-hidden lg:border-b-0 lg:border-l"
                >
                  <ThemeEditor
                    onComponents={overview ? undefined : () => setComponentsOpen(true)}
                    componentPreview={preview !== null}
                    onApplication={() => setPreviewComponent(null)}
                    theme={draft}
                    scheme={previewMode}
                    onChange={setDraft}
                    onScheme={setPreviewMode}
                    onReset={() => setDraft(defaults)}
                    onApply={() => {
                      setApplied(draft);
                      prefs.setTheme(previewMode);
                    }}
                  />
                </aside>
              )}
              <div className="min-w-0" hidden={preview !== null}>
                <Outlet />
              </div>
              {preview && (
                <ThemeComponentPreview
                  id={preview}
                  onBack={() => setPreviewComponent(null)}
                  onChoose={() => setComponentsOpen(true)}
                />
              )}
            </div>
          </DashboardPanel>
        </DashboardGroup>
        <ApplicationSearch
          title="搜索工作台"
          description="跳转到页面"
          open={searchOpen}
          onOpenChange={setSearchOpen}
          groups={commands}
          onSelect={(command) => {
            setPreviewComponent(null);
            navigate(command.id);
          }}
        />
        {editing && !overview && (
          <ApplicationSearch
            title="选择预览组件"
            description={`共 ${previewCount} 个组件`}
            label="组件名称"
            placeholder="搜索组件名称…"
            shortcut={false}
            footer={false}
            open={componentsOpen}
            onOpenChange={setComponentsOpen}
            groups={componentCommands}
            onSelect={(command) => setPreviewComponent(command.id)}
          />
        )}
      </TooltipProvider>
    </RingThemeProvider>
  );
}

function subscribeScheme(listener: () => void) {
  const media = window.matchMedia('(prefers-color-scheme: light)');
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
}
