import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { federation } from '@module-federation/vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { exposes } from './federation.exposes';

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

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const publicUrl = env.PUBLIC_URL || '/';
  const devPort = Number(env.DEV_PORT) || 5173;
  const previewPort = Number(env.PREVIEW_PORT) || 4173;

  if (mode === 'lib') {
    return {
      plugins: [react(), tailwindcss()],
      publicDir: false, // _headers / vercel config belong to the deployed site, not the npm package
      // npm consumers import styles.css themselves: no runtime <link> injection.
      define: { __XU_INJECT_CSS__: false, __XU_VERSION__: JSON.stringify(version) },
      build: {
        outDir: 'dist-lib',
        lib: {
          entry: resolve(__dirname, 'src/index.ts'),
          name: 'XtremisxUI',
          fileName: (format) => `xtremisx-ui.${format === 'es' ? 'js' : 'cjs'}`,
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
    define: { __XU_INJECT_CSS__: command === 'build', __XU_VERSION__: JSON.stringify(version) },
    plugins: [
      react(),
      tailwindcss(),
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
