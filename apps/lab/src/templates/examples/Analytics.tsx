import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Download } from 'lucide-react';
import {
  Button,
  Checkbox,
  Grid,
  Inline,
  Label,
  Page,
  Panel,
  Progress,
  SelectInput,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  Stack,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
} from '@ringkits/ui/basic';
import { Chart, DataTable } from '@ringkits/ui/complex';
import type { ColumnDef } from '@tanstack/react-table';
import { Metrics, downloadCsv } from './shared';
import { currency } from './data';

type Metric = 'visitors' | 'signups' | 'revenue';
type EventDay = {
  day: string;
  channel: string;
  visitors: number;
  signups: number;
  paid: number;
  revenue: number;
};
type ChannelRow = {
  channel: string;
  visitors: number;
  signups: number;
  paid: number;
  revenue: number;
  conversion: number;
};
const channels = ['自然搜索', '直接访问', '产品推荐', '邮件活动'];
const events: EventDay[] = Array.from({ length: 56 }, (_, index) =>
  channels.map((channel, c) => {
    const date = new Date(Date.UTC(2026, 9, 1 + index));
    const visitors = Math.round((180 + index * 3 + ((index * 13) % 70)) * [1.7, 1.2, 0.8, 0.5][c]);
    const signups = Math.floor(visitors * [0.075, 0.11, 0.17, 0.13][c]);
    const paid = Math.floor(signups * [0.24, 0.29, 0.32, 0.26][c]);
    return {
      day: date.toISOString().slice(5, 10),
      channel,
      visitors,
      signups,
      paid,
      revenue: paid * 190,
    };
  }),
).flat();
const metricNames: Record<Metric, string> = {
  visitors: '访问量',
  signups: '注册数',
  revenue: '订阅收入',
};
const count = (value: number) => value.toLocaleString('zh-CN');
export function AnalyticsExample() {
  const [params] = useSearchParams();
  const view = params.get('view') === 'channels' ? 'channels' : 'trends';
  const [days, setDays] = useState('14');
  const [channel, setChannel] = useState('all');
  const [metric, setMetric] = useState<Metric>('visitors');
  const [compare, setCompare] = useState(true);
  const [detail, setDetail] = useState<string | null>(null);
  const range = Number(days);
  const active = useMemo(
    () => events.slice(-range * 4).filter((row) => channel === 'all' || row.channel === channel),
    [range, channel],
  );
  const previous = events
    .slice(-range * 8, -range * 4)
    .filter((row) => channel === 'all' || row.channel === channel);
  const sum = (rows: EventDay[], key: 'visitors' | 'signups' | 'revenue' | 'paid') =>
    rows.reduce((total, row) => total + row[key], 0);
  const visits = sum(active, 'visitors'),
    registrations = sum(active, 'signups'),
    revenue = sum(active, 'revenue'),
    paid = sum(active, 'paid');
  const growth = (key: Metric) => {
    const before = sum(previous, key);
    return `${sum(active, key) >= before ? '+' : ''}${((sum(active, key) / Math.max(1, before) - 1) * 100).toFixed(1)}%`;
  };
  const dateLabels = [...new Set(active.map((row) => row.day))];
  const previousLabels = [...new Set(previous.map((row) => row.day))];
  const chart = dateLabels.map((day, index) => ({
    id: day,
    label: day,
    values: {
      current: sum(
        active.filter((row) => row.day === day),
        metric,
      ),
      previous: sum(
        previous.filter((row) => row.day === previousLabels[index]),
        metric,
      ),
    },
  }));
  const rows = useMemo<ChannelRow[]>(
    () =>
      channels
        .filter((item) => channel === 'all' || channel === item)
        .map((item) => {
          const data = active.filter((row) => row.channel === item);
          const visitors = data.reduce((total, row) => total + row.visitors, 0);
          const signups = data.reduce((total, row) => total + row.signups, 0);
          return {
            channel: item,
            visitors,
            signups,
            paid: data.reduce((total, row) => total + row.paid, 0),
            revenue: data.reduce((total, row) => total + row.revenue, 0),
            conversion: (signups / Math.max(1, visitors)) * 100,
          };
        }),
    [active, channel],
  );
  const columns = useMemo<ColumnDef<ChannelRow>[]>(
    () => [
      {
        accessorKey: 'channel',
        header: '渠道',
        cell: ({ row }) => (
          <Button
            variant="link"
            size="xs"
            className="px-0"
            onClick={() => setDetail(row.original.channel)}
          >
            {row.original.channel}
          </Button>
        ),
      },
      {
        accessorKey: 'visitors',
        header: '访问量',
        cell: ({ row }) => count(row.original.visitors),
      },
      {
        accessorKey: 'signups',
        header: '注册数',
        cell: ({ row }) => count(row.original.signups),
      },
      {
        accessorKey: 'conversion',
        header: '注册转化率',
        cell: ({ row }) => `${row.original.conversion.toFixed(2)}%`,
      },
      { accessorKey: 'paid', header: '付费订阅数' },
      {
        accessorKey: 'revenue',
        header: '订阅收入',
        cell: ({ row }) => currency(row.original.revenue),
      },
    ],
    [],
  );
  const selected = rows.find((row) => row.channel === detail);
  return (
    <>
      <Page inset>
        <Page.Header
          title={view === 'channels' ? '获客渠道' : '产品分析'}
          description={`${dateLabels[0]} — ${dateLabels.at(-1)}`}
          actions={
            <Button
              variant="outline"
              onClick={() =>
                downloadCsv('channel-analysis.csv', [
                  ['渠道', '访问量', '注册数', '转化率', '付费订阅数', '收入'],
                  ...rows.map((row) => [
                    row.channel,
                    row.visitors,
                    row.signups,
                    row.conversion.toFixed(2),
                    row.paid,
                    row.revenue,
                  ]),
                ])
              }
            >
              <Download />
              导出渠道汇总
            </Button>
          }
        />
        <Page.Content>
        <Inline>
          <SelectInput
            aria-label="分析时间范围"
            value={days}
            onValueChange={setDays}
            options={['7', '14', '28'].map((value) => ({ value, label: `最近 ${value} 天` }))}
          />
          <SelectInput
            aria-label="分析渠道"
            value={channel}
            onValueChange={setChannel}
            options={[
              { value: 'all', label: '全部渠道' },
              ...channels.map((value) => ({ value, label: value })),
            ]}
          />
          <Label className="inline-flex items-center gap-2">
            <Checkbox checked={compare} onCheckedChange={(value) => setCompare(Boolean(value))} />
            对比上一周期
          </Label>
        </Inline>
        <Metrics
          items={[
            {
              label: '访问量',
              value: count(visits),
              detail: compare
                ? `较上一周期 ${growth('visitors')}`
                : '所选周期内的每日访问事件数之和',
            },
            {
              label: '注册数',
              value: count(registrations),
              detail: `访问到注册转化率 ${((registrations / Math.max(1, visits)) * 100).toFixed(2)}%`,
            },
            {
              label: '订阅收入',
              value: currency(revenue),
              detail: compare ? `较上一周期 ${growth('revenue')}` : '所选周期内成功支付的订阅金额',
            },
          ]}
        />
        {view === 'trends' && (
          <Grid minColumnWidth="sm">
            <Panel>
              <Panel.Header title="变化趋势" />
              <Panel.Content>
                <Tabs value={metric} onValueChange={(value) => setMetric(value as Metric)}>
                  <TabsList aria-label="分析指标">
                    {Object.entries(metricNames).map(([key, label]) => (
                      <TabsTrigger key={key} value={key}>
                        {label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  <TabsContent value={metric}>
                    <Chart
                      label={`${metricNames[metric]}趋势`}
                      data={chart}
                      series={[
                        { key: 'current', label: '当前周期' },
                        ...(compare
                          ? [{ key: 'previous', label: '上一周期', tone: 'muted' as const }]
                          : []),
                      ]}
                      formatValue={metric === 'revenue' ? currency : count}
                    />
                  </TabsContent>
                </Tabs>
              </Panel.Content>
            </Panel>
            <Panel>
              <Panel.Header title="注册与付费漏斗" />
              <Panel.Content>
                <Stack gap="section">
                  {[
                    { label: '访问产品', value: visits },
                    { label: '完成注册', value: registrations },
                    { label: '订阅付费', value: paid },
                  ].map((step) => (
                    <Stack key={step.label} gap="small">
                      <Inline className="justify-between">
                        <Text variant="interface">{step.label}</Text>
                        <Text className="font-medium tabular-nums">{count(step.value)}</Text>
                      </Inline>
                      <Progress
                        value={(step.value / Math.max(1, visits)) * 100}
                        aria-label={step.label}
                      />
                      <Text variant="caption" tone="muted">
                        占访问量 {((step.value / Math.max(1, visits)) * 100).toFixed(2)}%
                      </Text>
                    </Stack>
                  ))}
                  <Text variant="caption" tone="muted">
                    按事件次数统计，不按用户去重；仅对比同一周期，不作跨周期归因。
                  </Text>
                </Stack>
              </Panel.Content>
            </Panel>
          </Grid>
        )}
        <Panel>
          <Panel.Header title="渠道表现" />
          <Panel.Content>
            <DataTable
              data={rows}
              columns={columns}
              getRowId={(row) => row.channel}
              caption="渠道分析汇总"
              selectable={false}
              pageSize={5}
              searchPlaceholder="搜索渠道…"
              defaultSorting={[{ id: 'visitors', desc: true }]}
            />
          </Panel.Content>
        </Panel>
        </Page.Content>
      </Page>
      <Drawer
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setDetail(null);
        }}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{selected?.channel}</DrawerTitle>
            <DrawerDescription>当前筛选周期内的渠道表现</DrawerDescription>
          </DrawerHeader>
          {selected && (
            <Stack inset>
              <Metrics
                items={[
                  {
                    label: '注册转化率',
                    value: `${selected.conversion.toFixed(2)}%`,
                    detail: `${count(selected.signups)} 注册 / ${count(selected.visitors)} 访问`,
                  },
                ]}
              />
              <Text>
                带来 {selected.paid} 笔付费订阅，订阅收入 {currency(selected.revenue)}。
              </Text>
              <Button
                variant="outline"
                onClick={() => {
                  setChannel(selected.channel);
                  setDetail(null);
                }}
              >
                只分析此渠道
              </Button>
            </Stack>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
