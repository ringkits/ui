import { ArrowRight, Boxes, Columns3, PackageCheck } from 'lucide-react';
import {
  Badge,
  Grid,
  Item,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
  Meter,
  Page,
  Panel,
  Stack,
  Text,
} from '@ringkits/ui/basic';
import { Timeline } from '@ringkits/ui/complex';
import { ActionLink } from '../site/SiteLink';
import { sitePath } from '../routes';
import { orders, issues, validOrders, validIssues } from './examples/data';
import { readStoredExample } from './examples/shared';

export function TemplatesIndex() {
  const ordersNow = readStoredExample('ring-example-orders-v1', orders, validOrders);
  const tasks = readStoredExample('ring-example-projects-v1', issues, validIssues);
  const shipping = ordersNow.filter((order) => order.status === '待发货').length;
  const review = tasks.filter((task) => task.status === 'review').length;
  const shipped = ordersNow.filter(
    (order) => order.status === '运输中' || order.status === '已完成',
  ).length;
  const fulfilledTotal = shipped + shipping;
  return (
    <Page inset>
      <Page.Header title="概览" description="栈桥商店 · 本地示例" />
      <Page.Content>
        <Grid minColumnWidth="sm">
          <Panel flush>
            <Panel.Header title="待处理" />
            <Panel.Content>
              <ItemGroup>
                <Item>
                  <ItemMedia variant="icon">
                    <PackageCheck />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>待发货订单</ItemTitle>
                  </ItemContent>
                  <Badge variant="outline">{shipping}</Badge>
                  <ActionLink
                    size="sm"
                    variant="default"
                    href={sitePath('templates/operations?view=orders')}
                  >
                    处理订单
                    <ArrowRight />
                  </ActionLink>
                </Item>
                <ItemSeparator />
                <Item>
                  <ItemMedia variant="icon">
                    <Columns3 />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>待评审任务</ItemTitle>
                  </ItemContent>
                  <Badge variant="outline">{review}</Badge>
                  <ActionLink size="sm" variant="outline" href={sitePath('templates/projects')}>
                    查看看板
                    <ArrowRight />
                  </ActionLink>
                </Item>
              </ItemGroup>
            </Panel.Content>
          </Panel>
          <Panel>
            <Panel.Header title="履约进度" />
            <Panel.Content>
              <Stack>
                <Meter
                  label="已出库"
                  min={0}
                  max={Math.max(1, fulfilledTotal)}
                  value={shipped}
                  valueLabel={`${shipped} / ${fulfilledTotal} 笔`}
                />
                <Text variant="caption" tone="muted">
                  已退款订单不计入履约。
                </Text>
              </Stack>
            </Panel.Content>
          </Panel>
        </Grid>
        <Panel>
          <Panel.Header title="订单时间线" />
          <Panel.Content>
            <Timeline
              label="最近三笔订单"
              events={ordersNow.slice(0, 3).map((order) => ({
                id: order.id,
                title: `${order.id} · ${order.customer}`,
                description: order.product,
                time: order.day,
                status: order.status === '待发货' ? 'pending' : 'complete',
                marker: <Boxes className="size-4" aria-hidden="true" />,
              }))}
            />
          </Panel.Content>
        </Panel>
      </Page.Content>
    </Page>
  );
}
