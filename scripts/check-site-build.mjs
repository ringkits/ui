import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const directory = path.resolve(process.argv[2] || 'apps/lab/dist');
const base = process.argv[3] || process.env.VITE_BASE_PATH || '/';
const manifest = JSON.parse(fs.readFileSync('apps/lab/src/catalog-manifest.json', 'utf8'));
const required = ['index.html', 'example.html', '404.html', 'docs/index.html', 'docs/components/index.html', 'docs/site-map/index.html', 'templates/index.html', 'templates/components/index.html', 'templates/operations/index.html', 'templates/analytics/index.html', 'templates/projects/index.html', 'templates/schedule/index.html', 'templates/dashboard/index.html', 'templates/dashboard/inbox/index.html', 'templates/dashboard/customers/index.html', 'templates/dashboard/settings/index.html', 'templates/chat/index.html', 'templates/landing/index.html', 'llms.txt', 'llms-full.txt', 'r/registry.json', 'r/button.json'];
for (const entry of manifest.entries) required.push(`docs/components/${entry.id}/index.html`, `docs/components/${entry.id}.md`, `docs/components/${entry.id}/content.json`);
for (const slug of ['design-language', 'design-language/surfaces', 'design-language/geometry', 'design-language/focus']) {
  required.push(`docs/${slug}/index.html`, `docs/${slug}.md`, `docs/${slug}/content.json`);
}
for (const file of required) assert.ok(fs.existsSync(path.join(directory, file)), `Missing direct-entry artifact: ${file}`);
for (const obsolete of ['overview', 'gallery', 'components', 'examples', 'theme-guide', 'templates/nanchuang', '_preview.html']) assert.equal(fs.existsSync(path.join(directory, obsolete)), false, `Obsolete route still emitted: ${obsolete}`);
for (const page of ['index.html', 'example.html']) {
  const shell = fs.readFileSync(path.join(directory, page), 'utf8');
  const scripts = [...shell.matchAll(/<script[^>]+src="([^"]+)"/g)].map((match) => match[1]);
  assert.ok(scripts.length, `${page} has no application entry`);
  for (const asset of scripts) {
    assert.ok(asset.startsWith(base), `Asset ignores router base: ${asset}`);
    assert.ok(fs.existsSync(path.join(directory, asset.slice(base.length))), `Missing entry asset: ${asset}`);
  }
}
const index = fs.readFileSync(path.join(directory, 'llms.txt'), 'utf8');
assert.doesNotMatch(index, /_preview\.html/);
assert.match(index, /\/docs\/site-map\.md/);
assert.doesNotMatch(index, /\/gallery(?:\)|\s|$)/);
console.log(`Site build: ${required.length} direct-entry/resource artifacts, ${manifest.entries.length} component routes, base ${base}; no legacy route output.`);
