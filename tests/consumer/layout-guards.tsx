import {
  Button,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Page,
  Panel,
  Stack,
  Switch,
  Text,
} from '@ringkits/ui/basic';
import { DataTable, SettingsRow, SettingsSection } from '@ringkits/ui/complex';

const longPreLines = Array.from({ length: 80 }, (_, index) => `line-${index + 1}: ${'x'.repeat(80)}`).join('\n');

export function LayoutGuardsExample() {
  return (
    <Page inset>
      <Page.Header title="布局防护验收" />
      <Page.Content>
        <Panel data-testid="panel-nested-content">
          <Panel.Header title="嵌套内容去重" />
          <Panel.Content data-testid="outer-panel-body">
            <Panel.Content data-testid="inner-panel-body">
              <Text>内层 Panel.Content 自动去重内距。</Text>
            </Panel.Content>
          </Panel.Content>
        </Panel>

        <Panel data-testid="panel-stack-inset">
          <Panel.Header title="重复 Stack inset 去重" />
          <Panel.Content>
            <Stack inset data-testid="duplicate-stack-inset">
              <Text>带内距的 Panel.Content 内不再叠加 Stack inset。</Text>
            </Stack>
            <Dialog>
              <DialogTrigger render={<Button variant="outline" />}>打开弹层验证作用域</DialogTrigger>
              <DialogContent>
                <DialogTitle>弹层独立作用域</DialogTitle>
                <DialogDescription>Portal 重置布局归属上下文。</DialogDescription>
                <Stack inset data-testid="portal-stack-inset">
                  <Text>弹层内 Stack inset 保留正常内距。</Text>
                </Stack>
                <DataTable mode="basic" data-testid="cramped-dialog-table">
                  <DataTable.Header>
                    <DataTable.Row>
                      <DataTable.Head>列一</DataTable.Head>
                      <DataTable.Head>列二</DataTable.Head>
                    </DataTable.Row>
                  </DataTable.Header>
                  <DataTable.Body>
                    <DataTable.Row>
                      <DataTable.Cell>值一</DataTable.Cell>
                      <DataTable.Cell>值二</DataTable.Cell>
                    </DataTable.Row>
                  </DataTable.Body>
                </DataTable>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger render={<Button variant="outline" />}>打开宽弹层与滚动正文</DialogTrigger>
              <DialogContent size="lg" data-testid="wide-scroll-dialog">
                <DialogHeader>
                  <DialogTitle>诊断日志详情</DialogTitle>
                  <DialogDescription>长正文仅在 DialogBody 内滚动，头尾固定。</DialogDescription>
                </DialogHeader>
                <DialogBody data-testid="wide-scroll-dialog-body">
                  <pre className="m-0 font-mono text-xs">{longPreLines}</pre>
                </DialogBody>
                <DialogFooter>
                  <DialogClose render={<Button variant="outline" />}>关闭</DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Drawer>
              <DrawerTrigger render={<Button variant="outline" />}>打开宽抽屉</DrawerTrigger>
              <DrawerContent size="xl" data-testid="wide-drawer">
                <DrawerHeader>
                  <DrawerTitle>宽抽屉数据视图</DrawerTitle>
                  <DrawerDescription>size="xl" 提供 56rem 宽度与独立滚动区。</DrawerDescription>
                </DrawerHeader>
                <DrawerBody data-testid="wide-drawer-body">
                  <DataTable mode="basic">
                    <DataTable.Header>
                      <DataTable.Row>
                        <DataTable.Head>键名</DataTable.Head>
                        <DataTable.Head>状态</DataTable.Head>
                      </DataTable.Row>
                    </DataTable.Header>
                    <DataTable.Body>
                      <DataTable.Row>
                        <DataTable.Cell>key-01</DataTable.Cell>
                        <DataTable.Cell>生效中</DataTable.Cell>
                      </DataTable.Row>
                    </DataTable.Body>
                  </DataTable>
                </DrawerBody>
                <DrawerFooter>
                  <DrawerClose render={<Button variant="outline" />}>完成</DrawerClose>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
          </Panel.Content>
        </Panel>

        <Panel data-testid="panel-text-wrap">
          <Panel.Header title="Text 换行控制" />
          <Panel.Content>
            <div className="flex max-w-3xs items-center gap-2">
              <Text as="span" wrap="nowrap" data-testid="text-nowrap">
                XDR
              </Text>
              <Text as="span" wrap="truncate" data-testid="text-truncate">
                很长的设备标识符与说明文案不会被拆成单字换行
              </Text>
            </div>
          </Panel.Content>
        </Panel>

        <Panel flush data-testid="panel-flush-stack-inset">
          <Panel.Header title="Flush 内允许 Stack inset" />
          <Panel.Content>
            <Stack inset data-testid="flush-stack-inset">
              <Text>flush 容器内 Stack inset 保留单层内距。</Text>
            </Stack>
          </Panel.Content>
        </Panel>

        <Panel data-testid="panel-headerless">
          <Panel.Content>
            <SettingsSection title="面板内设置分组" data-testid="nested-settings">
              <SettingsRow label="自动降级为 plain">
                <Switch aria-label="自动降级为 plain" />
              </SettingsRow>
            </SettingsSection>
          </Panel.Content>
        </Panel>

        <SettingsSection title="独立设置分组" data-testid="standalone-settings">
          <SettingsRow label="保持 outlined">
            <Switch aria-label="保持 outlined" />
          </SettingsRow>
        </SettingsSection>
      </Page.Content>
    </Page>
  );
}
