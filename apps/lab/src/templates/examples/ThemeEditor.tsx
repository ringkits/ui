import { useState } from 'react';
import { ArrowLeft, ArrowRight, Download, RotateCcw } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  ButtonGroup,
  ColorPicker,
  Field,
  FieldLabel,
  Inline,
  ScrollArea,
  SelectInput,
  Stack,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
} from '@ringkits/ui/basic';
import { CodeBlock } from '@ringkits/ui/content';
import {
  defaultThemeRadiusRem,
  ThemeDensityParameter,
  ThemeParameter,
  themeScaleParameters,
} from '../../../../../packages/ui/src/basic/theme-parameter';
import {
  colorFields,
  easings,
  defaultColor,
  fonts,
  neutralOptions,
  primaryOptions,
  themeExport,
  type Palette,
  type Scheme,
  type WorkspaceTheme,
} from './workspace-theme';

const steps = ['配色', '字体', '样式', '导出'] as const;
const { key: fontScale, ...fontParameter } = themeScaleParameters[2];
const { key: motionScale, ...motionParameter } = themeScaleParameters[3];
type Step = (typeof steps)[number];
const formats = {
  css: ['CSS', 'ring-theme.css', 'text/css'],
  json: ['JSON', 'ring-theme.json', 'application/json'],
  react: ['React', 'RingWorkspace.tsx', 'text/plain'],
} as const;

