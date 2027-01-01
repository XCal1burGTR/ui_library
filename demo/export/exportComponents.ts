import { createZip, downloadBlob, type ZipFile } from './zip';
import { extractDeclarations, extractExports, findJsxExamples } from './jsx';

/**
 * Builds a ZIP of the whole component library, ready to use locally:
 *
 *   xtremisx-ui-components/
 *     README.md                 how to run + how to use
 *     package.json, vite.config.ts, tsconfig.json, index.html
 *     src/main.tsx              tiny starter app (npm install && npm run dev)
 *     src/xtremisx-ui/          THE LIBRARY: copy this folder into any React + Tailwind v4 project
 *     docs/USAGE.md             long-form guide for the page / form blocks
 *     docs/CHANGELOG.md
 *     docs/components/*.md      one how-to page per component (import, props, real examples)
 *     skills/xtremisx-ui/       Claude skill for using the library (SKILL.md + generated API reference)
 *
 * Everything is read from the project's own source at export time (Vite `?raw` imports),
 * so the zip is always in sync with the code that is running.
 */

const ROOT = 'xtremisx-ui-components';
const LIB = 'src/xtremisx-ui';

// Lazy: nothing below is downloaded until the user clicks Export.
const sourceFiles = import.meta.glob('../../src/**/*.{ts,tsx,css}', { query: '?raw', import: 'default' }) as Record<
  string,
  () => Promise<string>
>;

export interface ExportResult {
  filename: string;
  size: number;
  files: number;
  components: number;
}

interface ComponentDoc {
  name: string;
  values: string[];
  types: string[];
  markdown: string;
}

const THEME_NOTE =
  'Every component also accepts the theme props `mode` (`light` | `dark` | `system`), `accent` ' +
  '(`purple` | `blue` | `teal` | `green` | `orange` | `red` | `pink` | `black`) and `glass` (boolean). ' +
  'Leave them out and the component inherits from the nearest `ThemeProvider`.';

