import { useArgs } from 'storybook/preview-api';
import {
  Button,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '../../../../packages/ui/src/basic.js';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DrawerDemo } from '../../../../packages/ui/src/basic/catalog.js';

const meta = {
  id: '基础-drawer',
  title: '基础/Drawer 抽屉',
  component: DrawerDemo,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '按需打开的任务详情抽屉。使用 Base UI Dialog 组合 API；交互只更新本地示例状态。',
      },
    },
  },
} satisfies Meta<typeof DrawerDemo>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  name: '交互演示',
};

function TaskDrawer({ side }: { side: 'top' | 'right' | 'bottom' | 'left' }) {
  return (
    <Drawer defaultOpen>
      <DrawerTrigger render={<Button variant="outline" />}>打开任务详情</DrawerTrigger>
      <DrawerContent side={side}>
        <DrawerHeader>
          <DrawerTitle>任务详情</DrawerTitle>
          <DrawerDescription>本地任务的辅助信息。</DrawerDescription>
        </DrawerHeader>
        <p className="p-[var(--rui-content-padding)] text-sm">检查组件的主题、密度与交互状态。</p>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>完成</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

export const Right: Story = {
  name: '右侧抽屉',
  parameters: { docs: { story: { inline: false, height: 'var(--rui-container-lg)' } } },
  render: () => <TaskDrawer side="right" />,
};
export const Left: Story = {
  name: '左侧抽屉',
  parameters: { docs: { story: { inline: false, height: 'var(--rui-container-lg)' } } },
  render: () => <TaskDrawer side="left" />,
};
export const Top: Story = {
  name: '顶部抽屉',
  parameters: { docs: { story: { inline: false, height: 'var(--rui-container-lg)' } } },
  render: () => <TaskDrawer side="top" />,
};
export const Bottom: Story = {
  name: '底部抽屉',
  parameters: { docs: { story: { inline: false, height: 'var(--rui-container-lg)' } } },
  render: () => <TaskDrawer side="bottom" />,
};

export const Playground: StoryObj<{
  open: boolean;
  side: 'top' | 'right' | 'bottom' | 'left';
  size: 'sm' | 'md' | 'lg' | 'xl';
  showCloseButton: boolean;
  title: string;
  description: string;
}> = {
  name: '参数调试',
  args: {
    open: false,
    side: 'right',
    size: 'sm',
    showCloseButton: true,
    title: '任务详情',
    description: '本地任务的辅助信息。',
  },
  argTypes: {
    open: { control: 'boolean' },
    side: {
      control: 'select',
      options: ['top', 'right', 'bottom', 'left'],
      table: { category: 'DrawerContent' },
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl'],
      table: { category: 'DrawerContent' },
    },
    showCloseButton: { control: 'boolean', table: { category: 'DrawerContent' } },
    title: {
      control: 'text',
      table: { category: '组合示例' },
      description: 'DrawerTitle 的 children。',
    },
    description: {
      control: 'text',
      table: { category: '组合示例' },
      description: 'DrawerDescription 的 children。',
    },
  },
  parameters: {
    controls: { include: ['open', 'side', 'size', 'showCloseButton', 'title', 'description'] },
    docs: { story: { inline: false, height: 'var(--rui-container-lg)' } },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <Drawer open={args.open} onOpenChange={(open) => updateArgs({ open })}>
        <DrawerTrigger render={<Button variant="outline" />}>打开任务详情</DrawerTrigger>
        <DrawerContent side={args.side} size={args.size} showCloseButton={args.showCloseButton}>
          <DrawerHeader>
            <DrawerTitle>{args.title}</DrawerTitle>
            <DrawerDescription>{args.description}</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <p className="text-sm">检查组件的主题、密度与交互状态。</p>
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose render={<Button variant="outline" />}>完成</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  },
};
