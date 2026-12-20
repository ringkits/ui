import { tokenCatalog } from '@ringkits/tokens/catalog';

const validTokens = new Set(
  tokenCatalog.map((entry) => entry.cssVariable).filter((name): name is string => Boolean(name)),
);

const NATIVE_REPLACEMENTS: Record<string, string> = {
  button: 'Button from @ringkits/ui/basic',
  input: 'Input / Checkbox / RadioGroup / Slider from @ringkits/ui/basic',
  select: 'SelectInput or Combobox from @ringkits/ui/basic',
  textarea: 'Textarea from @ringkits/ui/basic',
  details: 'Collapsible or Accordion from @ringkits/ui/basic',
  summary: 'CollapsibleTrigger or AccordionTrigger from @ringkits/ui/basic',
};

const RUI_TOKEN_RE = /--rui-[a-z0-9-]+/g;

interface EstreeJsxName {
  type: string;
  name?: string;
  object?: EstreeJsxName;
  property?: EstreeJsxName;
}

interface EstreeJsxAttribute {
  type: string;
  name?: { type: string; name?: string };
  value?: {
    type: string;
    value?: unknown;
    expression?: { type: string; value?: unknown };
  } | null;
}

interface EstreeNode {
  type: string;
  name?: EstreeJsxName | string;
  openingElement?: EstreeNode;
  attributes?: EstreeJsxAttribute[];
  value?: unknown;
  quasis?: Array<{ value?: { raw?: string } }>;
}

interface EslintContext {
  report: (descriptor: { node: EstreeNode; message: string }) => void;
}

function getJsxTagName(node: EstreeNode): string | undefined {
  if (typeof node.name === 'object' && node.name?.type === 'JSXIdentifier') {
    return node.name.name;
  }
  return undefined;
}

function getJsxQualifiedName(name: EstreeJsxName | string | undefined): string | undefined {
  if (!name || typeof name === 'string') return undefined;
  if (name.type === 'JSXIdentifier') return name.name;
  if (name.type === 'JSXMemberExpression') {
    const left = getJsxQualifiedName(name.object);
    const right = getJsxQualifiedName(name.property);
    return left && right ? `${left}.${right}` : undefined;
  }
  return undefined;
}

function getJsxAttr(node: EstreeNode, attrName: string): EstreeJsxAttribute | undefined {
  return node.attributes?.find(
    (attr) => attr.type === 'JSXAttribute' && attr.name?.name === attrName,
  );
}

function getJsxStringProp(node: EstreeNode, attrName: string): string | 'dynamic' | 'absent' {
  const attr = getJsxAttr(node, attrName);
  if (!attr) return 'absent';
  if (attr.value?.type === 'Literal' && typeof attr.value.value === 'string') {
    return attr.value.value;
  }
  if (attr.value?.type === 'JSXExpressionContainer') {
    const expr = attr.value.expression;
    if (expr?.type === 'Literal' && typeof expr.value === 'string') {
      return expr.value;
    }
  }
  return 'dynamic';
}

function getJsxBooleanProp(
  node: EstreeNode,
  attrName: string,
): 'true' | 'false' | 'dynamic' | 'absent' {
  const attr = getJsxAttr(node, attrName);
  if (!attr) return 'absent';
  if (attr.value === null || attr.value === undefined) return 'true';
  if (attr.value.type === 'JSXExpressionContainer') {
    const expr = attr.value.expression;
    if (expr?.type === 'Literal' && typeof expr.value === 'boolean') {
      return expr.value ? 'true' : 'false';
    }
  }
  return 'dynamic';
}

function isAllowedNativeInput(node: EstreeNode): boolean {
  const typeAttr = node.attributes?.find(
    (attr) => attr.type === 'JSXAttribute' && attr.name?.name === 'type',
  );
  const value = typeAttr?.value?.type === 'Literal' ? typeAttr.value.value : undefined;
  return value === 'hidden' || value === 'file';
}

