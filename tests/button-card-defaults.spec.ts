import { test, expect } from '@playwright/test';

test('button label changes use the resolved theme duration and respect reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/docs/components/button');
  const copy = page.locator('.site-preview-content').getByRole('button', { name: /复制链接|已复制/ });
  await expect(copy).toHaveText('复制链接');
  await copy.click();
  await expect(copy).toHaveText('已复制');
  const animation = await copy.evaluate((node) => {
    const widthAnimation = node.getAnimations().find(({ effect }) =>
      effect instanceof KeyframeEffect && effect.getKeyframes().some((frame) => 'width' in frame),
    );
    return widthAnimation?.effect?.getTiming().duration;
  });
  expect(animation).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await copy.click();
  await expect(copy).toHaveText('复制链接');
  expect(await copy.evaluate((node) => node.getAnimations().length)).toBe(0);
});

for (const theme of ['dark', 'light'])
  for (const density of ['compact', 'comfortable']) {
    test(
      'compact button defaults and Card region spacing: ' + theme + '/' + density,
      async ({ page }) => {
        await page.addInitScript(
          ({ theme, density }) => {
            localStorage.setItem('ring-theme', theme);
            localStorage.setItem('ring-density', density);
          },
          { theme, density },
        );
        await page.goto('/docs/components/button');
        const height = density === 'compact' ? '32px' : '36px';
        const preview = page.getByTestId('site-component-preview').locator('.site-preview-content');
        const save = preview.getByRole('button', { name: '保存更改', exact: true });
        await expect(save).toBeVisible({ timeout: 15_000 });
        // All three variants reserve 1px, even when the edge is fully transparent.
        const edgeAlpha = async (variant: string) => {
          const button = page.locator(`[data-example-preview="${variant}"] [data-slot="button"]`);
          await expect(button).toHaveCSS('border-top-width', '1px');
          await expect(button).toHaveCSS('border-top-style', 'solid');
          return button.evaluate((element) => {
            const context = document.createElement('canvas').getContext('2d')!;
            context.fillStyle = getComputedStyle(element).borderTopColor;
            context.fillRect(0, 0, 1, 1);
            return context.getImageData(0, 0, 1, 1).data[3];
          });
        };
        const secondary = await edgeAlpha('Secondary');
        expect(secondary).toBeGreaterThan(0);
        expect(await edgeAlpha('Outline')).toBeGreaterThan(secondary);
        expect(await edgeAlpha('Destructive')).toBeGreaterThan(0);
        expect(await edgeAlpha('Ghost')).toBe(0);
        const rest = await save.evaluate((el) => {
          const probe = document.createElement('div');
          probe.style.backgroundColor = 'var(--rui-component-button-primary-bg-rest)';
          probe.style.transitionDuration = 'var(--rui-motion-duration)';
          document.body.append(probe);
          const { backgroundColor: primary, transitionDuration: motion } = getComputedStyle(probe);
          probe.remove();
          return {
            button: getComputedStyle(el).backgroundColor,
            primary,
            motion,
            duration: getComputedStyle(el).transitionDuration,
          };
        });
        expect(rest.button).toBe(rest.primary);
        expect(rest.duration.split(',')[0].trim()).toBe(rest.motion);
        await save.hover();
        const hover = await page.evaluate(() => {
          const probe = document.createElement('div');
          probe.style.backgroundColor = 'var(--rui-component-button-primary-bg-hover)';
          document.body.append(probe);
          const value = getComputedStyle(probe).backgroundColor;
          probe.remove();
          return value;
        });
        await expect
          .poll(() => save.evaluate((el) => getComputedStyle(el).backgroundColor))
          .toBe(hover);
        for (const name of ['保存更改', '保存副本', '重置', '不可用', '移除']) {
          const button = preview.getByRole('button', { name, exact: true });
          await expect(button).toHaveCSS('height', height);
          await expect(button).toHaveCSS('font-size', '13px');
          await expect(button).toHaveCSS('border-radius', '6px');
        }
        const icon = preview.getByRole('button', { name: '更多选项', exact: true });
        await expect(icon.locator('svg')).toHaveCSS('stroke-width', '2.5px');
        await expect(
          preview.getByRole('button', { name: '添加项目', exact: true }).locator('svg'),
        ).toHaveCSS('stroke-width', '1.6px');
        await expect(icon).toHaveCSS('height', height);
        await expect(icon).toHaveCSS('width', height);
        await expect(preview.getByRole('button', { name: '添加项目', exact: true })).toHaveCSS(
          'height',
          density === 'compact' ? '28px' : '32px',
        );
        await expect(preview.getByRole('button', { name: 'Large', exact: true })).toHaveCSS(
          'height',
          density === 'compact' ? '36px' : '40px',
        );
        const upload = preview
          .getByRole('button', { name: '上传文件', exact: true });
        await upload.click();
        await expect(upload).toHaveAttribute('aria-busy', 'true');
        await expect(upload).toHaveCSS('height', height);
        await save.click();
        await expect(preview.getByText('已保存 1 次')).toBeVisible();
        await page.goto('/docs/components/card');
        const card = preview.locator('[data-slot="card"]');
        await expect(card).toBeVisible();
        const header = card.locator('[data-slot="card-header"]');
        const body = card.locator('[data-slot="card-content"]');
        const footer = card.locator('[data-slot="card-footer"]');
        const gap = '0px';
        const x = density === 'compact' ? '16px' : '20px';
        const y = density === 'compact' ? '12px' : '16px';
        const textGap = density === 'compact' ? 8 : 10;
        await expect(card).toHaveCSS('row-gap', gap);
        for (const slot of [header, body, footer]) await expect(slot).toHaveCSS('padding-left', x);
        const geometry = () =>
          card.evaluate((node) => {
            const header = node.querySelector('[data-slot="card-header"]')!.getBoundingClientRect();
            const body = node.querySelector('[data-slot="card-content"]')!.getBoundingClientRect();
            const footer = node.querySelector('[data-slot="card-footer"]')!.getBoundingClientRect();
            const description = node
              .querySelector('[data-slot=card-description]')!
              .getBoundingClientRect();
            const text = node
              .querySelector('[data-slot=card-content] > p')!
              .getBoundingClientRect();
            return {
              headerToBody: body.top - header.bottom,
              bodyToFooter: footer.top - body.bottom,
              descriptionToText: text.top - description.bottom,
              contentBottom: footer.top - text.bottom,
            };
          });
        await expect
          .poll(geometry)
          .toEqual({
            headerToBody: 0,
            bodyToFooter: 0,
            descriptionToText: textGap,
            contentBottom: parseFloat(y),
          });
        await expect(footer.getByRole('button', { name: '打开工作区' })).toHaveCSS(
          'height',
          height,
        );
        await expect(footer).toHaveCSS('padding-top', y);
        await expect(footer).toHaveCSS('padding-bottom', y);
        await card.screenshot({
          path: '.logs/card-spacing-fixed-' + theme + '-' + density + '.png',
        });
        await page.evaluate(() =>
          document.documentElement.style.setProperty('--rui-card-text-gap', '10px'),
        );
        await expect
          .poll(geometry)
          .toEqual({
            headerToBody: 0,
            bodyToFooter: 0,
            descriptionToText: 10,
            contentBottom: parseFloat(y),
          });
      },
    );
  }

