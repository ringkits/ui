# Composition contract

InputGroup follows the disabled state of its input control. Addon buttons have independent
availability: disabling Send must not fade an editable field. Set disabled on the relevant
control; do not override the group's opacity in the application.

Graphite uses neutral surfaces, readable content and quiet chrome. Choose components around the
actual task. The library supplies visual behavior; the application supplies business facts. The
core rules in [SKILL.md](../SKILL.md) apply to everything below.

## Mandatory paths

These screen types have one supported structure. Use it even for a quick prototype.

| Screen | Required structure | Reference |
| --- | --- | --- |
| Complex dashboard / split workspace | `DashboardGroup` → `DashboardSidebar` + `DashboardPanel` → `WorkspaceLayout`; slot content in `Stack inset` | [layouts/dashboard.md](layouts/dashboard.md) |
| List-detail with inspector | Same shell: list or `DataTable` in the `workspace` slot, the selected record in the `inspector` slot. Narrow widths switch the active panel; do not build a second responsive layout | [layouts/dashboard.md](layouts/dashboard.md) |
| Settings | `Page inset` → `Page.Header` + `Page.Content` → `SettingsSection` → `SettingsRow`; read-only facts in labeled rows | [layouts/settings.md](layouts/settings.md) |
| Page body without a shell | `Page inset` → `Page.Header` + `Page.Content` → `Panel`/`Grid` | [../assets/workbench.tsx](../assets/workbench.tsx) |
| Form | `Form` + `FormField` (validated) or `FieldGroup` + `Field` (local) | [§ Forms](#forms) |
| Reading and code | `MarkdownContent`, `CodeBlock` | [§ Content](#content) |

The Storybook story `复杂/DashboardRecipe 工作面配方` and `docs/recipes/dashboard-workspace.md` are the
maintained source for the dashboard shell. Copy relationships from them, not from screenshots.

## Choose public components

| Need | Components | Composition rule |
| --- | --- | --- |
| Ordinary ops/list/form shell | DashboardGroup, DashboardSidebar, DashboardPanel, DashboardNavbar | Host height; named navigation and scrolling regions |
| Complete page | Page.Header, Page.Content | Page owns edge and header-to-content spacing |
| Standalone heading | PageHeader | For a container that already owns layout; no outside margins |
| Page tabs | Tabs, TabsList, TabsTrigger, TabsContent | line for page navigation; no gap compensation |
| Vertical flow | Stack | gap="small/normal/section/none"; inset supplies the outer content edge |
| Actions, metadata, form row | Inline | Wraps; baseline for author/time, end for fields/actions |
| Peer sections | Grid | minColumnWidth="xs/sm/md"; collapses inside narrow containers |
| Section | Panel.Header, Panel.Content, Panel.Footer | Panel owns title identity and inset; flush for self-inset content |
| Widget | Card and slots | Header/body/footer own their insets; avoid cards around every record |
| Text | Text, Heading | Role controls style; heading level controls document semantics |
| Form | FieldGroup, Field, FieldLabel, FieldDescription, FieldError | Field owns related spacing |
| Validated form | Form, FormField, FormError, useForm | Field visuals with validation and submit state |
| Value | Input, Textarea, SelectInput, NumberField | Default controls align without page overrides |
| Records | ItemGroup, Item, ItemContent, ItemActions, ItemSeparator | Content determines height |
| Data | DataTable | Cell buttons default to XS; explicit size/theme win, portals keep form sizing |
| Empty content | Empty and slots | Put directly in a flush Panel or standalone |
| Loading or error text beside data | Panel.Content flush={false}, Panel.Footer | The region owns the inset; keep flush only on the table/list region. Use Text tone="danger" for failures |
| Application shell | DashboardGroup, DashboardSidebar, DashboardPanel, WorkspaceLayout | Fixed tree; see layouts/dashboard.md |
| Scrolling workspace | WorkspacePane, ResizableWorkspace | Own scroll regions and panes |
| Settings | SettingsSection, SettingsRow | Reuse existing form and feedback behavior |
| Search across the app | ApplicationSearch | Pages, records and actions in one dialog |
| Reading | MarkdownContent, CodeBlock, ContentToc | Give the document one reading surface |
| Contextual actions | Dialog, Popover, DropdownMenu, Tooltip | Use the nearest provider's theme |

Composition, primitives and `RingThemeProvider` are exported by `@ringkits/ui/basic`. Shells, data,
forms and settings use `@ringkits/ui/complex`; MarkdownContent and CodeBlock use `@ringkits/ui/content`. Consult
installed types for complete APIs.

## Panel or Card

| Use | When |
| --- | --- |
| `Panel` | A titled section of a page: filters, a list, a table, a chart, a group of fields |
| `Panel flush` | The body is a list, `ItemGroup`, `DataTable` or `Empty` that owns its edge |
| `Card` | A standalone, self-contained widget that can move independently (a summary tile in a grid of peers, a preview) |
| Neither | Individual records, messages, settings rows, form fields, single numbers |

A page of five cards each holding one number is a statistics strip; start with the work instead.
Never nest `Panel` in `Panel` or `Card` in `Card`. Inside a `WorkspacePane`, the pane already has a
title bar: put content straight into `Stack inset` and use `Panel` only for distinct sub-sections.

## Typography roles

Use the same role for the same meaning across the product. Never set font size, weight or line
height with utilities.

| Meaning | Component | Notes |
| --- | --- | --- |
| Screen title | `PageHeader title` (renders `Heading level={1} size="page"`) | Once per screen; omit when a pane title already names it |
| Section title | `Panel.Header title`, `Heading size="section"` | Pane and panel titles |
| Record / item title | `Heading level={3} size="item"` | List rows, card titles, author names |
| Body copy | `Text` (variant `body`) | Descriptions, messages, paragraphs |
| Interface text | `Text variant="interface"` | Labels and short UI strings next to controls |
| Metadata | `Text variant="caption" tone="muted"` | Time, owner, counts, hints |
| Long-form reading | `Text variant="reading"` | Articles, documentation, notes |
| Secondary description | `tone="muted"` on any `Text` | Never `text-muted-foreground` on a span |

`Heading level` is document semantics, `size` is visual weight; choose them independently. Use
`as="span"` for inline text inside `Inline`. Headings and text have no browser margins and wrap
completely by default (`wrap="normal"`); pass `wrap="nowrap"` (includes `shrink-0`) only for short
badges/tokens that must not split mid-word inside tight flex rows, or `wrap="truncate"` for
single-line ellipsis while preserving access to full content. Code keeps the shared monospace font.

## Overlay sizing and scroll containment

- `DialogContent` supports `size="sm" | "md" | "lg" | "xl" | "full"` (default `sm`; `variant="compact"` defaults to `md`) clamped to `min(calc(100% - var(--rui-space-8)), var(--rui-container-*))` (and full viewport minus gutter for `full`) plus automatic viewport height clamping (`max-h-[calc(100dvh-var(--rui-space-8))]`). Place tall or wide content (`<pre>`, `CodeBlock`, `DataTable`, long forms) inside `DialogBody` so `DialogHeader` and `DialogFooter` stay pinned while only the body scrolls with keyboard focus support (`tabIndex={0}`, `rui-scroll-focus`).
- `DrawerContent` supports `size="sm" | "md" | "lg" | "xl"` (default `sm`) for `left`/`right` drawers, automatic viewport height clamping for `top`/`bottom` drawers, and `DrawerBody` for internal scrolling without hand-rolled `.dialog-wide` or `.drawer-panel` CSS overrides.
- Both `DialogBody` and `DrawerBody` own content padding when `flush` is false (so nested `<Stack inset>` is neutralized automatically). Pass `flush` for full-bleed tables or code blocks.
- Avoid rendering `DataTable` inside a narrow `size="sm"` `DialogContent` or left/right `DrawerContent` (both runtime dev warnings and `@ringkits/ui/eslint` `ring-ui/no-narrow-overlay-table` flag it; full-width `top`/`bottom` drawers are exempt); choose `size="lg"` or `size="xl"`.

## Inset ownership

Exactly one component supplies each content edge.

- `Stack inset` supplies the edge of a pane body or a page. `Stack` and `Inline` otherwise only
  separate children.
- `Page` and `Panel` use explicit slots only (`Page.Header` / `Page.Content`, `Panel.Header` / `Panel.Content` / `Panel.Footer`). Never pass shortcut `title`/`footer` props to `Page` or `Panel`.
- A padded `Panel.Content` supplies its own edge. Do not nest `Panel.Content` or `Stack inset` inside it (both runtime context guards and `@ringkits/ui/eslint` reject duplicate insets).
- `SettingsSection` inside a bordered `Panel` or `Card` defaults to `variant="plain"` automatically when `variant` is omitted.
- Lists, tables and `Empty` already own their edge: use `Panel flush` and place them directly.
- `DashboardPanel` header/footer, `WorkspacePane` header/footer, `SettingsRow`, `Item` and table cells
  own their padding.
- Related text uses `gap="small"`; separate sections use `gap="section"`. No pixel values need to
  be copied into the app.

Page supplies section-gap between its header and body, and content-gap between body sections.
Page inset uses content-padding vertically and content-padding plus half of space-1 horizontally:
compact 12px/14px, comfortable 16px/18px and dense 8px/10px at the default root font size.
The component derives this from theme tokens; applications do not add horizontal padding overrides.
PageHeader uses compact-surface-gap between title and description. Tabs supplies content-gap between
navigation and panels. Use Page consistently for ordinary pages instead of native headings with
per-page margins. Use inset only when the outer container does not already supply the page edge.
Both Tabs variants scroll long labels internally; line labels keep their natural width and share
one baseline with the active indicator. Preserve drafts with application state and keepMounted when
the form DOM must remain present. Theme overrides use the same public spacing roles.

## Forms

- Validated or submitted data: `Form form={useForm()}` with one `FormField` per value and a single
  `FormError`. `FormField` renders the label, description and error; pass `controlProps` to the
  control. Local filters: `FieldGroup` → `Field` → `FieldLabel` + control + `FieldDescription`/
  `FieldError`.
- A filter row: `Inline align="end"` with `Field`s and the submit `Button`; fields grow, the button
  keeps its default size and aligns with the inputs.
- Submit/reset actions sit in one `Inline` after the fields. Default control sizes align; do not
  set heights or font sizes.
- A form in a dashboard belongs in the `inspector` slot or a `Dialog`, not in a floating card.
- Preserve drafts on failed submit and Chinese IME composition; `SelectInput` uses
  `onValueChange`.

## Control sizing, variants and toolbar status

- **Unified `size` scale**: `Button`, `Input`, `InputGroup`, `SelectTrigger`, `SelectInput`, `Combobox`, `NumberField`, `PasswordInput`, `InputMask`, `DatePicker`, `Cascader` and `TreeSelect` share one `size` prop (`xs` 24px / `sm` 28px / `default` 32px / `lg` 36px in compact density; `Button` also has `xl` 48px). `TabsList`, `Menubar` and `Toolbar` align to the same track so adjacent controls share one height without page CSS overrides.
- **Single primary color channel**: `Button` exposes six variants (`default`, `secondary`, `outline`, `ghost`, `destructive`, `link`). Brand accent is controlled solely by `RingThemeProvider` `colors.primary` — never mix a second brand color into tags, source badges or mode chips alongside the primary CTA.
- **Border and variant boundaries**:
  - `outline` / `secondary`: standalone page/form triggers, secondary actions and buttons aligned next to inputs.
  - `ghost`: only inside an enclosing chrome container (navbar icon slots, `Toolbar`, `InputGroup`, list row end actions, dialog/drawer close buttons). Never drop a lone `ghost` button onto open canvas as a primary trigger.
  - `link`: inline inside prose or helper copy only; never mix beside bordered toolbar buttons.
- **Toolbar status items**: `Badge` defaults to `rounded-[var(--rui-radius-xs)]` (`20px`) for read-only metadata beside titles or list rows (pass `shape="pill"` only when an explicit capsule is needed). Do not interleave `20px` read-only `Badge`s with `28px`/`32px` action buttons in a single navbar row; if a status item is interactive or opens a menu (e.g., sync status or online devices), render it as a same-size `Button size="sm" variant="outline"` with a semantic status dot so height, radius and hit area match the toolbar.
- **Dark surface & border hierarchy**: Dark themes distinguish layers primarily by surface luminance (`sunken` → `bg` → `surface` → `elevated` → `hover` → `active`) rather than bright outlines; resting control borders stay quiet and brighten on hover/focus.

## Content

Use `MarkdownContent` for Markdown and `CodeBlock` for standalone source. Use `ContentToc` for a chaptered document with a synchronized outline. The host owns the document, routing, loading and actions.

## Theme

The theme is code. One root provider defines the global theme; nested providers define local
scopes. Classes and CSS variables in application code are not a theme mechanism.

```tsx
import { RingThemeProvider, type ThemeTokenOverrides } from '@ringkits/ui/basic';

export const appTheme = {
  semantic: { 'radius-surface': 'var(--rui-radius-lg)' },
  components: { button: { radius: 'var(--rui-radius-md)' } },
} satisfies ThemeTokenOverrides;

<RingThemeProvider root mode="system" colors={{ primary: 'blue' }} tokens={appTheme}>
  <App />
</RingThemeProvider>;

// Local scope: inherits mode, colors and tokens; merges only what it sets.
<RingThemeProvider density="comfortable" tokens={{ semantic: { 'content-padding': 'var(--rui-space-5)' } }}>
  <Onboarding />
</RingThemeProvider>;
```

- `root` is set once; it applies the theme to the document so portals and body backgrounds match.
- A nested provider without `mode`, `colors` or `density` inherits the parent's value. `tokens`
  merge per key: semantic tokens by name, component tokens per component and property.
- Dialogs, popovers and menus opened inside a scope keep that scope's theme.
- Token names are typed from `packages/tokens/src/tokens.json`; values should reference other
  `--rui-*` tokens rather than literal colors or pixels.
- `Theme` is the public nested provider alias; `createTheme` creates reusable presets, including
  component prop defaults. They are exported from `@ringkits/ui/basic` in the current 0.6 candidate.

radius-control is the rectangular control role; radius-surface is the panel/card role. Menus and
composers retain explicit roles.
Global curvature follows Nuxt UI's --ui-radius model: every radius step is a multiple of
--rui-radius (default 0.25rem; control = ×1.5, surface = ×2), so set
`<RingThemeProvider radius="0.375rem">` instead of per-component radius CSS.

## Don't

- Don't build an application shell, sidebar or split view from divs; use the dashboard layout.
- Don't write `p-*`, `m-*`, `gap-*`, `space-*`, `text-{size}`, `font-{weight}`, `leading-*` or
  `tracking-*` on product UI.
- Don't add `className` or `style` to change a component's padding, height, font or radius; change
  the theme tokens or fix the component.
- Don't pad inside a padded `Panel`, or put a list/table/`Empty` in a non-flush `Panel`.
- Don't wrap every record, message, setting or number in a `Card`.
- Don't add `overflow-auto` inside workspace panes or make the page body scroll around the shell.
- Don't render empty, loading or error states as raw text or custom spinners.
- Don't use palette utilities or literal colors; use semantic utilities only when a reference
  layout requires a structural class.
- Don't add a density or theme switch, a statistics strip, decorative tabs or uppercase eyebrows to
  the product unless explicitly requested.
- Don't style `data-slot` selectors or copy component source into the application.
- Don't use Radix `asChild`; Base UI uses `render`.

## Local 0.6 candidate changes

Default MD Button uses 28/32/24px for compact/comfortable/dense, while Input/Select retain their
32/36/24px field track. Use Inline align="end" for a submit action beside fields; do not override
all control heights to force equality. Button SM/MD/LG are 24/28/32px in compact density, with
independent action size, font and spacing roles. Card and Empty use surface radius rather than
composer radius. Empty, fields and list spacing respond to density. These are intentional visual
changes from 0.5.8: validate an existing consumer before upgrading and then remove compensating CSS.
Current numerical scales come from packages/tokens/src/tokens.json and its generated public catalog.

Button has independent focus-color/width/offset roles (2px blue outline and 1px offset by default).
An explicit semantic focus color reaches Button too. Destructive paint has independent foreground
and low-alpha fill roles; an explicit danger palette/token recolors both. The source-matched light
red foreground is below small-text AA contrast; applications requiring AA can set Button's
destructive-fg to var(--rui-danger). Do not describe the source-matched red as contrast-verified.

## Executable recipe

[workbench.tsx](../assets/workbench.tsx) uses public imports and has no stylesheet, private selector
or custom reset. Replace its local example state with product content and callbacks. Component documentation and
Storybook theme controls are inspection tools; the resulting product does not need those controls.
