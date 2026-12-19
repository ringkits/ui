import { PreviewStage } from '../../site/PreviewStage';
import { Suspense, useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Button, Inline, Page, Spinner } from '@ringkits/ui/basic';
import { PreviewBoundary } from '../../PreviewBoundary';
import manifest from '../../catalog-manifest.json';
import { componentDemo } from '../../site/demo-loader';
import { previewPresentation } from '../../site/preview-presentation';
import { ActionLink } from '../../site/SiteLink';
import { sitePath } from '../../routes';

const groups = { basic: '基础', complex: '复杂', content: '内容展示' };
export const componentCommands = Object.entries(groups).map(([id, label]) => ({
  id,
  label,
  commands: manifest.entries
    .filter((entry) => entry.layer === id)
    .map((entry) => ({ id: entry.id, label: entry.name, keywords: [entry.id, entry.description] })),
}));
export const previewCount = componentCommands.reduce(
  (count, group) => count + group.commands.length,
  0,
);

export function ThemeComponentPreview({
  id,
  onBack,
  onChoose,
}: {
  id: string;
  onBack: () => void;
  onChoose: () => void;
}) {
  const [revision, setRevision] = useState(0);
  const Demo = componentDemo(id);
  const entry = manifest.entries.find((item) => item.id === id);
  if (!Demo || !entry) return <p role="alert">无法载入组件预览。</p>;
  const { layout } = previewPresentation(id);
  return (
    <Page inset className="rui-surface-enter">
      <Page.Header
        title={entry.name}
        actions={
          <Inline>
            <Button variant="outline" size="sm" onClick={onBack}>
              <ArrowLeft />
              返回业务页
            </Button>
            <Button variant="outline" size="sm" onClick={onChoose}>
              更换组件
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="重置组件状态"
              onClick={() => setRevision((value) => value + 1)}
            >
              <RotateCcw />
            </Button>
            <ActionLink variant="outline" size="sm" href={sitePath(`docs/components/${id}`)}>
              文档
            </ActionLink>
          </Inline>
        }
      />
      <Page.Content>
        <PreviewStage layout={layout} data-component-preview={id}>
          <PreviewBoundary key={id + '-' + revision}>
            <Suspense fallback={<Spinner aria-label="正在载入组件" />}>
              <Demo />
            </Suspense>
          </PreviewBoundary>
        </PreviewStage>
      </Page.Content>
    </Page>
  );
}
