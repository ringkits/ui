import { ButtonDemo } from './button-demo.js';
export { ButtonDemo } from './button-demo.js';
import { CompositionDemo, DashboardDemo } from './composition-demo.js';
import { tokenMetrics } from '@ringkits/tokens/metrics';
import { OneTimeCodeDemo } from './one-time-code-demo.js';
import { ScrollTopDemo } from './scroll-top-demo.js';
import { SectionLabel } from './section-label.js';
import * as React from 'react';
import { SelectInput } from './select-input.js';
import { ToastProvider, useToastManager } from './toast.js';
import { type AsyncComboboxOption } from './combobox-remote.js';
import { Combobox } from './combobox.js';
import { InputTags } from './input-tags.js';
import { InputNumber } from './number-field.js';
import { Meter } from './meter.js';
import { Rating } from './rating.js';
import { Knob } from './knob.js';
import { ColorPicker } from './color-picker.js';
import { InputPassword, type PasswordRule } from './password-input.js';
import { InputMask } from './input-mask.js';
import { Listbox, type ListboxOption } from './listbox.js';
import { ImageGallery, type ImageGalleryItem } from './image-gallery.js';
import { Carousel } from './carousel.js';
import { CompareDemo } from './compare-demo.js';
export { CompareDemo } from './compare-demo.js';
import {
  Bold,
  Check,
  ChevronDown,
  Download,
  FileText,
  Folder,
  GitBranch,
  Inbox,
  Info,
  Italic,
  Plus,
  Search,
  Settings,
  Terminal,
  Underline,
  X,
} from 'lucide-react';
import * as P from '../primitives/index.js';
import { panelSurfaceClassName } from '../recipes/index.js';

function Stack({
  children,
  spacing = 'default',
  className,
}: {
  children: React.ReactNode;
  spacing?: 'default' | 'related';
  className?: string;
}) {
  return (
    <div
      className={`flex w-full max-w-xl flex-col text-sm ${spacing === 'related' ? 'gap-[var(--rui-content-gap-sm)]' : 'gap-4'}${className ? ` ${className}` : ''}`}
    >
      {children}
    </div>
  );
}
function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}
function Note({ children }: { children: React.ReactNode }) {
  return <p className="text-xs leading-relaxed text-muted-foreground">{children}</p>;
}

