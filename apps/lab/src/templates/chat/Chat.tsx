import { useEffect, useRef, useState } from 'react';
import { Copy, Plus, Trash2 } from 'lucide-react';
import {
  Button,
  Input,
  Inline,
  Page,
  SelectInput,
  Stack,
  Text,
  Textarea,
} from '@ringkits/ui/basic';
import { MarkdownContent } from '@ringkits/ui/content';
import { sitePath } from '../../routes';
import { ActionLink } from '../../site/SiteLink';

type Message = { id: string; role: 'user' | 'assistant'; text: string };
type Thread = { id: string; title: string; messages: Message[] };
const suggestions = [
  '如何开始使用 Ring UI？',
  '帮我规划一个工作台页面',
  '主题和组件 token 怎么用？',
  'React Router 如何组织页面？',
];
function readThreads(): Thread[] {
  try {
    const value = JSON.parse(localStorage.getItem('ring-template-chats') ?? '[]');
    return Array.isArray(value)
      ? value.filter(
          (thread) =>
            typeof thread?.id === 'string' &&
            typeof thread?.title === 'string' &&
            Array.isArray(thread.messages),
        )
      : [];
  } catch {
    return [];
  }
}
function answer(text: string) {
  if (/主题|token/i.test(text))
    return '用 `RingThemeProvider` 管理主题，组件消费语义 tokens。\n\n- 在应用入口引入两份样式。\n- 主色、中性色与密度由同一处配置。\n- 组件需要差异时再覆盖对应 token。';
  if (/router|路由/i.test(text))
    return '使用 React Router 的嵌套路由组织页面。\n\n```tsx\n<Route path="/docs/*" element={<Docs />} />\n```\n\n通过 `Link` 导航，用 `useParams` 读取页面参数。';
  return '可以从工作内容开始：先确定导航和主工作区，再加入表单、数据与反馈。\n\n1. 用 Dashboard 组织应用外壳。\n2. 复用共享组件和主题。\n3. 检查键盘、窄屏与空状态。\n\n这是本地预设回复，用于体验界面。';
}

export function Chat() {
  const [threads, setThreads] = useState(readThreads);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [model, setModel] = useState('local');
  const [copyStatus, setCopyStatus] = useState('');
  const historyRef = useRef<HTMLElement>(null);
  const current = threads.find((thread) => thread.id === currentId);
  useEffect(() => {
    try {
      localStorage.setItem('ring-template-chats', JSON.stringify(threads));
    } catch {
      /* Current messages remain usable. */
    }
  }, [threads]);
  useEffect(() => {
    const history = historyRef.current;
    if (history) history.scrollTop = history.scrollHeight;
    setCopyStatus('');
  }, [currentId, current?.messages.length]);
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus('已复制');
    } catch {
      setCopyStatus('复制失败，可选中消息再复制');
    }
  }
  function send(value = draft) {
    const text = value.trim();
    if (!text) return;
    const messages: Message[] = [
      { id: crypto.randomUUID(), role: 'user', text },
      {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: (model === 'reasoning' ? '本地分步演示：\n\n' : '') + answer(text),
      },
    ];
    if (current)
      setThreads((items) =>
        items.map((thread) =>
          thread.id === current.id
            ? { ...thread, messages: [...thread.messages, ...messages] }
            : thread,
        ),
      );
    else {
      const id = crypto.randomUUID();
      setThreads((items) => [{ id, title: text.slice(0, 32), messages }, ...items]);
      setCurrentId(id);
    }
    setDraft('');
  }
  return (
    <Page inset>
      <Page.Header title="本地助手" description="预设回复 · 无模型连接" />
      <Page.Content>
        <div className="grid min-w-0 gap-5 md:grid-cols-[var(--rui-sidebar-width)_minmax(0,1fr)]">
        <Stack gap="small" className="md:border-r md:pr-4">
          <Inline className="justify-between">
            <Text variant="interface">对话历史</Text>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setCurrentId(null);
                setDraft('');
              }}
            >
              <Plus />
              新对话
            </Button>
          </Inline>
          {threads.length > 0 && (
            <Input
              aria-label="搜索对话"
              placeholder="搜索对话…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          )}
          <nav aria-label="历史记录" className="grid gap-1">
            {threads
              .filter((thread) => thread.title.toLowerCase().includes(query.toLowerCase()))
              .map((thread) => (
                <Inline key={thread.id} className="flex-nowrap">
                  <Button
                    variant={currentId === thread.id ? 'secondary' : 'ghost'}
                    className="min-w-0 flex-1 justify-start"
                    aria-current={currentId === thread.id ? 'page' : undefined}
                    onClick={() => {
                      setCurrentId(thread.id);
                      setDraft('');
                    }}
                  >
                    <span className="truncate">{thread.title}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`删除对话 ${thread.title}`}
                    onClick={() => {
                      setThreads((items) => items.filter((item) => item.id !== thread.id));
                      if (currentId === thread.id) setCurrentId(null);
                    }}
                  >
                    <Trash2 />
                  </Button>
                </Inline>
              ))}
          </nav>
        </Stack>
        <Stack>
          {current && (
            <section
              ref={historyRef}
              className="template-messages max-h-[var(--rui-container-md)] overflow-y-auto"
              tabIndex={0}
              aria-label="消息记录"
            >
              {current.messages.map((message) => (
                <article
                  key={message.id}
                  data-role={message.role}
                  aria-label={message.role === 'user' ? '你的消息' : '助手的消息'}
                >
                  {message.role === 'assistant' ? (
                    <MarkdownContent value={message.text} />
                  ) : (
                    message.text
                  )}
                  {message.role === 'assistant' && (
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label="复制消息"
                      onClick={() => void copy(message.text)}
                    >
                      <Copy aria-hidden="true" />
                    </Button>
                  )}
                </article>
              ))}
            </section>
          )}
          {copyStatus && (
            <Text role="status" variant="caption">
              {copyStatus}
            </Text>
          )}
          <form
            className="template-composer"
            onSubmit={(event) => {
              event.preventDefault();
              send();
            }}
          >
            <Textarea
              aria-label="向助手提问"
              placeholder="向助手提问…"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === 'Enter' &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing &&
                  event.nativeEvent.keyCode !== 229
                ) {
                  event.preventDefault();
                  send();
                }
              }}
            />
            <Inline>
              <SelectInput
                aria-label="模型"
                value={model}
                onValueChange={setModel}
                options={[
                  { value: 'local', label: '本地演示助手' },
                  { value: 'reasoning', label: '分步模式' },
                ]}
              />
              <Button type="submit" size="sm" disabled={!draft.trim()}>
                发送消息
              </Button>
            </Inline>
          </form>
          {!current && (
            <Inline aria-label="建议问题">
              {suggestions.map((prompt) => (
                <Button key={prompt} size="sm" variant="outline" onClick={() => setDraft(prompt)}>
                  {prompt}
                </Button>
              ))}
            </Inline>
          )}
          {current?.messages.some(
            (message) => message.role === 'user' && /主题|token/i.test(message.text),
          ) && (
            <ActionLink size="sm" variant="link" href={sitePath('docs/theme-guide')}>
              Ring UI 主题文档
            </ActionLink>
          )}
        </Stack>
        </div>
      </Page.Content>
    </Page>
  );
}
