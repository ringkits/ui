import { Search } from 'lucide-react';
import {
  Button,
  Inline,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Panel,
  SelectInput,
  Stack,
  Text,
} from '@ringkits/ui/basic';

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'active', label: '已启用' },
  { value: 'revoked', label: '已吊销' },
];

export function PanelActionsExample() {
  return (
    <Stack inset>
      <Panel
        data-testid="panel-direct-actions"
        title="控制台 API 密钥"
        actions={
          <>
            <Input
              controlSize="sm"
              aria-label="搜索密钥"
              placeholder="搜索名称、密钥编号或负责人"
            />
            <SelectInput size="sm" aria-label="状态筛选" value="all" options={statusOptions} />
            <Button variant="outline" size="sm">
              刷新
            </Button>
            <Button size="sm">创建 API 密钥</Button>
          </>
        }
      >
        <Text variant="interface" tone="muted">
          暂无已签发的 API 密钥
        </Text>
      </Panel>

      <Panel
        data-testid="panel-nested-inline-actions"
        title="嵌套操作栏"
        actions={
          <Inline gap="small" align="center">
            <Input controlSize="sm" aria-label="嵌套搜索" placeholder="搜索名称或负责人" />
            <SelectInput size="sm" aria-label="嵌套状态" value="all" options={statusOptions} />
            <Button size="sm">新建</Button>
          </Inline>
        }
      >
        <Text variant="interface" tone="muted">
          内容区域
        </Text>
      </Panel>

      <Panel
        data-testid="panel-input-group-actions"
        title="带图标搜索"
        actions={
          <>
            <InputGroup>
              <InputGroupAddon>
                <Search aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput aria-label="按关键字筛选" placeholder="按关键字筛选" />
            </InputGroup>
            <Button variant="outline" size="sm">
              重置
            </Button>
          </>
        }
      >
        <Text variant="interface" tone="muted">
          内容区域
        </Text>
      </Panel>

      <Panel data-testid="panel-explicit-width" title="自定义宽度保留">
        <Inline>
          <Input className="w-72" aria-label="自定义宽度输入" placeholder="288px 宽度" />
          <Button>查询</Button>
        </Inline>
      </Panel>
    </Stack>
  );
}