const noNativeControlsRule = {
  meta: {
    type: 'problem' as const,
    docs: {
      description: 'Use Ring UI / Base UI interactive controls instead of bare HTML controls.',
    },
    schema: [],
  },
  create(context: EslintContext) {
    return {
      JSXOpeningElement(node: EstreeNode) {
        const tag = getJsxTagName(node);
        if (!tag) return;
        const replacement = NATIVE_REPLACEMENTS[tag];
        if (!replacement) return;
        if (tag === 'input' && isAllowedNativeInput(node)) return;
        context.report({
          node,
          message: `Avoid bare <${tag}>; use ${replacement} so theme, focus, and density stay consistent.`,
        });
      },
    };
  },
};

const noUnknownTokenRule = {
  meta: {
    type: 'problem' as const,
    docs: {
      description: 'Disallow undefined static --rui-* CSS custom properties.',
    },
    schema: [],
  },
  create(context: EslintContext) {
    function inspectText(node: EstreeNode, text: string) {
      for (const match of text.matchAll(RUI_TOKEN_RE)) {
        const token = match[0];
        if (!validTokens.has(token)) {
          context.report({
            node,
            message: `Undefined Ring UI token "${token}". Check @ringkits/tokens/catalog or skills/ring-ui/references/tokens.md.`,
          });
        }
      }
    }
    return {
      Literal(node: EstreeNode) {
        if (typeof node.value === 'string' && node.value.includes('--rui-')) {
          inspectText(node, node.value);
        }
      },
      TemplateLiteral(node: EstreeNode) {
        for (const quasi of node.quasis ?? []) {
          const raw = quasi.value?.raw;
          if (raw && raw.includes('--rui-')) inspectText(node, raw);
        }
      },
    };
  },
};

const noRadixAsChildRule = {
  meta: {
    type: 'problem' as const,
    docs: {
      description: 'Ring UI uses Base UI render props instead of Radix asChild.',
    },
    schema: [],
  },
  create(context: EslintContext) {
    return {
      JSXAttribute(node: EstreeNode) {
        const attrName =
          typeof node.name === 'object' && node.name?.type === 'JSXIdentifier'
            ? node.name.name
            : undefined;
        if (attrName === 'asChild') {
          context.report({
            node,
            message: 'Ring UI is built on Base UI; replace `asChild` with `render={<... />}`.',
          });
        }
      },
    };
  },
};

const PANEL_SHORTCUT_PROPS = ['title', 'description', 'actions', 'footer'] as const;
const PAGE_SHORTCUT_PROPS = ['title', 'description', 'actions'] as const;
const PORTAL_BOUNDARIES = new Set([
  'DialogContent',
  'DrawerContent',
  'AlertDialogContent',
  'PopoverContent',
  'DropdownMenuContent',
  'ContextMenuContent',
]);

interface LayoutScopeFrame {
  tag: string;
  panelFlush: 'true' | 'false' | 'dynamic' | 'absent';
  inPanelContent: boolean;
  inPageContent: boolean;
  inCardContent: boolean;
  inDashboardScroll: boolean;
  borderedSurface: string | null;
  insetOwner: string | null;
}

const ROOT_SCOPE: LayoutScopeFrame = {
  tag: '',
  panelFlush: 'absent',
  inPanelContent: false,
  inPageContent: false,
  inCardContent: false,
  inDashboardScroll: false,
  borderedSurface: null,
  insetOwner: null,
};