export function ButtonGroupDemo({ thumbnail = false }: { thumbnail?: boolean } = {}) {
  const [page, setPage] = React.useState(2);
  const [revision, setRevision] = React.useState(1);
  const [zoom, setZoom] = React.useState(100);
  const [splitMessage, setSplitMessage] = React.useState('');
  const pagination = (
    <P.ButtonGroup aria-label="浏览记录">
      <P.Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>
        上一页
      </P.Button>
      <P.ButtonGroupText>{page} / 5</P.ButtonGroupText>
      <P.Button variant="outline" disabled={page === 5} onClick={() => setPage(page + 1)}>
        下一页
      </P.Button>
    </P.ButtonGroup>
  );
  if (thumbnail) return pagination;
  return (
    <div className="grid justify-items-start gap-4">
      <figure className="grid justify-items-start gap-1">
        {pagination}
        <figcaption className="text-xs text-muted-foreground">带页码 · 描边</figcaption>
      </figure>
      <figure className="grid justify-items-start gap-1">
        <P.ButtonGroup aria-label="编辑历史">
          <P.Button
            variant="secondary"
            disabled={revision === 0}
            onClick={() => setRevision((n) => n - 1)}
          >
            撤销
          </P.Button>
          <P.Button
            variant="secondary"
            disabled={revision === 2}
            onClick={() => setRevision((n) => n + 1)}
          >
            重做
          </P.Button>
        </P.ButtonGroup>
        <figcaption className="text-xs text-muted-foreground" aria-live="polite">
          横向操作 · 版本 {revision + 1} / 3
        </figcaption>
      </figure>
      <figure className="grid justify-items-start gap-1">
        <div className="flex flex-wrap items-center gap-[var(--rui-content-gap-sm)]">
          <P.ButtonGroup aria-label="发布操作">
            <P.Button>发布</P.Button>
            <P.ButtonGroupSeparator />
            <P.Button size="icon" aria-label="发布选项">
              <ChevronDown />
            </P.Button>
          </P.ButtonGroup>
          <P.ButtonGroup
            mode="split"
            label="保存"
            groupLabel="保存拆分操作"
            variant="outline"
            menuLabel="更多保存操作"
            actionShortcut="Ctrl+S"
            items={[
              {
                id: 'save-copy',
                label: '保存副本',
                icon: <Download aria-hidden="true" />,
                shortcut: 'Ctrl+Shift+S',
              },
              {
                id: 'save-branch',
                label: '保存并创建分支',
                icon: <GitBranch aria-hidden="true" />,
                shortcut: 'Ctrl+Alt+S',
              },
              { id: 'publish', label: '发布到远端', disabled: true },
            ]}
            onAction={() => setSplitMessage('已运行主操作：保存')}
            onItemSelect={(item) => setSplitMessage(`已选择：${String(item.label)}`)}
          />
        </div>
        <figcaption className="text-xs text-muted-foreground" aria-live="polite">
          {splitMessage || '主色与拆分菜单组合'}
        </figcaption>
      </figure>
      <figure className="grid justify-items-start gap-1">
        <P.ButtonGroup orientation="vertical" aria-label="缩放">
          <P.Button
            variant="outline"
            disabled={zoom === 150}
            onClick={() => setZoom((n) => n + 25)}
          >
            放大
          </P.Button>
          <P.Button variant="outline" disabled={zoom === 50} onClick={() => setZoom((n) => n - 25)}>
            缩小
          </P.Button>
        </P.ButtonGroup>
        <figcaption className="text-xs text-muted-foreground" aria-live="polite">
          纵向操作 · {zoom}%
        </figcaption>
      </figure>
    </div>
  );
}
export function BadgeDemo() {
  return (
    <Row>
      <P.Badge>默认</P.Badge>
      <P.Badge variant="secondary">草稿</P.Badge>
      <P.Badge variant="outline">TypeScript</P.Badge>
      <P.Badge variant="destructive">失败</P.Badge>
      <P.Badge variant="secondary">
        <Check />
        已完成
      </P.Badge>
    </Row>
  );
}
export function InputDemo({ thumbnail = false }: { thumbnail?: boolean } = {}) {
  const id = React.useId();
  const [value, setValue] = React.useState('');
  return (
    <Stack>
      <P.Field>
        <P.FieldLabel htmlFor={id}>项目名称</P.FieldLabel>
        <P.Input
          id={id}
          placeholder="例如：团队工作区"
          value={thumbnail ? '产品设计工作区' : value}
          onChange={(event) => setValue(event.target.value)}
        />
      </P.Field>
      {!thumbnail && (
        <>
          <P.Input aria-label="无效项目名称" aria-invalid="true" defaultValue="已有同名项目" />
          <P.Input aria-label="只读项目编号" readOnly value="RUI-003" />
          <P.Input aria-label="禁用输入" disabled placeholder="不可编辑" />
        </>
      )}
    </Stack>
  );
}
export function InputTagsDemo({ thumbnail = false }: { thumbnail?: boolean } = {}) {
  const [value, setValue] = React.useState(['React', 'TypeScript']);
  return (
    <Stack>
      <InputTags
        label="项目标签"
        placeholder={thumbnail ? '添加标签' : undefined}
        value={value}
        onValueChange={setValue}
        maxTags={5}
        description={thumbnail ? undefined : '按 Enter 添加，点击标签可改名。'}
      />
    </Stack>
  );
}
export function ColorPickerDemo(_options?: { thumbnail?: boolean }) {
  const [value, setValue] = React.useState('#4F7DFFFF');
  return (
    <Stack>
      <ColorPicker
        label="界面强调色"
        value={value}
        onValueChange={setValue}
        allowAlpha
        presets={['#4F7DFF', '#29A36A', '#C58A21', '#B64655', '#8A63D2']}
      />
    </Stack>
  );
}
const passwordRules: PasswordRule[] = [
  { id: 'length', label: '至少 10 个字符', test: (value) => value.length >= 10 },
  { id: 'mixed-case', label: '同时包含大小写字母', test: /(?=.*[a-z])(?=.*[A-Z])/ },
  { id: 'number', label: '包含数字', test: /\d/ },
  { id: 'symbol', label: '包含符号', test: /[^\p{L}\p{N}]/u },
];
export function PasswordInputDemo(_options?: { thumbnail?: boolean }) {
  return (
    <InputPassword
      label="访问密码"
      defaultValue="Graphite9!"
      rules={passwordRules}
      autoComplete="new-password"
    />
  );
}
export function InputMaskDemo(_options?: { thumbnail?: boolean }) {
  return (
    <InputMask
      label="联系电话"
      mask="999-9999-9999? x99999"
      defaultValue="02155551234"
      inputMode="numeric"
      placeholder="021-5555-1234"
    />
  );
}
const listboxOptions: ListboxOption[] = [
  { value: 'react', label: 'React', description: '界面组件', group: '应用', icon: <FileText /> },
  {
    value: 'typescript',
    label: 'TypeScript',
    description: '类型系统',
    group: '应用',
    icon: <Terminal />,
  },
  {
    value: 'storybook',
    label: 'Storybook',
    description: '组件工作台',
    group: '工具',
    icon: <Settings />,
  },
  {
    value: 'legacy',
    label: '旧版构建器',
    description: '等待迁移',
    group: '工具',
    icon: <Folder />,
    disabled: true,
  },
];
export function ListboxDemo({ thumbnail = false }: { thumbnail?: boolean } = {}) {
  const [value, setValue] = React.useState<string[]>(['react']);
  return (
    <Stack>
      <Listbox
        label="项目技术栈"
        options={thumbnail ? listboxOptions.slice(0, 3) : listboxOptions}
        selectionMode="multiple"
        value={value}
        onValueChange={(next) => setValue(Array.isArray(next) ? next : [])}
        searchable={!thumbnail}
        clearable={!thumbnail}
      />
    </Stack>
  );
}
const asyncTechnologyOptions: AsyncComboboxOption[] = [
  { value: 'react', label: 'React', description: '界面组件' },
  { value: 'typescript', label: 'TypeScript', description: '类型系统' },
  { value: 'tailwind', label: 'Tailwind CSS', description: '样式工具' },
  { value: 'storybook', label: 'Storybook', description: '组件工作台' },
];
export function AsyncComboboxDemo() {
  const [value, setValue] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState('');
  return (
    <Stack>
      <Combobox
        label="异步查找技术栈"
        query={query}
        onQueryChange={setQuery}
        value={value}
        onValueChange={setValue}
        debounceMs={120}
        loadOptions={async (term, { signal }) => {
          await new Promise<void>((resolve, reject) => {
            const timer = window.setTimeout(resolve, 180);
            signal.addEventListener(
              'abort',
              () => {
                window.clearTimeout(timer);
                reject(new DOMException('Aborted', 'AbortError'));
              },
              { once: true },
            );
          });
          return asyncTechnologyOptions.filter((option) =>
            option.label.toLocaleLowerCase().includes(term.trim().toLocaleLowerCase()),
          );
        }}
        description="查询由宿主回调提供；组件取消旧请求并忽略过期结果。"
      />
      <output>
        query={JSON.stringify(query)} · value={value ?? 'null'}
      </output>
    </Stack>
  );
}
export function AsyncMultiSelectDemo() {
  const [value, setValue] = React.useState(['react']);
  const [query, setQuery] = React.useState('');
  return (
    <Stack>
      <Combobox
        multiple
        label="异步选择技术栈"
        query={query}
        onQueryChange={setQuery}
        value={value}
        onValueChange={setValue}
        selectedOptions={asyncTechnologyOptions.filter((option) => value.includes(option.value))}
        debounceMs={120}
        loadOptions={async (term, { signal }) => {
          await new Promise<void>((resolve, reject) => {
            const timer = window.setTimeout(resolve, 180);
            signal.addEventListener(
              'abort',
              () => {
                window.clearTimeout(timer);
                reject(new DOMException('Aborted', 'AbortError'));
              },
              { once: true },
            );
          });
          return asyncTechnologyOptions.filter((option) =>
            option.label.toLocaleLowerCase().includes(term.trim().toLocaleLowerCase()),
          );
        }}
        description="当前查询结果变化时，已选标签继续保留。"
      />
    </Stack>
  );
}
export function TextareaDemo() {
  const [resizable, setResizable] = React.useState(false);
  const [value, setValue] = React.useState('');
  return (
    <Stack>
      <P.Textarea
        aria-label="任务说明"
        rows={3}
        className="field-sizing-fixed"
        resizable={resizable}
        placeholder="描述你准备完成的工作…"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <P.Label>
        <P.Switch checked={resizable} onCheckedChange={setResizable} />
        允许调整高度
      </P.Label>
      <P.Textarea aria-label="不可编辑的说明" disabled defaultValue="已归档任务" />
    </Stack>
  );
}
export function LabelDemo() {
  const id = React.useId();
  return (
    <P.Field className="max-w-sm" label="工作目录" htmlFor={id}>
      <P.Input id={id} defaultValue="~/projects/ring" />
    </P.Field>
  );
}
export function FieldDemo() {
  const id = React.useId();
  return (
    <P.FieldSet className="max-w-sm">
      <P.FieldLegend>工作区设置</P.FieldLegend>
      <P.FieldGroup>
        <P.Field label="名称" htmlFor={`${id}-name`}>
          <P.Input id={`${id}-name`} defaultValue="Ring UI" />
        </P.Field>
        <P.Field data-invalid="true">
          <P.FieldLabel htmlFor={`${id}-path`}>目录</P.FieldLabel>
          <P.Input
            id={`${id}-path`}
            aria-invalid="true"
            aria-describedby={`${id}-error`}
            defaultValue=""
          />
          <P.FieldError id={`${id}-error`}>请选择一个有效目录。</P.FieldError>
        </P.Field>
      </P.FieldGroup>
    </P.FieldSet>
  );
}
export function InputGroupDemo() {
  const id = React.useId();
  const [domain, setDomain] = React.useState('studio');
  return (
    <P.Field label="工作区网址" htmlFor={id}>
      <P.InputGroup>
        <P.InputGroupAddon>
          <P.InputGroupText>https://</P.InputGroupText>
        </P.InputGroupAddon>
        <P.InputGroupInput
          id={id}
          value={domain}
          onChange={(event) => setDomain(event.target.value)}
          placeholder="工作区名称"
        />
        <P.InputGroupAddon align="inline-end">
          <P.InputGroupText>.example.com</P.InputGroupText>
        </P.InputGroupAddon>
      </P.InputGroup>
    </P.Field>
  );
}
export function CheckboxDemo() {
  const [selected, setSelected] = React.useState(['draft']);
  const files = [
    ['draft', '设计草稿'],
    ['notes', '评审记录'],
  ];
  return (
    <div className="grid w-fit gap-2">
      <P.Label>
        <P.Checkbox
          checked={selected.length === files.length}
          indeterminate={selected.length > 0 && selected.length < files.length}
          onCheckedChange={() =>
            setSelected(selected.length === files.length ? [] : files.map(([key]) => key))
          }
        />
        全部文件
      </P.Label>
      <div className="ml-2 grid gap-2 border-l border-border pl-4">
        {files.map(([key, name]) => (
          <P.Label key={key}>
            <P.Checkbox
              value={key}
              checked={selected.includes(key)}
              onCheckedChange={(on) =>
                setSelected((current) =>
                  on ? [...current, key] : current.filter((value) => value !== key),
                )
              }
            />
            {name}
          </P.Label>
        ))}
      </div>
      <P.Label className="text-muted-foreground">
        <P.Checkbox disabled defaultChecked />
        已归档文件
      </P.Label>
    </div>
  );
}
export function SwitchDemo() {
  const id = React.useId();
  const [checked, setChecked] = React.useState(true);
  return (
    <Stack>
      <Row>
        <P.Switch id={id} checked={checked} onCheckedChange={setChecked} />
        <P.Label htmlFor={id}>自动保存</P.Label>
        <P.Switch size="sm" aria-label="紧凑开关" defaultChecked />
        <P.Switch disabled aria-label="禁用开关" />
      </Row>
    </Stack>
  );
}
export function RadioGroupDemo() {
  const id = React.useId();
  const [value, setValue] = React.useState('local');
  return (
    <Stack>
      <P.RadioGroup aria-label="执行位置" value={value} onValueChange={setValue}>
        {[
          ['local', '本地'],
          ['worktree', '隔离工作区'],
          ['cloud', '云端（不可用）'],
        ].map(([key, label]) => (
          <Row key={key}>
            <P.RadioGroupItem id={`${id}-${key}`} value={key} disabled={key === 'cloud'} />
            <P.Label htmlFor={`${id}-${key}`}>{label}</P.Label>
          </Row>
        ))}
      </P.RadioGroup>
    </Stack>
  );
}
export function SliderDemo() {
  const [value, setValue] = React.useState<number[]>([60]);
  return (
    <Stack>
      <P.Label>上下文预算：{value[0]}%</P.Label>
      <P.Slider
        aria-label="上下文预算"
        value={value}
        onValueChange={(next) => setValue(Array.isArray(next) ? next : [next])}
      />
      <P.Slider aria-label="禁用范围" defaultValue={[20, 80]} disabled />
    </Stack>
  );
}
export function ToggleDemo() {
  return (
    <Row>
      <P.Toggle aria-label="粗体" variant="outline" defaultPressed>
        <Bold />
      </P.Toggle>
      <P.Toggle aria-label="斜体" variant="outline">
        <Italic />
      </P.Toggle>
      <P.Toggle aria-label="禁用下划线" variant="outline" disabled>
        <Underline />
      </P.Toggle>
    </Row>
  );
}
export function ToggleGroupDemo() {
  return (
    <P.ToggleGroup
      multiple
      defaultValue={['bold']}
      aria-label="文字格式"
      variant="outline"
      spacing={0}
    >
      <P.ToggleGroupItem value="bold" aria-label="粗体">
        <Bold />
      </P.ToggleGroupItem>
      <P.ToggleGroupItem value="italic" aria-label="斜体">
        <Italic />
      </P.ToggleGroupItem>
      <P.ToggleGroupItem value="underline" aria-label="下划线">
        <Underline />
      </P.ToggleGroupItem>
    </P.ToggleGroup>
  );
}
export function SelectDemo() {
  const [value, setValue] = React.useState<string | null>('local');
  const options = [
    { value: 'local', label: '本地工作区' },
    { value: 'worktree', label: '隔离工作区' },
    { value: 'cloud', label: '云端（不可用）' },
  ];
  return (
    <Stack>
      <SelectInput
        aria-label="选择执行位置"
        showClear
        filter
        className="w-60"
        value={value}
        onValueChange={setValue}
        options={options.map((option) => ({
          ...option,
          group: option.value === 'cloud' ? '远程' : '本机',
          disabled: option.value === 'cloud',
        }))}
        placeholder="选择位置"
      />
      <P.Select disabled>
        <P.SelectTrigger aria-label="禁用选择器">
          <P.SelectValue placeholder="当前不可用" />
        </P.SelectTrigger>
      </P.Select>
      <output className="sr-only">已选择：{value}</output>
    </Stack>
  );
}
export function ComboboxDemo() {
  const names = ['React', 'TypeScript', 'Tailwind CSS', 'Storybook', 'Base UI'];
  return (
    <Combobox
      label="查找技术栈"
      placeholder="输入名称筛选…"
      options={names.map((name) => ({ value: name, label: name }))}
    />
  );
}
export function AccordionDemo() {
  return (
    <P.Accordion className="w-full max-w-xl" defaultValue={['tokens']}>
      <P.AccordionItem value="tokens">
        <P.AccordionTrigger>如何统一主题？</P.AccordionTrigger>
        <P.AccordionContent>
          基础组件读取共享语义颜色、圆角与字体，应用只切换主题。
        </P.AccordionContent>
      </P.AccordionItem>
      <P.AccordionItem value="reuse">
        <P.AccordionTrigger>如何复用组件？</P.AccordionTrigger>
        <P.AccordionContent>保留官方组合 API，通过业务层封装具体流程。</P.AccordionContent>
      </P.AccordionItem>
      <P.AccordionItem value="disabled" disabled>
        <P.AccordionTrigger>暂不可用的章节</P.AccordionTrigger>
        <P.AccordionContent>禁用内容</P.AccordionContent>
      </P.AccordionItem>
    </P.Accordion>
  );
}
export function CollapsibleDemo() {
  return (
    <P.Collapsible className="w-full max-w-md">
      <P.CollapsibleTrigger render={<P.Button variant="outline" />}>
        <Folder />
        展开 3 个文件
        <ChevronDown />
      </P.CollapsibleTrigger>
      <P.CollapsibleContent>
        <div className="mt-2 space-y-2 rounded-surface border p-3 font-mono text-xs">
          <p>tokens.json</p>
          <p>theme.css</p>
          <p>button.tsx</p>
        </div>
      </P.CollapsibleContent>
    </P.Collapsible>
  );
}
export function TabsDemo() {
  return (
    <P.Tabs defaultValue="preview" className="w-full max-w-lg">
      <P.TabsList aria-label="查看方式">
        <P.TabsTrigger value="preview">预览</P.TabsTrigger>
        <P.TabsTrigger value="code">代码</P.TabsTrigger>
        <P.TabsTrigger value="history" disabled>
          历史
        </P.TabsTrigger>
      </P.TabsList>
      <P.TabsContent value="preview" className="p-4">
        组件预览内容
      </P.TabsContent>
      <P.TabsContent value="code" className="p-4 font-mono text-xs">
        {'<Button variant="outline">Save</Button>'}
      </P.TabsContent>
    </P.Tabs>
  );
}
function CompactNotificationDialogDemo() {
  const [open, setOpen] = React.useState(false);
  const [result, setResult] = React.useState('');
  const respond = (message: string) => {
    setResult(message);
    setOpen(false);
  };
  return (
    <>
      <P.Dialog open={open} onOpenChange={setOpen}>
        <P.DialogTrigger render={<P.Button variant="outline" />}>紧凑确认弹窗</P.DialogTrigger>
        <P.DialogContent variant="compact" showCloseButton={false}>
          <P.DialogHeader>
            <P.DialogTitle>启用任务通知</P.DialogTitle>
            <P.DialogDescription>任务结束时，显示本地提醒。</P.DialogDescription>
          </P.DialogHeader>
          <P.DialogFooter variant="compact">
            <P.Button
              variant="ghost"
              size="xs"
              onClick={() => respond('已选择不再询问 · 本地示例')}
            >
              不再询问
            </P.Button>
            <P.Button
              variant="secondary"
              size="xs"
              onClick={() => respond('已选择稍后处理 · 本地示例')}
            >
              暂不
            </P.Button>
            <P.Button
              variant="default"
              size="xs"
              onClick={() => respond('已允许示例提醒 · 未申请浏览器通知权限')}
            >
              允许
            </P.Button>
          </P.DialogFooter>
        </P.DialogContent>
      </P.Dialog>
      {result && <output aria-live="polite">{result}</output>}
    </>
  );
}

