import { expect, test, type Locator } from '@playwright/test';

for (const theme of ['dark', 'light'])
  for (const density of ['compact', 'comfortable']) {
    test(`${theme}/${density}: theme and shared menu rows keep desktop density`, async ({
      page,
    }) => {
      const runtimeErrors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error' && message.text().includes('Maximum update depth'))
          runtimeErrors.push(message.text());
      });
      await page.addInitScript(
        ({ theme, density }) => {
          localStorage.setItem('ring-theme', theme);
          localStorage.setItem('ring-density', density);
        },
        { theme, density },
      );
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const rowHeight = density === 'compact' ? 32 : 36;
      async function expectRow(row: Locator, height = rowHeight, fontSize = 14) {
        await expect(row).toHaveCSS('font-size', `${fontSize}px`);
        await expect(row).toHaveCSS('height', `${height}px`);
        const padding = await row.evaluate((n) => {
          const style = getComputedStyle(n);
          return { x: parseFloat(style.paddingLeft), y: parseFloat(style.paddingTop) };
        });
        expect(padding.x).toBeGreaterThan(0);
      }

      await page.goto('/docs/components/button');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(page.locator('html')).toHaveAttribute('data-density', density);
      const trigger = page.getByRole('button', { name: '主题', exact: true });
      await trigger.click();
      const primary = page.getByRole('button', { name: /^主色 / });
      await expectRow(primary, 32, 13);
      await primary.press('Enter');
      const blue = page.getByRole('menuitemradio', { name: '蓝色', exact: true });
      await expectRow(blue, 32);
      const colors = page.locator('[data-slot=dropdown-menu-content]');
      await expect(colors.getByRole('menuitemradio')).toHaveCount(18);
      // The Base UI menu track remains bounded to the declared row height.
      const paletteHeight = await colors.evaluate((n) => n.getBoundingClientRect().height);
      expect(paletteHeight).toBeLessThanOrEqual(18 * rowHeight + 8);
      await blue.press('End');
      const rose = page.getByRole('menuitemradio', { name: '玫红', exact: true });
      await expect(rose).toBeFocused();
      await rose.press('Enter');
      await expect(rose).toHaveAttribute('aria-checked', 'true');
      await page.keyboard.press('Escape');
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();

      await page.goto('/docs/components/dropdown-menu');
      await page.getByRole('button', { name: '任务操作', exact: true }).click();
      await expectRow(page.getByRole('menuitem', { name: /复制链接/ }));
      const popup = page.locator('[data-slot=dropdown-menu-content]');
      await expect(popup).toHaveCSS('padding-left', '4px');
      await expect(popup).toHaveCSS('padding-right', '4px');
      const geometry = await popup.evaluate((n) => {
        const edge = n.getBoundingClientRect();
        const divider = n
          .querySelector('[data-slot=dropdown-menu-separator]')!
          .getBoundingClientRect();
        const style = getComputedStyle(n);
        return {
          left:
            divider.left -
            edge.left -
            parseFloat(style.borderLeftWidth) -
            parseFloat(style.paddingLeft),
          right:
            edge.right -
            divider.right -
            parseFloat(style.borderRightWidth) -
            parseFloat(style.paddingRight),
        };
      });
      expect(Math.abs(geometry.left)).toBeLessThan(1);
      expect(Math.abs(geometry.right)).toBeLessThan(1);
      await expectRow(page.getByRole('menuitemcheckbox', { name: '置顶任务', exact: true }));
      await expect(page.getByRole('menuitem', { name: '发布到云端', exact: true })).toBeDisabled();
      await page.keyboard.press('Escape');

      await page.goto('/docs/components/context-menu');
      await page.getByText('在此区域右键', { exact: true }).click({ button: 'right' });
      await expectRow(page.getByRole('menuitem', { name: '打开任务', exact: true }));
      await page.keyboard.press('Escape');

      await page.goto('/docs/components/select');
      await page
        .getByTestId('site-component-preview')
        .getByRole('combobox', { name: '选择执行位置', exact: true })
        .first()
        .click();
      await expectRow(page.getByRole('option', { name: '本地工作区', exact: true }));
      const groups = page.locator('[data-slot=select-content] [data-slot=select-group]');
      await expect(groups).toHaveCount(3);
      for (const group of await groups.all()) {
        await expect(group).toHaveCSS('padding-left', '4px');
        await expect(group).toHaveCSS('padding-right', '4px');
      }
      expect(runtimeErrors).toEqual([]);
    });
  }

test('dropdown menu expands beyond a narrow trigger so short labels stay single-line', async ({
  page,
}) => {
  const storybook = process.env.RING_STORYBOOK_URL ?? 'http://127.0.0.1:6007';
  const label = 'Download JSONL archive bundle';
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(
    `${storybook}/iframe.html?id=基础-dropdown-menu--playground&viewMode=story&globals=theme:light;density:compact&args=open:true;itemLabel:${encodeURIComponent(label)}`,
  );
  const trigger = page.getByRole('button', { name: '任务操作', exact: true });
  const popup = page.locator('[data-slot="dropdown-menu-content"]');
  const item = page.getByRole('menuitem', { name: label, exact: true });
  await expect(item).toBeVisible();
  const [triggerBox, popupBox, itemBox] = await Promise.all([
    trigger.boundingBox(),
    popup.boundingBox(),
    item.boundingBox(),
  ]);
  expect(triggerBox).not.toBeNull();
  expect(popupBox).not.toBeNull();
  expect(itemBox).not.toBeNull();
  expect(popupBox!.width).toBeGreaterThan(triggerBox!.width + 40);
  expect(popupBox!.width).toBeGreaterThan(160);
  expect(Math.round(itemBox!.height)).toBe(32);
  expect(await popup.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});

test('unbroken menu labels wrap on narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  const storybook = process.env.RING_STORYBOOK_URL ?? 'http://127.0.0.1:6007';
  const label = 'A'.repeat(90);
  await page.goto(
    storybook +
      '/iframe.html?id=基础-dropdown-menu--playground&viewMode=story&globals=theme:light;density:compact&args=open:true;itemLabel:' +
      label,
  );
  const popup = page.locator('[data-slot="dropdown-menu-content"]');
  await expect(popup.getByRole('menuitem', { name: label })).toBeVisible();
  expect(
    await popup.evaluate(
      (el) =>
        el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().right <= innerWidth,
    ),
  ).toBe(true);
});
