/**
 * Single entry point for the library's CSS. Every component imports this.
 *
 *  - npm package / local app: the bundler extracts `index.css` normally.
 *  - Module Federation remote (production): a host never receives the remote's CSS on its own,
 *    so the remote injects <link href=".../xtremisx-ui.css"> next to itself and WAITS for it
 *    to load (top-level await) before any component renders. Hosts import components only.
 */
import './index.css';

declare const __XU_INJECT_CSS__: boolean;
declare const __XU_VERSION__: string;

if (__XU_INJECT_CSS__ && typeof document !== 'undefined') {
  const id = 'xtremisx-ui-styles';
  if (!document.getElementById(id)) {
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    // This chunk lives in <remote>/assets/, the stylesheet in <remote>/. `?v=` busts caches per release.
    link.href = `${new URL(/* @vite-ignore */ '../xtremisx-ui.css', import.meta.url).href}?v=${__XU_VERSION__}`;
    document.head.appendChild(link);
    await new Promise<void>((resolve) => {
      link.onload = () => resolve();
      link.onerror = () => resolve(); // never block the app if the CSS host is down
    });
  }
}

export {};
