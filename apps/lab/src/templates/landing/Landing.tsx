import { useState } from 'react';
import { Check } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Grid,
  Inline,
  Label,
  Page,
  Panel,
  Stack,
  Switch,
  Text,
} from '@ringkits/ui/basic';

const plans = [
  {
    name: 'Starter',
    monthly: 0,
    yearly: 0,
    features: ['1 家店铺', '7 天经营数据', '订单履约'],
  },
  {
    name: 'Team',
    monthly: 99,
    yearly: 79,
    features: ['5 家店铺', '30 天经营数据', '多成员协作'],
  },
  {
    name: 'Scale',
    monthly: 299,
    yearly: 239,
    features: ['不限店铺', '90 天经营数据', '审计记录与访问策略'],
  },
];
const questions = [
  [
    '需要部署后端才能预览吗？',
    '不需要。当前模板展示本地示例数据；实际应用可以接入自己的服务和认证。',
  ],
  ['可以使用自己的主题吗？', '可以。主色、中性色、深浅模式与密度来自同一套 Ring UI tokens。'],
  [
    '如何接入真实数据？',
    '保留页面组件和布局，把本地数据替换为 API 查询，并补齐加载、错误与权限处理。',
  ],
  ['选择方案会收费吗？', '不会。这里的价格和方案仅用于展示，选择后只打开本地说明。'],
];

export function Landing() {
  const [annual, setAnnual] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <>
      <Page inset>
        <Page.Header
          title="服务方案"
          description="示例报价 · 人民币"
          actions={
            <Inline>
              <Switch id="annual-billing" checked={annual} onCheckedChange={setAnnual} />
              <Label htmlFor="annual-billing">按年计费</Label>
            </Inline>
          }
        />
        <Page.Content>
        <Grid minColumnWidth="xs">
          {plans.map((plan) => (
            <Card key={plan.name}>
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <Stack>
                  <div className="landing-price">
                    <Text as="span" className="text-3xl font-semibold tabular-nums">
                      ¥{annual ? plan.yearly : plan.monthly}
                    </Text>
                    <Text as="span" variant="caption" tone="muted">
                      {' '}
                      / 月
                    </Text>
                  </div>
                  {annual && (
                    <Text variant="caption" tone="muted">
                      每年 ¥{plan.yearly * 12}
                    </Text>
                  )}
                  <ul className="grid gap-2">
                    {plan.features.map((feature) => (
                      <li key={feature}>
                        <Inline>
                          <Check className="size-4" aria-hidden="true" />
                          {feature}
                        </Inline>
                      </li>
                    ))}
                  </ul>
                </Stack>
              </CardContent>
              <CardFooter>
                <Button
                  variant={plan.name === 'Team' ? 'default' : 'outline'}
                  onClick={() => setSelected(plan.name)}
                >
                  选择 {plan.name}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </Grid>
        <Panel>
          <Panel.Header title="常见问题" />
          <Panel.Content>
            <Accordion>
              {questions.map(([question, answer]) => (
                <AccordionItem key={question} value={question}>
                  <AccordionTrigger>{question}</AccordionTrigger>
                  <AccordionContent>{answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Panel.Content>
        </Panel>
        </Page.Content>
      </Page>
      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected} 方案</DialogTitle>
            <DialogDescription>当前选择仅用于本地预览，不会产生订阅费用。</DialogDescription>
          </DialogHeader>
          <Button variant="outline" onClick={() => setSelected(null)}>
            完成
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