for (const theme of ['dark', 'light'] as const) {
  test(`tactile destructive button uses a tinted edge without a dark bottom inset ridge: ${theme}`, async ({
    page,
  }) => {
    await page.addInitScript((mode) => {
      localStorage.setItem('ring-theme', mode);
      localStorage.setItem('ring-density', 'compact');
      localStorage.setItem('ring-theme-adjustments', JSON.stringify({ surfaceStyle: 'tactile' }));
    }, theme);
    await page.goto('/docs/components/button');
    const destructive = page.locator('[data-example-preview="Destructive"] [data-slot="button"]');
    await expect(destructive).toBeVisible({ timeout: 15_000 });
    const metrics = await destructive.evaluate((element) => {
      const style = getComputedStyle(element);
      const context = document.createElement('canvas').getContext('2d')!;
      context.fillStyle = style.borderTopColor;
      context.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
      return {
        borderWidth: style.borderTopWidth,
        borderColor: { r, g, b, a },
        boxShadow: style.boxShadow,
      };
    });
    expect(metrics.borderWidth).toBe('1px');
    expect(metrics.borderColor.a).toBeGreaterThan(0);
    expect(metrics.borderColor.r).toBeGreaterThan(metrics.borderColor.b);
    expect(metrics.boxShadow).not.toBe('none');
    expect(metrics.boxShadow).not.toMatch(/0px -1px 0px[^,]*inset|inset[^,]*0px -1px 0px/);
  });
}
