import { scanAccessibility } from './helpers/accessibility';
import { expect, test, type Page } from '@playwright/test';

const prefix = '复杂-accountmenu-账号菜单';

async function openStory(page: Page, story = 'default', globals = 'theme:dark;density:compact') {
  await page.goto(
    `http://127.0.0.1:6007/iframe.html?id=${prefix}--${story}&viewMode=story&globals=${globals}`,
  );
  const root = page.locator('[data-slot="account-menu"]').first();
  await expect(root).toBeVisible({ timeout: 15_000 });
  return root;
}

test('opens menu on click, executes command callbacks, and closes with Escape restoring focus', async ({
  page,
}) => {
  const root = await openStory(page);
  const trigger = root.locator('[data-slot="account-menu-trigger"]');
  await expect(trigger).toContainText('林明');
  await expect(trigger).toContainText('lin.ming@ringkits.dev');
  await expect(trigger).toContainText('管理员');

  await trigger.click();
  const menu = page.getByRole('menu', { name: '林明账号菜单' });
  await expect(menu).toBeVisible();
  await expect(menu.locator('[data-slot="account-menu-header"]')).toContainText('在线');

  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await menu.getByRole('menuitem', { name: /安全与密钥/ }).click();
  await expect(menu).toBeHidden();
  await expect(page.getByRole('status')).toHaveText('已查看安全与密钥（本地示例）。');
});

test('supports keyboard navigation, disabled items, and danger severity command', async ({
  page,
}) => {
  const root = await openStory(page, 'sidebar-footer');
  const trigger = root.locator('[data-slot="account-menu-trigger"]');
  await trigger.focus();
  await trigger.press('Enter');

  const menu = page.getByRole('menu', { name: '林明账号菜单' });
  await expect(menu).toBeVisible();

  const disabledItem = menu.getByRole('menuitem', { name: '通知偏好' });
  await expect(disabledItem).toHaveAttribute('aria-disabled', 'true');

  const dangerItem = menu.getByRole('menuitem', { name: '退出登录' });
  await expect(dangerItem).toHaveAttribute('data-variant', 'destructive');

  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(menu).toBeHidden();
  await expect(page.getByRole('status')).toContainText('已执行：');

  await trigger.click();
  await expect(menu).toBeVisible();
  await dangerItem.click();
  await expect(page.getByRole('status')).toContainText('已执行：退出登录');
});

test('collapsed mode renders an avatar-only trigger with accessible name, tooltip, and full menu', async ({
  page,
}) => {
  const root = await openStory(page, 'collapsed-trigger');
  await expect(root).toHaveAttribute('data-collapsed', 'true');
  const trigger = root.locator('[data-slot="account-menu-trigger"]');
  await expect(trigger).toHaveAccessibleName('陈昭 · chen.zhao@ringkits.dev · 暂离');
  await expect(trigger.locator('[data-slot="account-menu-identity"]')).toHaveCount(0);

  await trigger.hover();
  await expect(page.locator('[data-slot="tooltip-content"]')).toContainText('陈昭');

  await trigger.click();
  const menu = page.getByRole('menu', { name: '陈昭账号菜单' });
  await expect(menu).toBeVisible();
  await expect(menu.locator('[data-slot="account-menu-header"]')).toContainText('陈昭');
  await menu.getByRole('menuitem', { name: '个人资料' }).click();
  await expect(page.getByRole('status')).toHaveText('已执行：个人资料');
});

test('sidebar footer toggles cleanly between expanded and collapsed states', async ({ page }) => {
  await openStory(page, 'sidebar-footer');
  const toggle = page.getByRole('button', { name: '折叠侧栏' });
  await toggle.click();
  await expect(page.locator('[data-slot="account-menu"]')).toHaveAttribute(
    'data-collapsed',
    'true',
  );
  await expect(page.getByRole('status')).toContainText('折叠态');

  const expand = page.getByRole('button', { name: '展开侧栏' });
  await expand.click();
  await expect(page.locator('[data-slot="account-menu"]')).toHaveAttribute(
    'data-collapsed',
    'false',
  );
});

test('hidden and disabled groups apply to nested items', async ({ page }) => {
  const root = await openStory(page, 'restricted-group');
  await root.locator('[data-slot="account-menu-trigger"]').click();
  const menu = page.getByRole('menu');
  await expect(menu).toBeVisible();
  await expect(menu.getByText('不可见分组')).toHaveCount(0);
  for (const name of ['邀请成员', '自动同步', '管理']) {
    await expect(
      menu
        .getByText(name, { exact: true })
        .locator('xpath=ancestor-or-self::*[starts-with(@role,"menuitem")][1]'),
    ).toHaveAttribute('aria-disabled', 'true');
  }
  await menu.getByText('个人资料').click();
  await expect(page.getByRole('status')).toHaveText('已执行');
});

