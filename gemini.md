# Xtremisx UI — Engineering Log (`gemini.md`)

Summary of design upgrades, bug fixes, and new components implemented in this repository.

---

## 1. Visual System, Tokens & Core Controls

- **Button Design (`src/components/Button`, `src/styles/components.css`)**
  - Standardized buttons on the **Precision Capsule** silhouette (`border-radius: 9999px`) with a crisp hairline edge and spring press feedback.
  - Removed alternative button shapes (cut-corner polygon, glossy sheen, ripple) so all variants (`solid`, `soft`, `outline`, `ghost`, `danger`) share one consistent capsule language.
- **Studio Color Palette & Light/Dark/Glass Tokens (`src/styles/tokens.css`, `demo/main.tsx`)**
  - Replaced legacy blue-tinted slate neutrals with warm paper (`#f8f8f7`) in Light mode and matte carbon (`#0b0b0c`) in Dark mode.
  - Default demo accent set to `blue` (`defaultAccent="blue"`).
  - Separated text/border accent (`--xu-accent`) from filled solid accent surfaces (`--xu-accent-solid`, `--xu-accent-solid-fg`) via light/dark channel variables so ink and solid buttons remain high-contrast across all eight accents (`purple`, `blue`, `teal`, `green`, `orange`, `red`, `pink`, `black`) even inside nested `mode="dark"` / `mode="light"` overrides.
  - Added nested opposite-theme glass opacity safeguards and fixed Dark + Glass border contrast (e.g., `ChoiceCards` border tokens, `Chip` remove hover) by relying on CSS custom properties (`light-dark(...)`) instead of `xu:dark:` media-query utilities, because theme switching uses `[data-xu-theme]` / `color-scheme`.
- **Switch / Toggle / SegmentedControl**
  - Updated pill geometry, subtle active elevation, and theme-aware neutral states across Light, Dark, and Glass.
  - Added 5 futuristic animated `Switch` shapes (`SwitchShape`: `cyber`, `quantum`, `liquid`, `hologram`, `kinetic`) using CSS `linear()` spring physics, compositor-only animations, unclipped `:has(> input:focus-visible)` outlines for clipped tracks, `forced-colors` support, and `prefers-reduced-motion` fallbacks.

---

## 2. Resolved Gaps & Behavioral Fixes

1. **Portalled `DropdownMenu` & `Popover`** (`src/components/DropdownMenu`, `src/components/Popover/Popover.tsx`)
   - Converted both `DropdownMenu` and `Popover` to render via `createPortal` into `closest('dialog') ?? document.body` with `position: fixed`, `ResizeObserver`/scroll/resize repositioning, viewport edge clamping, top/bottom flipping, and `useOptionalTheme()` scope preservation.
   - Prevents menus and popovers inside scrollable containers or `Table`/`ListPage` overflow wrappers from clipping.
2. **`ListPage` & `EmptyState` Status Handling** (`src/components/ListPage/ListPage.tsx`, `src/components/EmptyState`)
   - Added `status?: 'offline' | 'denied' | 'session-expired'` along with `statusContent`, `onSignIn`, and `onRequestAccess` handlers on `ListPage`, plus `session-expired` support on `EmptyState`.
3. **Table & ListPage Bulk Row Selection** (`src/components/Table/Table.tsx`, `src/components/ListPage/ListPage.tsx`)
   - Added `selectable`, `selectedKeys`, `defaultSelectedKeys`, `onSelectedKeysChange`, and `selectionLabel` to `Table` (square header select-all / indeterminate checkbox, per-row selection checkboxes, skeleton placeholder cell, and selected-row tint).
   - Wired `ListPage` with matching selection props plus `bulkActions?: (selectedKeys: string[], clearSelection: () => void) => ReactNode`, rendering a bulk-action toolbar above the table when rows are selected.
4. **`RepeatableList` Per-Row Header Slot** (`src/components/RepeatableList`)
   - Added `rowHeader` so each repeated block can display custom badges, titles, or statuses alongside the row controls.
5. **Segmented `ChipChoice` & Clearable `SegmentedControl`** (`src/components/ChipChoice`, `src/components/SegmentedControl`)
   - Added `look="segmented"` to `ChipChoice` and `clearable` support to `SegmentedControl` so single-choice groups match the segmented strip aesthetic cleanly.
6. **24-Hour Clock Default** (`src/utils/date.ts` & Date/Time pickers)
   - Switched date/time pickers (`TimePicker`, `TimeRangePicker`, `DateTimePicker`, `DateTimeRangePicker`, `TimeClock`, `TimeColumns`) to default to a 24-hour clock (`hour12 = false`), keeping `hour12` available as an opt-in.
7. **`Navbar` Active State, Scrollspy & Demo Sidebar Layout** (`src/components/Navbar/Navbar.tsx`, `demo/App.tsx`, `demo/demo.css`)
   - Separated `Navbar` active link styling (`aria-current="page"` with accent pill + bottom indicator) from hover states, and added `onLinkClick` prop.
   - Measured sticky navbar height dynamically (`--demo-nav-h`) for accurate `scroll-margin-top`, added `IntersectionObserver` + bottom-of-page scrollspy, and moved `demo/App.tsx` to a full-width shell with a sticky left Components Sidebar (plus mobile `Drawer`) and grouped sections (`Toggles, switches & checkboxes`).

