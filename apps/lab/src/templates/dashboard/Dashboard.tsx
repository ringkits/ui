import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { useStoredExample } from '../examples/shared';
import { useState } from 'react';
import { Inbox, Search } from 'lucide-react';
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Page,
  SelectInput,
  Separator,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from '@ringkits/ui';
import {
  ConfirmPopover,
  InlineEdit,
  DataTable,
  SettingsRow,
  SettingsSection,
} from '@ringkits/ui/complex';

type PageId = 'inbox' | 'customers' | 'settings';

type Mail = { id: string; from: string; subject: string; body: string; unread: boolean };
const initialMail: Mail[] = [
  {
    id: 'm1',
    from: '陈可',
    subject: '席位还差两份合同',
    body: '法务看过附件了。周五前如果能盖章，这季名额就留得住。',
    unread: true,
  },
  {
    id: 'm2',
    from: '周宁',
    subject: '账单对不上',
    body: '三月的发票少了一行实施费。我把订单号放在签名下面。',
    unread: true,
  },
  {
    id: 'm3',
    from: '江岸',
    subject: '试用将在周四结束',
    body: '团队还想再看报表导出。能把试用延到下周一吗？',
    unread: false,
  },
  {
    id: 'm4',
    from: '苏晚',
    subject: '权限申请',
    body: '市场组需要客户表的只读权限，不需要导出。',
    unread: false,
  },
];

type Customer = {
  id: string;
  name: string;
  owner: string;
  plan: string;
  status: string;
  seats: number;
};
const customers: Customer[] = [
  { id: 'c1', name: 'Acme Inc.', owner: '林夏', plan: '团队', status: '活跃', seats: 24 },
  { id: 'c2', name: 'Orbit Labs', owner: '周宁', plan: '专业', status: '试用', seats: 6 },
  { id: 'c3', name: 'Linear Studio', owner: '苏晚', plan: '团队', status: '活跃', seats: 18 },
  { id: 'c4', name: 'Northstar', owner: '陈麦', plan: '免费', status: '流失', seats: 2 },
  { id: 'c5', name: 'Cloudbase', owner: '阿禾', plan: '专业', status: '活跃', seats: 40 },
  { id: 'c6', name: 'Vercel Team', owner: '林夏', plan: '团队', status: '试用', seats: 11 },
  { id: 'c7', name: 'Paper', owner: '老裴', plan: '免费', status: '活跃', seats: 3 },
  { id: 'c8', name: 'Harbor', owner: '周宁', plan: '专业', status: '流失', seats: 9 },
];

const notices = [
  { id: 'n1', title: '陈可回复了合同', time: '10 分钟前' },
  { id: 'n2', title: 'Acme Inc.新增了 4 个席位', time: '1 小时前' },
  { id: 'n3', title: '导出任务已完成', time: '昨天' },
];

const validMail = (value: unknown): value is Mail[] =>
  Array.isArray(value) &&
  value.every(
    (item) =>
      typeof item?.id === 'string' &&
      typeof item?.from === 'string' &&
      typeof item?.subject === 'string' &&
      typeof item?.body === 'string' &&
      typeof item?.unread === 'boolean',
  );

export function Dashboard({ page }: { page: PageId }) {
  const [mail, setMail] = useStoredExample('ring-workspace-inbox-v1', initialMail, validMail);
  const [selectedMail, setSelectedMail] = useState('m1');
  const [reply, setReply] = useState('');
  const [mailQuery, setMailQuery] = useState('');
  const [profileName, setProfileName] = useStoredExample(
    'ring-workspace-name',
    '林夏',
    (value): value is string => typeof value === 'string',
  );
  const [mailAlerts, setMailAlerts] = useStoredExample(
    'ring-workspace-mail-alerts',
    true,
    (value): value is boolean => typeof value === 'boolean',
  );
  const [weekly, setWeekly] = useStoredExample(
    'ring-workspace-weekly',
    false,
    (value): value is boolean => typeof value === 'boolean',
  );
  const visibleMail = mail.filter((item) =>
    `${item.from}${item.subject}${item.body}`.includes(mailQuery),
  );
  const current = visibleMail.find((item) => item.id === selectedMail) ?? visibleMail[0] ?? null;

  return (
    <div className="p-[var(--rui-content-padding)]">
      {page === 'inbox' && (
        <InboxPage
          mail={visibleMail}
          query={mailQuery}
          onQuery={setMailQuery}
          current={current}
          onSelect={(id) => {
            setSelectedMail(id);
            setMail((list) =>
              list.map((item) => (item.id === id ? { ...item, unread: false } : item)),
            );
          }}
          reply={reply}
          onReply={setReply}
          onSend={() => {
            if (!current || !reply.trim()) return;
            setMail((list) =>
              list.map((item) =>
                item.id === current.id
                  ? { ...item, body: `${item.body}\n\n林夏：${reply.trim()}` }
                  : item,
              ),
            );
            setReply('');
          }}
        />
      )}
      {page === 'customers' && <CustomersPage />}
      {page === 'settings' && (
        <SettingsPage
          name={profileName}
          onName={setProfileName}
          mailAlerts={mailAlerts}
          onMailAlerts={setMailAlerts}
          weekly={weekly}
          onWeekly={setWeekly}
        />
      )}
    </div>
  );
}

