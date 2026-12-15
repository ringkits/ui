import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import http from 'node:http';
import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const registryDir = path.join(root, 'apps/lab/public/r');
const uiPkg = JSON.parse(await readFile(path.join(root, 'packages/ui/package.json'), 'utf8'));

// 1. Validate every generated JSON and verify DAG acyclicity.
const registry = JSON.parse(await readFile(path.join(registryDir, 'registry.json'), 'utf8'));
assert.equal(registry.name, '@ringkits');
const catalog = JSON.parse(await readFile(path.join(root, 'apps/lab/src/catalog-manifest.json'), 'utf8'));
const installedNames = new Set(registry.items.map((item) => item.name));
for (const family of catalog.entries) {
  assert.ok(installedNames.has(family.id), `Missing installable family: ${family.id}`);
}

const itemMap = new Map();
for (const meta of registry.items) {
  const item = JSON.parse(await readFile(path.join(registryDir, `${meta.name}.json`), 'utf8'));
  assert.equal(item.name, meta.name);
  assert.ok(Array.isArray(item.files));
  // Page recipes import the published packages. Individual components must stand alone.
  const pageBlock = item.type === 'registry:block';
  const ringPackages = pageBlock ? ['@ringkits/tokens', '@ringkits/ui'] : [];
  for (const pkg of ringPackages) assert.ok(item.dependencies?.includes(pkg), `${item.name} must declare ${pkg}`);
  for (const dep of item.dependencies || []) {
    if (ringPackages.includes(dep)) continue;
    assert.ok(!dep.startsWith('@ringkits/'), `${item.name} must not depend on npm package ${dep}`);
  }
  for (const file of item.files) {
    assert.ok(file.target, `${item.name}:${file.path} missing target`);
    if (/\.(?:ts|tsx)$/.test(file.target) && !file.target.endsWith('.d.ts')) {
      if (pageBlock) {
        assert.match(file.content, /from\s+['"]@ringkits\/ui\/(?:basic|complex)['"]/);
      } else {
        assert.doesNotMatch(
          file.content,
          /from\s+['"]@ringkits\//,
          `${item.name}:${file.target} still imports @ringkits/*`,
        );
      }
      assert.doesNotMatch(
        file.content,
        /from\s+['"]\.\.?\/[^'"]+\.js['"]/,
        `${item.name}:${file.target} still uses relative .js import`,
      );
    }
  }
  itemMap.set(item.name, item);
}

for (const item of itemMap.values()) {
  for (const rdep of item.registryDependencies || []) {
    assert.ok(rdep.startsWith('@ringkits/'), `Unexpected registryDependency format ${rdep}`);
    const targetName = rdep.slice('@ringkits/'.length);
    assert.ok(itemMap.has(targetName), `Missing registryDependency target ${targetName} from ${item.name}`);
  }
}

// Acyclicity check on registryDependencies
const state = new Map(); // 0=unvisited, 1=visiting, 2=done
function visit(name, stack = []) {
  const s = state.get(name) || 0;
  if (s === 2) return;
  if (s === 1) throw new Error(`Cycle in registryDependencies: ${[...stack, name].join(' -> ')}`);
  state.set(name, 1);
  const item = itemMap.get(name);
  for (const rdep of item.registryDependencies || []) {
    visit(rdep.slice('@ringkits/'.length), [...stack, name]);
  }
  state.set(name, 2);
}
for (const name of itemMap.keys()) visit(name);
console.log(`Static contract + acyclic DAG passed for ${itemMap.size} registry items.`);

// 2. Serve apps/lab/public/r over HTTP and test real shadcn CLI installation + TypeScript compilation.
const publicDir = path.join(root, 'apps/lab/public');
const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  console.log('[registry-http]', req.method, urlPath);
  const filePath = path.join(publicDir, urlPath.replace(/^\/+/, ''));
  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403).end();
    return;
  }
  try {
    const body = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

const scratchBase = path.join(root, 'packages/ui/.dev');
await mkdir(scratchBase, { recursive: true });
const consumer = await mkdtemp(path.join(scratchBase, 'registry-consumer-'));

try {
  // Pre-seed dependencies + a no-op npm shim so shadcn never hits network or mutates workspace node_modules.
  const seededDeps = {
    ...uiPkg.dependencies,
    react: '^19.0.0',
    'react-dom': '^19.0.0',
  };
  delete seededDeps['@ringkits/tokens'];
  await writeFile(
    path.join(consumer, 'package.json'),
    JSON.stringify(
      {
        name: 'ringkits-registry-consumer',
        private: true,
        type: 'module',
        dependencies: seededDeps,
        devDependencies: {
          '@types/react': '^19.0.0',
          '@types/react-dom': '^19.0.0',
          typescript: '^5.9.0',
        },
      },
      null,
      2,
    ) + '\n',
  );

  const fakeBin = path.join(consumer, '.bin');
  await mkdir(fakeBin, { recursive: true });
  await writeFile(path.join(fakeBin, 'npm.cmd'), '@echo off\r\nexit /b 0\r\n');
  await writeFile(path.join(fakeBin, 'npm'), '#!/bin/sh\nexit 0\n', { mode: 0o755 });
  await mkdir(path.join(consumer, 'src'), { recursive: true });
  await writeFile(path.join(consumer, 'src/index.css'), '@import "tailwindcss";\n');
  await writeFile(
    path.join(consumer, 'tsconfig.json'),
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          module: 'ESNext',
          moduleResolution: 'Bundler',
          jsx: 'react-jsx',
          strict: true,
          skipLibCheck: true,
          noEmit: true,
          baseUrl: '.',
          paths: { '@/*': ['./src/*'] },
        },
        include: ['src/**/*'],
      },
      null,
      2,
    ) + '\n',
  );
  await writeFile(
    path.join(consumer, 'components.json'),
    JSON.stringify(
      {
        $schema: 'https://ui.shadcn.com/schema.json',
        style: 'base-nova',
        rsc: false,
        tsx: true,
        tailwind: {
          config: '',
          css: 'src/index.css',
          baseColor: 'neutral',
          cssVariables: true,
        },
        aliases: {
          components: '@/components',
          utils: '@/lib/utils',
          ui: '@/components/ui',
          lib: '@/lib',
          hooks: '@/hooks',
        },
        registries: {
          '@ringkits': `http://127.0.0.1:${port}/r/{name}.json`,
        },
      },
      null,
      2,
    ) + '\n',
  );

  const runAsync = (cmd, args, opts) =>
    new Promise((resolve, reject) => {
      const child = spawn(cmd, args, opts);
      child.on('error', reject);
      child.on('exit', (code) => {
        if (code === 0) resolve();
        else reject(new Error(`${cmd} ${args.join(' ')} exited with code ${code}`));
      });
    });

  const shadcnBin = path.join(root, 'node_modules/shadcn/dist/index.js');
  await runAsync(
    process.execPath,
    [
      shadcnBin,
      'add',
      '@ringkits/account-menu',
      '@ringkits/appearance-menu',
      '@ringkits/button',
      '@ringkits/button-group',
      '@ringkits/confirm-popover',
      '@ringkits/tree',
      '@ringkits/date-picker',
      '@ringkits/combobox',
      '@ringkits/data-table',
      '@ringkits/tree-table',
      '@ringkits/order-list',
      '@ringkits/terminal',
      '@ringkits/activity-timeline',
      '@ringkits/scheduler',
      '@ringkits/virtual-scroller',
      '@ringkits/markdown-content',
      '--yes',
      '--overwrite',
      '--cwd',
      consumer,
    ],
    {
      cwd: root,
      stdio: 'inherit',
      env: {
        ...process.env,
        CI: '1',
        PATH: `${fakeBin}${path.delimiter}${process.env.PATH || ''}`,
      },
    },
  );

  const expectedCopied = [
    'src/components/ui/account-menu.tsx',
    'src/components/ui/appearance-menu.tsx',
    'src/components/ui/button.tsx',
    'src/components/ui/button-group.tsx',
    'src/components/ui/confirm-popover.tsx',
    'src/components/ui/popover.tsx',
    'src/components/ui/tree.tsx',
    'src/components/ui/date-picker.tsx',
    'src/components/ui/markdown-content.tsx',
    'src/lib/ring-ui/theme.tsx',
    'src/lib/ring-ui/tokens-themes.js',
    'src/lib/ring-ui/tokens-themes.d.ts',
    'src/lib/ring-ui/utils.ts',
    'src/lib/ring-ui/recipes/index.ts',
    'src/hooks/ring-ui/use-width-morph.ts',
    'src/styles/ring-ui/index.css',
    'src/styles/ring-ui/tokens.css',
  ];
  for (const rel of expectedCopied) {
    const content = await readFile(path.join(consumer, rel), 'utf8');
    assert.ok(content.length > 0, `Copied file is empty: ${rel}`);
  }

  await writeFile(
    path.join(consumer, 'src/App.tsx'),
    [
      "import { RingThemeProvider } from '@/lib/ring-ui/theme';",
      "import { AccountMenu } from '@/components/ui/account-menu';",
      "import { AppearanceMenu } from '@/components/ui/appearance-menu';",
      "import { Button } from '@/components/ui/button';",
      "import { ButtonGroup } from '@/components/ui/button-group';",
      "import { ConfirmPopover } from '@/components/ui/confirm-popover';",
      "import { Combobox } from '@/components/ui/combobox';",
      '',
      'export function App() {',
      '  return (',
      '    <RingThemeProvider root mode="dark">',
      '      <AccountMenu user={{ name: "Example" }} model={[]} appearance={{ mode: "dark" }} />',
      '      <AppearanceMenu inline density={0.36} onDensityChange={(value) => value.toFixed(2)} />',
      '      <Button variant="default">Save</Button>',
      '      <ButtonGroup mode="split" label="保存" actionLabel="保存草稿" menuLabel="更多操作"',
      '        items={[{ id: "copy", label: "保存副本" }]} onAction={() => {}} />',
      '      <ConfirmPopover title="Delete?" trigger={<Button>Delete</Button>} onConfirm={() => {}} />',
      '      <Combobox multiple label="Languages" options={[{ value: "ts", label: "TypeScript" }]} />',
      '    </RingThemeProvider>',
      '  );',
      '}',
      '',
    ].join('\n'),
  );

  const tscBin = path.join(root, 'node_modules/typescript/bin/tsc');
  await runAsync(process.execPath, [tscBin, '-p', path.join(consumer, 'tsconfig.json')], {
    cwd: consumer,
    stdio: 'inherit',
  });
  console.log('Real shadcn CLI install + TypeScript compilation passed.');

  // Compile the two page recipes separately against the built workspace packages.
  for (const item of itemMap.values()) {
    if (item.type !== 'registry:block') continue;
    for (const file of item.files) {
      const target = path.join(consumer, 'src', path.basename(file.target));
      await writeFile(target, file.content);
    }
  }
  await runAsync(process.execPath, [tscBin, '-p', path.join(consumer, 'tsconfig.json')], {
    cwd: consumer,
    stdio: 'inherit',
  });
  console.log('Page block compilation passed.');
} finally {
  server.close();
  await rm(consumer, { recursive: true, force: true });
}