export function DialogDemo() {
  const [open, setOpen] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const id = React.useId();
  return (
    <Stack className="items-start">
      <P.Dialog open={open} onOpenChange={setOpen}>
        <P.DialogTrigger render={<P.Button variant="outline" />}>编辑项目</P.DialogTrigger>
        <P.DialogContent>
          <P.DialogHeader>
            <P.DialogTitle>编辑项目</P.DialogTitle>
            <P.DialogDescription>更新这个本地示例的显示名称。</P.DialogDescription>
          </P.DialogHeader>
          <P.Field>
            <P.FieldLabel htmlFor={id}>项目名称</P.FieldLabel>
            <P.Input id={id} defaultValue="Ring UI" />
          </P.Field>
          <P.DialogFooter>
            <P.DialogClose render={<P.Button variant="outline" />}>取消</P.DialogClose>
            <P.Button
              onClick={() => {
                setSaved(true);
                setOpen(false);
              }}
            >
              确认保存
            </P.Button>
          </P.DialogFooter>
        </P.DialogContent>
      </P.Dialog>
      <output aria-live="polite">{saved ? '项目已保存' : '尚未修改'}</output>
      <CompactNotificationDialogDemo />
    </Stack>
  );
}
export function AlertDialogDemo() {
  const [open, setOpen] = React.useState(false);
  const [archived, setArchived] = React.useState(false);
  return (
    <Stack className="items-start">
      <P.AlertDialog open={open} onOpenChange={setOpen}>
        <P.AlertDialogTrigger render={<P.Button variant="destructive" />}>
          归档示例任务
        </P.AlertDialogTrigger>
        <P.AlertDialogContent>
          <P.AlertDialogHeader>
            <P.AlertDialogTitle>归档任务？</P.AlertDialogTitle>
            <P.AlertDialogDescription>
              只改变当前示例状态，可使用重置按钮恢复。
            </P.AlertDialogDescription>
          </P.AlertDialogHeader>
          <P.AlertDialogFooter>
            <P.AlertDialogCancel>取消</P.AlertDialogCancel>
            <P.AlertDialogAction
              variant="destructive"
              onClick={() => {
                setArchived(true);
                setOpen(false);
              }}
            >
              确认归档
            </P.AlertDialogAction>
          </P.AlertDialogFooter>
        </P.AlertDialogContent>
      </P.AlertDialog>
      <Row>
        <output>{archived ? '已归档' : '进行中'}</output>
        {archived && (
          <P.Button variant="ghost" onClick={() => setArchived(false)}>
            重置
          </P.Button>
        )}
      </Row>
    </Stack>
  );
}
export function DropdownMenuDemo() {
  const [action, setAction] = React.useState('尚未执行');
  const [pinned, setPinned] = React.useState(false);
  return (
    <Stack className="items-start">
      <P.DropdownMenu>
        <P.DropdownMenuTrigger render={<P.Button variant="outline" />}>
          任务操作
          <ChevronDown />
        </P.DropdownMenuTrigger>
        <P.DropdownMenuContent>
          <P.DropdownMenuGroup>
            <P.DropdownMenuLabel>当前任务</P.DropdownMenuLabel>
            <P.DropdownMenuItem onClick={() => setAction('已复制任务链接')}>
              复制链接<P.DropdownMenuShortcut>⌘ C</P.DropdownMenuShortcut>
            </P.DropdownMenuItem>
            <P.DropdownMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>
              置顶任务
            </P.DropdownMenuCheckboxItem>
            <P.DropdownMenuSeparator />
            <P.DropdownMenuItem disabled>发布到云端</P.DropdownMenuItem>
            <P.DropdownMenuItem variant="destructive" onClick={() => setAction('已归档示例任务')}>
              归档任务
            </P.DropdownMenuItem>
          </P.DropdownMenuGroup>
        </P.DropdownMenuContent>
      </P.DropdownMenu>
      <output>
        {action}
        {pinned ? ' · 已置顶' : ''}
      </output>
    </Stack>
  );
}
export function ContextMenuDemo() {
  const [value, setValue] = React.useState('在此区域右键');
  return (
    <P.ContextMenu>
      <P.ContextMenuTrigger className="flex h-36 w-full max-w-md items-center justify-center rounded-surface border border-dashed text-muted-foreground">
        {value}
      </P.ContextMenuTrigger>
      <P.ContextMenuContent>
        <P.ContextMenuItem onClick={() => setValue('已打开任务')}>打开任务</P.ContextMenuItem>
        <P.ContextMenuItem onClick={() => setValue('已复制路径')}>复制路径</P.ContextMenuItem>
        <P.ContextMenuSeparator />
        <P.ContextMenuItem disabled>恢复历史版本</P.ContextMenuItem>
      </P.ContextMenuContent>
    </P.ContextMenu>
  );
}
export function PopoverDemo() {
  const id = React.useId();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <P.Popover>
        <P.PopoverTrigger render={<P.Button variant="outline" />}>查看请求路径</P.PopoverTrigger>
        <P.PopoverContent variant="list" align="start" aria-label="请求路径">
          <P.PopoverList aria-label="请求路径列表">
            <P.PopoverListItem metadata="HEAD · 16 次">
              <code>/health</code>
            </P.PopoverListItem>
            <P.PopoverListItem metadata="HEAD · 3 次">
              <code>/health/readiness</code>
            </P.PopoverListItem>
            <P.PopoverListItem metadata="HEAD · 2 次">路径未记录</P.PopoverListItem>
          </P.PopoverList>
        </P.PopoverContent>
      </P.Popover>
      <P.Popover>
        <P.PopoverTrigger render={<P.Button variant="outline" />}>显示设置</P.PopoverTrigger>
        <P.PopoverContent>
          <P.PopoverHeader>
            <P.PopoverTitle>显示设置</P.PopoverTitle>
            <P.PopoverDescription>调整当前工作区的显示方式。</P.PopoverDescription>
          </P.PopoverHeader>
          <P.Field orientation="horizontal">
            <P.Label htmlFor={id}>显示行号</P.Label>
            <P.Switch id={id} defaultChecked />
          </P.Field>
        </P.PopoverContent>
      </P.Popover>
      <P.Popover mode="hover">
        <P.PopoverTrigger render={<P.Button variant="ghost" />}>悬停预览</P.PopoverTrigger>
        <P.PopoverContent>
          <P.PopoverHeader>
            <P.PopoverTitle>Ring UI 组件库</P.PopoverTitle>
            <P.PopoverDescription>
              同一 Popover 支持点击交互与 mode="hover" 悬停预览。
            </P.PopoverDescription>
          </P.PopoverHeader>
          <P.Badge variant="secondary">本地文档</P.Badge>
        </P.PopoverContent>
      </P.Popover>
    </div>
  );
}
export function TooltipDemo() {
  return (
    <P.TooltipProvider delay={tokenMetrics['tooltip-delay']}>
      <P.Tooltip>
        <P.TooltipTrigger render={<P.Button variant="outline" size="icon" aria-label="新增任务" />}>
          <Plus />
        </P.TooltipTrigger>
        <P.TooltipContent>
          新增任务<P.Kbd>⌘ N</P.Kbd>
        </P.TooltipContent>
      </P.Tooltip>
    </P.TooltipProvider>
  );
}
export function DrawerDemo() {
  return (
    <P.Drawer>
      <P.DrawerTrigger render={<P.Button variant="outline" className="self-start" />}>
        打开任务详情
      </P.DrawerTrigger>
      <P.DrawerContent>
        <P.DrawerHeader>
          <P.DrawerTitle>任务详情</P.DrawerTitle>
          <P.DrawerDescription>按需展示的辅助面板。</P.DrawerDescription>
        </P.DrawerHeader>
        <div className="space-y-4 p-4">
          <P.Badge variant="secondary">本地草稿</P.Badge>
          <p className="text-sm">主题与组件已准备好，可继续查看变体和状态。</p>
        </div>
        <P.DrawerFooter>
          <P.DrawerClose render={<P.Button variant="outline" />}>完成</P.DrawerClose>
        </P.DrawerFooter>
      </P.DrawerContent>
    </P.Drawer>
  );
}
export function CardDemo() {
  const [connected, setConnected] = React.useState(false);
  return (
    <P.Card className="w-full max-w-sm">
      <P.CardHeader>
        <P.CardTitle>本地工作区</P.CardTitle>
        <P.CardDescription>独立的示例卡片，包含标题、内容和操作。</P.CardDescription>
        <P.CardAction>
          <P.Badge variant="outline">Demo</P.Badge>
        </P.CardAction>
      </P.CardHeader>
      <P.CardContent>
        <p className="text-sm">
          {connected ? '示例工作区已打开。' : '确认布局后，继续完善自己的组件。'}
        </p>
      </P.CardContent>
      <P.CardFooter>
        <P.Button onClick={() => setConnected(!connected)}>
          {connected ? '关闭工作区' : '打开工作区'}
        </P.Button>
      </P.CardFooter>
    </P.Card>
  );
}
export function AlertDemo() {
  return (
    <Stack>
      <P.Alert variant="info">
        <Info />
        <P.AlertTitle>修改已保存在本地，可继续调整主题与表面风格。</P.AlertTitle>
      </P.Alert>
      <P.Alert>
        <Info />
        <P.AlertTitle>默认工作区提示</P.AlertTitle>
        <P.AlertDescription>可以继续预览主题、密度和交互状态。</P.AlertDescription>
      </P.Alert>
      <P.Alert variant="destructive">
        <P.AlertTitle>验证未通过</P.AlertTitle>
        <P.AlertDescription>请补充项目名称后重试。</P.AlertDescription>
      </P.Alert>
    </Stack>
  );
}
export function EmptyDemo() {
  const [created, setCreated] = React.useState(false);
  return (
    <P.Empty className="max-w-lg border border-dashed">
      <P.EmptyHeader>
        <P.EmptyMedia variant="icon">
          <Inbox />
        </P.EmptyMedia>
        <P.EmptyTitle>{created ? '示例任务已创建' : '还没有任务'}</P.EmptyTitle>
        <P.EmptyDescription>
          {created ? '这个操作仅更新本地展示。' : '创建第一个任务，开始整理你的工作。'}
        </P.EmptyDescription>
      </P.EmptyHeader>
      <P.EmptyContent>
        <P.Button onClick={() => setCreated(!created)}>
          {created ? '重置示例' : '创建任务'}
        </P.Button>
      </P.EmptyContent>
    </P.Empty>
  );
}
export function AvatarDemo() {
  return (
    <Row>
      <P.Avatar size="sm">
        <P.AvatarFallback>R</P.AvatarFallback>
      </P.Avatar>
      <P.Avatar>
        <P.AvatarFallback>RU</P.AvatarFallback>
        <P.AvatarBadge>
          <Check />
        </P.AvatarBadge>
      </P.Avatar>
      <P.Avatar size="lg">
        <P.AvatarFallback>UI</P.AvatarFallback>
      </P.Avatar>
      <P.Avatar.Group>
        {['A', 'B', 'C'].map((name) => (
          <P.Avatar key={name}>
            <P.AvatarFallback>{name}</P.AvatarFallback>
          </P.Avatar>
        ))}
        <P.Avatar.GroupCount>+2</P.Avatar.GroupCount>
      </P.Avatar.Group>
    </Row>
  );
}
export function SkeletonDemo() {
  return (
    <div className="flex w-full max-w-sm gap-3" role="status" aria-label="正在载入任务">
      <P.Skeleton className="size-10 rounded-full" />
      <div className="flex-1 space-y-2">
        <P.Skeleton className="h-4 w-3/4" />
        <P.Skeleton className="h-4 w-full" />
        <P.Skeleton className="h-4 w-1/2" />
      </div>
      <span className="sr-only">正在载入任务</span>
    </div>
  );
}
export function SpinnerDemo() {
  return (
    <Row>
      <P.Spinner aria-label="正在加载" />
      <span>正在加载组件…</span>
      <P.Button disabled>
        <P.Spinner />
        处理中
      </P.Button>
    </Row>
  );
}
export function SeparatorDemo() {
  return (
    <Stack>
      <p>组件库 / 基础层</p>
      <P.Separator />
      <div className="flex h-5 items-center gap-3">
        <span>文档</span>
        <P.Separator orientation="vertical" />
        <span>示例</span>
        <P.Separator orientation="vertical" />
        <span>源码</span>
      </div>
    </Stack>
  );
}
export function ScrollAreaDemo({
  rowCount = 18,
  variant = 'inset',
}: { rowCount?: number; variant?: 'default' | 'inset' } = {}) {
  return (
    <P.ScrollArea
      variant={variant}
      className="h-48 w-72 max-w-full rounded-lg border"
      aria-label="文件列表"
    >
      <div>
        {Array.from({ length: Math.max(1, Math.min(50, Math.floor(rowCount))) }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-[var(--rui-content-gap-sm)] py-[var(--rui-component-menu-item-padding-y)] text-sm leading-[var(--rui-component-menu-item-line-height)]"
          >
            <FileText className="size-4 text-muted-foreground" />
            component-{String(index + 1).padStart(2, '0')}.tsx
          </div>
        ))}
      </div>
    </P.ScrollArea>
  );
}
export function ProgressDemo() {
  const [value, setValue] = React.useState(45);
  return (
    <Stack>
      <P.Progress value={value}>
        <P.ProgressLabel>组件检查</P.ProgressLabel>
        <P.ProgressValue />
      </P.Progress>
      <Row>
        <P.Button variant="outline" size="sm" onClick={() => setValue(Math.min(100, value + 10))}>
          增加进度
        </P.Button>
        <P.Button variant="ghost" size="sm" onClick={() => setValue(0)}>
          重置
        </P.Button>
      </Row>
    </Stack>
  );
}
export function PaginationDemo() {
  const [page, setPage] = React.useState(1);
  return (
    <Stack>
      <P.Pagination>
        <P.PaginationContent>
          <P.PaginationItem>
            <P.PaginationPrevious
              href="#previous"
              onClick={(event) => {
                event.preventDefault();
                setPage(Math.max(1, page - 1));
              }}
            />
          </P.PaginationItem>
          {[1, 2, 3].map((value) => (
            <P.PaginationItem key={value}>
              <P.PaginationLink
                href={`#page-${value}`}
                isActive={page === value}
                onClick={(event) => {
                  event.preventDefault();
                  setPage(value);
                }}
              >
                {value}
              </P.PaginationLink>
            </P.PaginationItem>
          ))}
          <P.PaginationItem>
            <P.PaginationNext
              href="#next"
              onClick={(event) => {
                event.preventDefault();
                setPage(Math.min(3, page + 1));
              }}
            />
          </P.PaginationItem>
        </P.PaginationContent>
      </P.Pagination>
      <Note>第 {page} 页</Note>
    </Stack>
  );
}
export function BreadcrumbDemo() {
  const [place, setPlace] = React.useState('Button');
  return (
    <Stack spacing="related">
      <P.Breadcrumb>
        <P.BreadcrumbList>
          <P.BreadcrumbItem>
            <P.BreadcrumbLink
              href="#library"
              onClick={(event) => {
                event.preventDefault();
                setPlace('组件库');
              }}
            >
              组件库
            </P.BreadcrumbLink>
          </P.BreadcrumbItem>
          <P.BreadcrumbSeparator />
          <P.BreadcrumbItem>
            <P.BreadcrumbLink
              href="#basic"
              onClick={(event) => {
                event.preventDefault();
                setPlace('基础组件');
              }}
            >
              基础组件
            </P.BreadcrumbLink>
          </P.BreadcrumbItem>
          <P.BreadcrumbSeparator />
          <P.BreadcrumbItem>
            <P.BreadcrumbPage>Button</P.BreadcrumbPage>
          </P.BreadcrumbItem>
        </P.BreadcrumbList>
      </P.Breadcrumb>
      <Note>当前选择：{place}</Note>
    </Stack>
  );
}
export function CommandDemo() {
  const [selection, setSelection] = React.useState('');
  return (
    <Stack>
      <P.Command className="max-w-md">
        <P.CommandInput aria-label="搜索命令" placeholder="搜索命令…" />
        <P.CommandList>
          <P.CommandEmpty>没有匹配的命令。</P.CommandEmpty>
          <P.CommandGroup heading="工作区">
            <P.CommandItem onSelect={() => setSelection('新建任务')}>
              <Plus />
              新建任务<P.CommandShortcut>⌘ N</P.CommandShortcut>
            </P.CommandItem>
            <P.CommandItem onSelect={() => setSelection('打开设置')}>
              <Settings />
              打开设置
            </P.CommandItem>
            <P.CommandItem disabled>同步云端</P.CommandItem>
          </P.CommandGroup>
        </P.CommandList>
      </P.Command>
      {selection && <output role="status">已执行{selection}</output>}
    </Stack>
  );
}
export function SplitterDemo() {
  return (
    <P.Splitter orientation="horizontal" className="min-h-44 w-full max-w-xl rounded-lg border">
      <P.SplitterPanel defaultSize="35%" minSize="20%">
        <div className="flex h-44 items-center justify-center p-3">导航</div>
      </P.SplitterPanel>
      <P.SplitterHandle withHandle aria-label="调整面板宽度" />
      <P.SplitterPanel defaultSize="65%" minSize="30%">
        <div className="flex h-44 items-center justify-center p-3">
          拖动分隔线，或聚焦后使用方向键
        </div>
      </P.SplitterPanel>
    </P.Splitter>
  );
}
export function SidebarDemo({ thumbnail = false }: { thumbnail?: boolean } = {}) {
  const [active, setActive] = React.useState('收件箱');
  return (
    <P.SidebarProvider
      keyboardShortcut={!thumbnail}
      className="min-h-80 overflow-hidden rounded-lg border"
    >
      <P.Sidebar collapsible="none" className="min-h-80">
        <P.SidebarHeader>
          <P.SidebarInput aria-label="搜索任务" placeholder="搜索任务…" />
        </P.SidebarHeader>
        <P.SidebarContent>
          <P.SidebarGroup>
            <P.SidebarGroupLabel>工作区</P.SidebarGroupLabel>
            <P.SidebarGroupContent>
              <P.SidebarMenu>
                {[
                  ['收件箱', Inbox],
                  ['任务', FileText],
                  ['设置', Settings],
                ].map(([label, icon]) => {
                  const Icon = icon as typeof Inbox;
                  return (
                    <P.SidebarMenuItem key={String(label)}>
                      <P.SidebarMenuButton
                        isActive={active === label}
                        onClick={() => setActive(String(label))}
                      >
                        <Icon />
                        <span>{String(label)}</span>
                      </P.SidebarMenuButton>
                    </P.SidebarMenuItem>
                  );
                })}
              </P.SidebarMenu>
            </P.SidebarGroupContent>
          </P.SidebarGroup>
        </P.SidebarContent>
        <P.SidebarFooter>
          <P.SidebarMenu>
            <P.SidebarMenuItem>
              <P.SidebarMenuButton>
                <P.Avatar size="sm">
                  <P.AvatarFallback>R</P.AvatarFallback>
                </P.Avatar>
                本地工作区
              </P.SidebarMenuButton>
            </P.SidebarMenuItem>
          </P.SidebarMenu>
        </P.SidebarFooter>
      </P.Sidebar>
      <div className="flex flex-1 items-center justify-center p-6 text-sm">{active}</div>
    </P.SidebarProvider>
  );
}
export function AspectRatioDemo() {
  return (
    <div className="w-full max-w-md">
      <P.AspectRatio
        ratio={16 / 9}
        className="flex items-center justify-center rounded-lg border bg-muted text-muted-foreground"
      >
        <div className="text-center">
          <Terminal className="mx-auto mb-2 size-8" />
          <p>16:9 预览区域</p>
        </div>
      </P.AspectRatio>
    </div>
  );
}
const gallerySources = [
  'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NjAiIGhlaWdodD0iNTQwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMjcyNzJhIi8+PHBhdGggZD0iTTAgNDMwTDIxMCAyNTBsMTUwIDEyMCAxOTAtMjEwIDQxMCAzODBIMHoiIGZpbGw9IiM3MTcxN2EiLz48Y2lyY2xlIGN4PSI3MzUiIGN5PSIxNDUiIHI9IjU4IiBmaWxsPSIjZDRkNGQ4Ii8+PC9zdmc+',
  'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NjAiIGhlaWdodD0iNTQwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZTRlNGU3Ii8+PHJlY3QgeD0iMTEwIiB5PSI4MCIgd2lkdGg9Ijc0MCIgaGVpZ2h0PSIzODAiIHJ4PSIyNCIgZmlsbD0iI2ExYTFhYSIvPjxyZWN0IHg9IjE2NSIgeT0iMTQwIiB3aWR0aD0iNjMwIiBoZWlnaHQ9IjQwIiByeD0iOCIgZmlsbD0iIzNmM2Y0NiIvPjxyZWN0IHg9IjE2NSIgeT0iMjIwIiB3aWR0aD0iMjYwIiBoZWlnaHQ9IjE4MCIgcng9IjEyIiBmaWxsPSIjZmFmYWZhIi8+PHJlY3QgeD0iNDYwIiB5PSIyMjAiIHdpZHRoPSIzMzUiIGhlaWdodD0iMTgwIiByeD0iMTIiIGZpbGw9IiM3MTcxN2EiLz48L3N2Zz4=',
  'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NjAiIGhlaWdodD0iNTQwIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMTgxODFiIi8+PGcgZmlsbD0iI2ExYTFhYSI+PGNpcmNsZSBjeD0iMjgwIiBjeT0iMjcwIiByPSIxMzAiLz48Y2lyY2xlIGN4PSI2ODAiIGN5PSIyNzAiIHI9IjEzMCIvPjwvZz48cGF0aCBkPSJNMjgwIDI3MGg0MDAiIHN0cm9rZT0iI2ZhZmFmYSIgc3Ryb2tlLXdpZHRoPSIyNCIvPjwvc3ZnPg==',
];
export const galleryDemoItems: ImageGalleryItem[] = gallerySources.map((src, index) => ({
  id: `gallery-${index + 1}`,
  src,
  alt: ['山形工作区占位图', '面板工作区占位图', '连接状态占位图'][index] ?? `示例图 ${index + 1}`,
  title: ['视觉方向', '工作区布局', '连接关系'][index],
  description: '本地 SVG 示例资源，不请求外部服务。',
}));
const galleryThumbnailItems = galleryDemoItems.map(({ id, src, alt }) => ({ id, src, alt }));
export function ImageGalleryDemo({ thumbnail = false }: { thumbnail?: boolean } = {}) {
  const [activeId, setActiveId] = React.useState(galleryDemoItems[0]?.id);
  return (
    <div className={thumbnail ? 'mx-auto w-full max-w-48' : 'w-full max-w-xl'}>
      <ImageGallery
        items={thumbnail ? galleryThumbnailItems : galleryDemoItems}
        activeId={activeId}
        onActiveChange={setActiveId}
        onRetry={() => {}}
      />
    </div>
  );
}
export const carouselDemoItems = [
  { id: 'review', eyebrow: '01', title: '检查变更', description: '查看文件差异与自动检查结果。' },
  { id: 'run', eyebrow: '02', title: '运行任务', description: '在本地工作区执行已确认的步骤。' },
  {
    id: 'artifact',
    eyebrow: '03',
    title: '预览产物',
    description: '确认组件在实际工作面中的层级。',
  },
  { id: 'share', eyebrow: '04', title: '交付结果', description: '整理验证证据并交给使用方。' },
];
export function CarouselDemo({ thumbnail = false }: { thumbnail?: boolean } = {}) {
  return (
    <div className="w-full max-w-xl">
      <Carousel
        items={carouselDemoItems}
        getItemId={(item) => item.id}
        renderItem={(item) => (
          <article
            className={`${panelSurfaceClassName} ${
              thumbnail
                ? 'min-h-28 rounded-[var(--rui-radius-surface)] p-[var(--rui-content-padding)]'
                : 'min-h-36 rounded-[var(--rui-radius-surface)] p-[var(--rui-content-padding)]'
            }`}
          >
            <p className="text-xs text-muted-foreground">步骤 {item.eyebrow}</p>
            <h3 className="mt-[var(--rui-space-2)] text-sm font-medium">{item.title}</h3>
            <p className="mt-[var(--rui-space-1)] text-xs leading-relaxed text-muted-foreground">
              {item.description}
            </p>
          </article>
        )}
        label="本地任务流程"
      />
    </div>
  );
}
export function InputOTPDemo() {
  const id = React.useId();
  const [value, setValue] = React.useState('');
  return (
    <P.Field label="六位验证码" htmlFor={id}>
      <P.InputOtp id={id} length={6} integerOnly value={value} onChange={setValue} />
    </P.Field>
  );
}
export function ItemDemo() {
  const [installed, setInstalled] = React.useState(false);
  return (
    <P.Item variant="outline" className="max-w-xl">
      <P.ItemMedia variant="icon">
        <Folder />
      </P.ItemMedia>
      <P.ItemContent>
        <P.ItemTitle>个人组件库</P.ItemTitle>
        <P.ItemDescription>基础、复杂与 AI 组件共享一个主题。</P.ItemDescription>
      </P.ItemContent>
      <P.ItemActions>
        <P.Button variant="outline" size="sm" onClick={() => setInstalled(!installed)}>
          {installed ? '已添加' : '添加'}
        </P.Button>
      </P.ItemActions>
    </P.Item>
  );
}
export function KbdDemo() {
  return (
    <Row>
      <span>快速搜索</span>
      <P.KbdGroup>
        <P.Kbd>⌘</P.Kbd>
        <P.Kbd>K</P.Kbd>
      </P.KbdGroup>
      <span>换行</span>
      <P.Kbd>Shift ↵</P.Kbd>
      <span>关闭</span>
      <P.Kbd>Esc</P.Kbd>
    </Row>
  );
}

