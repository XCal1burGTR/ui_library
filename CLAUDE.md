# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Xtremisx UI: a React 19 + Tailwind v4 component library (~70 components) with no runtime UI dependencies. One codebase ships three ways: a **Module Federation remote** (the primary one, consumed by `hims_frontend`), an **npm package**, and the **catalogue/demo site**. `README.md` is the user-facing guide (theming props, consuming the remote, date/time rule props); `docs/USAGE.md` covers the page and form blocks; `gemini.md` is an engineering log.

## Commands

```powershell
npm install
npm run dev          # catalogue + remote, port DEV_PORT (default 5173)
npm run typecheck    # tsc --noEmit; the only static check, there is no linter or test runner
npm run build        # dist/  = deployable site + remoteEntry.js + xtremisx-ui.css + version.json
npm run build:lib    # dist-lib/ = npm package (ESM, CJS, one CSS file, .d.ts)
npm run preview      # serves dist/ on PREVIEW_PORT (default 4173, strict)
npm run host:dev     # host-example/: a separate app that consumes the remote (needs preview running)
```

For a deployed remote, build with `PUBLIC_URL=https://host/path/` (trailing slash) so chunk URLs are absolute. `.github/workflows/deploy.yml` deploys to GitHub Pages and sets it automatically; consumers load `https://xcal1burgtr.github.io/ui_library/remoteEntry.js`.

## Architecture

- **One `vite.config.ts`, two modes.** Default mode builds the site plus the federation remote (`name: 'xtremisxUi'`); `--mode lib` builds the npm bundle with react/react-dom external and `__XU_INJECT_CSS__ = false`. In remote builds each component's `index.ts` imports `src/styles/load.ts`, which injects a `<link>` to `xtremisx-ui.css` next to `remoteEntry.js`; that is why the stylesheet must keep its stable filename (see `assetFileNames`).
- **Adding a component touches three places:** `src/components/Foo/{Foo.tsx,index.ts}` (with `import '../../styles/load'` in `index.ts`), an export in `src/index.ts`, and `'Foo'` in `federation.exposes.ts`. Missing the last one makes it importable from the npm package but not from the remote.
- **Theming is CSS variables, not JS.** `src/styles/tokens.css` defines colours via `light-dark()` keyed on `data-xu-theme`, `data-xu-accent` and `data-xu-glass` attributes; every component takes `mode`/`accent`/`glass` props that set those attributes on its own scope (`src/utils/scope.ts`). Use CSS custom properties rather than `xu:dark:` media-query utilities, because theme switching is attribute-based. A new accent = one `[data-xu-accent="x"]` block plus an entry in `ACCENTS`.
- **Tailwind classes are prefixed `xu:` and there is no global reset**, so the library cannot restyle a host app. Keep it that way.
- React must stay a `singleton` shared dependency in the federation config, or hooks break in hosts.
- **Versioning is wired into the build.** `package.json` version and `CHANGELOG.md` (`## [x.y.z] - date` entries) feed `version.json`, which the `Changelog`/`useVersionCheck` component polls. Bump the version and add a changelog entry with each release, or deployed tabs show stale notes.
- **Release workflow (every push):** develop on `dev`. Each push also gets a `CHANGELOG.md` entry and a `package.json` version bump (patch fix, minor feature). Push `dev`, then merge `dev` into `main` and push `main`, because a push to `main` triggers `.github/workflows/deploy.yml` (GitHub Pages) and that deployed remote is what `hims_frontend` loads. This is the one repo where `main` is updated routinely; fast-forward it from `dev`, never commit on `main` directly.
- `demo/` is the catalogue site; `demo/export/` builds the downloadable components ZIP in the browser from the project's own source, so changes to folder layout can break the export scanners (`demo/export/jsx.ts`).
- `package.json` overrides `rollup` with `@rollup/wasm-node` because of an Application Control policy on the author's Windows machine; leave it unless asked.
- Local `.env` is gitignored (`.env.example` lists ports and `XTREMISX_URL`).
