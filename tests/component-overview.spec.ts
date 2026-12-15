import { expect, test } from '@playwright/test';
import catalog from '../apps/lab/src/catalog-manifest.json' with { type: 'json' };

test('one interactive overview uses the workbench shell and preserves edits through filtering', async ({
  page,
}) => {
  await page.goto('/templates');
  await page
    .getByRole('navigation', { name: '应用导航' })
    .getByRole('link', { name: '组件总览' })
    .click();
  await expect(page).toHaveURL(/\/templates\/components$/);
  const body = page.locator('[data-slot="dashboard-body"]').first();
  const items = body.locator('[data-overview-item]');
  await expect(items).toHaveCount(catalog.entries.length - 13);
  const ids = await items.evaluateAll((nodes) =>
    nodes.map((el) => el.getAttribute('data-overview-item')),
  );
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of ['terminal', 'scheduler', 'kanban', 'data-table']) expect(ids).not.toContain(id);
  for (const entry of catalog.entries.filter(
    (e) => e.layer === 'basic' && !['dashboard', 'composition'].includes(e.id),
  ))
    expect(ids).toContain(entry.id);
  const input = body.locator('[data-overview-item="input"]').getByRole('textbox');
  await input.fill('保留输入');
  const search = page.getByRole('textbox', { name: '筛选组件' });
  await body.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  await search.fill('ButtonGroup');
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBe(0);
  await expect(page.locator('[data-slot="dashboard-navbar"]').first()).toBeInViewport();
  await expect(body.locator('[data-overview-item="button-group"]')).toBeVisible();
  await expect(input).toBeHidden();
  await search.fill('no-such-control-991');
  await page.getByRole('button', { name: '清除筛选' }).click();
  await expect(input).toHaveValue('保留输入');
  await page.getByRole('combobox', { name: '组件分类' }).click();
  await page.getByRole('option', { name: '动作与命令' }).click();
  await expect(body.locator('[data-overview-category]:visible')).toHaveCount(1);
  const buttons = body.locator('[data-overview-item=button]');
  await buttons.getByRole('button', { name: '保存', exact: true }).click();
  await expect(buttons.getByRole('button', { name: '已保存' })).toBeVisible();
  await buttons.getByRole('link').click();
  await expect(page).toHaveURL(/\/docs\/components\/button$/);
});

for (const [width, theme] of [
  [390, 'light'],
  [1390, 'dark'],
] as const) {
  test('component overview fits and waits for user interaction at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 845 });
    await page.addInitScript((mode) => localStorage.setItem('ring-theme', mode), theme);
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto('/templates/components');
    await expect(page.locator('[data-overview-category]')).toHaveCount(10);
    await expect(
      page.locator('[data-overview-item="account-menu"] [data-slot="account-menu"]'),
    ).toBeVisible();
    await expect(
      page.locator('[data-overview-item="key-value-editor"] input').first(),
    ).toBeVisible();
    await expect(page.locator('.site-preview-error')).toHaveCount(0);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    const viewport = page.locator('[data-slot="dashboard-body"]').first();
    expect(await viewport.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await page.getByRole('button', { name: '查找组件文档' }).click();
    const dialog = page.getByRole('dialog', { name: '组件文档' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    expect(errors).toEqual([]);
  });
}
