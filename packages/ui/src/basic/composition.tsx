import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ComponentProps,
  type ReactNode,
} from 'react';
import {
  LayoutOwnershipContext,
  useLayoutOwnership,
  warnLayoutMisuse,
} from '../lib/layout-context.js';
import { cn } from '../lib/utils.js';
import { panelSurfaceClassName } from '../recipes/index.js';
import { useThemeDefaults } from '../theme.js';

export type ContentGap = 'none' | 'small' | 'normal' | 'section';
const gaps: Record<ContentGap, string> = {
  none: 'gap-0',
  small: 'gap-[var(--rui-content-gap-sm)]',
  normal: 'gap-[var(--rui-content-gap)]',
  section: 'gap-[var(--rui-section-gap)]',
};

/** Content flow owns spacing between children; children own their internal spacing. */
export function Stack({
  gap = 'normal',
  inset = false,
  className,
  children,
  ...props
}: ComponentProps<'div'> & { gap?: ContentGap; inset?: boolean }) {
  const ownership = useLayoutOwnership();
  const duplicateInset = inset && ownership.insetOwner !== null;
  if (duplicateInset) {
    warnLayoutMisuse(
      `duplicate-stack-inset:${ownership.insetOwner}`,
      `<Stack inset> is inside <${ownership.insetOwner}> which already owns content padding. Remove \`inset\` or mark the enclosing Panel/Panel.Content as \`flush\`.`,
    );
  }
  const applyInset = inset && !duplicateInset;
  const content = (
    <div
      data-slot="stack"
      data-inset={applyInset || undefined}
      className={cn(
        'flex min-w-0 flex-col',
        gaps[gap],
        applyInset && 'p-[var(--rui-content-padding)]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
  if (!applyInset) return content;
  return (
    <LayoutOwnershipContext.Provider
      value={{ borderedSurface: ownership.borderedSurface, insetOwner: 'Stack inset' }}
    >
      {content}
    </LayoutOwnershipContext.Provider>
  );
}

/** Actions and metadata wrap as a group instead of stretching individual controls. */
export function Inline({
  gap = 'small',
  align = 'center',
  className,
  ...props
}: ComponentProps<'div'> & { gap?: ContentGap; align?: 'center' | 'baseline' | 'end' }) {
  const alignment = { center: 'items-center', baseline: 'items-baseline', end: 'items-end' };
  return (
    <div
      data-slot="inline"
      className={cn(
        'flex min-w-0 flex-wrap',
        gaps[gap],
        alignment[align],
        '*:data-[slot=field]:flex-1 *:data-[slot=field]:min-w-[min(100%,var(--rui-container-3xs))]',
        className,
      )}
      {...props}
    />
  );
}

/** Columns collapse according to their available width, including inside a narrow pane. */
export function Grid({
  minColumnWidth = 'sm',
  gap = 'normal',
  className,
  style,
  ...props
}: ComponentProps<'div'> & { minColumnWidth?: 'xs' | 'sm' | 'md'; gap?: ContentGap }) {
  const widths = {
    xs: 'var(--rui-container-xs)',
    sm: 'var(--rui-container-sm)',
    md: 'var(--rui-container-md)',
  };
  return (
    <div
      data-slot="layout-grid"
      className={cn('grid min-w-0 items-start', gaps[gap], className)}
      style={{
        gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${widths[minColumnWidth]}), 1fr))`,
        ...style,
      }}
      {...props}
    />
  );
}

const textRoles = {
  body: 'text-[length:var(--rui-text-md)] leading-[var(--rui-line-height)]',
  interface: 'text-[length:var(--rui-font-interface)] leading-[var(--rui-line-interface)]',
  caption: 'text-[length:var(--rui-font-caption)] leading-[var(--rui-line-caption)]',
  reading: 'text-[length:var(--rui-font-reading)] leading-[var(--rui-line-reading)]',
};
const textTones = {
  default: 'text-foreground',
  muted: 'text-muted-foreground',
  danger: 'text-destructive',
};
export type TextTone = keyof typeof textTones;

const textWraps = {
  normal: 'min-w-0 break-words',
  nowrap: 'shrink-0 whitespace-nowrap',
  truncate: 'min-w-0 truncate',
};
export type TextWrap = keyof typeof textWraps;

/**
 * Text roles are independent of HTML semantics and retain full content by default.
 * Use `wrap="nowrap"` (includes `shrink-0`) only for short labels/tokens; use `wrap="truncate"` for longer single-line copy.
 */
export function Text({
  as: Tag = 'p',
  variant = 'body',
  tone = 'default',
  wrap = 'normal',
  className,
  ...props
}: ComponentProps<'p'> & {
  as?: 'p' | 'span';
  variant?: keyof typeof textRoles;
  tone?: TextTone;
  wrap?: TextWrap;
}) {
  return (
    <Tag
      data-slot="text"
      data-wrap={wrap === 'normal' ? undefined : wrap}
      className={cn(
        'm-0 font-normal',
        textWraps[wrap],
        textRoles[variant],
        textTones[tone],
        className,
      )}
      {...props}
    />
  );
}

/** Heading level describes the document; size describes the visual hierarchy. */
export function Heading({
  level = 2,
  size = 'section',
  className,
  ...props
}: ComponentProps<'h2'> & { level?: 1 | 2 | 3 | 4; size?: 'page' | 'section' | 'item' }) {
  const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4';
  const sizes = {
    page: 'text-[length:var(--rui-text-xl)] leading-[var(--rui-line-heading)] font-semibold',
    section: 'text-[length:var(--rui-text-md)] leading-[var(--rui-line-interface)] font-medium',
    item: 'text-[length:var(--rui-font-interface)] leading-[var(--rui-line-interface)] font-medium',
  };
  return (
    <Tag
      data-slot="heading"
      className={cn('m-0 min-w-0 break-words', sizes[size], className)}
      {...props}
    />
  );
}

type HeaderContent = { title: ReactNode; description?: ReactNode; actions?: ReactNode };

/** A page heading keeps actions adjacent and wraps them when space is limited. */
export function PageHeader({
  title,
  description,
  actions,
  className,
  ...props
}: Omit<ComponentProps<'header'>, 'title'> & HeaderContent) {
  return (
    <header
      data-slot="page-header"
      className={cn(
        'flex min-w-0 flex-wrap items-center justify-between gap-[var(--rui-content-gap)]',
        className,
      )}
      {...props}
    >
      <Stack gap="none" className="gap-[var(--rui-compact-surface-gap)]">
        <Heading level={1} size="page">
          {title}
        </Heading>
        {description && (
          <Text variant="interface" tone="muted">
            {description}
          </Text>
        )}
      </Stack>
      {actions && <Inline>{actions}</Inline>}
    </header>
  );
}

interface PageLayout {
  gap: ContentGap;
  inContent: boolean;
}
const PageContext = createContext<PageLayout>({ gap: 'normal', inContent: false });

function PageContent({ gap, children, ...props }: ComponentProps<typeof Stack>) {
  const page = useContext(PageContext);
  if (page.inContent) {
    warnLayoutMisuse(
      'nested-page-content',
      '<Page.Content> cannot be nested inside another <Page.Content>. Use <Stack> for inner vertical groups.',
    );
  }
  const resolvedGap = gap ?? page.gap;
  const nextContext = useMemo<PageLayout>(
    () => ({ gap: resolvedGap, inContent: true }),
    [resolvedGap],
  );
  return (
    <PageContext.Provider value={nextContext}>
      <Stack data-slot="page-content" gap={resolvedGap} {...props}>
        {children}
      </Stack>
    </PageContext.Provider>
  );
}

export type PageProps = Omit<ComponentProps<'section'>, 'title'> & {
  gap?: ContentGap;
  inset?: boolean;
};

/** Page owns the outer edge and header-to-content gap; compose explicitly with Page.Header and Page.Content. */
function PageRoot({ gap = 'normal', inset = false, children, className, ...props }: PageProps) {
  const ownership = useLayoutOwnership();
  const pageContext = useMemo<PageLayout>(() => ({ gap, inContent: false }), [gap]);
  const nextOwnership = useMemo(
    () =>
      inset ? { borderedSurface: ownership.borderedSurface, insetOwner: 'Page inset' } : ownership,
    [inset, ownership],
  );
  return (
    <PageContext.Provider value={pageContext}>
      <LayoutOwnershipContext.Provider value={nextOwnership}>
        <section
          data-slot="page"
          data-inset={inset || undefined}
          className={cn(
            'flex min-w-0 flex-col gap-[var(--rui-component-page-gap)]',
            inset &&
              'px-[var(--rui-component-page-padding-x)] py-[var(--rui-component-page-padding-y)]',
            className,
          )}
          {...props}
        >
          {children}
        </section>
      </LayoutOwnershipContext.Provider>
    </PageContext.Provider>
  );
}

/** Grouped names expose each page region as one canonical slot API. */
export const Page = Object.assign(PageRoot, { Header: PageHeader, Content: PageContent });

interface PanelLayout {
  titleId: string;
  flush: boolean;
  inContent: boolean;
  registerHeader: () => () => void;
}
const PanelContext = createContext<PanelLayout | null>(null);
function usePanelLayout(): PanelLayout {
  const context = useContext(PanelContext);
  if (!context) throw new Error('Panel regions must be rendered inside Panel.');
  return context;
}

function PanelHeader({
  title,
  description,
  actions,
  className,
  ...props
}: Omit<ComponentProps<'header'>, 'title'> & HeaderContent) {
  const { titleId, registerHeader } = usePanelLayout();
  useEffect(() => registerHeader(), [registerHeader]);
  return (
    <header
      data-slot="panel-header"
      className={cn(
        'flex flex-wrap items-center justify-between gap-[var(--rui-content-gap-sm)]',
        'border-b border-border px-[var(--rui-component-panel-header-padding-x)] py-[var(--rui-component-panel-header-padding-y)]',
        className,
      )}
      {...props}
    >
      <Stack gap="small">
        <Heading id={titleId}>{title}</Heading>
        {description && (
          <Text variant="interface" tone="muted">
            {description}
          </Text>
        )}
      </Stack>
      {actions && <Inline>{actions}</Inline>}
    </header>
  );
}

function PanelContent({
  flush: override,
  className,
  children,
  ...props
}: ComponentProps<'div'> & { flush?: boolean }) {
  const panel = usePanelLayout();
  if (panel.inContent) {
    warnLayoutMisuse(
      'nested-panel-content',
      '<Panel.Content> cannot be nested inside another <Panel.Content>. Remove the inner <Panel.Content> to avoid double padding.',
    );
  }
  const flush = panel.inContent ? true : (override ?? panel.flush);
  const innerPanel = useMemo<PanelLayout>(() => ({ ...panel, inContent: true }), [panel]);
  const innerOwnership = useMemo(
    () => ({
      borderedSurface: 'Panel',
      insetOwner: flush ? null : 'Panel.Content',
    }),
    [flush],
  );
  return (
    <PanelContext.Provider value={innerPanel}>
      <LayoutOwnershipContext.Provider value={innerOwnership}>
        <div
          data-slot="panel-body"
          data-flush={flush || undefined}
          className={cn(
            'min-w-0',
            !flush &&
              'px-[var(--rui-component-panel-body-padding-x)] py-[var(--rui-component-panel-body-padding-y)]',
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </LayoutOwnershipContext.Provider>
    </PanelContext.Provider>
  );
}

function PanelFooter({ children, className, ...props }: ComponentProps<'div'>) {
  usePanelLayout();
  return (
    <div
      data-slot="panel-footer"
      className={cn(
        'border-t border-border px-[var(--rui-component-panel-footer-padding-x)] py-[var(--rui-component-panel-footer-padding-y)]',
        className,
      )}
      {...props}
    >
      <Inline>{children}</Inline>
    </div>
  );
}

export type PanelProps = Omit<ComponentProps<'section'>, 'title'> & {
  flush?: boolean;
};

const PANEL_OWNERSHIP = { insetOwner: null, borderedSurface: 'Panel' } as const;

/** Panel owns its surface and accessible region; compose explicitly with Panel.Header, Panel.Content and Panel.Footer. */
function PanelRoot({ flush: override, children, className, ...props }: PanelProps) {
  const titleId = useId();
  const themed = useThemeDefaults('Panel');
  const flush = override ?? themed.flush ?? false;
  const parentOwnership = useLayoutOwnership();
  if (parentOwnership.borderedSurface === 'Panel') {
    warnLayoutMisuse(
      'nested-panel',
      'Avoid nesting <Panel> inside another <Panel>. Use <Stack> or <Separator> inside <Panel.Content> instead.',
    );
  }
  const [headerCount, setHeaderCount] = useState(0);
  const registerHeader = useCallback(() => {
    setHeaderCount((count) => count + 1);
    return () => setHeaderCount((count) => Math.max(0, count - 1));
  }, []);
  const panelContext = useMemo<PanelLayout>(
    () => ({ titleId, flush, inContent: false, registerHeader }),
    [titleId, flush, registerHeader],
  );
  const labelledBy =
    props['aria-labelledby'] ?? (props['aria-label'] || headerCount === 0 ? undefined : titleId);
  return (
    <PanelContext.Provider value={panelContext}>
      <LayoutOwnershipContext.Provider value={PANEL_OWNERSHIP}>
        <section
          data-slot="panel"
          {...props}
          aria-labelledby={labelledBy}
          className={cn(
            'min-w-0 overflow-hidden rounded-[var(--rui-radius-surface)]',
            panelSurfaceClassName,
            className,
          )}
        >
          {children}
        </section>
      </LayoutOwnershipContext.Provider>
    </PanelContext.Provider>
  );
}

export const Panel = Object.assign(PanelRoot, {
  Header: PanelHeader,
  Content: PanelContent,
  Footer: PanelFooter,
});
