import { themeTokens } from '@ringkits/tokens/themes';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { chooseSelectOption, storybookUrl } from './select-option';

const storyUrl = (story: string, theme = 'dark', density = 'compact') =>
  `${storybookUrl}/iframe.html?id=基础-select--${story}&viewMode=story&globals=theme:${theme};density:${density}`;

for (const theme of ['dark', 'light']) for (const density of ['compact', 'comfortable']) {
  test(`${theme}/${density}: the open menu inherits theme, disables unavailable choices and fits a narrow viewport`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(storyUrl('input', theme, density));
    const input = page.getByRole('combobox', { name: '界面密度' });
    await input.click();
    await expect(page.getByRole('option', { name: '暂不可用' })).toHaveAttribute('aria-disabled', 'true');
    const menu = page.getByRole('listbox');
    await expect(menu).toBeVisible();
    expect(await menu.evaluate(element => getComputedStyle(element.closest('[data-slot="select-content"]')!).backgroundColor)).toBe(
      'rgb('+[1,3,5].map(i=>parseInt(themeTokens.themes[theme as 'dark'|'light'].elevated.slice(i,i+2),16)).join(', ')+')',
    );
    await page.addScriptTag({ content: readFileSync('node_modules/axe-core/axe.min.js', 'utf8') });
    // Wait only for Storybook's in-flight scan; real violations still fail immediately.
    let violations: unknown;
    await expect.poll(async () => {
      try {
        violations = await page.evaluate(async () => (await (window as any).axe.run(document.body, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })).violations);
        return true;
      } catch (error) {
        if (error instanceof Error && error.message.includes('Axe is already running')) return false;
        throw error;
      }
    }, { timeout: 5_000 }).toBe(true);
    expect(violations).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(input).toBeFocused();
    await input.press('ArrowDown');
    await expect(menu).toBeVisible();
    await expect(page.getByRole('option', { name: '紧凑', exact: true })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('option', { name: '舒适', exact: true })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(input.getByText('舒适', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('select:visible')).toHaveCount(0);
  });
}

test('number options preserve their type, label association, ref focus and form serialization', async ({ page }) => {
  await page.goto(storyUrl('numeric-form'));
  const input = page.getByRole('combobox', { name: '每页记录数' });
  await page.getByRole('button', { name: '定位选择器' }).click();
  await expect(input).toBeFocused();
  await chooseSelectOption(input, '20 条');
  await expect(page.getByLabel('当前数值')).toHaveText('number:20');
  await page.getByRole('button', { name: '提交示例' }).click();
  await expect(page.getByLabel('表单结果')).toHaveText('20');
});

test('narrow SelectInput popup expands beyond its trigger so checked and multi-word options stay single-line', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(storyUrl('compact-filter', 'light', 'compact'));
  const trigger = page.getByRole('combobox', { name: '筛选工具', exact: true });
  await expect(trigger).toBeVisible();
  const triggerBox = (await trigger.boundingBox())!;
  await trigger.click();

  const popup = page.locator('[data-slot="select-content"]');
  const checked = page.getByRole('option', { name: '全部 AI 工具', exact: true });
  const multiWord = page.getByRole('option', { name: 'Claude Code', exact: true });
  await expect(checked).toBeVisible();
  await expect(multiWord).toBeVisible();

  const [popupBox, checkedBox, multiWordBox] = await Promise.all([
    popup.boundingBox(),
    checked.boundingBox(),
    multiWord.boundingBox(),
  ]);
  expect(popupBox!.width).toBeGreaterThan(triggerBox.width);
  expect(Math.round(checkedBox!.height)).toBe(32);
  expect(Math.round(multiWordBox!.height)).toBe(32);
  expect(await popup.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await page.keyboard.press('Escape');

  // Wide triggers still keep the popup at least as wide as the trigger.
  await page.goto(storyUrl('default', 'light', 'compact'));
  const wideTrigger = page.getByRole('combobox', { name: '选择执行位置', exact: true });
  const wideTriggerBox = (await wideTrigger.boundingBox())!;
  await wideTrigger.click();
  const widePopup = page.locator('[data-slot="select-content"]');
  await expect(widePopup).toBeVisible();
  const widePopupBox = (await widePopup.boundingBox())!;
  expect(widePopupBox.width).toBeGreaterThanOrEqual(wideTriggerBox.width - 1);
});