const noRedundantLayoutNestingRule = {
  meta: {
    type: 'problem' as const,
    docs: {
      description:
        'Enforce single-owner padding, pure-slot Page/Panel composition, and non-redundant layout nesting.',
    },
    schema: [],
  },
  create(context: EslintContext) {
    const stack: LayoutScopeFrame[] = [ROOT_SCOPE];

    return {
      JSXElement(node: EstreeNode) {
        const opening = node.openingElement;
        const parent = stack[stack.length - 1] ?? ROOT_SCOPE;
        const tag = opening ? getJsxQualifiedName(opening.name) : undefined;
        if (!opening || !tag) {
          stack.push(parent);
          return;
        }

        if (PORTAL_BOUNDARIES.has(tag)) {
          stack.push({ ...ROOT_SCOPE, tag });
          return;
        }

        const next: LayoutScopeFrame = { ...parent, tag };

        if (tag === 'Panel') {
          for (const prop of PANEL_SHORTCUT_PROPS) {
            const attr = getJsxAttr(opening, prop);
            if (attr) {
              context.report({
                node: attr as unknown as EstreeNode,
                message: `Use explicit slots (<Panel.Header>, <Panel.Content>, <Panel.Footer>) instead of passing \`${prop}\` directly to <Panel>.`,
              });
            }
          }
          if (parent.borderedSurface === 'Panel') {
            context.report({
              node: opening,
              message:
                'Avoid nesting <Panel> inside another <Panel>. Use <Stack> or <Separator> inside <Panel.Content> instead.',
            });
          }
          next.borderedSurface = 'Panel';
          next.insetOwner = null;
          next.inPanelContent = false;
          next.panelFlush = getJsxBooleanProp(opening, 'flush');
        } else if (tag === 'Panel.Content') {
          if (parent.inPanelContent) {
            context.report({
              node: opening,
              message:
                'Avoid nesting <Panel.Content> inside another <Panel.Content>; it duplicates panel body padding.',
            });
          }
          const ownFlush = getJsxBooleanProp(opening, 'flush');
          const isFlush =
            ownFlush === 'true' ||
            ownFlush === 'dynamic' ||
            (ownFlush === 'absent' &&
              (parent.panelFlush === 'true' || parent.panelFlush === 'dynamic'));
          next.inPanelContent = true;
          next.insetOwner = isFlush ? null : 'Panel.Content';
        } else if (tag === 'Page') {
          for (const prop of PAGE_SHORTCUT_PROPS) {
            const attr = getJsxAttr(opening, prop);
            if (attr) {
              context.report({
                node: attr as unknown as EstreeNode,
                message: `Use explicit slots (<Page.Header>, <Page.Content>) instead of passing \`${prop}\` directly to <Page>.`,
              });
            }
          }
          const pageInset = getJsxBooleanProp(opening, 'inset');
          next.inPageContent = false;
          if (pageInset === 'true') next.insetOwner = 'Page inset';
        } else if (tag === 'Page.Content') {
          if (parent.inPageContent) {
            context.report({
              node: opening,
              message:
                'Avoid nesting <Page.Content> inside another <Page.Content>; use <Stack> for inner groups.',
            });
          }
          next.inPageContent = true;
        } else if (tag === 'Card') {
          if (parent.borderedSurface === 'Card') {
            context.report({
              node: opening,
              message:
                'Avoid nesting <Card> inside another <Card>. Use flat sections or <Separator> inside <CardContent> instead.',
            });
          }
          next.borderedSurface = 'Card';
          next.insetOwner = null;
          next.inCardContent = false;
        } else if (tag === 'CardContent') {
          if (parent.inCardContent) {
            context.report({
              node: opening,
              message:
                'Avoid nesting <CardContent> inside another <CardContent>; it duplicates card padding.',
            });
          }
          next.inCardContent = true;
          next.insetOwner = 'CardContent';
        } else if (tag === 'DialogBody' || tag === 'DrawerBody') {
          const ownFlush = getJsxBooleanProp(opening, 'flush');
          const isFlush = ownFlush === 'true' || ownFlush === 'dynamic';
          next.insetOwner = isFlush ? null : tag;
        } else if (tag === 'Stack') {
          const stackInset = getJsxBooleanProp(opening, 'inset');
          if (stackInset === 'true') {
            if (parent.insetOwner) {
              context.report({
                node: opening,
                message: `Avoid <Stack inset> inside <${parent.insetOwner}> which already owns content padding. Remove \`inset\` or mark the enclosing Panel/Panel.Content as \`flush\`.`,
              });
            }
            next.insetOwner = 'Stack inset';
          }
        } else if (tag === 'DashboardPanel') {
          const scroll = getJsxBooleanProp(opening, 'scroll');
          next.inDashboardScroll = scroll === 'absent' || scroll === 'true';
        } else if (tag === 'DashboardBody') {
          if (parent.inDashboardScroll) {
            context.report({
              node: opening,
              message:
                '<DashboardPanel> already wraps children in <DashboardBody> when scroll is enabled. Remove <DashboardBody> or set scroll={false}.',
            });
          }
        }

        stack.push(next);
      },
      'JSXElement:exit'() {
        stack.pop();
      },
    };
  },
};

