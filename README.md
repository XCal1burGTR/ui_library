# Xtremisx UI

Responsive, accessible React components. Light and dark mode, a glass effect in both, and eight accents
(purple, blue, teal, green, orange, red, pink, black). Built with Tailwind v4 and React. No runtime UI dependencies.

Use it three ways, from one codebase:

| How | For | Output |
|---|---|---|
| **Module Federation remote** (deployed URL) | Any project that should always get the latest version from your URL | `dist/` → `remoteEntry.js` + `xtremisx-ui.css` |
| **npm package** | Projects that want it bundled and version-pinned | `dist-lib/` → ESM, CJS, CSS, `.d.ts` |
| **Catalogue site** | Browsing and testing every component | the same `dist/` is also the demo site |

```powershell
npm install
npm run dev          # catalogue + remote (port from DEV_PORT in .env, default 5173)
npm run typecheck
npm run build        # deployable site + remote  (dist/)
npm run build:lib    # npm package               (dist-lib/)
```

---

## 1. Theming props (every component)

Every component accepts the same three optional props. Omit them and it inherits from the nearest
`<ThemeProvider>` (or parent component).

| Prop | Values | Meaning |
|---|---|---|
| `mode` | `'light' \| 'dark' \| 'system'` | Colour mode. `system` follows the OS with no JavaScript. |
| `accent` | `'purple' \| 'blue' \| 'teal' \| 'green' \| 'orange' \| 'red' \| 'pink' \| 'black'` | Brand colour. |
| `glass` | `boolean \| 'liquid'` | Frosted-glass surfaces, in light and dark. `'liquid'` is Liquid Glass: clearer, with a brighter rim and deeper blur. |

```tsx
<ThemeProvider defaultMode="system" defaultAccent="purple" defaultGlass storageKey="my-app-theme" page>
  <App />
</ThemeProvider>

<Button accent="orange" mode="dark" glass>Only this button</Button>

const { mode, setMode, accent, setAccent, glass, setGlass } = useTheme();

<ThemeProvider defaultGlass="liquid">…</ThemeProvider>   // Liquid Glass everywhere
<Card glass="liquid">…</Card>                           // or on one component
```

