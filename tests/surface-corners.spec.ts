import { expect, test, type Locator } from '@playwright/test';

async function topStartCorner(outer: Locator, inner: Locator) {
  const [frame, item] = await Promise.all(
    [outer, inner].map((locator) =>
      locator.evaluate((node) => {
        const rect = node.getBoundingClientRect();
        return {
          x: rect.left,
          y: rect.top,
          radius: parseFloat(getComputedStyle(node).borderTopLeftRadius),
        };
      }),
    ),
  );
  return { outer: frame.radius, inner: item.radius, x: item.x - frame.x, y: item.y - frame.y };
}

const themes = [
  { mode: 'dark', width: 1440, radius: undefined, density: '0.5' },
  { mode: 'light', width: 420, radius: 0.5, density: '0.63' },
  { mode: 'dark', width: 1440, radius: 0, density: '0.63' },
];

for (const settings of themes) {
  test('inset corners follow their actual frame at ' + settings.mode + ' radius ' + (settings.radius ?? 'default'), async ({ page }) => {
    await page.setViewportSize({ width: settings.width, height: 950 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(({ mode, radius, density }) => {
      localStorage.setItem('ring-theme', mode);
      localStorage.setItem('ring-density', density);
      localStorage.setItem('ring-theme-adjustments', JSON.stringify({ radius, surfaceStyle: 'tactile' }));
    }, settings);
    const sample = page.getByTestId('site-component-preview');

    await page.goto('/docs/components/cascader');
    await sample.locator('[data-slot=cascader] [data-slot=popover-trigger]').first().click();
    const popup = page.locator('[data-slot=popover-content]').filter({ has: page.getByRole('listbox') });
    const selected = popup.locator('[data-slot=cascader-column]').first().getByRole('option').first();
    await expect(selected).toBeVisible();
    const cascader = await topStartCorner(popup, selected);
    expect(cascader.x).toBeCloseTo(cascader.y, 1);
    expect(cascader.inner).toBeCloseTo(Math.max(0, cascader.outer - cascader.x), 1);
    if (settings.radius === 0) expect(cascader.outer).toBe(0);

    await page.goto('/docs/components/listbox');
    const list = sample.locator('[data-slot=listbox-viewport]').first();
    const listbox = await topStartCorner(list, list.getByRole('option').first());
    expect(listbox.inner).toBeCloseTo(Math.max(0, listbox.outer - listbox.x), 1);

    await page.goto('/docs/components/tabs');
    const track = sample.locator('[data-slot=tabs-list][data-variant=default]').first();
    const tabs = await topStartCorner(track, track.getByRole('tab').first());
    expect(tabs.x).toBeCloseTo(tabs.y, 1);
    expect(tabs.inner).toBeCloseTo(Math.max(0, tabs.outer - tabs.x), 1);

    await page.goto('/templates/components');
    const colorPicker = page.locator('[data-overview-item=color-picker] [data-slot=input-group]').first();
    const swatch = colorPicker.getByRole('button', { name: '打开颜色选择器' });
    await expect(swatch).toBeVisible();
    const color = await topStartCorner(colorPicker, swatch);
    expect(color.x).toBeCloseTo(color.y, 1);
    expect(color.inner).toBeCloseTo(Math.max(0, color.outer - color.x), 1);

    const tagsBox = page.locator('[data-overview-item=input-tags] [data-slot=input-tags]').first();
    const firstTag = tagsBox.locator('[data-tag-index="0"]').first();
    const tags = await topStartCorner(tagsBox, firstTag);
    expect(tags.x).toBeCloseTo(tags.y, 1);
    expect(tags.inner).toBeCloseTo(Math.max(0, tags.outer - tags.x), 1);

    const toolbar = page.locator('[data-overview-item=toolbar] [data-slot=toolbar]').first();
    const firstToolbarBtn = toolbar.locator('[data-toolbar-item]').first();
    const bar = await topStartCorner(toolbar, firstToolbarBtn);
    expect(bar.x).toBeCloseTo(bar.y, 1);
    expect(bar.inner).toBeCloseTo(Math.max(0, bar.outer - bar.x), 1);

    const thumb = page.locator('[data-overview-item=image-gallery] [role=tab]').first();
    const thumbImg = thumb.locator('img').first();
    const gallery = await topStartCorner(thumb, thumbImg);
    expect(gallery.x).toBeCloseTo(gallery.y, 1);
    expect(gallery.inner).toBeCloseTo(Math.max(0, gallery.outer - gallery.x), 1);
  });
}

test('joined buttons keep only their outside corners in both writing directions', async ({ page }) => {
  await page.goto('/docs/components/button-group');
  const group = page.getByTestId('site-component-preview').locator('[data-slot=button-group]').first();
  const leading = group.locator(':scope > [data-slot]').first();
  const trailing = group.locator(':scope > [data-slot]').last();
  for (const direction of ['ltr', 'rtl']) {
    await page.locator('html').evaluate((node, dir) => (node.dir = dir), direction);
    for (const [edge, position] of [[leading, 'start'], [trailing, 'end']] as const) {
      const [outer, seam] = await edge.evaluate((node, logicalEdge) => {
        const style = getComputedStyle(node);
        const start = parseFloat(style.borderStartStartRadius);
        const end = parseFloat(style.borderStartEndRadius);
        return logicalEdge === 'start' ? [start, end] : [end, start];
      }, position);
      expect(outer).toBeGreaterThan(0);
      expect(seam).toBe(0);
    }
  }
});