function InboxPage({
  mail,
  query,
  onQuery,
  current,
  onSelect,
  reply,
  onReply,
  onSend,
}: {
  mail: Mail[];
  query: string;
  onQuery: (value: string) => void;
  current: Mail | null;
  onSelect: (id: string) => void;
  reply: string;
  onReply: (value: string) => void;
  onSend: () => void;
}) {
  return (
    <div className="grid min-h-[70dvh] gap-[var(--rui-content-gap)] lg:grid-cols-[auto_minmax(0,1fr)]">
      <section className="grid content-start gap-2 lg:w-72" aria-label="邮件列表">
        <h1 className="text-lg font-medium">收件箱</h1>
        <Input
          aria-label="筛选邮件"
          placeholder="找发件人或主题"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
        />
        {mail.length === 0 && <p className="text-sm text-muted-foreground">没有对上的邮件。</p>}
        <ul className="grid gap-1">
          {mail.map((item) => (
            <li key={item.id}>
              <ButtonPrimitive
                type="button"
                aria-current={current?.id === item.id ? 'true' : undefined}
                className="w-full rounded-md border px-3 py-2 text-left aria-[current=true]:bg-muted"
                onClick={() => onSelect(item.id)}
              >
                <span className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-medium">{item.from}</span>
                  {item.unread && <Badge>未读</Badge>}
                </span>
                <span className="text-sm text-muted-foreground">{item.subject}</span>
              </ButtonPrimitive>
            </li>
          ))}
        </ul>
      </section>
      <section className="grid content-start gap-3" aria-label="邮件">
        {current ? (
          <>
            <h2 className="text-lg font-medium">{current.subject}</h2>
            <p className="text-sm text-muted-foreground">{current.from}</p>
            <p className="whitespace-pre-wrap text-sm">{current.body}</p>
            <Label htmlFor="reply">回复</Label>
            <Textarea
              id="reply"
              value={reply}
              onChange={(event) => onReply(event.target.value)}
              placeholder="写一句回复"
            />
            <Button className="w-fit" disabled={!reply.trim()} onClick={onSend}>
              发送
            </Button>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">选一封邮件。</p>
        )}
      </section>
    </div>
  );
}

function CustomersPage() {
  const [status, setStatus] = useState('all');
  const [selected, setSelected] = useState<string | null>(null);
  const visible = customers.filter((customer) => status === 'all' || customer.status === status);
  const active = visible.find((customer) => customer.id === selected);
  return (
    <Page>
      <Page.Header
        title="客户"
        actions={
          <SelectInput
            aria-label="客户状态"
            value={status}
            onValueChange={setStatus}
            options={[
              { value: 'all', label: '全部状态' },
              ...['活跃', '试用', '流失'].map((value) => ({ value, label: value })),
            ]}
          />
        }
      />
      <Page.Content>
      <DataTable<Customer>
        caption="客户目录"
        searchPlaceholder="搜索客户、负责人或方案…"
        data={visible}
        getRowId={(customer) => customer.id}
        pageSize={6}
        columns={[
          {
            accessorKey: 'name',
            header: '客户',
            cell: ({ row }) => (
              <Button variant="link" size="sm" onClick={() => setSelected(row.original.id)}>
                {row.original.name}
              </Button>
            ),
          },
          { accessorKey: 'owner', header: '负责人' },
          { accessorKey: 'plan', header: '方案' },
          { accessorKey: 'status', header: '状态' },
        ]}
      />
      {active && (
        <section aria-label={active.name}>
          <h2 className="text-base font-medium">{active.name}</h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt>负责人</dt>
            <dd>{active.owner}</dd>
            <dt>方案</dt>
            <dd>{active.plan}</dd>
            <dt>席位</dt>
            <dd>{active.seats}</dd>
          </dl>
        </section>
      )}
      </Page.Content>
    </Page>
  );
}

