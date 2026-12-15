import { expect, test } from '@playwright/test';

const storybook = process.env.RING_STORYBOOK_URL ?? 'http://127.0.0.1:6007';

test('single-line toast uses surface radius and centers icon, title, and close button', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(
    `${storybook}/iframe.html?id=基础-toast--playground&viewMode=story&globals=theme:light;density:compact&args=type:success;title:Target+channel+published;description:;timeout:0`,
  );
  await page.getByRole('button', { name: '显示通知', exact: true }).click();
  const toast = page.locator('[data-slot="toast"]').first();
  const content = toast.locator('[data-slot="toast-content"]');
  await expect(toast).toBeVisible();
  await expect(toast).toContainText('Target channel published');

  // Toast uses the shared surface radius token (8px at default 0.25rem base, scaling 2x not 3x).
  await expect(toast).toHaveCSS('border-radius', '8px');
  await expect(content).toHaveCSS('align-items', 'center');

  const centers = await toast.evaluate((node) => {
    const icon = node.querySelector('svg')!.getBoundingClientRect();
    const title = node
      .querySelector('[data-slot="toast-content"] > div:nth-child(2)')!
      .getBoundingClientRect();
    const close = node.querySelector('button[aria-label="关闭通知"]')!.getBoundingClientRect();
    return {
      icon: icon.top + icon.height / 2,
      title: title.top + title.height / 2,
      close: close.top + close.height / 2,
    };
  });
  expect(Math.abs(centers.icon - centers.close)).toBeLessThanOrEqual(1.5);
  expect(Math.abs(centers.title - centers.close)).toBeLessThanOrEqual(1.5);

  // Rescaling --rui-radius scales Toast to 2x (16px), not 3x (24px pill).
  await page.evaluate(() => document.documentElement.style.setProperty('--rui-radius', '0.5rem'));
  await expect(toast).toHaveCSS('border-radius', '16px');
});

test('multi-line toast with description aligns icon and close button to the first line', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(
    `${storybook}/iframe.html?id=基础-toast--loading&viewMode=story&globals=theme:light;density:compact`,
  );
  await page.getByRole('button', { name: '显示通知', exact: true }).click();
  const toast = page.locator('[data-slot="toast"]').first();
  const content = toast.locator('[data-slot="toast-content"]');
  await expect(toast).toBeVisible();
  await expect(content).toHaveCSS('align-items', /(?:flex-start|flow-start|start)/);

  const layout = await toast.evaluate((node) => {
    const icon = node.querySelector('svg')!.getBoundingClientRect();
    const title = node
      .querySelector('[data-slot="toast-content"] > div:nth-child(2) > :first-child')!
      .getBoundingClientRect();
    const body = node
      .querySelector('[data-slot="toast-content"] > div:nth-child(2)')!
      .getBoundingClientRect();
    const close = node.querySelector('button[aria-label="关闭通知"]')!.getBoundingClientRect();
    return {
      iconCenter: icon.top + icon.height / 2,
      titleCenter: title.top + title.height / 2,
      closeCenter: close.top + close.height / 2,
      bodyCenter: body.top + body.height / 2,
    };
  });
  expect(Math.abs(layout.iconCenter - layout.titleCenter)).toBeLessThanOrEqual(2);
  expect(Math.abs(layout.closeCenter - layout.titleCenter)).toBeLessThanOrEqual(2.5);
  expect(layout.closeCenter).toBeLessThan(layout.bodyCenter);
});

test('long unbroken title and description leave room for the close button', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  const title = 'A'.repeat(90);
  const description = 'B'.repeat(120);
  await page.goto(
    storybook +
      '/iframe.html?id=基础-toast--playground&viewMode=story&globals=theme:light;density:compact&args=title:' +
      title +
      ';description:' +
      description,
  );
  await page.getByRole('button', { name: '显示通知' }).click();
  const toast = page.locator('[data-slot="toast"]').first();
  await expect(toast).toContainText(title);
  await expect(toast).toContainText(description);
  expect(await toast.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  // Base UI exposes dismiss actions once the toast stack is expanded.
  await toast.hover();
  await toast.getByRole('button', { name: '关闭通知' }).click();
  await expect(toast).toBeHidden();
});
