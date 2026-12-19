import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Page,
  Panel,
  Stack,
  Switch,
  Text,
} from '@ringkits/ui/basic';
import { SettingsRow, SettingsSection } from '@ringkits/ui/complex';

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
              </DialogContent>
            </Dialog>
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
