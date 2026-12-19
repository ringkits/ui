---
name: ring-ui
description: Build or fix React interfaces with Ring UI using public components, installable page blocks, and the typed theme system. Use when building dashboards, lists, settings, forms, developer viewers, or themes with @ringkits/ui.
---

# Ring UI

The library owns control geometry, typography, spacing, surfaces, focus, and portal themes.
The application owns content, routes, business state, and commands. Ordinary screens need zero application CSS.

## Workflow (Pit of Success)

1. **Start from a maintained page block or layout** instead of hand-building shells from `div`s:
   - Records / operations page: copy [assets/workbench.tsx](assets/workbench.tsx) or install via `npx shadcn@latest add https://ui.reito.fun/r/block-records-page.json`.
   - Settings / preferences page: copy [assets/settings.tsx](assets/settings.tsx) or install via `npx shadcn@latest add https://ui.reito.fun/r/block-settings-page.json` (rules in [references/layouts/settings.md](references/layouts/settings.md)).
   - Complex split workspace / list-detail: [references/layouts/dashboard.md](references/layouts/dashboard.md).
   - Ordinary page shell: [references/layouts/page.md](references/layouts/page.md).
2. **Look up existing components before building anything**: check the auto-generated 97-component index in [references/components.md](references/components.md) and composition rules in [references/design-contract.md](references/design-contract.md).
3. **Use only verified tokens**: if you ever touch `--rui-*` tokens, consult the auto-generated whitelist in [references/tokens.md](references/tokens.md).
4. **Let the toolchain guard you**: run `tsc --noEmit` (enforces pure-slot `Page`/`Panel` composition with zero implicit wrappers) and enable `@ringkits/ui/eslint` (`configs.recommended`) in consumer projects to catch bare HTML controls, unknown `--rui-*` tokens, Radix `asChild`, and redundant layout nesting (`Panel.Content` inside `Panel.Content`, `Stack inset` inside padded `Panel.Content`/`CardContent`, nested `Panel`/`Card`, or `DashboardBody` inside `DashboardPanel`).

## Non-negotiable rules

- **Theme root**: import `@ringkits/tokens/css` then `@ringkits/ui/styles.css` once, and wrap the app in `<RingThemeProvider root mode="dark" surfaceStyle="card" density="compact">`. Valid `surfaceStyle` values are `'card'` and `'tactile'`.
- **Scoped theme**: wrap a subtree in `<Theme>` / `<RingThemeProvider>` for local overrides; portals inherit it automatically.
- **Pure-slot `Page` and `Panel`**: always compose `<Page>` with `<Page.Header>` + `<Page.Content>`, and `<Panel>` with `<Panel.Header>` + `<Panel.Content>` + `<Panel.Footer>`. Never pass `title`/`description`/`actions`/`footer` directly to `<Page>` or `<Panel>`.
- **Zero raw layout/type utilities on product UI**: use `Page`, `Panel`, `Stack`, `Inline`, `Grid`, `Heading`, `Text`, and documented props instead of `p-*`, `m-*`, `gap-*`, `text-sm`, or `font-semibold`.
- **Base UI composition**: use `render={<... />}`, never Radix `asChild`. `SelectInput` uses `onValueChange`.
- **Library authoring (inside `ring-ui`)**:
  - Edit token sources in `packages/tokens/src/source/` (never generated `tokens.json`), then run `npm run tokens:build`.
  - Developer/data viewers (`Terminal`, `ActivityTimeline`, `DiffViewer`, `LogViewer`, etc.) must use `ChromeFrame` from `packages/ui/src/recipes/index.ts` so radius (`--rui-radius-surface`), header height (`--rui-chrome-header-height`), borders, and `card`/`tactile` surfaces stay unified.
  - Validate with `npm run components:format && npm run catalog:build && npm run registry:build && npm run check`.
