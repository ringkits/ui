import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Download, Truck } from 'lucide-react';
import {
  Badge,
  Button,
  Field,
  FieldLabel,
  Grid,
  Inline,
  Page,
  Panel,
  SelectInput,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  Stack,
  Text,
  Textarea,
} from '@ringkits/ui/basic';
import { Chart, DataTable } from '@ringkits/ui/complex';
import type { ColumnDef } from '@tanstack/react-table';
import { Metrics, downloadCsv, useStoredExample } from './shared';
import {
  currency,
  orders as initialOrders,
  type Order,
  type OrderStatus,
  validOrders,
} from './data';

const statuses: OrderStatus[] = ['待发货', '运输中', '已完成', '已退款'];
const channels = ['独立站', '企业采购', '线下门店'];

export function OperationsExample() {
  const [params] = useSearchParams();
  const view = params.get('view') === 'orders' ? 'orders' : 'overview';
  const [orders, setOrders] = useStoredExample(
    'ring-example-orders-v1',
    initialOrders,
    validOrders,
  );
  const [channel, setChannel] = useState('all');
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');
  const [selection, setSelection] = useState<Record<string, boolean>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [notice, setNotice] = useState('');
  const filtered = useMemo(
    () =>
      orders.filter(
        (row) =>
          (channel === 'all' || row.channel === channel) &&
          (status === 'all' || row.status === status) &&
          [
            row.id,
            row.customer,
            row.company,
            row.product,
            row.amount,
            row.channel,
            row.status,
            row.day,
          ]
            .join(' ')
            .toLocaleLowerCase()
            .includes(query.toLocaleLowerCase()),
      ),
    [orders, channel, status, query],
  );
  const selected = orders.find((row) => row.id === selectedId);
  const ready = filtered.filter((row) => selection[row.id] && row.status === '待发货');
  const total = filtered
    .filter((row) => row.status !== '已退款')
    .reduce((sum, row) => sum + row.amount, 0);
  const chart = ['11-19', '11-20', '11-21', '11-22', '11-23', '11-24', '11-25'].map((day) => ({
    id: day,
    label: day,
    values: {
      revenue: filtered
        .filter((row) => row.day === day && row.status !== '已退款')
        .reduce((sum, row) => sum + row.amount, 0),
    },
  }));
  const columns = useMemo<ColumnDef<Order>[]>(
    () => [
      {
        accessorKey: 'id',
        header: '订单',
        cell: ({ row }) => (
          <Button
            variant="link"
            size="xs"
            className="px-0 font-mono"
            onClick={() => {
              setSelectedId(row.original.id);
              setNote(row.original.note);
            }}
          >
            {row.original.id}
          </Button>
        ),
      },
      {
        id: 'customer',
        accessorFn: (row) => `${row.customer} ${row.company}`,
        header: '客户',
        cell: ({ row }) => (
          <Stack gap="none">
            <Text variant="interface">{row.original.customer}</Text>
            <Text variant="caption" tone="muted">
              {row.original.company}
            </Text>
          </Stack>
        ),
      },
      { accessorKey: 'product', header: '商品' },
      {
        accessorKey: 'amount',
        header: '实付金额',
        cell: ({ row }) => <span className="tabular-nums">{currency(row.original.amount)}</span>,
      },
      { accessorKey: 'channel', header: '渠道' },
      {
        accessorKey: 'status',
        header: '履约状态',
        cell: ({ row }) => (
          <Badge variant={row.original.status === '待发货' ? 'default' : 'outline'}>
            {row.original.status}
          </Badge>
        ),
      },
      { accessorKey: 'day', header: '下单日期' },
    ],
    [],
  );
  function ship(ids: string[]) {
    const count = orders.filter((row) => ids.includes(row.id) && row.status === '待发货').length;
    setOrders((current) =>
      current.map((row) =>
        ids.includes(row.id) && row.status === '待发货' ? { ...row, status: '运输中' } : row,
      ),
    );
    setSelection({});
    setNotice(`已将 ${count} 笔订单标记为运输中。`);
  }
  return (
    <>
      <Page inset>
        <Page.Header
          title={view === 'orders' ? '订单履约' : '店铺运营'}
          description="2026 年 11 月 19 日 — 25 日"
          actions={
            <Button
              variant="outline"
              onClick={() =>
                downloadCsv('orders.csv', [
                  ['订单', '客户', '商品', '金额', '渠道', '状态'],
                  ...filtered.map((row) => [
                    row.id,
                    row.customer,
                    row.product,
                    row.amount,
                    row.channel,
                    row.status,
                  ]),
                ])
              }
            >
              <Download />
              导出当前订单
            </Button>
          }
        />
        <Page.Content>
        <Inline>
          <SelectInput
            aria-label="销售渠道"
            value={channel}
            onValueChange={setChannel}
            options={[
              { value: 'all', label: '全部渠道' },
              ...channels.map((value) => ({ value, label: value })),
            ]}
          />
          <SelectInput
            aria-label="订单状态"
            value={status}
            onValueChange={setStatus}
            options={[
              { value: 'all', label: '全部状态' },
              ...statuses.map((value) => ({ value, label: value })),
            ]}
          />
        </Inline>
        {view === 'overview' && (
          <>
            <Metrics
              items={[
                {
                  label: '有效销售额',
                  value: currency(total),
                  detail: `${filtered.filter((row) => row.status !== '已退款').length} 笔有效订单，已排除退款`,
                },
                {
                  label: '等待发货',
                  value: String(filtered.filter((row) => row.status === '待发货').length),
                },
                {
                  label: '客单价',
                  value: currency(
                    Math.round(
                      total / Math.max(1, filtered.filter((row) => row.status !== '已退款').length),
                    ),
                  ),
                  detail: '有效销售额 / 有效订单数',
                },
              ]}
            />
            <Grid minColumnWidth="sm">
              <Panel aria-label="近 7 天销售">
                <Panel.Content>
                  <Chart
                    label="近 7 天销售（元）"
                    showLegend={false}
                    kind="bar"
                    data={chart}
                    series={[{ key: 'revenue', label: '销售额' }]}
                    formatValue={currency}
                  />
                </Panel.Content>
              </Panel>
              <Panel>
                <Panel.Header title="渠道构成" />
                <Panel.Content>
                  <Stack>
                    {channels.map((item) => {
                      const rows = filtered.filter(
                        (row) => row.channel === item && row.status !== '已退款',
                      );
                      return (
                        <Inline key={item} className="justify-between border-b pb-3 last:border-0">
                          <Stack gap="none">
                            <Text variant="interface">{item}</Text>
                            <Text variant="caption" tone="muted">
                              {rows.length} 笔订单
                            </Text>
                          </Stack>
                          <Text className="font-medium tabular-nums">
                            {currency(rows.reduce((sum, row) => sum + row.amount, 0))}
                          </Text>
                        </Inline>
                      );
                    })}
                  </Stack>
                </Panel.Content>
              </Panel>
            </Grid>
          </>
        )}
        <Panel>
          <Panel.Header
            title="订单工作台"
            actions={
              <Button
                size="sm"
                disabled={!ready.length}
                onClick={() => ship(ready.map((row) => row.id))}
              >
                <Truck />
                批量发货{ready.length ? ` (${ready.length})` : ''}
              </Button>
            }
          />
          <Panel.Content>
            <Text
              role="status"
              variant="caption"
              tone="muted"
              className="min-h-[var(--rui-line-interface)]"
            >
              {notice}
            </Text>
            <DataTable
              data={filtered}
              columns={columns}
              getRowId={(row) => row.id}
              caption="销售订单"
              pageSize={6}
              globalFilter={query}
              onGlobalFilterChange={setQuery}
              searchPlaceholder="搜索订单、客户或商品…"
              selectable
              rowSelection={selection}
              onRowSelectionChange={setSelection}
              emptyMessage="没有符合条件的订单"
            />
          </Panel.Content>
        </Panel>
        </Page.Content>
      </Page>
      <Drawer
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>订单 {selected?.id}</DrawerTitle>
            <DrawerDescription>
              {selected?.company} · {selected?.customer}
            </DrawerDescription>
          </DrawerHeader>
          {selected && (
            <Stack inset>
              <Inline className="justify-between">
                <Text>{selected.product}</Text>
                <Badge variant="outline">{selected.status}</Badge>
              </Inline>
              <Text className="text-2xl font-semibold">{currency(selected.amount)}</Text>
              <Text variant="caption" tone="muted">
                {selected.channel} · 2026-{selected.day} 下单
              </Text>
              <Field>
                <FieldLabel htmlFor="order-note">履约备注</FieldLabel>
                <Textarea
                  id="order-note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              </Field>
              <Button
                variant="outline"
                onClick={() => {
                  setOrders((current) =>
                    current.map((row) => (row.id === selected.id ? { ...row, note } : row)),
                  );
                  setNotice(`已保存 ${selected.id} 的履约备注。`);
                  setSelectedId(null);
                }}
              >
                保存备注
              </Button>
            </Stack>
          )}
          <DrawerFooter>
            {selected?.status === '待发货' && (
              <Button onClick={() => ship([selected.id])}>
                <Truck />
                标记为已发货
              </Button>
            )}
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
