import { memo, Suspense, useId, useRef, useState } from 'react';
import { ArrowUpRight, Check, Search, X } from 'lucide-react';
import {
  ApplicationSearch,
  Button,
  Field,
  Textarea,
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyTitle,
  Grid,
  Inline,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  Page,
  Panel,
  SelectInput,
  Skeleton,
} from '@ringkits/ui/basic';
import { PreviewBoundary } from '../../PreviewBoundary';
import { sitePath } from '../../routes';
import { componentCategories } from '../../site/docs-data';
import { matchesDoc } from '../../site/doc-search';
import { componentDemo } from '../../site/demo-loader';
import { useNavigate } from 'react-router';
import { SiteLink } from '../../site/SiteLink';

// Dashboard and Composition are the live page shell. Full work surfaces have their own docs.
const fullSurfaces = new Set([
  'dashboard',
  'composition',
  'workspace',
  'kanban',
  'scheduler',
  'virtual-scroller',
  'tree-table',
  'data-table',
  'organization-chart',
  'terminal',
  'rich-text-editor',
  'diff-viewer',
  'log-viewer',
]);
// Order the overview from smallest atomic controls at the top to largest composite widgets at the bottom.
interface ComplexityTier {
  id: string;
  title: string;
  minColumnWidth: 'xs' | 'md';
  ids: readonly string[];
}

const complexityTiers: readonly ComplexityTier[] = [
  {
    id: 'atoms',
    title: '基础小件与操作',
    minColumnWidth: 'xs',
    ids: [
      'badge',
      'kbd',
      'switch',
      'button',
      'button-group',
      'spinner',
      'toggle',
      'toggle-group',
      'toolbar',
      'tooltip',
      'popover',
      'collapsible',
      'command',
      'appearance-menu',
      'drawer',
      'avatar',
      'user',
      'account-menu',
    ],
  },
  {
    id: 'inputs',
    title: '单行输入与选择',
    minColumnWidth: 'xs',
    ids: [
      'input',
      'field',
      'input-group',
      'input-mask',
      'input-otp',
      'color-picker',
      'combobox',
      'date-picker',
      'input-tags',
      'rating',
      'inline-edit',
      'slider',
      'radio-group',
      'select',
      'number-field',
      'one-time-code',
      'textarea',
      'checkbox',
    ],
  },
  {
    id: 'nav-feedback',
    title: '导航、菜单与轻反馈',
    minColumnWidth: 'xs',
    ids: [
      'breadcrumb',
      'confirm-popover',
      'overlay-provider',
      'skeleton',
      'item',
      'pagination',
      'alert-dialog',
      'dropdown-menu',
      'navigation-menu',
      'separator',
      'menubar',
      'progress',
      'toast',
      'dialog',
      'section-label',
    ],
  },
  {
    id: 'blocks',
    title: '中型控件与内容块',
    minColumnWidth: 'md',
    ids: [
      'banner',
      'tabs',
      'cascader',
      'tree-select',
      'password-input',
      'context-menu',
      'compare',
      'code-block',
      'carousel',
      'card',
      'accordion',
      'alert',
    ],
  },
  {
    id: 'widgets',
    title: '复合视图与交互块',
    minColumnWidth: 'md',
    ids: [
      'file-upload',
      'splitter',
      'listbox',
      'empty',
      'scroll-area',
      'image-gallery',
      'knob',
      'key-value-editor',
      'markdown-content',
      'stepper',
      'meter',
      'tree',
      'aspect-ratio',
      'timeline',
    ],
  },
  {
    id: 'complex',
    title: '大型表单与工作台模块',
    minColumnWidth: 'md',
    ids: [
      'activity-timeline',
      'transfer',
      'content-toc',
      'order-list',
      'sidebar',
      'scroll-top',
      'form',
      'chart',
      'settings-section',
    ],
  },
];

const overviewPages = componentCategories.flatMap(({ items }) =>
  items.filter(({ component }) => !fullSurfaces.has(component!.id)),
);
const pageById = new Map(overviewPages.map((page) => [page.component!.id, page]));
const assignedIds = new Set(complexityTiers.flatMap((tier) => tier.ids));
const unassignedPages = overviewPages.filter((page) => !assignedIds.has(page.component!.id));

const groups = complexityTiers
  .map((tier) => {
    const items = tier.ids
      .map((id) => pageById.get(id))
      .filter((page): page is (typeof overviewPages)[number] => Boolean(page));
    if (tier.id === 'blocks' && unassignedPages.length) {
      items.push(...unassignedPages);
    }
    return {
      category: tier.id,
      title: tier.title,
      minColumnWidth: tier.minColumnWidth,
      items,
    };
  })
  .filter((group) => group.items.length);
const options = [
  { value: '', label: '全部分类' },
  ...groups.map((group) => ({
    value: group.category,
    label: group.title,
  })),
];

const commands = groups.map(({ category, title, items }) => ({
  id: category,
  label: title,
  commands: items.map((page) => ({
    id: page.slug,
    label: page.title,
    keywords: [page.component!.name],
  })),
}));