function splitSections(markdown: string): { heading: string; body: string }[] {
  const out: { heading: string; body: string }[] = [];
  const parts = markdown.split(/^## /m).slice(1);
  for (const part of parts) {
    const nl = part.indexOf('\n');
    out.push({ heading: part.slice(0, nl).trim(), body: part.slice(nl + 1).replace(/\n---\s*$/, '').trim() });
  }
  return out;
}

function buildComponentDoc(
  name: string,
  files: Record<string, string>,
  exampleSources: string[],
  guideSections: { heading: string; body: string }[],
): ComponentDoc {
  const prefix = `components/${name}/`;
  const own = Object.entries(files).filter(([p]) => p.startsWith(prefix));
  const values = new Set<string>();
  const types = new Set<string>();
  const decls = new Map<string, { kind: 'interface' | 'type'; code: string }>();
  for (const [path, src] of own) {
    if (path.endsWith('/index.ts')) continue;
    const ex = extractExports(src);
    ex.values.forEach((v) => values.add(v));
    ex.types.forEach((t) => types.add(t));
    extractDeclarations(src).forEach((d, key) => decls.set(key, d));
  }
  // index.ts is the public surface; anything it re-exports by name counts too.
  const index = files[`${prefix}index.ts`] ?? '';
  for (const m of index.matchAll(/export\s+(type\s+)?\{([^}]*)\}/g)) {
    for (const raw of m[2].split(',')) {
      const n = raw.trim().split(/\s+as\s+/).pop()!.trim();
      if (n) (m[1] ? types : values).add(n);
    }
  }

  const valueList = [...values].sort((a, b) => (a === name ? -1 : b === name ? 1 : a.localeCompare(b)));
  const typeList = [...types].sort();
  const hooks = valueList.filter((v) => /^use[A-Z]/.test(v));
  const comps = valueList.filter((v) => /^[A-Z]/.test(v) && !/^[A-Z0-9_]+$/.test(v));

  // Props: every exported *Props interface/type, main component's first.
  const propNames = [...decls.keys()].filter((k) => /Props$|Options$|Item$|Column$|State$|Manifest$/.test(k));
  propNames.sort((a, b) => (a === `${name}Props` ? -1 : b === `${name}Props` ? 1 : a.localeCompare(b)));

  // Examples taken from the live catalogue, main component first.
  const examples: { tag: string; code: string }[] = [];
  const tryTags = [name, ...comps.filter((c) => c !== name)];
  for (const tag of tryTags) {
    if (examples.length >= 3) break;
    const limit = examples.length === 0 ? 2 : 1;
    const seen = new Set(examples.map((e) => e.code));
    const found = exampleSources
      .flatMap((s) => findJsxExamples(s, tag))
      .sort((a, b) => b.score - a.score)
      .filter((e) => !seen.has(e.code))
      .slice(0, limit);
    found.forEach((f) => examples.push({ tag, code: f.code }));
  }

  // Hand-written guide sections that mention this component.
  const guides = guideSections.filter((s) => valueList.some((v) => new RegExp(`\\b${v}\\b`).test(s.heading)));

  const md: string[] = [];
  md.push(`# ${name}`, '');
  md.push(`Source: \`${LIB}/components/${name}/\``, '');
  md.push('## Import', '', '```tsx');
  const importNames = [...comps, ...hooks].slice(0, 12);
  md.push(`import { ${importNames.join(', ') || name} } from './xtremisx-ui'; // adjust the path to where you put the folder`);
  md.push('```', '');
  if (comps.length + hooks.length > 0) md.push(`Components / hooks: ${[...comps, ...hooks].map((v) => `\`${v}\``).join(', ')}`, '');
  if (typeList.length) md.push(`Types: ${typeList.map((t) => `\`${t}\``).join(', ')}`, '');
  md.push(THEME_NOTE, '');

  if (examples.length) {
    md.push('## How to use', '');
    md.push('Examples adapted from the live catalogue. Names such as `value`, `setValue` or `rows` stand in for your own state and data.', '');
    for (const ex of examples) md.push('```tsx', ex.code, '```', '');
  } else {
    md.push('## How to use', '', `Import \`${name}\` and render it. See the props below.`, '');
  }

  if (propNames.length) {
    md.push('## Props', '');
    md.push('Doc comments in the code describe each prop.', '');
    for (const p of propNames.slice(0, 8)) md.push('```ts', decls.get(p)!.code, '```', '');
  }

  if (guides.length) {
    md.push('## Guide', '');
    for (const g of guides) md.push(`### ${g.heading}`, '', g.body.replace(/^## /gm, '#### '), '');
  }

  md.push('## Files', '', ...own.map(([p]) => `- \`${LIB}/${p}\``), '');
  return { name, values: comps.length ? comps : valueList, types: typeList, markdown: md.join('\n') };
}

const STARTER_MAIN = `import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Badge, Button, Card, CardBody, CardHeader, CardTitle, FormField, Input, ThemeProvider, ToastProvider, useToast } from './xtremisx-ui';

function Demo() {
  const { toast } = useToast();
  return (
    <div style={{ maxWidth: 440, margin: '48px auto', padding: 16, display: 'grid', gap: 16 }}>
      <Card>
        <CardHeader>
          <CardTitle>
            Xtremisx UI <Badge status="success" dot>running locally</Badge>
          </CardTitle>
        </CardHeader>
        <CardBody style={{ display: 'grid', gap: 12 }}>
          <FormField label="Your name">
            <Input placeholder="Type here" />
          </FormField>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button onClick={() => toast({ title: 'It works', status: 'success' })}>Solid</Button>
            <Button variant="outline" accent="orange">Orange outline</Button>
            <Button variant="soft" accent="purple">Soft purple</Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider page defaultMode="system" defaultAccent="blue">
      <ToastProvider>
        <Demo />
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
);
`;

function readme(version: string, docs: ComponentDoc[], theming: string): string {
  const rows = docs
    .map((d) => `| [${d.name}](docs/components/${d.name}.md) | ${d.values.slice(0, 6).map((v) => `\`${v}\``).join(', ')} |`)
    .join('\n');
  return `# Xtremisx UI — local component export (v${version})

All ${docs.length} components, their source, and a how-to page for each. Everything here works offline.

## 1. Run the included starter (2 minutes)

\`\`\`bash
npm install
npm run dev
\`\`\`

Open the URL it prints. \`src/main.tsx\` is a tiny page built from the library. Edit it and try any component.

## 2. Use the components in your own project

Requirements: **React 18+**, **Vite**, **Tailwind CSS v4** with its Vite plugin.

1. Copy the whole \`${LIB}\` folder into your project's \`src/\`. Copy the folder as a whole: components share \`utils/\`, \`hooks/\` and \`styles/\`.
2. Install the build tools if you don't have them:
   \`\`\`bash
   npm i -D tailwindcss @tailwindcss/vite
   \`\`\`
3. Add the Tailwind plugin to \`vite.config.ts\` (see the included one):
   \`\`\`ts
   import tailwindcss from '@tailwindcss/vite';
   export default defineConfig({ plugins: [react(), tailwindcss()] });
   \`\`\`
4. Wrap your app once in \`ThemeProvider\` and import what you need:
   \`\`\`tsx
   import { ThemeProvider, ToastProvider, Button } from './xtremisx-ui';

   <ThemeProvider page defaultMode="system" defaultAccent="blue">
     <ToastProvider>
       <Button>Hello</Button>
     </ToastProvider>
   </ThemeProvider>
   \`\`\`

The library never resets your global styles, and all of its Tailwind classes are prefixed \`xu:\`, so it will not clash with your own Tailwind classes.

${theming}

## 3. Where to look

- \`docs/components/<Name>.md\`: import line, working examples and the props for each component (index below).
- \`docs/USAGE.md\`: long guide for the page and form blocks (ListPage, FormDrawer, Wizard, date pickers, …).
- \`docs/CHANGELOG.md\`: what changed in each version.
- \`skills/xtremisx-ui/\`: a Claude skill that teaches an AI assistant to use the library. Copy the folder into your skills directory (for Claude Code: \`.claude/skills/\`).

## 4. Components

| Component | Exports |
|---|---|
${rows}
`;
}