`ThemeProvider` props: `defaultMode`, `defaultAccent`, `defaultGlass`, `page` (paints the themed page
background), `storageKey` (remembers the visitor's choice in localStorage).

Glass needs something colourful behind it to blur. See `demo/demo.css` (`.demo-backdrop`).

`glass="liquid"` sets `data-xu-glass="true"` plus `data-xu-liquid="true"`, so it is regular glass with extra polish and plain `glass`
renders exactly as before. `useTheme()` keeps `glass` a boolean (true for liquid too) and adds `liquid`; `setGlass('liquid')` turns it on.
Where `backdrop-filter` is unsupported, or the user asks for reduced transparency, liquid surfaces turn solid.

### How it works (so you can extend it)
All colours are CSS variables in `src/styles/tokens.css`, set by `data-xu-theme`, `data-xu-accent` and
`data-xu-glass` attributes. Light and dark come from `light-dark()`, so one attribute flips every token.
Variables inherit, which is why a single component can re-theme itself. To add an accent, add one
`[data-xu-accent="amber"]` block and the value to `ACCENTS` in `src/utils/scope.ts`.

---

## 2. Use it from your deployed URL (Module Federation)

### Deploy once
```powershell
npm run build
# Optional: bake the final URL into asset paths (recommended for CDNs and sub-paths)
$env:PUBLIC_URL = "https://ui.yourdomain.com/"; npm run build
```
**Vercel (recommended, free Hobby plan for personal use):**
1. Sign in at vercel.com with GitHub, then **Add New > Project** and import this repo.
2. Vercel detects Vite. Build command `npm run build`, output directory `dist`. Deploy once to get your URL
   (for example `https://ui-library-xxxx.vercel.app`).
3. In **Settings > Environment Variables** add `PUBLIC_URL` = that URL **with a trailing slash**, then redeploy.
   This makes every chunk URL absolute, so any host app can load the remote.
4. Check that `https://<your-url>/remoteEntry.js` loads. Every later push to `main` redeploys automatically,
   and every pull request gets its own preview URL.

`vercel.json` already sets CORS (`Access-Control-Allow-Origin: *`) and cache headers: `remoteEntry.js` is
`no-cache`, the hashed files under `assets/` are cached forever. Vercel's Hobby plan is for non-commercial
use only; for commercial work use Vercel Pro or another host.

**Other hosts:** upload `dist/` to Netlify, Cloudflare Pages, GitHub Pages, or S3 + CloudFront.
`public/_headers` (Netlify, Cloudflare) adds the CORS and cache headers. On S3 / CloudFront, add
`Access-Control-Allow-Origin: *` yourself. GitHub Pages sends that header itself but caches files for
10 minutes and ignores `_headers` / `vercel.json`, so a new release can take a few minutes to reach hosts.
Build with `PUBLIC_URL` set to the final URL (for example `https://<owner>.github.io/<repo>/`).
`remoteEntry.js` must **never** be cached long-term.

Your site root is also the catalogue. `https://ui.yourdomain.com/remoteEntry.js` is the remote.

### Consume it from any Vite + React project
```powershell
npm i -D @module-federation/vite
```
```ts
// vite.config.ts of the OTHER project
import { federation } from '@module-federation/vite';

federation({
  name: 'myApp',
  remotes: {
    xtremisxUi: { type: 'module', name: 'xtremisxUi', entry: 'https://ui.yourdomain.com/remoteEntry.js' },
  },
  shared: {
    react: { singleton: true, requiredVersion: '>=18' },
    'react-dom': { singleton: true, requiredVersion: '>=18' },
    'react/jsx-runtime': { singleton: true, requiredVersion: '>=18' },
  },
})
```
```tsx
import { lazy, Suspense } from 'react';
const ThemeProvider = lazy(() => import('xtremisxUi/ThemeProvider').then((m) => ({ default: m.ThemeProvider })));
const Button = lazy(() => import('xtremisxUi/Button').then((m) => ({ default: m.Button })));
```
No CSS import needed. The remote injects `xtremisx-ui.css` from its own URL and waits for it to load,
so there is no flash of unstyled content. A working example lives in `host-example/`
(`npm run host:dev`, with `npm run preview` serving the built remote).

Import names match `federation.exposes.ts`: `xtremisxUi/Button`, `xtremisxUi/Table`, … plus
`xtremisxUi/all` for everything. For TypeScript, declare the modules; see `host-example/src/remote.d.ts`.

Use a URL per environment, for example a `XTREMISX_URL` env var. Pin releases by deploying to
`/v1/`, `/v2/` paths and pointing hosts at the one they want.

### Rules that keep it working
- React must be `singleton` in both apps (above), or hooks break.
- `remoteEntry.js` loads its chunks and `xtremisx-ui.css` relative to its own URL, so the remote works from any domain it is deployed to.
- The host's React must be 18 or newer.
- Tailwind classes are prefixed `xu:`, and the library ships no global reset, so it cannot restyle or
  collide with the host app.

---

## 3. Use it as an npm package

```powershell
npm run build:lib
npm pack            # or npm publish
```
```tsx
import 'xtremisx-ui/styles.css';
import { ThemeProvider, Button } from 'xtremisx-ui';
```
`react` and `react-dom` are peer dependencies (18+).

**Import one component at a time.** Every component also has its own entry, so a bundler only pulls in what you use:
```tsx
import { Button } from 'xtremisx-ui/Button';
import { Spinner } from 'xtremisx-ui/Spinner';   // ESM and CJS, with types
```
The root import (`from 'xtremisx-ui'`) still works and is tree-shakeable too.

---

## 4. Export the components as a ZIP (use them locally, offline)

Open the catalogue (`npm run dev`, or the deployed site) and click the **package icon** in the top bar
("Export all components"). It downloads `xtremisx-ui-components-v<version>.zip` containing:

| Path | What |
|---|---|
| `README.md` | Setup and usage, including how to add the library to your own project |
| `src/xtremisx-ui/` | The whole library. Copy this folder into a React + Tailwind v4 project |
| `docs/components/<Name>.md` | How to use each component: import, examples, props |
| `docs/USAGE.md`, `docs/CHANGELOG.md` | The long usage guide and the release notes |
| `package.json`, `vite.config.ts`, `src/main.tsx`, … | A runnable starter: `npm install && npm run dev` |

The zip is built in the browser from the project's source at click time, so it always matches the version you are viewing.
The export is **passcode-protected**: the button asks for a 6-digit code first. Only its SHA-256 hash is configured, as
`VITE_EXPORT_PASSCODE_HASH` in `.env` (see `.env.example` for how to make one). On GitHub Pages, set it as the repository
secret `EXPORT_PASSCODE_HASH`; the deploy workflow passes it to the build. With no hash the export stays locked. This is a
client-side deterrent, not real access control, because the hash ships inside the page.

The code lives in `demo/ExportButton.tsx` and `demo/export/`.

**Catalogue labs.** Each section of the catalogue starts with a **lab**: pick the component or style first, then only the props
that apply to it, and see the live preview and the JSX that produces it (`demo/Lab.tsx`, `demo/labs.tsx`).

---

## Components

**Theme:** `ThemeProvider`, `useTheme`
**Core:** `Button`, `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`/`RadioGroup`, `Switch`, `Card`, `Badge`,
`Avatar`, `AvatarGroup`, `Alert`, `Banner`, `ToastProvider`/`useToast`, `Dialog`, `Tabs`, `Tooltip`, `LikeButton`
**Data and layout:** `Table`, `Pagination`, `Skeleton`/`SkeletonText`/`SkeletonHandoff`, `EmptyState`, `DescriptionList`, `Container`, `Stack`, `Grid`, `Drawer`
**Forms and navigation:** `FormField`, `Combobox`, `Navbar`, `BottomNav`, `Breadcrumb`, `Sidebar`, `Wizard`
**Date and time:** `DatePicker`, `TimePicker`, `TimeRangePicker`, `DateTimePicker`, `DateRangePicker`, `DateTimeRangePicker`, `Calendar`, `TimeClock`, `TimeColumns`
**Inputs:** `PasswordInput`, `SearchInput`, `NumberInput`, `PhoneInput`, `CurrencyInput`, `TagsInput`, `MultiSelect`, `CheckboxGroup` (multi-check, select all, max), `OtpInput`, `Slider`, `FileUpload`
**Controls:** `Toggle`, `ToggleGroup`, `SegmentedControl`, `Switch` (ON/OFF), `Rating`, `Stepper`, `Chip`
**Display and feedback:** `Heading`, `Text`, `Link`, `Kbd`, `Code`, `StatCard`, `Timeline`, `Image`, `Spinner`, `Loader`, `Progress`, `CircularProgress`,
`Accordion`, `Collapsible`, `Popover`, `DropdownMenu`, `Divider`
**Utilities:** `Action`/`RowActions`, `Changelog`/`useVersionCheck`, `CopyButton`, `ConfirmDialog`, `ScrollArea`
**Page and form blocks:** `ListPage`, `ListFooter`, `PageHeader`, `FormGrid`/`FormGridItem`/`FormSection`, `SectionCard`, `FormDrawer`, `ChoiceCards`,
`ChipChoice`, `RepeatableList`, `CommandPalette`, `PhotoCapture`, `ChangeList`, `SummaryCard`

**How to use the page and form blocks, with examples and every state: [docs/USAGE.md](docs/USAGE.md).**

### Futuristic CTA buttons
`Button` takes an opt-in `shape` for landing-page call-to-action styles: `cyber`, `quantum`, `liquid`, `hologram`, `kinetic`.
```tsx
<Button shape="quantum" size="lg">Book a demo</Button>
```
They follow `accent`, `mode`, `glass`, `size`, `danger`, `loading` and `disabled`; `variant` is ignored when a shape is set. Animation stops under
`prefers-reduced-motion`. Details: [docs/USAGE.md](docs/USAGE.md#button-shapes); a live gallery is in the catalogue under **Buttons**.

Pick the loading animation with `loadingVariant` (`bars`, `comet`, `pulse`, `dots`, `orbit`, `ring`), on any button:
```tsx
<Button shape="cyber" loading loadingVariant="comet">Save</Button>
```
Try every button and spinner together in the catalogue's **Button lab** (top of **Buttons**). Details: [docs/USAGE.md](docs/USAGE.md#button-loading-spinners).

### Loading loops
`Loader` has 16 decorative loading loops: `comet`, `bounce`, `count`, `spin`, `wave`, `tide`, `matrix`, `infinity`, `echo`, `rings`, `glide`,
`sand`, `atom`, `shift`, `bloom`, `tiles`.
```tsx
<Loader variant="atom" size="lg" label="Loading your dashboard" />
<Loader variant="count" value={86} label="Upload progress" />   // count shows real progress
```
Details: [docs/USAGE.md](docs/USAGE.md#loading-loops-loader); every loop is in the catalogue under **Feedback**.

### Liquid glass bottom navigation
`BottomNav` is a bottom navigation bar whose active indicator moves with one of six `transition`s: `glide`, `stretch`, `merge`, `lift`, `orbit`, `ripple`.
```tsx
<BottomNav glass="liquid" transition="lift" items={items} value={tab} onValueChange={setTab} />
```
Details: [docs/USAGE.md](docs/USAGE.md#bottomnav-and-liquid-glass); live bars are in the catalogue under **Navigation**.

### Craft transitions
Ten opt-in transitions: `Switch squash`, `Button holdToConfirm`, `Button magnetic`, the pill glide already in `Tabs`,
`SegmentedControl` and `BottomNav`, `SkeletonHandoff`, `Button loadingProgress` + `success`, origin-aware `DropdownMenu` and
`Popover`, `SearchInput expandable`, `Card tilt` and `LikeButton` (liquid heart).
```tsx
<Button danger holdToConfirm onClick={remove}>Hold to delete</Button>
```
Details: [docs/USAGE.md](docs/USAGE.md#craft-transitions); every one is live in the catalogue under **Buttons**.

### Scrollbars
`ScrollArea` has three native-scroll scrollbar styles, for vertical or `horizontal` content: `thin` (default), `rail` (wide, always visible) and `overlay` (shows on hover, focus or scroll).
```tsx
<ScrollArea aria-label="Release notes" maxHeight="12rem" scrollbar="rail">…</ScrollArea>
```
Details: [docs/USAGE.md](docs/USAGE.md#scrollbars-scrollarea).

### Date and time rules
Every date and time component takes the same rule props, so one set of business rules works everywhere:

| Prop | Meaning |
|---|---|
| `min` / `max` | ≥ and ≤ (inclusive). Accept a date-time (`2026-12-05T09:00`) in `DateTimePicker` and the range pickers: the time limits that exact day |
| `after` / `before` | > and < (exclusive) |
| `disablePast` / `disableFuture` | block days (and, for date-times, times) before / after now |
| `disabledWeekdays={[0, 6]}` | block weekdays (0 = Sunday) |
| `disabledDates` | a list of `YYYY-MM-DD` or a function `(iso) => boolean` (holidays, fully booked) |
| `minTime` / `maxTime` / `afterTime` / `beforeTime` / `disabledTimes` | the same for times (`HH:mm`) |
| `minDays` / `maxDays` | shortest / longest range, counting both ends |
| `today` / `now` | override the "current" date or time (server clock, tests) |
| `defaultToNow` | start on the current date or time |
| `onValidityChange(error)` | a readable message when the value breaks a rule (or `null`); pass it to `FormField error` |

Blocked days and times are shown struck through and can't be picked. The standalone helpers `dateViolation`, `timeViolation`,
`dateTimeViolation` and `rangeViolation` run the same checks for server-side or form validation.

### Responsive behaviour built in
- Touch targets grow to 44px on touch screens (`pointer: coarse`).
- `Dialog` is a centred modal on tablets and desktops, a full-width bottom sheet on phones.
- `Table` rows become stacked cards below 640px. `hideBelow` hides low-priority columns.
- `Pagination`: Previous / "Page 3 of 12" / Next on phones, numbered pages from 640px.
- `Navbar`: inline links from 768px, a disclosure menu below. `Sidebar`: a column from 1024px, a drawer below.
- `Breadcrumb`: one "back" link on phones, the full trail from 640px.
- `DatePicker`: popover on tablets and desktops, bottom sheet on phones.
- `Stack` / `Grid` take per-breakpoint props: `columns={{ base: 1, md: 2, lg: 4 }}`, `direction={{ base: 'column', md: 'row' }}`.
  They resolve to CSS variables, with no JavaScript media listeners and no layout flash.

### State and accessibility defaults
`FormField` wires label, hint and error with ids (`aria-describedby`, `aria-invalid`). `Button` has `loading`
(keeps its width, sets `aria-busy`). `Skeleton` waits 300 ms and is still under reduced motion.
`EmptyState` covers `empty`, `no-results`, `error`, `offline`, `denied`, and `session-expired`. `Toast` uses one polite live region
(errors use `role="alert"`). `Dialog` and `Drawer` use native `<dialog>` for focus trap, Escape and focus
return. Escape closes only the top layer: a popup inside a `Dialog` or `Drawer` closes first, without closing the dialog.
`DropdownMenu` and `Popover` portal out of scrolling/overflowing containers (`closest('dialog') ?? document.body`); focus moves into
`Popover` and picker panels when they open, Tab leaves them next to their trigger, and focus returns to the field after a date pick.
Windows high contrast (`forced-colors`) shows checked radios and checkboxes, the selected tab, the active option, pressed toggles and field focus in system colours. `Combobox` follows the ARIA 1.2 pattern. Date and time pickers default to a 24-hour clock (`hour12` opt-in). All animation respects `prefers-reduced-motion`.

---

## Claude skill
`skills/xtremisx-ui/SKILL.md` teaches an AI assistant (Claude Code, Claude apps) to design with the library (which block for
which screen, layout and spacing, theming, motion, the 10 UI states, accessibility) and to use it correctly: install and
import, theming, the `xu:` rule, every component with its key props, recipes and pitfalls. `skills/xtremisx-ui/reference/api.md`
is the full API, generated from the source. Copy the folder into `.claude/skills/` in a project to use it in Claude Code. The
export ZIP includes it.

## Licence
Xtremisx UI is commercial software, licensed per developer seat. See [LICENSE](LICENSE).

---

## Project layout
```
src/components/<Name>/   one folder per component (tsx + index.ts)
src/styles/              tokens.css (themes), components.css, index.css (Tailwind), load.ts (CSS entry)
src/hooks/               useControllableState, useMediaQuery, useDelayedFlag, …
src/utils/scope.ts       theme props, cx(), responsive helpers
federation.exposes.ts    what hosts can import
skills/xtremisx-ui/      Claude skill for using the library
demo/                    the catalogue site (demo/export/ builds the downloadable component ZIP)
host-example/            a separate app consuming the remote
```
To add a component: create `src/components/Foo/{Foo.tsx,index.ts}`, export it from `src/index.ts`, and add
`'Foo'` to `federation.exposes.ts`. Import `../../styles/load` in its `index.ts`.

> **Windows note:** if an Application Control policy blocks Rollup's native binary, `package.json` overrides
> `rollup` with the official WebAssembly build (`@rollup/wasm-node`). Remove the override on machines without that policy.