export function NavigationMenuDemo() {
  const [page, setPage] = React.useState('选择一个文档');
  return (
    <Stack>
      <P.NavigationMenu>
        <P.NavigationMenuList>
          <P.NavigationMenuItem>
            <P.NavigationMenuTrigger>组件文档</P.NavigationMenuTrigger>
            <P.NavigationMenuContent className="w-60">
              {['基础组件', '复杂组件', 'AI 组件'].map((label) => (
                <P.NavigationMenuLink
                  key={label}
                  href={`#${label}`}
                  onClick={(event) => {
                    event.preventDefault();
                    setPage(label);
                  }}
                >
                  {label}
                </P.NavigationMenuLink>
              ))}
            </P.NavigationMenuContent>
          </P.NavigationMenuItem>
          <P.NavigationMenuItem>
            <P.NavigationMenuLink
              href="#tokens"
              onClick={(event) => {
                event.preventDefault();
                setPage('设计 Tokens');
              }}
            >
              设计 Tokens
            </P.NavigationMenuLink>
          </P.NavigationMenuItem>
        </P.NavigationMenuList>
      </P.NavigationMenu>
      <Note>{page}</Note>
    </Stack>
  );
}
export function MenubarDemo() {
  const [action, setAction] = React.useState('尚未执行');
  return (
    <Stack>
      <P.Menubar>
        <P.MenubarMenu>
          <P.MenubarTrigger>文件</P.MenubarTrigger>
          <P.MenubarContent>
            <P.MenubarItem onClick={() => setAction('新建任务')}>
              新建任务<P.MenubarShortcut>⌘ N</P.MenubarShortcut>
            </P.MenubarItem>
            <P.MenubarItem onClick={() => setAction('打开工作区')}>打开工作区</P.MenubarItem>
            <P.MenubarSeparator />
            <P.MenubarItem disabled>导出到云端</P.MenubarItem>
          </P.MenubarContent>
        </P.MenubarMenu>
        <P.MenubarMenu>
          <P.MenubarTrigger>查看</P.MenubarTrigger>
          <P.MenubarContent>
            <P.MenubarItem onClick={() => setAction('显示文档')}>显示文档</P.MenubarItem>
            <P.MenubarItem onClick={() => setAction('显示组件')}>显示组件</P.MenubarItem>
          </P.MenubarContent>
        </P.MenubarMenu>
      </P.Menubar>
      <Note>{action}</Note>
    </Stack>
  );
}

