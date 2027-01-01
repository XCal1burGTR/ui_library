---
name: xtremisx-ui
description: Design and build React screens with the Xtremisx UI component library (React 19 + Tailwind v4, xu: prefix). Use whenever code imports xtremisx-ui or xtremisxUi/*, or the user asks to design or build a form, list page, dashboard, settings screen, dialog, date picker, loader, bottom navigation, motion or theme with Xtremisx UI. Covers how to design with it (layout, spacing, theming, choosing components and motion, the 10 UI states, accessibility) and how to use it (install and import both ways, ThemeProvider and mode/accent/glass, the xu: rule, every component with its key props, recipes, pitfalls).
---

# Xtremisx UI

Xtremisx UI is a React component library: about 70 accessible components, light and dark mode, eight accents,
frosted and Liquid Glass, craft transitions, no runtime UI dependencies. Every prop named here comes from the v0.6.0
source. When you need a prop that is not listed, read `reference/api.md` (generated from the source) before guessing.

This skill has two halves: **Design** (how to plan a screen with the library) and **Use** (how to write the code).

## Design

### Start from the job, then pick the block
Decide what the screen is for before picking components. Most screens are one of these, and each has a block that
already handles its states:

| The screen | Reach for | Why |
|---|---|---|
| A list people search, filter and act on | `ListPage` (or `PageHeader` + `Table` + `ListFooter`) | Filters, sort, selection, bulk actions, pagination and every state in one place |
| Editing one record | `FormDrawer` over the list, or a page of `SectionCard`s | Load, save, conflict and discard states built in |
| A multi-step flow | `Wizard` | Per-step validation and progress |
| A quick choice or confirm | `Dialog`, `ConfirmDialog` | Native `<dialog>`: focus trap, Escape, focus return |
| A record's details | `DescriptionList`, `SummaryCard`, `Timeline`, `ChangeList` | Label/value layout that stacks on phones |
| A dashboard | `Grid` of `StatCard`s and `Card`s | Responsive columns with no media-query code |
| Phone app navigation | `BottomNav` (with `fixed`) | Thumb reach, one tab stop, six indicator transitions |
| Desktop app navigation | `Sidebar` + `Navbar` + `Breadcrumb` | Column from 1024px, drawer below |

### Layout and spacing
- Build layout with `Container`, `Stack` and `Grid`, not hand-written flexbox. Their `gap` is a spacing scale
  (`gap={4}` is 1rem), and `direction`, `gap` and `columns` take responsive objects: `columns={{ base: 1, md: 2, lg: 4 }}`.
- Keep one rhythm per screen: `gap={6}` between sections, `gap={4}` inside a card, `gap={2}` inside a control group.
- One primary action per area: a solid `Button` for the main action, `soft` or `outline` for the second, `ghost` for
  the rest. `danger` only for destructive actions.
- Forms: `FormGrid` with `FormGridItem span` for multi-column forms, `FormSection` to group fields under a heading.
  Labels above fields, one column on phones (the grid does this).
- Use `Card` variants with intent: `elevated` for content blocks, `outlined` for dense lists, `accent` for the one
  thing to notice. Don't nest elevated cards.
- Text: `Heading level` for structure (one `level={1}` per page), `Text tone="muted"` for secondary lines, `Text clamp`
  for long previews, `measure` to keep paragraphs readable.

### Theming choices
- Pick one accent for the product and set it on `ThemeProvider`; override `accent` on a single component only to
  mean something (for example a teal card for "healthy", never random colour).
- Offer `mode="system"` by default and let people switch; persist it with `storageKey`.
- Glass (`glass` or `glass="liquid"`) needs a colourful background behind it. Use it for navigation bars, hero panels
  and floating surfaces over imagery, not for dense data tables, where a solid surface reads better.
- Status colour always comes with text or an icon (`Badge status dot`, `Alert status`), never colour alone.

### Motion: when to use which
- Use motion to explain a change (where something came from, that something is still working, that an action took),
  not to decorate. Every library animation stops or simplifies under reduced motion; don't add your own that doesn't.
- Waiting: under ~300 ms show nothing; known layout → `Skeleton` and hand off with `SkeletonHandoff`; short unknown
  wait in an empty area → `Loader` with a `label`; long work → real progress (`Progress`, `Loader variant="count"`,
  `Button loadingProgress`); inside a button → `Button loading`.
- Confirming: reversible actions → just do it and offer Undo in a toast; destructive → `ConfirmDialog` or
  `Button holdToConfirm` (keep a non-hold path too); never optimistic UI for payments, transfers or permanent deletes.
- Delight, sparingly: `Switch squash`, `Button magnetic` (one hero CTA, not every button), `Card tilt` (showcase cards,
  not lists), `LikeButton`, `BottomNav` transitions, `Button shape` (landing pages only).

### The 10 UI states: design every one
| State | What to show | With |
|---|---|---|
| Empty | What goes here and the first action | `EmptyState kind="empty"`, `ListPage emptyState` |
| Loading | Layout first, content after; short waits feel short | `Skeleton`, `SkeletonHandoff`, `Table loading`, `Loader` |
| Error | What went wrong and how to fix it, with Retry | `EmptyState kind="error"`, `Table error` + `onRetry`, `Alert` |
| No internet | Cached data with a banner, never a blank screen | `ListPage status="offline"`, `Banner` |
| Slow network | Progress, not a frozen spinner | `refreshing` on `Table`/`ListPage`, `Progress`, `Loader count` |
| No search results | Say nothing matched and suggest a next step | `EmptyState kind="no-results"` |
| Permission denied | Why, and a way back or to request access | `EmptyState kind="denied"`, `ListPage status="denied"` + `onRequestAccess` |
| Session expired | Keep their work, offer sign-in | `EmptyState kind="session-expired"`, `ListPage onSignIn`, `FormDrawer` keeps input |
| Form validation | Inline, after blur, tied to the field | `FormField error`, `onValidityChange` on pickers |
| Success | Confirm, then guide the next step | `toast.toast({ status: 'success', action })`, `Button success` |

### Accessibility rules
- Every control has a visible label (`FormField`) or an `aria-label`; icon-only buttons always have `aria-label`.
- Don't change a toggle's label with its state (`Toggle`, `LikeButton` use `aria-pressed`).
- Keep the keyboard path: all components are keyboard-operable; don't wrap them in click-only `div`s.
- Touch targets are 44px on touch screens; don't shrink them with custom CSS.
- Check both modes and at least two accents; the tokens meet 4.5:1 contrast, custom colours may not.
- Write messages that say what happened and what to do: "Couldn't save. Your changes are still here: try again."

---

# Use

## Rules that matter most

1. **Use the components, not raw HTML.** Reach for `Button`, `Input`, `FormField`, `Select`, `Dialog` and the rest
   before writing your own `<button>` or `<div role="dialog">`. They already handle focus, keyboard, touch targets,
   reduced motion and high contrast.
2. **Theme with props, never with colours.** Every component takes `mode` (`'light' | 'dark' | 'system'`), `accent`
   (`'purple' | 'blue' | 'teal' | 'green' | 'orange' | 'red' | 'pink' | 'black'`) and `glass` (`boolean | 'liquid'`).
   Leave them out to inherit from the nearest `ThemeProvider`. Do not hard-code hex colours on library components.
3. **The `xu:` prefix belongs to the library.** The library's Tailwind classes are prefixed `xu:` and it ships no
   global reset, so it never restyles the host app. In the host app, use your own Tailwind (unprefixed) or CSS for
   layout around the components. Only use `xu:` classes on library elements if the host does not run Tailwind, and
   only classes the library already uses (its CSS is prebuilt, new `xu:` classes are not generated).
4. **Label everything.** Wrap fields in `FormField` (it wires the label, hint and error ids). Give icon-only buttons
   `aria-label`, and give `Select`, `Combobox`, `NumberInput`, `PhoneInput`, `CurrencyInput` an `aria-label` when they
   sit outside a `FormField`.
5. **Show every state.** Lists and forms have loading, empty, error, offline, permission denied and session expired
   states built in (`ListPage`, `Table`, `EmptyState`, `FormDrawer`). Pass them; do not leave a blank screen.
6. **Controlled or uncontrolled, not both.** Inputs take `value` + `onValueChange` (controlled) or `defaultValue`
   (uncontrolled). Native inputs (`Input`, `Textarea`) use `value` + `onChange`.

## Install and import

### npm package
```tsx
import 'xtremisx-ui/styles.css';                   // once, at the app root
import { ThemeProvider, Button } from 'xtremisx-ui';
import { Table } from 'xtremisx-ui/Table';        // or one component per import (ESM and CJS, with types)
```
`react` and `react-dom` 18+ are peer dependencies.

### Module Federation remote
```ts
// vite.config.ts of the host app
import { federation } from '@module-federation/vite';
federation({
  name: 'myApp',
  remotes: { xtremisxUi: { type: 'module', name: 'xtremisxUi', entry: 'https://<your-host>/remoteEntry.js' } },
  shared: {
    react: { singleton: true, requiredVersion: '>=18' },
    'react-dom': { singleton: true, requiredVersion: '>=18' },
    'react/jsx-runtime': { singleton: true, requiredVersion: '>=18' },
  },
});
```
```tsx
const Button = lazy(() => import('xtremisxUi/Button').then((m) => ({ default: m.Button })));
```
Import paths are the component folder names (`xtremisxUi/Button`, `xtremisxUi/DatePicker`, `xtremisxUi/all`). No CSS
import: the remote injects its own stylesheet. React must be `singleton` or hooks break.

### Copied source (export ZIP)
The export pack's `src/xtremisx-ui/` folder can be copied into any React + Tailwind v4 project and imported from
there; it includes `src/styles/index.css`.

## Theming

```tsx
<ThemeProvider defaultMode="system" defaultAccent="purple" defaultGlass={false} storageKey="my-app-theme" page>
  <ToastProvider>
    <App />
  </ToastProvider>
</ThemeProvider>

const { mode, setMode, accent, setAccent, glass, liquid, setGlass } = useTheme();
setGlass('liquid');                                  // true, false or 'liquid'

<Card accent="teal" mode="dark">Only this card</Card>
<BottomNav glass="liquid" ... />                     // Liquid Glass on one component
```
- `page` paints the themed background on the whole page and themes `<html>` (scrollbars, form controls).
- Glass needs something colourful behind it. On a plain background it looks like a faint card.
- `useTheme()` throws outside a provider; `useOptionalTheme()` returns null instead.
- Theme values are CSS variables (`--xu-accent`, `--xu-fg`, `--xu-surface`, `--xu-border`, `--xu-muted`), so host CSS
  can read them: `color: var(--xu-accent)`.

## Components by category

Key props only. `reference/api.md` has every prop.

**Actions**
- `Button`: `variant` (`solid` default, `soft`, `outline`, `ghost`), `size` (`sm`, `md`, `lg`), `danger`, `loading`
  (keeps width, sets `aria-busy`), `loadingLabel`, `loadingVariant` (`bars`, `comet`, `pulse`, `dots`, `orbit`, `ring`),
  `loadingProgress` (0–100 fill while loading), `success` + `successLabel` (check mark), `holdToConfirm` (`true` or
  ms; `onClick` fires only after the hold) + `holdLabel`, `magnetic`, `leadingIcon`, `trailingIcon`, `iconOnly` (needs
  `aria-label`), `fullWidth`, `shape` (`cyber`, `quantum`, `liquid`, `hologram`, `kinetic`: landing-page CTAs;
  `variant` is ignored with a shape).
- `LikeButton`: liquid-heart like toggle. `pressed` / `defaultPressed` / `onPressedChange`, `label` (default "Like"),
  `count`, `size`, `tone` (`red` default, `accent`).
- `CopyButton`, `Action` / `RowActions` (`onEdit`, `onView`, `onDelete`, `items`, `maxInline`) for table rows.

**Forms**
- `FormField`: `label` (required), `hint`, `error`, `success`, `counter`, `required`, `hideLabel`. One control inside.
- `Input` (`size`, `leading`, `trailing`, `invalid`, `success`), `Textarea`.
- `TextFields`: `PasswordInput`, `SearchInput` (`onSearch` on Enter, or after `debounceMs`; `expandable` starts as an
  icon that widens into the field, with `expandedWidth` and `expandLabel`), `NumberInput` (`min`, `max`, `step`,
  `precision`), `TagsInput`, `PhoneInput` (`defaultCountryCode`, `countryCodes`), `CurrencyInput` (`symbol`, `locale`,
  `decimals`, `min`, `max`).
- `Select` (`options: { value, label, disabled? }[]`, `searchable`, `placeholder`), `Combobox` (async: `onSearch`,
  `loading`, `error`, `onRetry`, `minChars`, `footer`), `MultiSelect` (`searchable`, `selectAll`, `max`).
- `Checkbox`, `CheckboxGroup` (`options`, `selectAll`, `max`), `Radio` / `RadioGroup`, `Switch` (`shape`, `squash`),
  `Toggle`, `ToggleGroup`, `SegmentedControl`, `Slider`, `Rating`, `OtpInput`, `FileUpload`, `PhotoCapture`.
- Dates and times (values are ISO strings: `YYYY-MM-DD`, `HH:mm`): `DatePicker`, `DateRangePicker`,
  `DateTimePicker`, `DateTimeRangePicker`, `TimePicker`, `TimeRangePicker`, `Calendar`. Rules: `min`, `max`, `after`,
  `before`, `disablePast`, `disableFuture`, `disabledDates`. Also `clearable`, `showToday`, `locale`.
- Building blocks: `FormGrid` / `FormGridItem` / `FormSection`, `SectionCard`, `FormDrawer`, `Wizard`,
  `ChoiceCards`, `ChipChoice`, `RepeatableList`.

**Data and lists**
- `Table`: `columns: { key, header, render?, align?, sortable?, hideBelow? }[]`, `rows`, `rowKey`, `caption`
  (required, screen readers), `loading`, `refreshing`, `error`, `onRetry`, `empty`, `sort` / `onSortChange`,
  `selectable`, `stackOnMobile`, `stickyHeader`.
- `ListPage`: a whole list screen (header, filters, table, footer, every state). `filters` of type `search`,
  `select`, `multiselect`, `dateRange`; `status` (`offline`, `denied`, `session-expired`); `emptyState`; `bulkActions`.
- `ListFooter` / `Pagination`, `EmptyState` (`kind`: `empty`, `no-results`, `error`, `offline`, `denied`,
  `session-expired`), `Skeleton` / `SkeletonText` (`delay` stops flashes on fast loads), `SkeletonHandoff`
  (`loading`, `skeleton`, children: fades the skeleton into the content), `DescriptionList`,
  `SummaryCard`, `ChangeList`, `StatCard`, `Timeline`.

**Feedback and overlays**
- `Dialog` (`open`, `onOpenChange`, `title`, `description`, `footer`, `size`, `dismissible`), `Drawer` (`side`),
  `ConfirmDialog` (`onConfirm` may return a promise, `danger`), `Popover` (`trigger`, `label`), `DropdownMenu`
  (both grow out of their trigger),
  `Tooltip` (short extra text only), `CommandPalette`.
- `useToast()` inside `ToastProvider`: `toast.toast({ title, description?, status?, duration?, action? })` returns an
  id; `toast.dismiss(id)`.
- `Alert`, `Banner`, `Progress` (`label` required, `value`, `showValue`), `CircularProgress` (`label`, `value`,
  `center`), `Spinner` (text-sized), `Loader` (16 loops: `variant` `comet`, `bounce`, `count`, `spin`, `wave`, `tide`,
  `matrix`, `infinity`, `echo`, `rings`, `glide`, `sand`, `atom`, `shift`, `bloom`, `tiles`; `size`; `label`;
  `count` takes real `value` / `max`), `Stepper`, `Changelog` / `useVersionCheck`.

**Navigation and layout**
- `Navbar` (top bar: `brand`, `links`, `actions`, `renderLink`), `BottomNav` (`items: { value, label, icon, href? }[]`,
  `value` / `onValueChange`, `transition`: `glide`, `stretch`, `merge`, `lift`, `orbit`, `ripple`; `showLabels`,
  `fixed`), `Sidebar` (`groups`, `collapsible`, drawer below 1024px), `Breadcrumb`, `Tabs` / `TabList` / `Tab` /
  `TabPanel`, `PageHeader`.
- `Container` (`size`), `Stack` (`direction`, `gap`, `align`, `justify`, `wrap`), `Grid` (`columns`, `gap`,
  `minChildWidth`). `direction`, `gap` and `columns` take responsive objects: `{ base: 1, md: 2, lg: 3 }`.
- `Card` (`variant`, `interactive`, `padding`, `tilt` for velocity tilt) with `CardHeader`, `CardTitle`, `CardDescription`, `CardBody`,
  `CardFooter`; `Accordion`, `Collapsible`, `Divider`, `ScrollArea` (`scrollbar`: `thin`, `rail`, `overlay`).
- Typography: `Heading` (`level`, `size`), `Text` (`size`, `tone`, `weight`, `clamp`), `Link`, `Kbd`, `Code`.
  Display: `Avatar`, `AvatarGroup`, `Badge`, `Chip`, `Image` (`placeholder`, `fallbackSrc`, `ratio`).

**Hooks**: `useControllableState`, `useMediaQuery`, `useIsDesktop`, `useIsMobile`, `usePrefersReducedMotion`,
`useDelayedFlag`, `useClickOutside`, `useEscapeKey`.

## Recipes

### A validated form field
```tsx
<FormField label="Email" hint="We only use it for receipts." error={touched && !valid ? 'Enter an email like name@example.com' : undefined} required>
  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => setTouched(true)} />
</FormField>
```
Show the error after blur, not on the first keystroke. The message says what is wrong and how to fix it.

### An edit form in a drawer
```tsx
<FormDrawer
  open={open}
  onOpenChange={setOpen}
  title="Edit patient"
  dirty={dirty}                      // asks before discarding unsaved changes
  loading={loading}
  loadError={loadError}
  onRetry={reload}
  onSave={async () => { await save(form); toast.toast({ title: 'Saved', status: 'success' }); }}
>
  <FormGrid>
    <FormGridItem><FormField label="Name"><Input value={form.name} onChange={...} /></FormField></FormGridItem>
    <FormGridItem><FormField label="Visit date"><DatePicker value={form.date} onValueChange={...} disablePast /></FormField></FormGridItem>
  </FormGrid>
</FormDrawer>
```
A rejected `onSave` keeps the drawer open with `saveErrorMessage` and the user's input.

### A list page with filters and every state
```tsx
<ListPage
  title="Orders"
  actions={<Button leadingIcon={<PlusIcon />}>New order</Button>}
  filters={[
    { key: 'q', label: 'Search', type: 'search', placeholder: 'Order number or name' },
    { key: 'status', label: 'Status', type: 'select', options: [{ value: 'paid', label: 'Paid' }, { value: 'due', label: 'Due' }] },
  ]}
  filterValues={filters}
  onFilterValuesChange={setFilters}
  columns={[
    { key: 'id', header: 'Order' },
    { key: 'total', header: 'Total', align: 'right', sortable: true, render: (r) => formatMoney(r.total) },
  ]}
  rows={rows}
  rowKey={(r) => r.id}
  caption="Orders"
  loading={isLoading}
  refreshing={isFetching}            // show cached rows while refreshing
  error={error ? "Couldn't load orders." : undefined}
  onRetry={refetch}
  status={offline ? 'offline' : undefined}
  emptyState={{ title: 'No orders yet', action: <Button>New order</Button> }}
  noun="order"
/>
```

### Loading without a frozen spinner
- Under about 300 ms, show nothing. For content with a known layout, use `Skeleton` / `SkeletonText` with `delay`.
- For a short uncertain wait in an empty panel, use a `Loader` with a `label` that says what is loading.
- For long work, show real progress: `<Progress label="Uploading report.pdf" value={pct} showValue />` or
  `<Loader variant="count" value={done} max={total} label="Export progress" />`. Never a made-up number.
- Inside a button, use `<Button loading loadingLabel="Saving">Save</Button>`, not a `Loader`.

### Hand off from skeleton to content
```tsx
<SkeletonHandoff loading={isLoading} skeleton={<><Skeleton height="1.5rem" width="40%" /><SkeletonText lines={3} /></>}>
  <Heading level={2} size="md">{patient.name}</Heading>
  <Text tone="muted">{patient.summary}</Text>
</SkeletonHandoff>
```

### Upload button that shows progress, then done
```tsx
<Button loading={uploading} loadingProgress={pct} loadingLabel="Uploading" success={done} successLabel="Uploaded" onClick={upload}>
  Upload
</Button>
```

### Confirm a destructive action
```tsx
<ConfirmDialog
  open={confirm}
  onOpenChange={setConfirm}
  title="Delete “Q3 report.pdf”?"
  description="24 MB. This can't be undone."
  confirmLabel="Delete file"
  danger
  onConfirm={async () => { await remove(file.id); }}
/>
```
Never update the UI optimistically for permanent deletes, payments or transfers. For a quicker path on the same
screen, `<Button danger holdToConfirm onClick={remove}>Hold to delete</Button>` works with a held Space or Enter too;
keep the dialog as the alternative for people who can't hold a press.

### Like with optimistic UI
```tsx
<LikeButton
  pressed={liked}
  count={count}
  label="Like this post"
  onPressedChange={async (next) => {
    setLiked(next); setCount((n) => n + (next ? 1 : -1));          // react at 0 ms
    try { await api.like(postId, next); }
    catch { setLiked(!next); setCount((n) => n + (next ? -1 : 1)); toast.toast({ title: "Couldn't save your like", status: 'danger' }); }
  }}
/>
```

### Bottom navigation with Liquid Glass
```tsx
<BottomNav
  glass="liquid"
  transition="lift"
  fixed
  items={[
    { value: 'home', label: 'Home', icon: <HomeIcon />, href: '/' },
    { value: 'search', label: 'Search', icon: <SearchIcon />, href: '/search' },
  ]}
  value={tab}
  onValueChange={setTab}
  renderLink={(item, props) => <NavLink to={item.href!} {...props} />}
/>
```
Draw icons with `currentColor`. Put something colourful behind the bar or the glass has nothing to frost.

## Pitfalls

- **Forgetting the stylesheet** with the npm package: import `xtremisx-ui/styles.css` once. The remote needs no import.
- **Two React copies** in a federation host: make `react`, `react-dom` and `react/jsx-runtime` singletons.
- **Writing `xu:` classes that the library never used**: they will not exist in the prebuilt CSS. Style the host with
  the host's own CSS.
- **Colour only states**: selection and status already have text, icons or `aria-*`; keep them when you wrap components.
- **Popups inside dialogs** are portalled into the dialog automatically. Do not wrap them in `overflow: hidden`
  containers to "fix" clipping; it is not needed.
- **`Table` needs `caption`**, `Progress` and `CircularProgress` need `label`, icon-only `Button` needs `aria-label`.
- **Dates are ISO strings**, not `Date` objects: `'2027-01-31'`, `'14:30'`, `'2027-01-31T14:30'`.
- **`Tooltip` is supplementary**: touch users cannot hover, so never put the only copy of important text in it.
- **Escape closes only the top layer**: a popup inside a `Dialog` or `Drawer` closes first, then the dialog.
- **`holdToConfirm` swallows clicks**: tests and automation must hold (pointer down for the duration, or a held Space),
  and a plain click never fires `onClick`.
- **`SearchInput expandable` overlays its neighbours** when open; leave room on its inline-start side or give it a
  smaller `expandedWidth`.
- **Don't stack delight**: one magnetic CTA, tilt on showcase cards only, no looping animation next to data.
- **Licence**: Xtremisx UI is commercial software. Each developer working with the source needs a seat; do not copy
  the library into public repositories or redistribute it on its own. See `LICENSE`.
