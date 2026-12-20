import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'])
  for (const density of ['compact', 'comfortable', 'dense']) {
    test(`compiled consumer needs no application CSS: ${theme}/${density}`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(`/?theme=${theme}&density=${density}`);
      const height = { compact: 32, comfortable: 36, dense: 24 }[density]!;
      const inset = { compact: 12, comfortable: 16, dense: 8 }[density]!;
      const empty = { compact: 24, comfortable: 32, dense: 16 }[density]!;
      const input = page.getByLabel('消息内容', { exact: true });
      const select = page.getByRole('combobox', { name: '范围' });
      const action = page.getByRole('button', { name: '查询', exact: true });
      for (const control of [input, select]) {
        await expect(control).toHaveCSS('height', `${height}px`);
        await expect(control).toHaveCSS('border-radius', '6px');
        await expect(control).toHaveCSS('font-size', density === 'dense' ? '12px' : '13px');
      }
      await expect(action).toHaveCSS(
        'height',
        `${{ compact: 32, comfortable: 36, dense: 24 }[density]}px`,
      );
      const inputBox = (await input.boundingBox())!,
        actionBox = (await action.boundingBox())!;
      expect(actionBox.y + actionBox.height).toBeCloseTo(inputBox.y + inputBox.height, 1);
      await expect(select).toContainText('全部会话');
      await input.fill('输入草稿');
      await select.click();
      const mine = page.getByRole('option', { name: '我的会话', exact: true });
      await expect(mine).toBeVisible();
      const portal = mine.locator('xpath=ancestor::*[@data-rui-theme="portal"]');
      await expect(portal).toHaveAttribute('data-theme', theme);
      await mine.click();
      await expect(select).toContainText('我的会话');
      await select.click();
      await page.getByRole('option', { name: '全部会话', exact: true }).click();
      await expect(select).toContainText('全部会话');
      await expect(input).toHaveValue('输入草稿');
      await action.click();
      await expect(page.getByText('已应用本地查询：输入草稿')).toBeVisible();
      await expect(page.locator('[data-slot=panel-body]').first()).toHaveCSS(
        'padding',
        `${inset}px`,
      );
      await expect(page.locator('[data-slot=panel-body][data-flush]').first()).toHaveCSS(
        'padding',
        '0px',
      );
      await expect(page.locator('[data-slot=empty]')).toHaveCSS('padding', `${empty}px`);
      await expect(page.getByTestId('mono')).toHaveCSS('font-family', /Geist Mono Variable/);
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        .toBe(true);
      await page.screenshot({ path: `.dev/composition-${theme}-${density}.png` });
      await page.setViewportSize({ width: 390, height: 900 });
      await expect(input).toHaveValue('输入草稿');
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        .toBe(true);
      await page.screenshot({
        path: `.dev/composition-${theme}-${density}-narrow.png`,
        fullPage: true,
      });
      expect(errors).toEqual([]);
    });
  }

test('theme overrides reach composition slots and do not double inset lists', async ({ page }) => {
  await page.goto('/?theme=light&customized');
  await expect(page.locator('[data-slot=panel]').first()).toHaveCSS('border-radius', '12px');
  await expect(page.locator('[data-slot=panel-body]').first()).toHaveCSS('padding', '20px');
  await expect(page.locator('[data-slot=item]').first()).toHaveCSS('padding', '20px');
  await expect(page.locator('[data-slot=item-group]')).toHaveCSS('row-gap', '0px');
  await expect(page.locator('[data-slot=panel-body][data-flush]').first()).toHaveCSS(
    'padding',
    '0px',
  );
});

