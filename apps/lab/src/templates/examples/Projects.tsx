import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Plus } from 'lucide-react';
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  FieldLabel,
  Inline,
  Input,
  Page,
  Progress,
  SelectInput,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  Stack,
  Text,
  Textarea,
} from '@ringkits/ui/basic';
import { Kanban, type KanbanMove } from '@ringkits/ui/complex';
import { useStoredExample } from './shared';
import { issues as initialIssues, issueStates, type Issue, validIssues } from './data';

const owners = ['林知夏', '陈予安', '陆星河', '许以宁'];
export function ProjectsExample() {
  const [params] = useSearchParams();
  const list = params.get('view') === 'list';
  const [issues, setIssues] = useStoredExample(
    'ring-example-projects-v1',
    initialIssues,
    validIssues,
  );
  const [priority, setPriority] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [newPriority, setNewPriority] = useState('中');
  const [owner, setOwner] = useState(owners[0]);
  const [notice, setNotice] = useState('');
  const selected = issues.find((issue) => issue.id === selectedId);
  const visible = useMemo(
    () => issues.filter((issue) => priority === 'all' || issue.priority === priority),
    [issues, priority],
  );
  const listedIssues = visible.filter((issue) =>
    [
      issue.id,
      issue.title,
      issue.owner,
      issue.priority,
      issueStates.find((state) => state.value === issue.status)?.label,
    ]
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const cards = useMemo(
    () => visible.map((issue) => ({ id: issue.id, title: issue.title })),
    [visible],
  );
  const columns = useMemo(
    () =>
      issueStates.map((state) => ({
        id: state.value,
        title: state.label,
        cardIds: visible.filter((issue) => issue.status === state.value).map((issue) => issue.id),
      })),
    [visible],
  );
  const done = issues.filter((issue) => issue.status === 'done').length;
  function updateIssue(id: string, patch: Partial<Issue>) {
    setIssues((current) =>
      current.map((issue) => (issue.id === id ? { ...issue, ...patch } : issue)),
    );
  }
  function move(request: KanbanMove) {
    setIssues((current) => {
      const moving = current.find((issue) => issue.id === request.cardId);
      if (!moving) return current;
      const remaining = current.filter((issue) => issue.id !== moving.id);
      const index = request.beforeId
        ? remaining.findIndex((issue) => issue.id === request.beforeId)
        : remaining.length;
      remaining.splice(index < 0 ? remaining.length : index, 0, {
        ...moving,
        status: request.columnId,
      });
      return remaining;
    });
  }
  function create() {
    if (!title.trim()) return;
    const nextNumber =
      Math.max(100, ...issues.map((issue) => Number(issue.id.replace('ORB-', '')) || 0)) + 1;
    setIssues((current) => [
      ...current,
      {
        id: `ORB-${nextNumber}`,
        title: title.trim(),
        description: description.trim(),
        priority: newPriority,
        owner,
        status: 'todo',
      },
    ]);
    setTitle('');
    setDescription('');
    setCreating(false);
    setNotice(`已创建 ORB-${nextNumber}`);
  }
  return (
    <>
      <Page inset>
        <Page.Header
          title="项目任务"
          actions={
            <Button onClick={() => setCreating(true)}>
              <Plus />
              新建任务
            </Button>
          }
        />
        <Page.Content>
        <Inline className="justify-between">
          <Inline>
            <Badge variant="outline">迭代 06</Badge>
            <Text variant="caption" tone="muted">
              11 月 23 日 — 12 月 4 日
            </Text>
          </Inline>
          <Text variant="caption" tone="muted">
            {done} / {issues.length} 已完成
          </Text>
        </Inline>
        <Progress value={(done / Math.max(1, issues.length)) * 100} aria-label="迭代完成进度" />
        <Inline className="justify-between">
          <SelectInput
            aria-label="任务优先级筛选"
            value={priority}
            onValueChange={setPriority}
            options={[
              { value: 'all', label: '全部优先级' },
              ...['高', '中', '低'].map((value) => ({ value, label: `${value}优先级` })),
            ]}
          />
          <Text role="status" variant="caption" tone="muted">
            {notice}
          </Text>
        </Inline>
        {list ? (
          <section aria-label="任务列表" className="grid gap-3">
            <Input
              aria-label="搜索任务列表"
              placeholder="搜索任务、编号或负责人…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <ul className="divide-y">
              {listedIssues.map((issue) => (
                <li
                  key={issue.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2"
                >
                  <div>
                    <Button variant="link" size="sm" onClick={() => setSelectedId(issue.id)}>
                      {issue.title}
                    </Button>
                    <Text variant="caption" tone="muted">
                      {issue.id} · {issue.owner} · {issue.priority}优先级
                    </Text>
                  </div>
                  <Badge variant="outline">
                    {issueStates.find((state) => state.value === issue.status)?.label}
                  </Badge>
                </li>
              ))}
            </ul>
            {!listedIssues.length && <Text tone="muted">没有符合条件的任务</Text>}
          </section>
        ) : (
          <Kanban
            label="任务看板"
            cards={cards}
            columns={columns}
            onMove={(_next, request) => move(request)}
            renderCard={(card) => {
              const issue = visible.find((item) => item.id === card.id)!;
              return (
                <Stack gap="small">
                  <Text variant="caption" tone="muted" className="font-mono">
                    {issue.id}
                  </Text>
                  <Inline className="justify-between">
                    <Inline>
                      <Badge variant={issue.priority === '高' ? 'default' : 'outline'}>
                        {issue.priority}优先级
                      </Badge>
                      <Avatar className="size-5">
                        <AvatarFallback>{issue.owner[0]}</AvatarFallback>
                      </Avatar>
                      <Text variant="caption" tone="muted">
                        {issue.owner}
                      </Text>
                    </Inline>
                    <Button
                      variant="link"
                      size="xs"
                      onClick={() => setSelectedId(issue.id)}
                      aria-label={`查看 ${issue.id}`}
                    >
                      详情
                    </Button>
                  </Inline>
                </Stack>
              );
            }}
          />
        )}
        </Page.Content>
      </Page>
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新建任务</DialogTitle>
            <DialogDescription>工作区改版 · 迭代 06</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              create();
            }}
          >
            <Stack>
              <Field>
                <FieldLabel htmlFor="issue-title">任务名称</FieldLabel>
                <Input
                  id="issue-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                  autoFocus
                  placeholder="要完成什么？"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="issue-description">描述</FieldLabel>
                <Textarea
                  id="issue-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </Field>
              <Inline>
                <Field>
                  <FieldLabel htmlFor="issue-priority">优先级</FieldLabel>
                  <SelectInput
                    id="issue-priority"
                    value={newPriority}
                    onValueChange={setNewPriority}
                    options={['高', '中', '低'].map((value) => ({ value, label: value }))}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="issue-owner">负责人</FieldLabel>
                  <SelectInput
                    id="issue-owner"
                    value={owner}
                    onValueChange={setOwner}
                    options={owners.map((value) => ({ value, label: value }))}
                  />
                </Field>
              </Inline>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setCreating(false)}>
                  取消
                </Button>
                <Button type="submit" disabled={!title.trim()}>
                  创建任务
                </Button>
              </DialogFooter>
            </Stack>
          </form>
        </DialogContent>
      </Dialog>
      <Drawer
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{selected?.id}</DrawerTitle>
            <DrawerDescription>{selected?.title}</DrawerDescription>
          </DrawerHeader>
          {selected && (
            <Stack inset>
              <Field>
                <FieldLabel htmlFor="detail-title">任务名称</FieldLabel>
                <Input
                  id="detail-title"
                  value={selected.title}
                  onChange={(event) => updateIssue(selected.id, { title: event.target.value })}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="detail-status">状态</FieldLabel>
                <SelectInput
                  id="detail-status"
                  value={selected.status}
                  onValueChange={(status) => updateIssue(selected.id, { status })}
                  options={issueStates}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="detail-owner">负责人</FieldLabel>
                <SelectInput
                  id="detail-owner"
                  value={selected.owner}
                  onValueChange={(owner) => updateIssue(selected.id, { owner })}
                  options={owners.map((value) => ({ value, label: value }))}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="detail-description">描述</FieldLabel>
                <Textarea
                  id="detail-description"
                  value={selected.description}
                  onChange={(event) =>
                    updateIssue(selected.id, { description: event.target.value })
                  }
                />
              </Field>
              <Text variant="caption" tone="muted">
                自动保存到当前浏览器
              </Text>
            </Stack>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
