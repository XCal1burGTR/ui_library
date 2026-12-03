import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';

/**
 * A separate project that loads Xtremisx UI at RUNTIME from its deployed URL.
 * Copy this config into any Vite app. Change only XTREMISX_URL.
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const remoteUrl = env.XTREMISX_URL || 'http://localhost:4173/remoteEntry.js';
  return {
    root: __dirname,
    plugins: [
      react(),
      federation({
        name: 'hostApp',
        remotes: {
          xtremisxUi: { type: 'module', name: 'xtremisxUi', entry: remoteUrl },
        },
        shared: {
          react: { singleton: true, requiredVersion: '>=18' },
          'react-dom': { singleton: true, requiredVersion: '>=18' },
          'react/jsx-runtime': { singleton: true, requiredVersion: '>=18' },
        },
        dts: false,
      }),
    ],
    server: { port: Number(env.HOST_PORT) || 5174, cors: true },
    build: { target: 'chrome89', outDir: 'dist-host' },
  };
});