interface OverlayScopeFrame {
  tag: 'DialogContent' | 'DrawerContent';
  size: string;
}

const noNarrowOverlayTableRule = {
  meta: {
    type: 'problem' as const,
    docs: {
      description:
        'Disallow rendering DataTable inside narrow (size="sm") DialogContent or DrawerContent.',
    },
    schema: [],
  },
  create(context: EslintContext) {
    const stack: Array<OverlayScopeFrame | null> = [null];

    return {
      JSXElement(node: EstreeNode) {
        const opening = node.openingElement;
        const parent = stack[stack.length - 1] ?? null;
        const tag = opening ? getJsxQualifiedName(opening.name) : undefined;
        if (!opening || !tag) {
          stack.push(parent);
          return;
        }

        if (tag === 'DialogContent') {
          const sizeAttr = getJsxStringProp(opening, 'size');
          const variantAttr = getJsxStringProp(opening, 'variant');
          const resolvedSize =
            sizeAttr !== 'absent' ? sizeAttr : variantAttr === 'compact' ? 'md' : 'sm';
          stack.push({ tag, size: resolvedSize });
          return;
        }

        if (tag === 'DrawerContent') {
          const sideAttr = getJsxStringProp(opening, 'side');
          const sizeAttr = getJsxStringProp(opening, 'size');
          const isVertical = sideAttr === 'top' || sideAttr === 'bottom';
          const resolvedSize = sizeAttr !== 'absent' ? sizeAttr : 'sm';
          stack.push(isVertical ? null : { tag, size: resolvedSize });
          return;
        }

        if (PORTAL_BOUNDARIES.has(tag)) {
          stack.push(null);
          return;
        }

        if (tag === 'DataTable' && parent && parent.size === 'sm') {
          context.report({
            node: opening,
            message: `Avoid rendering <DataTable> inside a narrow <${parent.tag}> (defaults to size="sm"). Pass size="lg" or size="xl" so table columns are not cramped.`,
          });
        }

        stack.push(parent);
      },
      'JSXElement:exit'() {
        stack.pop();
      },
    };
  },
};

export const rules = {
  'no-native-controls': noNativeControlsRule,
  'no-unknown-token': noUnknownTokenRule,
  'no-radix-as-child': noRadixAsChildRule,
  'no-redundant-layout-nesting': noRedundantLayoutNestingRule,
  'no-narrow-overlay-table': noNarrowOverlayTableRule,
};

export const plugin = {
  meta: {
    name: '@ringkits/ui/eslint',
  },
  rules,
};

export const configs = {
  recommended: {
    name: 'ring-ui/recommended',
    plugins: {
      'ring-ui': plugin,
    },
    rules: {
      'ring-ui/no-native-controls': 'error' as const,
      'ring-ui/no-unknown-token': 'error' as const,
      'ring-ui/no-radix-as-child': 'error' as const,
      'ring-ui/no-redundant-layout-nesting': 'error' as const,
      'ring-ui/no-narrow-overlay-table': 'error' as const,
    },
  },
};

export default {
  ...plugin,
  configs,
};