function SettingsPage({
  name,
  onName,
  mailAlerts,
  onMailAlerts,
  weekly,
  onWeekly,
}: {
  name: string;
  onName: (value: string) => void;
  mailAlerts: boolean;
  onMailAlerts: (value: boolean) => void;
  weekly: boolean;
  onWeekly: (value: boolean) => void;
}) {
  return (
    <div className="grid max-w-3xl gap-[var(--rui-content-gap)]">
      <h1 className="text-lg font-medium">设置</h1>
      <Tabs defaultValue="profile">
        <TabsList aria-label="设置分组">
          <TabsTrigger value="profile">资料</TabsTrigger>
          <TabsTrigger value="alerts">通知</TabsTrigger>
          <TabsTrigger value="members">成员</TabsTrigger>
          <TabsTrigger value="security">安全</TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="grid gap-3 pt-3">
          <SettingsSection title="个人资料">
            <SettingsRow label="显示名称" description="仅保存在当前浏览器。">
              <InlineEdit
                required
                label="显示名称"
                value={name}
                onValueChange={(value) => onName(String(value))}
              />
            </SettingsRow>
          </SettingsSection>
        </TabsContent>
        <TabsContent value="alerts" className="pt-3">
          <SettingsSection title="提醒">
            <SettingsRow label="新邮件提醒" htmlFor="mail-alerts">
              <Switch id="mail-alerts" checked={mailAlerts} onCheckedChange={onMailAlerts} />
            </SettingsRow>
            <SettingsRow label="每周摘要" htmlFor="weekly">
              <Switch id="weekly" checked={weekly} onCheckedChange={onWeekly} />
            </SettingsRow>
          </SettingsSection>
        </TabsContent>
        <TabsContent value="members" className="pt-3">
          <MembersSettings />
        </TabsContent>
        <TabsContent value="security" className="pt-3">
          <SecuritySettings />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MembersSettings() {
  const [members, setMembers] = useState(['alex@example.com', 'sam@example.com']);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  return (
    <section className="grid gap-3" aria-label="成员管理">
      <h2 className="font-medium">团队成员</h2>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const value = email.trim();
          if (!value.includes('@') || members.includes(value)) {
            setError('请输入未添加过的有效邮箱。');
            return;
          }
          setMembers([...members, value]);
          setEmail('');
          setError('');
        }}
      >
        <Input
          type="email"
          aria-label="成员邮箱"
          placeholder="name@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <Button type="submit">添加成员</Button>
      </form>
      {error && <p role="alert">{error}</p>}
      <ul className="divide-y">
        {members.map((member) => (
          <li key={member} className="flex items-center justify-between gap-3 py-3">
            <span>{member}</span>
            <ConfirmPopover
              trigger={
                <Button size="sm" variant="outline" aria-label={`移除成员 ${member}`}>
                  移除
                </Button>
              }
              title={`移除 ${member}？`}
              confirmLabel="确认移除"
              destructive
              onConfirm={() => setMembers(members.filter((item) => item !== member))}
            />
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">仅更新本地成员列表，不发送邀请。</p>
    </section>
  );
}
function SecuritySettings() {
  const [twoFactor, setTwoFactor] = useState(false);
  const [sessions, setSessions] = useState(true);
  return (
    <section className="grid gap-4" aria-label="安全设置">
      <h2 className="font-medium">安全设置</h2>
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor="template-two-factor">双重验证演示</Label>
        <Switch id="template-two-factor" checked={twoFactor} onCheckedChange={setTwoFactor} />
      </div>
      <p className="text-xs text-muted-foreground">此开关只演示状态，不更改任何真实认证设置。</p>
      <div className="flex items-center justify-between gap-3">
        <span>其他设备会话</span>
        <Button variant="outline" disabled={!sessions} onClick={() => setSessions(false)}>
          {sessions ? '结束示例会话' : '已结束'}
        </Button>
      </div>
    </section>
  );
}