---

## 3. New Components Added

All new component directories include `import '../../styles/load'` in `index.ts`, are re-exported from `src/index.ts`, and are exposed in `federation.exposes.ts`:

| Component | Path | Key Capabilities |
|---|---|---|
| **`Action` / `RowActions`** | `src/components/Action` | Compact table/list `ACTIONS` cell with `onView`, `onEdit`, `onDelete`, custom `items`, `maxInline`, `rowLabel`, and portalled overflow `DropdownMenu`. |
| **`Banner`** | `src/components/Banner` | Full-width announcement/status banner (`neutral \| info \| success \| warning \| danger`) supporting `sticky`, `icon`, `action`, `onDismiss`, and `dismissLabel`. |
| **`AvatarGroup`** | `src/components/AvatarGroup` | Stacked overlapping avatars (`items`, `max`, `size`, `label`) with ring borders and automatic `+N` overflow badge. |
| **`DescriptionList`** | `src/components/DescriptionList` | Semantic `<dl>` key-value grid (`items`, `columns: 1 \| 2 \| 3`, `variant: 'card' \| 'plain' \| 'striped'`, `emptyText`), supporting per-item `hint`, `span`, and inline `copyValue`. |
| **`PhoneInput`** | `src/components/TextFields` | Country calling-code `<select>` (`countryCodes`, `countryCode`, `defaultCountryCode`, `onCountryCodeChange`) paired with a `tel` input. |
| **`CurrencyInput`** | `src/components/TextFields` | Numeric currency input (`symbol`, `locale`, `decimals`, `min`, `max`) that lets users edit raw numbers while focused and formats via `Intl.NumberFormat` on blur. |
| **`Wizard`** | `src/components/Wizard` | Multi-step form/flow controller wrapping `Stepper` with sync/async per-step `validate`, `error` feedback, Back/Continue/Finish navigation, and async `onComplete` loading state. |
| **`Changelog` / `useVersionCheck`** | `src/components/Changelog` | Subtle version badge + refresh control, markdown changelog dialog (`parseChangelog`), and automatic deploy watcher polling `/version.json` to trigger a subtle toast with **Refresh** & **Changes** buttons when a new build goes live. |

---

## 4. Build/Deploy Versioning & Documentation

- **Automatic Deploy Manifest (`vite.config.ts`, `public/_headers`, `vercel.json`)**
  - Every `npm run build` (`vite build`) emits `dist/version.json` (`version`, unique `buildId`, `builtAt`, `summary`, `latestRelease`) alongside `no-cache` headers and injects `__XU_VERSION__` / `__XU_BUILD_ID__` into the bundle.
  - Added root `CHANGELOG.md` and bumped `package.json` through `0.3.0` (with matching `APP_VERSION` fallback in `demo/App.tsx`).
  - **Release & Engineering Log Rule (Always Follow on Every Feature/Release):** Always bump `version` in `package.json`, add a corresponding `## [X.Y.Z] - YYYY-MM-DD` entry to `CHANGELOG.md`, keep `APP_VERSION` fallback in `demo/App.tsx` synced, and record notable UI/component/behavior updates in `GEMINI.md` before finishing or deploying changes. Even without a manual bump, every `vite build` generates a new `buildId` so open client tabs still detect the deployment and prompt the user cleanly to refresh.
- **Component Export (`demo/ExportButton.tsx`, `demo/export/`)** (v0.4.0)
  - Icon button in the catalogue navbar (next to the version badge) that downloads `xtremisx-ui-components-v<version>.zip`: the full library source (`src/xtremisx-ui/`), one how-to page per component (`docs/components/<Name>.md`: import, examples scraped from `demo/App.tsx` + `demo/Blocks.tsx`, exported prop interfaces), `docs/USAGE.md`, `docs/CHANGELOG.md`, a README, and a runnable Vite + Tailwind v4 starter.
  - Everything is read at click time with Vite `?raw` / `import.meta.glob(..., { query: '?raw' })`, so the zip always matches the running code. In the zip, `styles/load.ts` is replaced by a plain `import './index.css'` (the Module Federation CSS injection is only for the hosted remote).
  - `demo/export/zip.ts` is a hand-written ZIP writer (no new dependency); `demo/export/jsx.ts` holds the balanced JSX / `export interface` extractors and the example-scoring heuristic. Verified by unzipping, `npm install`, `tsc --noEmit`, `vite build` and rendering the starter.
- Added interactive showcases in `demo/App.tsx` and `demo/Blocks.tsx` for `Action`, `PhoneInput`, `CurrencyInput`, `Banner`, `AvatarGroup`, `Changelog` + live deploy simulation, `ListPage` bulk selection + `status` states + portalled `Popover`, `DescriptionList`, `Wizard`, and the 5 futuristic animated `Switch` variants (`cyber`, `quantum`, `liquid`, `hologram`, `kinetic`).
- Updated `docs/USAGE.md` and `README.md` with API usage examples, props, and component directory entries.