function CommandExample() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  return (
    <>
      <Button className="self-start" variant="outline" onClick={() => setOpen(true)}>
        <Search />
        查找组件文档
      </Button>
      <ApplicationSearch
        title="组件文档"
        description="选择组件打开文档"
        groups={commands}
        open={open}
        onOpenChange={setOpen}
        onSelect={(command) => navigate('/docs/' + command.id)}
        shortcut={false}
        footer={false}
        label="组件名称"
        placeholder="输入组件名称…"
      />
    </>
  );
}

function SaveExample() {
  const [saved, setSaved] = useState(false);
  return (
    <Inline>
      <Button onClick={() => setSaved(true)}>
        {saved && <Check />}
        {saved ? '已保存' : '保存'}
      </Button>
      <Button variant="secondary" onClick={() => setSaved(false)}>
        重置
      </Button>
      <Button variant="outline" disabled>
        导出
      </Button>
    </Inline>
  );
}

const Example = memo(function Example({ id }: { id: string }) {
  const fieldId = useId();
  if (id === 'command') return <CommandExample />;
  if (id === 'field')
    return (
      <Field htmlFor={fieldId} label="工作目录">
        <Input id={fieldId} defaultValue="~/projects/ring" />
      </Field>
    );
  if (id === 'textarea')
    return (
      <Field label="任务说明" htmlFor={fieldId}>
        <Textarea id={fieldId} placeholder="描述需要完成的工作…" rows={2} />
      </Field>
    );
  if (id === 'button') return <SaveExample />;
  if (id === 'input')
    return (
      <Field label="项目名称" htmlFor={fieldId}>
        <Input id={fieldId} placeholder="输入项目名称" />
      </Field>
    );
  const Demo = componentDemo(id);
  if (!Demo) return <p role="alert">示例不可用</p>;
  return (
    <PreviewBoundary>
      <Suspense fallback={<Skeleton className="h-8 w-full" />}>
        <Demo thumbnail />
      </Suspense>
    </PreviewBoundary>
  );
});

export default function ComponentOverview() {
  const search = useRef<HTMLInputElement>(null);
  function scrollToResults() {
    search.current
      ?.closest('[data-slot="dashboard-body"]')
      ?.scrollTo({ top: 0, behavior: 'instant' });
  }
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const visible = new Set(
    groups
      .filter((group) => !category || category === group.category)
      .flatMap((group) => group.items.filter((page) => matchesDoc(page, query))),
  );
  return (
    <Page inset gap="section">
      <Page.Header
        className="sticky top-0 z-[var(--rui-z-sticky)] bg-background py-2 max-lg:gap-0 max-lg:[&>[data-slot=inline]]:w-full max-lg:[&>[data-slot=inline]]:flex-nowrap"
        title={<span className="sr-only lg:not-sr-only">组件总览</span>}
        actions={
          <>
            <InputGroup className="w-[var(--rui-container-3xs)] max-w-full max-lg:flex-1">
              <InputGroupAddon>
                <Search aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                ref={search}
                aria-label="筛选组件"
                placeholder="搜索组件…"
                value={query}
                onChange={(event) => {
                  scrollToResults();
                  setQuery(event.target.value);
                }}
              />
              {query && (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    size="icon-sm"
                    aria-label="清空搜索"
                    onClick={() => {
                      scrollToResults();
                      setQuery('');
                      search.current?.focus();
                    }}
                  >
                    <X />
                  </InputGroupButton>
                </InputGroupAddon>
              )}
            </InputGroup>
            <SelectInput
              aria-label="组件分类"
              value={category}
              options={options}
              onValueChange={(value) => {
                scrollToResults();
                setCategory(value);
              }}
            />
          </>
        }
      />
      <Page.Content>
        {groups.map((group) => (
          <Panel
            hidden={!group.items.some((page) => visible.has(page))}
            key={group.category}
            data-overview-category={group.category}
          >
            <Panel.Header title={group.title} />
            <Panel.Content>
              <Grid minColumnWidth={group.minColumnWidth} gap="normal">
                {group.items.map((page) => {
                  const id = page.component!.id;
                  return (
                    <div
                      hidden={!visible.has(page)}
                      key={id}
                      data-overview-item={id}
                      className="flex min-w-0 flex-col rounded-[var(--rui-radius-surface)] border border-[var(--rui-border-fine)] bg-background"
                    >
                      <div className="flex items-center border-b border-[var(--rui-border-separator)] px-[var(--rui-compact-surface-padding-x)] py-[var(--rui-compact-surface-padding-y)]">
                        <SiteLink
                          className="inline-flex w-fit max-w-full items-center gap-1 rounded-sm text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:text-foreground"
                          href={sitePath('docs/' + page.slug)}
                        >
                          {page.title}
                          <ArrowUpRight aria-hidden="true" className="size-3.5" />
                        </SiteLink>
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col p-[var(--rui-content-padding)]">
                        <Example id={id} />
                      </div>
                    </div>
                  );
                })}
              </Grid>
            </Panel.Content>
          </Panel>
        ))}
        {!visible.size && (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>没有匹配的组件</EmptyTitle>
            </EmptyHeader>
            <EmptyContent>
              <Button
                variant="outline"
                onClick={() => {
                  setQuery('');
                  setCategory('');
                }}
              >
                清除筛选
              </Button>
            </EmptyContent>
          </Empty>
        )}
      </Page.Content>
    </Page>
  );
}
