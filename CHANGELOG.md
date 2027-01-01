# Changelog

All notable changes to Xtremisx UI are documented in this file.

## [0.6.0] - 2027-01-01
### Added
- **`Loader`: 16 loading loops** with a `variant` prop: `comet`, `bounce`, `count`, `spin`, `wave`, `tide`, `matrix`, `infinity`, `echo`, `rings`, `glide`, `sand`, `atom`, `shift`, `bloom`, `tiles`. Three sizes, painted in the accent, themed by `mode`, `accent` and `glass`. `count` shows real progress from `value` / `max` as a `role="progressbar"`; the others are `role="status"` with an overridable `label`. Animations use `transform` and `opacity` (`infinity` moves a stroke dash); under reduced motion each loop holds a still frame and fades; forced-colors draws in the system text colour. New exports `Loader`, `LOADER_VARIANTS`, types `LoaderProps`, `LoaderVariant`. `Spinner` and `Button` loading are unchanged.
- **Liquid Glass**: `glass="liquid"` on any component, or `defaultGlass="liquid"` on `ThemeProvider`. It is regular glass (`data-xu-glass="true"`) plus `data-xu-liquid="true"`: clearer fill, deeper blur, more colour pulled through, a bright rim and an inner glow. Solid fallback without `backdrop-filter` and under `prefers-reduced-transparency`. `glass` and `glass={false}` render exactly as before. New type `Glass`; `useTheme()` adds `liquid` and `setGlass` accepts `'liquid'` (`glass` stays a boolean).
- **`BottomNav`**: bottom navigation bar with six active-indicator transitions (`glide`, `stretch`, `merge`, `lift`, `orbit`, `ripple`). Links or buttons with `aria-current="page"`, one tab stop with arrow keys, Home and End (right-to-left aware), unclipped focus ring, optional labels, `fixed` placement with safe-area spacing, `renderLink` for routers. The indicator animates `transform` / `opacity` with the Web Animations API and jumps under reduced motion; forced-colors uses `Highlight`. New exports `BottomNav`, `BOTTOM_NAV_TRANSITIONS`, types `BottomNavProps`, `BottomNavItem`, `BottomNavTransition`.
- Catalogue: a "Loading loops" card in Feedback and a "Liquid glass nav" card in Navigation, each with a sidebar entry. Docs: "Loading loops (Loader)" and "BottomNav and Liquid Glass" in `docs/USAGE.md` and the README.
- **Claude skill** `skills/xtremisx-ui/`: `SKILL.md` teaches an AI assistant to design with the library (choosing blocks, layout and spacing, theming, when to use which motion, the 10 UI states, accessibility) and to use it (install and import both ways, theming, the `xu:` rule, every component by category with key props including the craft transitions, recipes, pitfalls) and `reference/api.md` lists every export and prop, generated from the source. The export ZIP now includes it under `skills/xtremisx-ui/`.
- **10 craft transitions**, all opt-in so existing screens render as before: `Switch squash` (knob stretches while it travels); `Button holdToConfirm` (fills while held, fires `onClick` only after the hold, works with a held Space or Enter, `holdLabel` for screen readers; a click never fires it); `Button magnetic` (leans toward the pointer, mouse and pen only); `Button loadingProgress` and `success` / `successLabel` (button to progress, then a drawn check mark, width kept); new `SkeletonHandoff` (skeleton fades out while content settles in; `aria-busy`); `SearchInput expandable` / `expandedWidth` / `expandLabel` (icon widens into the field over nearby content); `Card tilt` (velocity-driven 3D tilt); new `LikeButton` (liquid heart with a burst, `aria-pressed`, `count`, `tone`). `DropdownMenu` and `Popover` now grow out of their trigger and rise when they open upward. Tap pill glide was already in `Tabs`, `SegmentedControl` and `BottomNav`. All respect reduced motion and forced-colors. Catalogue: a "Craft transitions" card in Buttons. Docs: "Craft transitions" in `docs/USAGE.md` and the README.
- **PR check** workflow (`.github/workflows/pr-check.yml`): typecheck, site build and npm package build on every pull request.
- **Commercial licence** (`LICENSE`, a draft marked for review) and `package.json` `"license": "SEE LICENSE IN LICENSE"` and `"private": true`.

