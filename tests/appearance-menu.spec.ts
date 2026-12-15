import { scanAccessibility } from './helpers/accessibility';
import { expect, test, type Page } from '@playwright/test';

const prefix = '复杂-appearancemenu-外观菜单';

async function openStory(page: Page, story = 'default', globals = 'theme:dark;density:compact') {
  await page.goto(
    `http://127.0.0.1:6007/iframe.html?id=${prefix}--${story}&viewMode=story&globals=${globals}`,
  );
  const root = page.locator('[data-slot="appearance-menu"]').first();
  await expect(root).toBeVisible({ timeout: 15_000 });
  return root;
}

test('popover switches mode, surfaceStyle, and density and preserves exclusive selection', async ({
  page,
}) => {
  const root = await openStory(page);
  const trigger = root.getByRole('button', { name: '外观' });
  await trigger.click();

  const dialog = page.getByRole('dialog', { name: '外观设置' });
  await expect(dialog).toBeVisible();

  const lightButton = dialog.getByRole('button', { name: '浅色模式' });
  await lightButton.click();
  await expect(lightButton).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status')).toContainText('light');

  // Clicking the already selected option must not clear the exclusive segmented group.
  await lightButton.click();
  await expect(lightButton).toHaveAttribute('aria-pressed', 'true');

  await dialog.getByRole('button', { name: '立体' }).click();
  await expect(page.getByRole('status')).toContainText('tactile');

  await dialog.getByRole('button', { name: '高密' }).click();
  await expect(page.getByRole('status')).toContainText('dense');

  await dialog.getByRole('button', { name: '恢复默认' }).click();
  await expect(page.getByRole('status')).toHaveText('dark · card · compact');

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('inline panel updates local theme scope and supports reset', async ({ page }) => {
  const panel = await openStory(page, 'inline-panel');
  await expect(panel).toHaveAttribute('data-inline', 'true');
  await expect(panel).toHaveAttribute('role', 'region');

  await panel.getByRole('button', { name: '深色模式' }).click();
  await expect(page.getByRole('status')).toContainText('dark');

  await panel.getByRole('button', { name: '舒适' }).click();
  await expect(page.getByRole('status')).toContainText('comfortable');

  await panel.getByRole('button', { name: '恢复默认' }).click();
  await expect(page.getByRole('status')).toHaveText('dark · card · compact');
});

test('full scale controls expose scale sliders and reset', async ({ page }) => {
  const panel = await openStory(page, 'full-scale-controls');
  await expect(panel.locator('[data-section="scale"]')).toBeVisible();
  const motionInput = panel.getByRole('textbox', { name: '动效时长倍率数值' });
  await motionInput.fill('0.5');
  await motionInput.press('Enter');
  await expect(page.getByRole('status')).toContainText('motion: 0.5×');
});

test('icon trigger and disabled state preserve accessibility', async ({ page }) => {
  const iconRoot = await openStory(page, 'icon-trigger');
  const iconButton = iconRoot.getByRole('button', { name: '外观设置' });
  await expect(iconButton).toBeVisible();
  await iconButton.click();
  await expect(page.getByRole('dialog', { name: '外观设置' })).toBeVisible();

  const disabledRoot = await openStory(page, 'disabled');
  await expect(disabledRoot.getByRole('button', { name: '外观' })).toBeDisabled();
});

test('Playground Controls synchronize with AppearanceMenu without navigating away', async ({
  page,
}) => {
  const story = `${prefix}--playground`;
  await page.goto(`http://127.0.0.1:6007/?path=/story/${encodeURIComponent(story)}`);
  const frame = page.frameLocator('#storybook-preview-iframe');
  const trigger = frame.getByRole('button', { name: '外观' });
  await expect(trigger).toBeVisible({ timeout: 15_000 });
  await page.getByRole('tab', { name: /^Controls/ }).click();
  const path = new URL(page.url()).searchParams.get('path');

  await page.locator('[id="control-inline"]').evaluate((el: HTMLInputElement) => el.click());
  await expect(frame.locator('[data-slot="appearance-menu"]')).toHaveAttribute(
    'data-inline',
    'true',
  );
  await frame.getByRole('button', { name: '立体' }).click();
  await expect(frame.getByRole('status')).toContainText('tactile');
  expect(new URL(page.url()).searchParams.get('path')).toBe(path);
});

for (const theme of ['dark', 'light']) {
  for (const density of ['compact', 'comfortable']) {
    test(`${theme}/${density}: appearance menu popover passes accessibility scan`, async ({
      page,
    }) => {
      const root = await openStory(page, 'default', `theme:${theme};density:${density}`);
      await root.getByRole('button', { name: '外观' }).click();
      await expect(page.getByRole('dialog', { name: '外观设置' })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      expect(
        await scanAccessibility(page, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
        }),
      ).toEqual([]);
    });
  }
}