export async function exportComponents(): Promise<ExportResult> {
  // 1. Load library source (stripped of the "src/" prefix).
  const entries = await Promise.all(
    Object.entries(sourceFiles).map(async ([key, load]) => [key.replace(/^.*?\/src\//, ''), await load()] as const),
  );
  const files: Record<string, string> = Object.fromEntries(entries);

  // 2. Repo docs and the catalogue source used for real examples.
  const [pkgRaw, usageMd, changelogMd, readmeMd, appSrc, blocksSrc, skillMd, skillApiMd] = await Promise.all([
    import('../../package.json?raw').then((m) => m.default),
    import('../../docs/USAGE.md?raw').then((m) => m.default),
    import('../../CHANGELOG.md?raw').then((m) => m.default),
    import('../../README.md?raw').then((m) => m.default),
    import('../App.tsx?raw').then((m) => m.default),
    import('../Blocks.tsx?raw').then((m) => m.default),
    import('../../skills/xtremisx-ui/SKILL.md?raw').then((m) => m.default),
    import('../../skills/xtremisx-ui/reference/api.md?raw').then((m) => m.default),
  ]);
  const pkg = JSON.parse(pkgRaw) as { version: string; devDependencies: Record<string, string> };
  const dev = pkg.devDependencies;

  // 3. Per-component docs.
  const guideSections = splitSections(usageMd);
  const names = [...new Set(Object.keys(files).map((p) => p.match(/^components\/([^/]+)\//)?.[1]).filter(Boolean) as string[])].sort();
  const docs = names.map((n) => buildComponentDoc(n, files, [blocksSrc, appSrc], guideSections));

  const theming = (readmeMd.match(/## 1\. Theming props[\s\S]*?(?=\n---)/)?.[0] ?? '').replace('## 1. Theming props', '## Theming');

  // 4. Assemble the project.
  const out: ZipFile[] = [];
  const add = (path: string, content: string) => out.push({ path: `${ROOT}/${path}`, content });

  add('README.md', readme(pkg.version, docs, theming));
  add('docs/USAGE.md', usageMd);
  add('docs/CHANGELOG.md', changelogMd);
  add(
    'docs/components/README.md',
    `# Components\n\n${docs.map((d) => `- [${d.name}](${d.name}.md): ${d.values.slice(0, 6).map((v) => `\`${v}\``).join(', ')}`).join('\n')}\n`,
  );
  for (const d of docs) add(`docs/components/${d.name}.md`, d.markdown);
  // The Claude skill that teaches an AI assistant to use the library (copy the folder into a skills directory).
  add('skills/xtremisx-ui/SKILL.md', skillMd);
  add('skills/xtremisx-ui/reference/api.md', skillApiMd);

  // The library itself. load.ts is simplified: the federation CSS injection only matters for the hosted remote.
  for (const [path, src] of Object.entries(files)) {
    if (path === 'styles/load.ts') {
      add(`${LIB}/${path}`, `/** Loads the library's stylesheet (compiled by Tailwind v4 through @tailwindcss/vite). */\nimport './index.css';\n\nexport {};\n`);
    } else {
      add(`${LIB}/${path}`, src);
    }
  }

  add('src/main.tsx', STARTER_MAIN);
  add(
    'index.html',
    `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Xtremisx UI starter</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>\n`,
  );
  add(
    'package.json',
    JSON.stringify(
      {
        name: 'xtremisx-ui-starter',
        private: true,
        version: pkg.version,
        type: 'module',
        scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview', typecheck: 'tsc --noEmit' },
        dependencies: { react: dev.react, 'react-dom': dev['react-dom'] },
        devDependencies: {
          '@tailwindcss/vite': dev['@tailwindcss/vite'],
          '@types/react': dev['@types/react'],
          '@types/react-dom': dev['@types/react-dom'],
          '@vitejs/plugin-react': dev['@vitejs/plugin-react'],
          tailwindcss: dev.tailwindcss,
          typescript: dev.typescript,
          vite: dev.vite,
        },
      },
      null,
      2,
    ) + '\n',
  );
  add(
    'vite.config.ts',
    `import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\nimport tailwindcss from '@tailwindcss/vite';\n\nexport default defineConfig({\n  plugins: [react(), tailwindcss()],\n});\n`,
  );
  add(
    'tsconfig.json',
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2020',
          lib: ['ES2020', 'DOM', 'DOM.Iterable'],
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
          strict: true,
          skipLibCheck: true,
          isolatedModules: true,
          noEmit: true,
          types: ['vite/client'],
        },
        include: ['src', 'vite.config.ts'],
      },
      null,
      2,
    ) + '\n',
  );
  add('.gitignore', 'node_modules\ndist\n');

  const blob = await createZip(out);
  const filename = `xtremisx-ui-components-v${pkg.version}.zip`;
  downloadBlob(blob, filename);
  return { filename, size: blob.size, files: out.length, components: docs.length };
}
