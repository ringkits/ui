import { useState } from 'react';
import {
  Button,
  Avatar,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Panel,
  RingThemeProvider,
  SelectInput,
  Stack,
  Switch,
  Text,
  Theme,
  createTheme,
} from '@ringkits/ui/basic';

function ScopeSample({ name }: { name: string }) {
  return (
    <div data-testid={name}>
      <Avatar />
      <CardTitle>{name}</CardTitle>
    </div>
  );
}

export function AlternatingScopes() {
  return (
    <Theme mode="dark" density="dense">
      <ScopeSample name="outer-dark" />
      <Theme mode="light" density="comfortable">
        <ScopeSample name="inner-light" />
        <Theme mode="dark" density={0}>
          <ScopeSample name="inner-dark" />
          <Theme mode="light" density="comfortable">
            <ScopeSample name="deep-light" />
            <Dialog>
              <DialogTrigger render={<Button />}>打开预览</DialogTrigger>
              <DialogContent>
                <DialogTitle>局部预览</DialogTitle>
                <DialogDescription>检查弹层的颜色和密度。</DialogDescription>
                <ScopeSample name="portal-light" />
              </DialogContent>
            </Dialog>
          </Theme>
        </Theme>
      </Theme>
    </Theme>
  );
}

const base = createTheme({
  colors: { primary: 'violet', neutral: 'zinc' },
  density: 'dense',
  tokens: { components: { button: { radius: '10px' } } },
  defaults: { Button: { variant: 'outline' } },
});
const product = createTheme(base, {
  density: 'comfortable',
  tokens: { components: { button: { height: '40px' } } },
});

export function ThemeApiDemo() {
  const [locked, setLocked] = useState(false);
  return (
    <RingThemeProvider root mode="light" theme={product}>
      <Stack inset>
        <Button
          data-testid="root-default"
          disabled={locked}
          className={({ disabled }) => (disabled ? 'consumer-locked px-0' : 'px-0')}
        >
          全局默认
        </Button>
        <Button data-testid="root-explicit" variant="default">
          显式主操作
        </Button>
        <Switch
          aria-label="锁定操作"
          checked={locked}
          onCheckedChange={setLocked}
          className={({ checked }) => (checked ? 'consumer-checked' : undefined)}
        />
        <Dialog>
          <DialogTrigger render={<Button />}>打开设置</DialogTrigger>
          <DialogContent className={({ open }) => (open ? 'consumer-dialog-open' : undefined)}>
            <DialogTitle>工作区设置</DialogTitle>
            <DialogDescription>管理当前工作区的配置。</DialogDescription>
          </DialogContent>
        </Dialog>
        <Theme
          mode="dark"
          surfaceStyle="tactile"
          colors={{ primary: 'rose' }}
          defaults={{
            Button: { variant: 'secondary', size: 'sm' },
            Panel: { flush: true },
            SelectInput: { placeholder: '选择范围' },
          }}
        >
          <div data-testid="local-scope">
            <Panel>
              <Panel.Header title="局部主题" />
              <Panel.Content>
                <Stack inset>
                  <Button data-testid="local-default">局部默认</Button>
                  <Button data-testid="local-explicit" variant="ghost">
                    显式 ghost
                  </Button>
                  <SelectInput
                    aria-label="局部范围"
                    options={[
                      { value: 'all', label: '全部会话' },
                      { value: 'mine', label: '我的会话' },
                    ]}
                  />
                  <Text>局部作用域只影响子树。</Text>
                </Stack>
              </Panel.Content>
            </Panel>
            <Panel flush={false}>
              <Panel.Header title="显式内距" />
              <Panel.Content>
                <Text>显式 flush 优先于主题默认。</Text>
              </Panel.Content>
            </Panel>
          </div>
        </Theme>
      </Stack>
    </RingThemeProvider>
  );
}
