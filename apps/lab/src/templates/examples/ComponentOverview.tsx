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
  Stack,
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
// Keep short controls together and put taller examples at the end of each group.
const larger = new Set([
  'file-upload',
  'password-input',
  'listbox',
  'knob',
  'context-menu',
  'stepper',
  'accordion',
  'aspect-ratio',
  'card',
  'scroll-area',
  'splitter',
  'alert',
  'empty',
  'meter',
  'carousel',
  'code-block',
  'compare',
  'image-gallery',
  'markdown-content',
]);
const tallest = new Set([
  'form',
  'transfer',
  'content-toc',
  'scroll-top',
  'sidebar',
  'settings-section',
]);
function rowOrder(id: string) {
  return tallest.has(id) ? 2 : larger.has(id) ? 1 : 0;
}
const groups = componentCategories
  .map(({ category, title, items }) => ({
    category,
    title,
    items: items
      .filter(({ component }) => !fullSurfaces.has(component!.id))
      .sort((a, b) => rowOrder(a.component!.id) - rowOrder(b.component!.id)),
  }))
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
              <Grid minColumnWidth="xs" gap="section">
                {group.items.map((page) => {
                  const id = page.component!.id;
                  return (
                    <Stack hidden={!visible.has(page)} key={id} gap="small" data-overview-item={id}>
                      <SiteLink
                        className="inline-flex w-fit max-w-full items-center gap-1 rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:text-foreground"
                        href={sitePath('docs/' + page.slug)}
                      >
                        {page.title}
                        <ArrowUpRight aria-hidden="true" className="size-3.5" />
                      </SiteLink>
                      <Example id={id} />
                    </Stack>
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