### Fixed
- **Escape leaking into dialogs**: `useEscapeKey` now keeps a stack of layers. Only the newest open layer handles Escape and it consumes the key, so Escape inside a `Popover`, date picker, `MultiSelect` or `Tooltip` in a `Dialog`, `Drawer` or `FormDrawer` closes just that popup. A second Escape on a `Combobox` (which clears it) no longer closes the dialog around it either.
- **Dialog out of sync after a second Escape**: when the browser closes a modal without a cancel event, `Dialog` / `Drawer` ask the owner and reopen it if it is meant to stay open (not dismissible, or the owner kept it open).
- **Keyboard focus in portalled popups**: focus moves into `Popover` and picker panels (`MultiSelect`, date and time pickers opened from their button) when they open; Tab from the last item and Shift+Tab from the first hand focus back next to the trigger instead of the end of the page; after a date pick, Today, Clear or Done, focus returns to the field instead of the page body. Tab in `DropdownMenu` moves to the element after its trigger.
- **Windows high contrast**: checked radios and checkboxes, the selected tab, the active listbox option, pressed toggles (calendar days, toggle groups) and field focus now show in system colours.
- **Accessible names**: `NumberInput`, `PhoneInput` and `CurrencyInput` pass `aria-label` to their input; `Progress` names its bar with its label; `Image`'s "Try again" button is no longer inside its `role="img"`; `FileUpload` shows a focus ring on its label when the hidden input is focused.

## [0.5.0] - 2026-12-15
### Added
- **5 futuristic CTA button shapes** for landing pages: `shape="cyber" | "quantum" | "liquid" | "hologram" | "kinetic"` on `Button` (chamfered plasma beam, orbiting halo, rising liquid fill, prism glass, keycap with sliding slab). Opt-in: a `Button` without `shape` renders exactly as before. Works with `size`, `accent`, `mode`, `glass`, `danger`, `loading`, `disabled`, `fullWidth` and icons; `variant` is ignored when a shape is set. New exported type `ButtonShape`. Effects live on an inner layer so the focus ring is never clipped; hover effects also run on keyboard focus; `prefers-reduced-motion` and `forced-colors` are respected.
- **`loadingVariant` on `Button`**: pick the loading animation (`bars` default, `comet`, `pulse`, `dots`, `orbit`, `ring`) for any button, including all five shapes. New exported type `SpinnerVariant`.
- **A "lab" at the top of every catalogue section** (Buttons, Toggles, Inputs, Field states, Date & time, Feedback, Display, States, Navigation, Blocks). Pick the component or style first, then only the props that apply to it, and watch the live preview with the JSX that produces it. The Button lab also lets you click a button to watch each loading spinner. Each lab has a sidebar entry.
- **Passcode-protected export.** "Export all components" now asks for a 6-digit passcode (`OtpInput` in a `Dialog`) before it builds or downloads the ZIP. Only the SHA-256 hash is configured, through `VITE_EXPORT_PASSCODE_HASH` (`.env`, see `.env.example`; the deploy workflow reads the `EXPORT_PASSCODE_HASH` repository secret). No hash means the export stays locked; five wrong tries lock it for a minute. It is a client-side deterrent, not access control.
- **3 scrollbar styles for `ScrollArea`**, vertical and horizontal: `scrollbar="thin" | "rail" | "overlay"` (slim accent-tinted bar, wide always-visible rail with a track and rounded thumb, and a bar that appears only on hover, focus or scroll). All keep native scrolling. New `contain` prop (`overscroll-behavior: contain`). The CSS works on any `.xu-scroll` element through `data-scrollbar`; touch screens and Windows high contrast keep the system bars. Catalogue: a "Scrollbars" card in Display and a Scroll area option in the Display lab.
- **Import one component at a time from the npm package**: `import { Button } from 'xtremisx-ui/Button'` (every exposed component has a subpath, ESM and CJS, with types). The root import still works.
- Docs: "Button shapes" and "Button loading spinners" in `docs/USAGE.md` and the README; both are included in the offline export pack's `docs/components/Button.md`.

### Changed
- `xtremisx-ui` npm build is now split per component. The root `xtremisx-ui.js` entry is about 7 kB of re-exports instead of one 307 kB file, so bundlers include only the components that are used.
- `Spinner` and `Button` (loading) share one internal glyph implementation. The default loading look is unchanged.
- Shaped buttons keep their looping effects (halo spin, wave drift, prism drift, scanlines) paused until hover or keyboard focus, so a page of CTAs costs nothing while idle.
- Dark-mode muted text (`--xu-muted`) is a little lighter (`#8e8e93` to `#9a9aa0`) so secondary text and the toggle-button labels reach 4.5:1 on glass surfaces.

### Fixed
- Dev server: `useToast must be used inside <ToastProvider>` after a hot reload (or when a host and a remote each bundle a copy). The toast context is now shared through a registered global symbol, so every copy of the module sees the same provider.
- `package.json` description said "6 accents"; the library has 8.

### Removed
- Unused CSS classes `.xu-press` and `.xu-scroll-hidden`, and class names with no rule (`xu-nav-links`, `xu-changelog-trigger`).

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