export interface BasicCatalogEntry {
  id: string;
  name: string;
  description: string;
  component: React.ComponentType;
}
export function SectionLabelDemo() {
  return (
    <div className="grid w-full max-w-md gap-1">
      <SectionLabel>Turn 1</SectionLabel>
      <p className="text-sm text-muted-foreground">本地示例：第一轮读取了 4 个事件。</p>
      <SectionLabel trailing="12 条" divider>
        Turn 2
      </SectionLabel>
      <p className="text-sm text-muted-foreground">分隔线把后续分组与上一组隔开。</p>
      <SectionLabel as="div">今天</SectionLabel>
    </div>
  );
}

export const basicCatalog: BasicCatalogEntry[] = [
  {
    id: 'dashboard',
    name: 'Dashboard / 工作台区域',
    description: '统一可用宽度、完整侧栏、导航行、桌面折叠、窄屏抽屉与主区域滚动。',
    component: DashboardDemo,
  },
  {
    id: 'composition',
    name: 'Composition / 页面积木',
    description: 'Dashboard 管理完整导航与滚动，Page 与 Panel 分别持有页面和面板区域的主题间距。',
    component: CompositionDemo,
  },
  {
    id: 'section-label',
    name: 'SectionLabel',
    description: '高密列表中的轮次、日期等轻量分组标签。',
    component: SectionLabelDemo,
  },
  {
    id: 'scroll-top',
    name: 'ScrollTop',
    description: '独立滚动目标、阈值、返回顶部与焦点恢复。',
    component: ScrollTopDemo,
  },
  {
    id: 'one-time-code',
    name: 'OneTimeCode',
    description: '受宿主管理的验证码展示、锁定、有效期与异步复制。',
    component: OneTimeCodeDemo,
  },
  {
    id: 'button',
    name: 'Button',
    description: '六种操作层级、尺寸、禁用与加载状态。',
    component: ButtonDemo,
  },
  {
    id: 'button-group',
    name: 'Button Group',
    description: '相邻操作、分隔与共享边缘。',
    component: ButtonGroupDemo,
  },
  {
    id: 'badge',
    name: 'Badge',
    description: '轻量标签、状态与图标组合。',
    component: BadgeDemo,
  },
  {
    id: 'input',
    name: 'Input',
    description: '文本输入、中文、只读、错误与禁用。',
    component: InputDemo,
  },
  {
    id: 'input-tags',
    name: 'InputTags',
    description: '任意标签创建、去重、上限、编辑与删除。',
    component: InputTagsDemo,
  },
  {
    id: 'color-picker',
    name: 'ColorPicker / ColorInput',
    description: '颜色文本、色板、通道、格式与透明度。',
    component: ColorPickerDemo,
  },
  {
    id: 'password-input',
    name: 'InputPassword',
    description: '显隐、规则、强度反馈与宿主校验接点。',
    component: PasswordInputDemo,
  },
  {
    id: 'input-mask',
    name: 'InputMask',
    description: 'raw/display 双值、可选段、粘贴、光标与 IME。',
    component: InputMaskDemo,
  },
  {
    id: 'listbox',
    name: 'Listbox',
    description: '常驻单选或多选列表、分组、搜索、富选项与范围选择。',
    component: ListboxDemo,
  },
  {
    id: 'textarea',
    name: 'Textarea',
    description: '多行编辑与字数反馈。',
    component: TextareaDemo,
  },
  {
    id: 'field',
    name: 'Field',
    description: '标签、说明、错误与字段分组。',
    component: FieldDemo,
  },
  {
    id: 'input-group',
    name: 'Input Group',
    description: '前后缀、快捷键与输入操作。',
    component: InputGroupDemo,
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    description: '选中、部分选中、错误与禁用。',
    component: CheckboxDemo,
  },
  {
    id: 'switch',
    name: 'Switch',
    description: '即时布尔设置与紧凑变体。',
    component: SwitchDemo,
  },
  {
    id: 'radio-group',
    name: 'Radio Group',
    description: '互斥选项与键盘移动。',
    component: RadioGroupDemo,
  },
  {
    id: 'slider',
    name: 'Slider',
    description: '连续数值、范围与禁用状态。',
    component: SliderDemo,
  },
  {
    id: 'toggle',
    name: 'Toggle',
    description: '独立可切换操作。',
    component: ToggleDemo,
  },
  {
    id: 'toggle-group',
    name: 'Toggle Group',
    description: '可多选的工具栏按钮组。',
    component: ToggleGroupDemo,
  },
  {
    id: 'select',
    name: 'Select',
    description: '可控单选、分组与禁用选项。',
    component: SelectDemo,
  },
  {
    id: 'combobox',
    name: 'Combobox',
    description: '可搜索选项、清除与空结果。',
    component: ComboboxDemo,
  },
  {
    id: 'accordion',
    name: 'Accordion',
    description: '分组折叠内容与禁用章节。',
    component: AccordionDemo,
  },
  {
    id: 'collapsible',
    name: 'Collapsible',
    description: '按需展开的辅助内容。',
    component: CollapsibleDemo,
  },
  {
    id: 'tabs',
    name: 'Tabs',
    description: '预览/代码切换与禁用标签。',
    component: TabsDemo,
  },
  {
    id: 'dialog',
    name: 'Dialog',
    description: '可控模态、表单、保存与焦点恢复。',
    component: DialogDemo,
  },
  {
    id: 'alert-dialog',
    name: 'Alert Dialog',
    description: '确认操作与可恢复的本地反馈。',
    component: AlertDialogDemo,
  },
  {
    id: 'dropdown-menu',
    name: 'Dropdown Menu',
    description: '操作、快捷键、复选与禁用条目。',
    component: DropdownMenuDemo,
  },
  {
    id: 'context-menu',
    name: 'Context Menu',
    description: '右键打开的上下文操作。',
    component: ContextMenuDemo,
  },
  {
    id: 'popover',
    name: 'Popover',
    description: '与触发器关联的辅助设置。',
    component: PopoverDemo,
  },
  {
    id: 'tooltip',
    name: 'Tooltip',
    description: '悬停与键盘焦点说明。',
    component: TooltipDemo,
  },
  {
    id: 'drawer',
    name: 'Drawer',
    description: '按需打开的任务详情抽屉。',
    component: DrawerDemo,
  },
  {
    id: 'card',
    name: 'Card',
    description: '标题、内容、动作与页脚组合。',
    component: CardDemo,
  },
  {
    id: 'alert',
    name: 'Alert',
    description: '信息与错误提示。',
    component: AlertDemo,
  },
  {
    id: 'empty',
    name: 'Empty',
    description: '可执行下一步的空状态。',
    component: EmptyDemo,
  },
  {
    id: 'avatar',
    name: 'Avatar',
    description: '回退文字、尺寸与头像组。',
    component: AvatarDemo,
  },
  {
    id: 'skeleton',
    name: 'Skeleton',
    description: '结构稳定的加载占位。',
    component: SkeletonDemo,
  },
  {
    id: 'spinner',
    name: 'Spinner',
    description: '加载指示与按钮组合。',
    component: SpinnerDemo,
  },
  {
    id: 'separator',
    name: 'Separator',
    description: '水平与垂直分隔。',
    component: SeparatorDemo,
  },
  {
    id: 'scroll-area',
    name: 'Scroll Area',
    description: '可滚动文件列表与细滚动条。',
    component: ScrollAreaDemo,
  },
  {
    id: 'progress',
    name: 'Progress',
    description: '数值进度、标签与重置操作。',
    component: ProgressDemo,
  },
  {
    id: 'pagination',
    name: 'Pagination',
    description: '页码选择与相邻页导航。',
    component: PaginationDemo,
  },
  {
    id: 'breadcrumb',
    name: 'Breadcrumb',
    description: '层级导航与当前页标识。',
    component: BreadcrumbDemo,
  },
  {
    id: 'command',
    name: 'Command',
    description: '可过滤命令列表与选择反馈。',
    component: CommandDemo,
  },
  {
    id: 'splitter',
    name: 'Splitter',
    description: '鼠标与键盘可调整的双面板。',
    component: SplitterDemo,
  },
  {
    id: 'sidebar',
    name: 'Sidebar',
    description: '搜索、分组、活动行与页脚。',
    component: SidebarDemo,
  },
  {
    id: 'aspect-ratio',
    name: 'Aspect Ratio',
    description: '保持固定比例的内容容器。',
    component: AspectRatioDemo,
  },
  {
    id: 'image-gallery',
    name: 'ImageGallery',
    description: '缩略图、放大预览、图像状态与键盘导航。',
    component: ImageGalleryDemo,
  },
  {
    id: 'carousel',
    name: 'Carousel',
    description: '受控分页、指示器、手势与可暂停自动播放。',
    component: CarouselDemo,
  },
  {
    id: 'compare',
    name: 'Compare',
    description: '横纵图像或内容重叠对比、受控比例与键盘范围。',
    component: CompareDemo,
  },
  {
    id: 'input-otp',
    name: 'InputOtp',
    description: '分组验证码输入与完成反馈。',
    component: InputOTPDemo,
  },
  {
    id: 'item',
    name: 'Item',
    description: '媒体、描述、内容与行内操作。',
    component: ItemDemo,
  },
  {
    id: 'kbd',
    name: 'Kbd',
    description: '单键与组合快捷键提示。',
    component: KbdDemo,
  },
  {
    id: 'navigation-menu',
    name: 'Navigation Menu',
    description: '产品导航与文档入口。',
    component: NavigationMenuDemo,
  },
  {
    id: 'menubar',
    name: 'Menubar',
    description: '桌面菜单栏与分组命令。',
    component: MenubarDemo,
  },
  {
    id: 'toast',
    name: 'Toast',
    description: 'Base UI 管理的通知、撤销动作与异步反馈。',
    component: ToastDemo,
  },
  {
    id: 'number-field',
    name: 'InputNumber',
    description: '本地化数值输入、步进、边界与空值。',
    component: NumberFieldDemo,
  },
  {
    id: 'meter',
    name: 'Meter',
    description: '单值与多段构成测量。',
    component: MeterDemo,
  },
  {
    id: 'rating',
    name: 'Rating',
    description: '可读、可编辑且支持精度的评分输入。',
    component: RatingDemo,
  },
  { id: 'knob', name: 'Knob', description: '紧凑圆形单值输入与可读读数。', component: KnobDemo },
];

