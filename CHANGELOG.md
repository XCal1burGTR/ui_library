# Changelog

All notable changes to Xtremisx UI are documented in this file.

## [0.4.0] - 2026-12-11
### Added
- **Export components** icon button in the catalogue navbar. One click downloads `xtremisx-ui-components-v<version>.zip`, built on demand from the project's own source, so the library can be used locally and offline.
- The zip contains the complete library (`src/xtremisx-ui/`, to copy into any React + Tailwind v4 project), a how-to page per component (`docs/components/<Name>.md`: import, working examples from the catalogue, props), `docs/USAGE.md`, `docs/CHANGELOG.md`, a setup `README.md`, and a ready-to-run Vite starter (`npm install && npm run dev`).
- Dependency-free ZIP writer (`demo/export/zip.ts`) and JSX/TypeScript source scanners (`demo/export/jsx.ts`) that power the export. The export code loads only when the button is clicked, so the catalogue stays light.

## [0.3.0] - 2026-12-05
### Added
- 5 futuristic animated `Switch` variants (`SwitchShape`: `cyber`, `quantum`, `liquid`, `hologram`, `kinetic`) using `linear()` spring physics, compositor-only animations, unclipped focus rings, `forced-colors` support, and `prefers-reduced-motion` fallbacks.
- `onLinkClick` prop on `Navbar` for router/scrollspy navigation handling.
- Sticky left Components Sidebar (with component search filter and mobile `Drawer`) and full-width workspace layout in the demo catalogue, grouping switches, toggles, checkboxes, and radios together under `Toggles, switches & checkboxes`.

### Fixed
- Fixed `Navbar` active-state styling (`aria-current="page"` vs hover tint) and added dynamic sticky-header height tracking (`--demo-nav-h`) with `IntersectionObserver` scrollspy so section headings never clip beneath the top bar and only the active nav item stays highlighted.

## [0.2.0] - 2026-12-05
### Added
- `Changelog` component, `ChangelogDialog`, `useVersionCheck` hook, and `parseChangelog` utility for built-in release notes and subtle live update prompts.
- Automatic `version.json` manifest emitted on every `vite build` (with `no-cache` headers) so previously open tabs detect new deployments and offer a subtle toast with a `Refresh` button.
- New components: `Action` (`RowActions`), `Banner`, `AvatarGroup`, `DescriptionList`, `PhoneInput`, `CurrencyInput`, and `Wizard`.
- Bulk row selection (`selectable`, `selectedKeys`, `bulkActions`) and status overrides (`offline`, `denied`, `session-expired`) on `Table` and `ListPage`.
- Per-row `rowHeader` slot on `RepeatableList`, `look="segmented"` on `ChipChoice`, and `clearable` support on `SegmentedControl`.

### Improved
- Standardized all buttons on the Precision Capsule silhouette (`border-radius: 9999px`) with hairline borders and spring press feedback.
- Upgraded studio Light/Dark/Glass color tokens (`#f8f8f7` paper, `#0b0b0c` carbon, split `--xu-accent` vs `--xu-accent-solid`), added `teal` and `pink` brand accents, and made nested `mode` overrides re-evaluate accent and surface contrast cleanly.
- Switched date and time pickers to default to a 24-hour clock (`hour12` opt-in).

### Fixed
- Portalled `DropdownMenu` and `Popover` into `closest('dialog') ?? document.body` so tables and scrollable containers never clip menus.
- Fixed Dark + Glass border contrast on `ChoiceCards` using theme-aware CSS custom properties instead of `xu:dark:` media queries.

## [0.1.0] - 2026-12-02
### Added
- Initial release of Xtremisx UI component library, Module Federation remote, and interactive catalogue.