test('compiled primitives merge consumer classes using live interaction state', async ({
  page,
}) => {
  await page.goto('/?theme-api');
  const action = page.getByTestId('root-default');
  const lock = page.getByRole('switch', { name: '锁定操作' });
  await expect(action).toHaveCSS('padding-inline-start', '0px');
  await expect(lock).not.toHaveClass(/consumer-checked/);
  await lock.press('Space');
  await expect(lock).toHaveClass(/consumer-checked/);
  await expect(action).toBeDisabled();
  await expect(action).toHaveClass(/consumer-locked/);
  await lock.press('Space');
  await expect(lock).not.toHaveClass(/consumer-checked/);
  await expect(action).toBeEnabled();
  await expect(action).not.toHaveClass(/consumer-locked/);

  const trigger = page.getByRole('button', { name: '打开设置' });
  await trigger.click();
  await expect(page.getByRole('dialog', { name: '工作区设置' })).toHaveClass(
    /consumer-dialog-open/,
  );
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

test('nested themes and portalled controls use their nearest scheme and density', async ({
  page,
}) => {
  await page.goto('/?page=scopes');
  await page.getByRole('button', { name: '打开预览' }).click();
  for (const [name, dark] of [
    ['outer-dark', true],
    ['inner-light', false],
    ['inner-dark', true],
    ['deep-light', false],
    ['portal-light', false],
  ] as const) {
    const sample = page.getByTestId(name);
    await expect(sample.locator('[data-slot=card-title]')).toHaveCSS(
      'font-size',
      dark ? '12px' : '16px',
    );
    const blend = await sample
      .locator('[data-slot=avatar]')
      .evaluate((el) => getComputedStyle(el, '::after').mixBlendMode);
    expect(blend, name).toBe(dark ? 'lighten' : 'darken');
  }
});

test('async selectors recover from a loader that throws before returning a promise', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/?page=async-options');
  for (const label of ['单选目录', '多选目录']) {
    const input = page.getByRole('combobox', { name: label });
    await input.fill(label);
    await expect(page.getByRole('alert')).toHaveText('目录暂不可用');
    await page.getByRole('button', { name: '重试', exact: true }).click();
    await expect(page.getByRole('option', { name: label, exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
  }
  expect(errors).toEqual([]);
});

test('finishing a command from a closed search leaves the reopened session usable', async ({ page }) => {
  await page.goto('/?page=controlled-search');
  const trigger = page.getByRole('button', {name: '打开搜索'});
  await trigger.click();
  const dialog = page.getByRole('dialog');
  const command = dialog.getByRole('option', {name: '保存任务'});
  await command.click();
  await expect(dialog.getByRole('status')).toContainText('正在执行');
  await dialog.getByRole('button', {name: '切换工作区'}).click();
  await expect(dialog).toBeHidden();
  await trigger.click();
  await expect(command).toBeVisible();
  await dialog.getByRole('button', {name: '完成先前的请求'}).click();
  await expect(command).toBeVisible();
  await expect(dialog.getByRole('combobox')).toBeEnabled();
});

test('createTheme presets, nested Theme scopes and component defaults', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/?theme-api');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect(html).toHaveAttribute('data-density', 'comfortable');
  const primary = (testId: string) =>
    page
      .getByTestId(testId)
      .evaluate((node) => getComputedStyle(node).getPropertyValue('--rui-primary').trim());

  const rootDefault = page.getByTestId('root-default');
  await expect(rootDefault).toHaveAttribute('data-variant', 'outline');
  await expect(rootDefault).toHaveCSS('height', '40px');
  await expect(rootDefault).toHaveCSS('border-radius', '10px');
  await expect(page.getByTestId('root-explicit')).toHaveAttribute('data-variant', 'default');

  const local = page
    .locator('[data-rui-theme=""]')
    .filter({ has: page.getByTestId('local-scope') })
    .last();
  await expect(local).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByTestId('local-default')).toHaveAttribute('data-variant', 'secondary');
  await expect(page.getByTestId('local-default')).toHaveAttribute('data-size', 'sm');
  await expect(page.getByTestId('local-explicit')).toHaveAttribute('data-variant', 'ghost');
  await expect(page.getByTestId('local-explicit')).toHaveAttribute('data-size', 'sm');
  const rootPrimary = await primary('root-default');
  const localPrimary = await primary('local-default');
  expect(localPrimary).not.toBe(rootPrimary);

  const bodies = page.getByTestId('local-scope').locator('[data-slot=panel-body]');
  await expect(bodies.nth(0)).toHaveAttribute('data-flush', 'true');
  await expect(bodies.nth(1)).not.toHaveAttribute('data-flush');

  const select = page.getByRole('combobox', { name: '局部范围' });
  await expect(select).toContainText('选择范围');
  await select.click();
  const option = page.getByRole('option', { name: '我的会话', exact: true });
  await expect(option).toBeVisible();
  const portal = option.locator('xpath=ancestor::*[@data-rui-theme="portal"]');
  await expect(portal).toHaveAttribute(
    'data-theme',
    'dark',
  );
  expect(
    await option.evaluate((node) =>
      getComputedStyle(node).getPropertyValue('--rui-primary').trim(),
    ),
  ).toBe(localPrimary);
  await expect(portal).toHaveAttribute('data-surface-style', 'tactile');
  const popup = portal.locator('[data-slot="select-content"]');
  const { localShadow, documentShadow, renderedShadow, resolvedShadow } = await popup.evaluate((node) => {
    const elevation = '--rui-floating-elevation';
    const probe = document.createElement('div');
    probe.style.boxShadow = `var(${elevation})`;
    const popupStyle = getComputedStyle(node);
    node.append(probe);
    const resolvedShadow = getComputedStyle(probe).boxShadow;
    probe.remove();
    return {
      localShadow: popupStyle.getPropertyValue(elevation),
      documentShadow: getComputedStyle(document.documentElement).getPropertyValue(elevation),
      renderedShadow: popupStyle.boxShadow,
      resolvedShadow,
    };
  });
  expect(localShadow).not.toBe(documentShadow);
  expect(renderedShadow).toContain(resolvedShadow);
  await option.click();
  await expect(select).toContainText('我的会话');
  await page.screenshot({ path: '.dev/composition-theme-api.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('layout ownership guards neutralize double padding, auto-plain nested SettingsSection, and reset across portals', async ({
  page,
}) => {
  const errors: string[] = [];
  const warnings: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'warning') warnings.push(msg.text());
  });
  await page.goto('/?page=layout-guards&density=compact');

  // Nested Panel.Content keeps outer padding and zeroes inner padding.
  await expect(page.getByTestId('outer-panel-body')).toHaveCSS('padding', '12px');
  await expect(page.getByTestId('inner-panel-body')).toHaveCSS('padding', '0px');
  await expect(page.getByTestId('inner-panel-body')).toHaveAttribute('data-flush', 'true');

  // Stack inset is neutralized inside a padded Panel.Content, preserved inside a flush Panel.Content.
  await expect(page.getByTestId('duplicate-stack-inset')).toHaveCSS('padding', '0px');
  await expect(page.getByTestId('flush-stack-inset')).toHaveCSS('padding', '12px');

  // Panel with header sets aria-labelledby; headerless Panel omits dangling aria-labelledby.
  await expect(page.getByTestId('panel-nested-content')).toHaveAttribute('aria-labelledby', /.+/);
  await expect(page.getByTestId('panel-headerless')).not.toHaveAttribute('aria-labelledby');

  // SettingsSection inside Panel automatically resolves to plain; standalone stays outlined.
  await expect(page.getByTestId('nested-settings')).toHaveAttribute('data-variant', 'plain');
  await expect(page.getByTestId('standalone-settings')).toHaveAttribute('data-variant', 'outlined');

  // Portal resets layout ownership so Stack inset inside Dialog keeps its padding,
  // and DataTable inside narrow default DialogContent warns in dev/test.
  await page.getByRole('button', { name: '打开弹层验证作用域' }).click();
  await expect(page.getByTestId('portal-stack-inset')).toHaveCSS('padding', '12px');
  await page.keyboard.press('Escape');

  // Wide DialogContent + DialogBody clamps height inside viewport and scrolls internally.
  await page.getByRole('button', { name: '打开宽弹层与滚动正文' }).click();
  const wideDialog = page.getByTestId('wide-scroll-dialog');
  await expect(wideDialog).toHaveAttribute('data-size', 'lg');
  const dialogMetrics = await wideDialog.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    const body = el.querySelector('[data-slot=dialog-body]')!;
    return {
      width: rect.width,
      height: rect.height,
      viewportHeight: window.innerHeight,
      bodyScrollable: body.scrollHeight > body.clientHeight,
    };
  });
  expect(dialogMetrics.width).toBeGreaterThan(600);
  expect(dialogMetrics.height).toBeLessThanOrEqual(dialogMetrics.viewportHeight);
  expect(dialogMetrics.bodyScrollable).toBe(true);
  await expect(page.getByTestId('wide-scroll-dialog-body')).toHaveAttribute('tabindex', '0');
  await expect(page.getByTestId('dialog-body-duplicate-inset')).toHaveCSS('padding', '0px');
  await page.keyboard.press('Escape');

  // Extra-wide DialogContent preserves viewport gutters even on medium viewports (e.g. 768px).
  await page.setViewportSize({ width: 768, height: 900 });
  await page.getByRole('button', { name: '打开超宽弹层' }).click();
  const xlDialog = page.getByTestId('xl-gutter-dialog');
  const xlRect = await xlDialog.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, rightGap: window.innerWidth - r.right };
  });
  expect(xlRect.left).toBeGreaterThanOrEqual(15);
  expect(xlRect.rightGap).toBeGreaterThanOrEqual(15);
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1280, height: 720 });

  // Full-width bottom DrawerContent with DataTable does NOT emit a narrow-drawer warning.
  await page.getByRole('button', { name: '打开底部抽屉表格' }).click();
  await expect(page.getByTestId('bottom-drawer-table')).toBeVisible();
  await page.keyboard.press('Escape');

  // Wide DrawerContent size="xl" applies container-4xl width and mounts DrawerBody.
  await page.getByRole('button', { name: '打开宽抽屉' }).click();
  const wideDrawer = page.getByTestId('wide-drawer');
  await expect(wideDrawer).toHaveAttribute('data-size', 'xl');
  const drawerWidth = await wideDrawer.evaluate((el) => el.getBoundingClientRect().width);
  expect(drawerWidth).toBeGreaterThan(700);
  await expect(page.getByTestId('wide-drawer-body')).toHaveAttribute('data-slot', 'drawer-body');
  await expect(page.getByTestId('wide-drawer-body')).toHaveAttribute('tabindex', '0');
  await page.keyboard.press('Escape');

  // Text wrap modes prevent mid-word breaks on short labels and support single-line truncation.
  await expect(page.getByTestId('text-nowrap')).toHaveCSS('white-space', 'nowrap');
  await expect(page.getByTestId('text-nowrap')).toHaveCSS('flex-shrink', '0');
  await expect(page.getByTestId('text-truncate')).toHaveCSS('text-overflow', 'ellipsis');

  // Same-size controls share exact heights across Button, Input, InputGroup, Select, Tabs, Menubar, Toolbar, and AccountMenu.
  const heightOf = (locator: ReturnType<typeof page.getByTestId>) =>
    locator.evaluate((el) => Math.round(el.getBoundingClientRect().height));
  for (const id of [
    'align-default-button',
    'align-default-input',
    'align-default-group',
    'align-default-select',
    'align-default-tabs',
    'align-default-menubar',
  ]) {
    expect(await heightOf(page.getByTestId(id)), id).toBe(32);
  }
  expect(await heightOf(page.getByRole('toolbar', { name: '紧凑工具栏' }))).toBe(32);
  expect(
    await heightOf(page.locator('[data-testid="row-default-controls"] [data-slot="account-menu-trigger"]')),
  ).toBe(32);
  for (const id of ['align-sm-button', 'align-sm-input', 'align-sm-group', 'align-sm-select']) {
    expect(await heightOf(page.getByTestId(id)), id).toBe(28);
  }
  expect(
    await heightOf(page.locator('[data-testid="row-sm-controls"] [data-slot="account-menu-trigger"]')),
  ).toBe(28);

  expect(warnings.some((text) => text.includes('<Panel.Content> cannot be nested'))).toBe(true);
  expect(warnings.some((text) => text.includes('<Stack inset> is inside <Panel.Content>'))).toBe(
    true,
  );
  expect(
    warnings.some((text) => text.includes('<DataTable> is rendered inside a narrow <DialogContent>')),
  ).toBe(true);
  expect(
    warnings.some((text) => text.includes('<DataTable> is rendered inside a narrow <DrawerContent>')),
  ).toBe(false);
  expect(errors).toEqual([]);
});