export function ThemeEditor({
  theme,
  scheme,
  onChange,
  onScheme,
  onReset,
  onComponents,
  componentPreview,
  onApplication,
  onApply,
}: {
  theme: WorkspaceTheme;
  scheme: Scheme;
  onChange: (theme: WorkspaceTheme) => void;
  onScheme: (mode: Scheme) => void;
  onReset: () => void;
  onComponents?: () => void;
  componentPreview: boolean;
  onApplication: () => void;
  onApply: () => void;
}) {
  const [step, setStep] = useState<Step>('配色');
  const [format, setFormat] = useState<keyof typeof formats>('css');
  const [status, setStatus] = useState('');
  const index = steps.indexOf(step);
  const palette = theme.palette[scheme];
  const mainRoles = new Set(['primary', 'on-primary', 'primary-hover']);
  const preserveColors = (preservePrimary: boolean) =>
    Object.fromEntries(
      Object.entries(palette.overrides).filter(([key]) => mainRoles.has(key) === preservePrimary),
    );
  const update = (patch: Partial<WorkspaceTheme>) => {
    setStatus('');
    onChange({ ...theme, ...patch });
  };
  const updatePalette = (patch: Partial<Palette>) =>
    update({ palette: { ...theme.palette, [scheme]: { ...palette, ...patch } } });
  const updateScale = (key: keyof WorkspaceTheme['scale'], value: number) =>
    update({ scale: { ...theme.scale, [key]: value } });
  const exports = step === '导出' ? themeExport(theme) : null;
  function download() {
    if (!exports) return;
    const [, filename, type] = formats[format];
    const url = URL.createObjectURL(new Blob([exports[format]], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-card">
      <Inline className="shrink-0 justify-between border-b px-[var(--rui-content-padding)] py-3">
        <ButtonGroup aria-label="预览主题">
          <Button
            size="sm"
            variant={scheme === 'light' ? 'secondary' : 'outline'}
            aria-pressed={scheme === 'light'}
            onClick={() => onScheme('light')}
          >
            浅色
          </Button>
          <Button
            size="sm"
            variant={scheme === 'dark' ? 'secondary' : 'outline'}
            aria-pressed={scheme === 'dark'}
            onClick={() => onScheme('dark')}
          >
            深色
          </Button>
        </ButtonGroup>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            onReset();
            setStatus('');
          }}
        >
          <RotateCcw aria-hidden="true" />
          重置
        </Button>
      </Inline>
      <ScrollArea className="min-h-0 flex-1">
        <Stack inset gap="section" className="min-w-0">
          {onComponents && (
            <ButtonGroup aria-label="预览内容" className="w-full [&>*]:flex-1">
              <Button
                size="sm"
                variant={componentPreview ? 'outline' : 'secondary'}
                aria-pressed={!componentPreview}
                onClick={onApplication}
              >
                业务页面
              </Button>
              <Button
                size="sm"
                variant={componentPreview ? 'secondary' : 'outline'}
                aria-label="选择预览组件"
                aria-pressed={componentPreview}
                onClick={onComponents}
              >
                组件
              </Button>
            </ButtonGroup>
          )}
          <Tabs value={step} onValueChange={(value) => setStep(value as Step)}>
            <TabsList animated aria-label="主题编辑步骤" className="w-full">
              {steps.map((label) => (
                <TabsTrigger key={label} value={label}>
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value="配色" className="rui-surface-enter">
              <Stack>
                <Field>
                  <FieldLabel htmlFor="workspace-primary">主色</FieldLabel>
                  <SelectInput
                    id="workspace-primary"
                    className="w-full"
                    value={palette.primary}
                    options={primaryOptions}
                    onValueChange={(value) =>
                      updatePalette({
                        primary: value as Palette['primary'],
                        overrides: preserveColors(false),
                      })
                    }
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="workspace-neutral">底色色系</FieldLabel>
                  <SelectInput
                    id="workspace-neutral"
                    className="w-full"
                    value={palette.neutral}
                    options={neutralOptions}
                    onValueChange={(value) =>
                      updatePalette({
                        neutral: value as Palette['neutral'],
                        overrides: preserveColors(true),
                      })
                    }
                  />
                </Field>
                <div
                  className="grid grid-cols-4 divide-x divide-border overflow-hidden rounded-md border"
                  aria-label="当前色板"
                >
                  {(
                    [
                      ['bg', '画布'],
                      ['surface', '面板'],
                      ['primary', '主色'],
                      ['text', '正文'],
                    ] as const
                  ).map(([key, label]) => (
                    <div key={key} className="min-w-0">
                      <span
                        role="img"
                        aria-label={label}
                        className="block h-7 w-full"
                        style={{ background: 'var(--rui-' + key + ')' }}
                      />
                      <span className="block truncate border-t border-border bg-background py-1 text-center text-xs text-muted-foreground">
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
            <Accordion>
              <AccordionItem value="roles">
                <AccordionTrigger>颜色变量</AccordionTrigger>
                <AccordionContent>
                  <Stack>
                    {colorFields.map(([key, label]) => (
                      <ColorPicker
                        key={`${scheme}-${key}`}
                        label={label}
                        value={palette.overrides[key] ?? defaultColor(palette, scheme, key)}
                        showChannels={false}
                        onValueChange={(value) =>
                          updatePalette({ overrides: { ...palette.overrides, [key]: value } })
                        }
                      />
                    ))}
                  </Stack>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </Stack>
        </TabsContent>
        <TabsContent value="字体" className="rui-surface-enter">
          <Stack>
            <div className="rounded-lg border bg-background p-4">
              <div className="text-2xl font-semibold">Aa 排版</div>
              <div className="font-mono text-sm tabular-nums text-muted-foreground">0123456789</div>
              <p className="mt-2 text-sm leading-[var(--rui-line-reading)]">
                比较不同字号与行距下的正文阅读效果。
              </p>
            </div>
            <Field>
              <FieldLabel htmlFor="workspace-font">界面字体</FieldLabel>
              <SelectInput
                id="workspace-font"
                className="w-full"
                value={theme.font}
                options={Object.entries(fonts).map(([value, label]) => ({ value, label }))}
                onValueChange={(value) => update({ font: value as WorkspaceTheme['font'] })}
              />
            </Field>
            <ThemeParameter
              inline
              {...fontParameter}
              label="文字大小"
              value={theme.scale[fontScale] ?? 1}
              unit="×"
              onChange={(value) => updateScale(fontScale, value)}
            />
            <ThemeParameter
              inline
              label="阅读行高"
              min={1.1}
              max={2}
              value={theme.lineHeight ?? 1.5}
              unit="×"
              onChange={(lineHeight) => update({ lineHeight })}
            />
            <ThemeParameter
              inline
              label="强调字重"
              min={400}
              max={700}
              step={100}
              value={theme.weight ?? 500}
              onChange={(weight) => update({ weight })}
            />
          </Stack>
        </TabsContent>
        <TabsContent value="样式" className="rui-surface-enter">
          <Stack>
            <ThemeDensityParameter
              inline
              value={theme.density}
              onChange={(density) => update({ density })}
            />
            {themeScaleParameters
              .filter(({ key }) => key === 'spacing' || key === 'size')
              .map(({ key, ...parameter }) => (
                <ThemeParameter
                  inline
                  key={key}
                  {...parameter}
                  value={theme.scale[key] ?? 1}
                  unit="×"
                  onChange={(value) => updateScale(key, value)}
                />
              ))}
            <div className="border-t pt-3 text-sm font-medium">形状与阴影</div>
            <ThemeParameter
              inline
              label="圆角"
              min={0}
              max={1.25}
              value={theme.radius ?? defaultThemeRadiusRem}
              unit="rem"
              onChange={(radius) => update({ radius })}
            />
            <ThemeParameter
              inline
              label="阴影透明度"
              min={0}
              max={60}
              step={1}
              value={(theme.shadow ?? 0.12) * 100}
              unit="%"
              onChange={(value) => update({ shadow: value / 100 })}
            />
            <ThemeParameter
              inline
              label="阴影模糊"
              min={0}
              max={3}
              value={theme.shadowBlur ?? 1}
              unit="×"
              onChange={(shadowBlur) => update({ shadowBlur })}
            />
            <Field>
              <FieldLabel htmlFor="workspace-surface">面板样式</FieldLabel>
              <SelectInput
                id="workspace-surface"
                className="w-full"
                value={theme.surface}
                options={[
                  { value: 'card', label: '标准' },
                  { value: 'tactile', label: '立体' },
                ]}
                onValueChange={(surface) => update({ surface })}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="workspace-button">默认按钮</FieldLabel>
              <SelectInput
                id="workspace-button"
                className="w-full"
                value={theme.button}
                options={[
                  { value: 'default', label: '实心' },
                  { value: 'outline', label: '描边' },
                  { value: 'secondary', label: '低强调' },
                ]}
                onValueChange={(button) => update({ button })}
              />
            </Field>
            <div className="border-t pt-3 text-sm font-medium">动效</div>
            <ThemeParameter
              inline
              {...motionParameter}
              value={theme.scale[motionScale] ?? 1}
              unit="×"
              onChange={(value) => updateScale(motionScale, value)}
            />
            <Field>
              <FieldLabel htmlFor="workspace-easing">缓动曲线</FieldLabel>
              <SelectInput
                id="workspace-easing"
                className="w-full"
                value={theme.easing ?? 'default'}
                options={Object.entries(easings).map(([value, label]) => ({ value, label }))}
                onValueChange={(easing) => update({ easing: easing as keyof typeof easings })}
              />
            </Field>
          </Stack>
        </TabsContent>
        <TabsContent value="导出" className="rui-surface-enter">
          <Stack>
            <Inline className="justify-between">
              <SelectInput
                aria-label="导出格式"
                value={format}
                options={Object.entries(formats).map(([value, [label]]) => ({ value, label }))}
                onValueChange={(value) => setFormat(value as typeof format)}
              />
              <Button variant="outline" size="sm" onClick={download}>
                <Download />
                下载
              </Button>
            </Inline>
            {format === 'css' && (
              <Text variant="caption" tone="muted">
                在 Ring UI 样式之后加载。默认按钮变体请使用 JSON 或 React。
              </Text>
            )}
            {exports && (
              <CodeBlock
                filename={formats[format][1]}
                language={format === 'react' ? 'tsx' : format}
                code={exports[format]}
              />
            )}
          </Stack>
        </TabsContent>
      </Tabs>
        </Stack>
      </ScrollArea>
      <div className="shrink-0 border-t px-[var(--rui-content-padding)] py-3">
        <Inline className="justify-between">
          {index > 0 && (
            <Button size="sm" variant="ghost" onClick={() => setStep(steps[index - 1])}>
              <ArrowLeft aria-hidden="true" />
              上一步
            </Button>
          )}
          {index < steps.length - 1 ? (
            <Button
              size="sm"
              variant="outline"
              className="ml-auto"
              onClick={() => setStep(steps[index + 1])}
            >
              下一步
              <ArrowRight aria-hidden="true" />
            </Button>
          ) : (
            <Button
              size="sm"
              className="ml-auto"
              onClick={() => {
                onApply();
                setStatus('已保存到当前浏览器');
              }}
            >
              应用到工作台
            </Button>
          )}
        </Inline>
        {status && (
          <Text role="status" variant="caption" className="mt-2 block">
            {status}
          </Text>
        )}
      </div>
    </div>
  );
}
