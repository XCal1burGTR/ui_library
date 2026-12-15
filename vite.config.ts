import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { federation } from '@module-federation/vite';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { components, exposes } from './federation.exposes';
import { parseChangelog } from './src/components/Changelog/parseChangelog';

/**
 * Three ways to consume Xtremisx UI, all built from this one config:
 *
 *   npm run build       -> dist/       Deployable site: the component catalogue AND
 *                                      /remoteEntry.js (Module Federation remote).
 *   npm run build:lib   -> dist-lib/   npm package (ESM + CJS + one CSS file + .d.ts).
 *   npm run dev         -> dev server with the same remote exposed on :5173.
 *
 * Set PUBLIC_URL (e.g. https://ui.example.com/) when building for deployment so
 * every chunk URL inside remoteEntry.js is absolute and works from any host app.
 */
const { version } = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf-8')) as { version: string };

function readLatestRelease() {
  const changelogPath = resolve(__dirname, 'CHANGELOG.md');
  if (!existsSync(changelogPath)) return undefined;
  const releases = parseChangelog(readFileSync(changelogPath, 'utf-8'));
  return releases.find((r) => r.version === version) ?? releases[0];
}

function versionManifestPlugin(buildId: string, builtAt: string): Plugin {
  const latestRelease = readLatestRelease();
  const payload = JSON.stringify(
    {
      version,
      buildId,
      builtAt,
      summary: latestRelease?.changes?.[0]?.text ?? `Xtremisx UI v${version}`,
      latestRelease,
    },
    null,
    2,
  );

  const attachRoute = (middlewares: { use: (fn: (req: { url?: string }, res: { setHeader: (k: string, v: string) => void; end: (body: string) => void }, next: () => void) => void) => void }) => {
    middlewares.use((req, res, next) => {
      const path = (req.url ?? '').split('?')[0];
      if (path.endsWith('/version.json')) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.end(payload);
        return;
      }
      next();
    });
  };

  return {
    name: 'xtremisx-version-manifest',
    configureServer(server) {
      attachRoute(server.middlewares);
    },
    configurePreviewServer(server) {
      attachRoute(server.middlewares);
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'version.json', source: payload });
    },
  };
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const publicUrl = env.PUBLIC_URL || '/';
  const devPort = Number(env.DEV_PORT) || 5173;
  const previewPort = Number(env.PREVIEW_PORT) || 4173;
  const builtAt = new Date().toISOString();
  const buildId = command === 'build' ? `${version}-${Date.now().toString(36)}` : 'dev';

  if (mode === 'lib') {
    return {
      plugins: [react(), tailwindcss()],
      publicDir: false, // _headers / vercel config belong to the deployed site, not the npm package
      // npm consumers import styles.css themselves: no runtime <link> injection.
      define: {
        __XU_INJECT_CSS__: false,
        __XU_VERSION__: JSON.stringify(version),
        __XU_BUILD_ID__: JSON.stringify(buildId),
      },
      build: {
        outDir: 'dist-lib',
        lib: {
          // One entry for the whole kit plus one per component, so `import { Button } from 'xtremisx-ui/Button'` pulls in only Button (shared code goes to common chunks).
          entry: {
            index: resolve(__dirname, 'src/index.ts'),
            ...Object.fromEntries(components.map((name) => [`components/${name}`, resolve(__dirname, `src/components/${name}/index.ts`)])),
          },
          name: 'XtremisxUI',
          fileName: (format, entryName) => `${entryName === 'index' ? 'xtremisx-ui' : entryName}.${format === 'es' ? 'js' : 'cjs'}`,
          formats: ['es', 'cjs'] as ('es' | 'cjs')[],
          cssFileName: 'xtremisx-ui',
        },
        rollupOptions: {
          external: ['react', 'react-dom', 'react/jsx-runtime'],
        },
        cssCodeSplit: false,
      },
    };
  }

  return {
    base: publicUrl,
    // Production remote: components inject their own <link> to /xtremisx-ui.css (see src/styles/load.ts).
    define: {
      __XU_INJECT_CSS__: command === 'build',
      __XU_VERSION__: JSON.stringify(version),
      __XU_BUILD_ID__: JSON.stringify(buildId),
    },
    plugins: [
      react(),
      tailwindcss(),
      versionManifestPlugin(buildId, builtAt),
      federation({
        name: 'xtremisxUi',
        filename: 'remoteEntry.js',
        exposes,
        // One copy of React across host + remote, or hooks break.
        shared: {
          react: { singleton: true, requiredVersion: '>=18' },
          'react-dom': { singleton: true, requiredVersion: '>=18' },
          'react/jsx-runtime': { singleton: true, requiredVersion: '>=18' },
        },
        dts: false,
      }),
    ],
    server: {
      port: devPort,
      cors: true, // hosts on other origins must be able to fetch remoteEntry.js
      origin: `http://localhost:${devPort}`,
    },
    preview: { port: previewPort, cors: true },
    build: {
      target: 'chrome89', // module federation needs top-level await support
      outDir: 'dist',
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          // The stylesheet needs a STABLE name so remote chunks can find it next to remoteEntry.js.
          assetFileNames: (info) =>
            info.names?.some((n) => n.endsWith('.css')) ? 'xtremisx-ui.css' : 'assets/[name]-[hash][extname]',
        },
      },
    },
  };
});