export function ToastDemo({
  mode = 'default',
}: { mode?: 'default' | 'undo' | 'async' | 'error' } = {}) {
  return (
    <ToastProvider timeout={0}>
      <ToastDemoActions mode={mode} />
    </ToastProvider>
  );
}
function ToastDemoActions({ mode }: { mode: 'default' | 'undo' | 'async' | 'error' }) {
  const manager = useToastManager();
  const [archived, setArchived] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  async function save() {
    setPending(true);
    try {
      await manager.promise(
        new Promise<string>((resolve) => setTimeout(() => resolve('本地设置'), 400)),
        {
          loading: { title: '正在保存设置', description: '本地异步演示。', type: 'loading' },
          success: (value) => ({
            title: '设置已保存',
            description: `${value}已更新。`,
            type: 'success',
          }),
          error: { title: '保存失败', description: '请重试。', type: 'error' },
        },
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <Stack>
      <Row>
        {mode === 'default' && (
          <P.Button
            onClick={() =>
              manager.add({
                title: '更改已保存',
                description: '组件偏好已保存在本地示例中。',
                type: 'success',
              })
            }
          >
            显示通知
          </P.Button>
        )}
        {mode === 'undo' && (
          <P.Button
            variant="outline"
            disabled={archived}
            onClick={() => {
              setArchived(true);
              const id = manager.add({
                title: '任务已归档',
                description: '可以立即撤销本地示例操作。',
                actionProps: {
                  children: '撤销归档',
                  onClick: () => {
                    setArchived(false);
                    manager.close(id);
                  },
                },
              });
            }}
          >
            归档示例任务
          </P.Button>
        )}
        {mode === 'async' && (
          <P.Button disabled={pending} onClick={() => void save()}>
            {pending && <P.Spinner />}保存设置
          </P.Button>
        )}
        {mode === 'error' && (
          <P.Button
            variant="outline"
            onClick={() =>
              manager.add({
                title: '连接失败',
                description: '这是本地错误示例；请检查地址后重试。',
                type: 'error',
                priority: 'high',
              })
            }
          >
            显示错误通知
          </P.Button>
        )}
      </Row>
      {mode === 'undo' && <output>{archived ? '任务状态：已归档' : '任务状态：进行中'}</output>}
      <Note>通知由 Base UI 管理公告、关闭和焦点；F6 可进入通知区域。所有操作仅更新本地示例。</Note>
    </Stack>
  );
}

const multiSelectOptions = [
  { value: 'react', label: 'React' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'tailwind', label: 'Tailwind CSS' },
  { value: 'storybook', label: 'Storybook' },
  { value: 'legacy', label: '旧版框架（不可用）', disabled: true },
];
export function MultiSelectDemo({
  state = 'default',
}: { state?: 'default' | 'disabled' | 'loading' | 'empty' | 'invalid' } = {}) {
  const [value, setValue] = React.useState<string[]>(['react']);
  return (
    <Stack>
      <Combobox
        multiple
        label="项目技术栈"
        options={state === 'empty' ? [] : multiSelectOptions}
        value={state === 'empty' ? [] : value}
        onValueChange={setValue}
        disabled={state === 'disabled'}
        loading={state === 'loading'}
        error={state === 'invalid' ? '请至少保留两个技术标签。' : undefined}
        description="输入关键词筛选；可用键盘移动到标签并移除。"
      />
      <output>已选择：{state === 'empty' ? '无' : value.join(', ') || '无'}</output>
    </Stack>
  );
}

export function NumberFieldDemo({
  state = 'default',
}: { state?: 'default' | 'currency' | 'disabled' | 'invalid' | 'empty' } = {}) {
  const [value, setValue] = React.useState<number | null>(
    state === 'empty' ? null : state === 'currency' ? 125.5 : 2,
  );
  return (
    <Stack>
      <InputNumber
        label={state === 'currency' ? '月度预算' : '并发任务数'}
        value={value}
        onValueChange={setValue}
        min={state === 'currency' ? 0 : 1}
        max={state === 'currency' ? 1000 : 8}
        step={state === 'currency' ? 0.5 : 1}
        format={state === 'currency' ? { style: 'currency', currency: 'CNY' } : undefined}
        locale="zh-CN"
        disabled={state === 'disabled'}
        inputPlaceholder="输入数值"
        error={state === 'invalid' ? '当前方案最多允许 1 个并发任务。' : undefined}
        description={state === 'currency' ? '步长 ¥0.50' : '范围 1–8'}
      />
      <output className="sr-only">当前数值：{value ?? '空'}</output>
      {state === 'disabled' && <InputNumber label="只读配额" value={8} readOnly />}
    </Stack>
  );
}

export function MeterDemo({
  state = 'default',
}: { state?: 'default' | 'warning' | 'zero' | 'quality' } = {}) {
  const [value, setValue] = React.useState(
    state === 'warning' ? 116 : state === 'zero' ? 0 : state === 'quality' ? 82 : 68,
  );
  const quality = state === 'quality';
  const max = quality ? 100 : 128;
  return (
    <Stack>
      <Meter
        label={quality ? '数据完整度' : '工作区存储'}
        min={0}
        max={max}
        value={value}
        valueLabel={quality ? `${value}%` : `${value} / 128 GB`}
        tone={state === 'warning' ? 'warning' : quality ? 'success' : 'default'}
        description={
          state === 'warning'
            ? '容量接近上限，请整理已有文件。'
            : quality
              ? '这是当前数据质量测量，不表示后台任务进度。'
              : '展示当前已用容量；不表示任务完成百分比。'
        }
      />
      <Row>
        <P.Button variant="outline" size="sm" onClick={() => setValue(Math.min(max, value + 8))}>
          增加示例值
        </P.Button>
        <P.Button variant="ghost" size="sm" onClick={() => setValue(0)}>
          归零
        </P.Button>
      </Row>
      {state === 'default' && (
        <Meter
          label="工作区存储构成"
          items={[
            { id: 'projects', label: '项目文件', value: 42, tone: 'default' },
            { id: 'indexes', label: '本地索引', value: 18, tone: 'accent' },
            { id: 'cache', label: '缓存', value: 12, tone: 'muted' },
          ]}
          max={128}
          formatValue={(itemValue) => `${itemValue} GB`}
          description="同一 Meter 支持单标量与分段构成；任务完成进度可使用 ProgressGroup。"
        />
      )}
    </Stack>
  );
}

export function RatingDemo({
  state = 'default',
}: { state?: 'default' | 'half' | 'readonly' | 'error' } = {}) {
  const [value, setValue] = React.useState<number | null>(state === 'half' ? 3.5 : 4);
  return (
    <Stack>
      <Rating
        label="本次回答质量"
        value={value}
        onValueChange={setValue}
        step={state === 'half' ? 0.5 : 1}
        readOnly={state === 'readonly'}
        error={state === 'error' ? '请选择评分后再提交。' : undefined}
      />
    </Stack>
  );
}

export function KnobDemo({
  state = 'default',
}: { state?: 'default' | 'readonly' | 'disabled' | 'error' } = {}) {
  const [value, setValue] = React.useState(62);
  return (
    <Stack>
      <Knob
        label="上下文预算"
        value={value}
        onValueChange={setValue}
        readOnly={state === 'readonly'}
        disabled={state === 'disabled'}
        error={state === 'error' ? '当前值超过推荐预算。' : undefined}
        formatValue={(current) => `${current}%`}
        showRange
        description="紧凑单值调节；精确文本输入请使用 NumberField。"
      />
      <output>当前值：{value}</output>
    </Stack>
  );
}