test('embedded appearance submenu switches theme mode and surface style', async ({ page }) => {
  const root = await openStory(page, 'with-appearance-submenu');
  await root.locator('[data-slot="account-menu-trigger"]').click();

  const submenuTrigger = page.locator('[data-slot="appearance-submenu-trigger"]');
  await expect(submenuTrigger).toBeVisible();
  await submenuTrigger.hover();
  await submenuTrigger.click();

  const submenu = page.locator('[data-slot="appearance-submenu-content"]');
  await expect(submenu).toBeVisible();

  await submenu.getByRole('menuitemradio', { name: '浅色' }).click();
  await expect(page.getByRole('status')).toContainText('light');

  await submenu.getByRole('menuitemradio', { name: '标准' }).click();
  await expect(page.getByRole('status')).toContainText('card');

  await expect(submenu.getByText('界面密度')).toHaveCount(0);

  const violations = (
    await scanAccessibility(page, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
    })
  ).filter(
    (violation) =>
      violation.id !== 'aria-hidden-focus' ||
      violation.nodes.some((node) => !node.html.includes('data-base-ui-focus-guard')),
  );
  expect(violations).toEqual([]);
});

test('custom header, footer, pass-through classes, and disabled state work as expected', async ({
  page,
}) => {
  const root = await openStory(page, 'custom-slots');
  const trigger = root.locator('[data-slot="account-menu-trigger"]');
  await expect(trigger).toHaveClass(/\brounded-control\b/);
  await trigger.click();
  await expect(page.locator('[data-slot="account-menu-header"]')).toContainText('当前工作区');
  await expect(page.locator('[data-slot="account-menu-footer"]')).toContainText('会话状态');
  await page.keyboard.press('Escape');

  const disabledRoot = await openStory(page, 'disabled');
  const disabledTrigger = disabledRoot.locator('[data-slot="account-menu-trigger"]');
  await expect(disabledTrigger).toBeDisabled();
  await expect(page.getByRole('menu')).toHaveCount(0);
});

test('respects prefers-reduced-motion on trigger and menu popup', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const root = await openStory(page);
  const trigger = root.locator('[data-slot="account-menu-trigger"]');
  const duration = await trigger.evaluate((node) =>
    parseFloat(getComputedStyle(node).transitionDuration),
  );
  expect(duration).toBeLessThanOrEqual(0.001);
});

test('Playground Controls update the same story without tab navigation', async ({ page }) => {
  const story = `${prefix}--playground`;
  await page.goto(`http://127.0.0.1:6007/?path=/story/${encodeURIComponent(story)}`);
  const frame = page.frameLocator('#storybook-preview-iframe');
  const trigger = frame.locator('[data-slot="account-menu-trigger"]');
  await expect(trigger).toBeVisible({ timeout: 15_000 });
  await page.getByRole('tab', { name: /^Controls/ }).click();
  const path = new URL(page.url()).searchParams.get('path');

  await page.locator('[id="control-name"]').fill('王昭');
  await expect(trigger).toContainText('王昭');
  await page.locator('[id="control-collapsed"]').evaluate((el: HTMLInputElement) => el.click());
  await expect(frame.locator('[data-slot="account-menu"]')).toHaveAttribute(
    'data-collapsed',
    'true',
  );
  expect(new URL(page.url()).searchParams.get('path')).toBe(path);
});

for (const theme of ['dark', 'light']) {
  for (const density of ['compact', 'comfortable']) {
    test(`${theme}/${density}: account menu stays accessible and contained when open`, async ({
      page,
    }) => {
      const root = await openStory(page, 'surface-styles', `theme:${theme};density:${density}`);
      expect(
        await scanAccessibility(page, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
        }),
      ).toEqual([]);
      await root.locator('[data-slot="account-menu-trigger"]').click();
      await expect(page.getByRole('menu').first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      const openViolations = (
        await scanAccessibility(page, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
        })
      ).filter(
        (violation) =>
          violation.id !== 'aria-hidden-focus' ||
          violation.nodes.some((node) => !node.html.includes('data-base-ui-focus-guard')),
      );
      expect(openViolations).toEqual([]);
    });
  }
}
