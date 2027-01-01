# Usage guide: page and form blocks

Everything here is exported from `xtremisx-ui` (npm) and from the Module Federation remote
(`import { ListPage } from 'xtremisx/ListPage'`). All components accept the theme props `mode`, `accent` and `glass`,
or inherit them from `ThemeProvider`. Live examples of every block are in the catalogue under **Blocks**
(`npm run dev`, then open `#blocks`).

- [ListPage](#listpage) · [ListFooter](#listfooter) · [Action](#action) · [PageHeader](#pageheader)
- [FormGrid, FormSection](#formgrid) · [SectionCard](#sectioncard) · [FormDrawer](#formdrawer)
- [ChoiceCards, ChipChoice](#choicecards--chipchoice) · [RepeatableList](#repeatablelist) · [Wizard](#wizard)
- [Combobox (async)](#combobox-async-search) · [Select](#select) · [PhoneInput & CurrencyInput](#phoneinput--currencyinput) · [PhotoCapture](#photocapture)
- [CommandPalette](#commandpalette) · [ChangeList](#changelist) · [DescriptionList](#descriptionlist) · [SummaryCard](#summarycard)
- [Banner](#banner) · [AvatarGroup](#avatargroup) · [Changelog & Live Updates](#changelog--live-updates) · [Date and time](#date-and-time) · [Sidebar](#sidebar) · [Weekday picker](#weekday-picker)
- [Button shapes (futuristic CTAs)](#button-shapes)
- [Button loading spinners](#button-loading-spinners)
- [Scrollbars (ScrollArea)](#scrollbars-scrollarea)
- [Loading loops (Loader)](#loading-loops-loader)
- [BottomNav and Liquid Glass](#bottomnav-and-liquid-glass)
- [Craft transitions](#craft-transitions)
- [Look and feel (Buttons, Glass, Portals, Controls)](#look-and-feel)

---

## ListPage
A whole list screen: header, filters, active-filter chips, table, pager and every state.

```tsx
<ListPage<Patient>
  title="Patients"
  subtitle="Search, filter, sort and page."
  breadcrumb={<Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Patients' }]} />}
  actions={<Button>Add patient</Button>}
  noun="patients"
  filters={[
    { key: 'q', type: 'search', label: 'Search patients', placeholder: 'Name or ID' },
    { key: 'status', type: 'select', label: 'Status', options: [{ value: 'Active', label: 'Active' }] },
    { key: 'type', type: 'multiselect', label: 'Visit type', options: [...] },
    { key: 'admitted', type: 'dateRange', label: 'Admitted' },
  ]}
  filterValues={filters}
  onFilterValuesChange={setFilters}
  columns={[
    { key: 'name', header: 'Name', sortable: true, render: (r) => r.name },
    {
      key: 'actions', header: 'Actions', align: 'right',
      render: (r) => <Action rowLabel={r.name} onView={() => view(r)} onEdit={() => edit(r)} onDelete={() => remove(r)} />,
    },
  ]}
  rows={rows}
  rowKey={(r) => r.id}
  sort={sort}
  onSortChange={setSort}
  selectable                   // checkbox column + indeterminate select-all header
  selectedKeys={selected}
  onSelectedKeysChange={setSelected}
  bulkActions={(keys, clear) => (
    <>
      <Button size="sm" variant="outline" onClick={() => exportRows(keys)}>Export</Button>
      <Button size="sm" variant="danger" onClick={() => { archiveRows(keys); clear(); }}>Archive</Button>
    </>
  )}
  loading={isLoading}          // first load: skeleton rows
  refreshing={isFetching}      // filter / page change: rows stay, dimmed
  status={listStatus}          // optional override: 'offline' | 'denied' | 'session-expired'
  error={error?.message}       // failed load, with "Try again" when onRetry is set
  onRetry={refetch}
  onSignIn={signIn}            // shown in 'session-expired' status
  onRequestAccess={reqAccess}  // shown in 'denied' status
  emptyState={{ title: 'No patients yet', description: '…', action: <Button>Register patient</Button> }}
  footer={{ page, pageSize, total, onPageChange: setPage, pageSizeOptions: [10, 25, 50], onPageSizeChange: setPageSize }}
/>
```

You own the data. `ListPage` only displays it, so use it with any fetching library. The states, in order of precedence:

| State | When | Shows |
|---|---|---|
| Status override | `status` is `'offline'`, `'denied'`, or `'session-expired'` | Built-in `EmptyState` (`offline` uses `onRetry`, `denied` uses `onRequestAccess`, `session-expired` uses `onSignIn`; customize with `statusContent`) |
| Error | `error` is set | Message + **Try again** (if `onRetry`) |
| Loading | `loading` | Skeleton rows |
| Nothing yet | no rows and **no filter applied** | `emptyState` (your call to action) |
| No results | no rows and a filter is applied | "No … match", the filters in play, **Clear all filters** |
| Data | rows | Table (plus bulk selection toolbar when `selectable` and `selectedKeys.length > 0`); `refreshing` dims it without removing rows |

Filters show as removable chips; **Clear all** resets everything. Search is debounced. Changing a filter should reset
your `page` to 1 (see the demo). Filter values: `string` (search, select), `string[]` (multiselect), `{ start, end }` (dateRange).

## ListFooter
"Showing 1–25 of 120" with the pager and a page-size select, or a cursor-style **Load more**.

```tsx
// page mode (default)
<ListFooter page={page} pageSize={25} total={120} onPageChange={setPage} pageSizeOptions={[10, 25, 50]} onPageSizeChange={setSize} />
// server can't count: use hasNext instead of total
<ListFooter page={page} pageSize={25} hasNext={data.hasNext} count={data.rows.length} onPageChange={setPage} />

// cursor mode
<ListFooter paging="cursor" noun="patients" count={rows.length} total={120} hasMore={!!cursor}
            onLoadMore={loadMore} loadingMore={loading} error={loadError} />
```
In cursor mode, a failed load shows the message and turns the button into **Try again**. Controls disable while loading.

## PageHeader
```tsx
<PageHeader
  onBack={() => history.back()}            // or backHref="/patients"
  breadcrumb={<Breadcrumb items={…} />}
  title="Aarav Mehta"
  meta={<Badge dot status="success">Active</Badge>}
  subtitle="UHID P-1000 · 34 yrs · Male"
  actions={<><Button variant="outline">Print</Button><Button>Edit</Button></>}
  loading={isLoading}                      // skeleton for title and subtitle; actions stay
/>
```
Actions sit on the right and wrap under the title on narrow screens. The title is the page's `<h1>` (`level={2}` for a nested one).

## FormGrid
12-column responsive grid for fields, with titled sections.

```tsx
<FormSection title="Contact" description="How we reach the patient">
  <FormGridItem span={{ base: 12, sm: 6 }}><FormField label="First name"><Input /></FormField></FormGridItem>
  <FormGridItem span={{ base: 12, sm: 6 }}><FormField label="Last name"><Input /></FormField></FormGridItem>
  <FormGridItem span={8}>…</FormGridItem>
  <FormGridItem span={4} newRow>…</FormGridItem>
  <FormGridItem span={12}>…</FormGridItem>
</FormSection>
```
`span` is a number (1–12) or per breakpoint (`base`, `sm`, `md`, `lg`). Use `<FormGrid>` for a bare grid without a section heading.

## SectionCard
Collapsible card for long forms.

```tsx
<SectionCard title="Insurance" icon="☂" description="Optional"
             progress={{ done: 3, total: 7 }}               // "3 of 7 required" → a check when done === total
             error={submitted && missing ? 'Fix the highlighted fields.' : undefined}  // forces it open
             defaultOpen={false}>
  …fields…
</SectionCard>
```
`open` / `onOpenChange` control it. `collapsible={false}` makes a plain, always-open card. `actions` adds header buttons.
While `error` is set, the card is open and cannot be collapsed, so errors are never hidden.

## FormDrawer
Edit-in-a-drawer with every state handled.

```tsx
<FormDrawer
  open={open} onOpenChange={setOpen} title="Edit patient"
  dirty={isDirty}                         // closing then asks "Discard changes?"
  loading={recordLoading}                 // skeleton
  loadError={loadError} onRetry={reload}  // "couldn't load" + Try again
  conflict={changedByOther ? { onKeepMine, onUseLatest } : null}   // "someone else changed this" banner
  saveDisabled={!valid} saveHint="Name is required"
  onSave={async () => { await api.save(form); }}   // throw to show the error and keep the drawer open
>
  <FormGrid>…</FormGrid>
</FormDrawer>
```
While saving: the footer shows "Saving…" and Cancel, Esc and the backdrop are blocked. After a successful save the drawer closes
(`closeOnSave={false}` to stay). The footer is sticky; the body scrolls. `footerStart` is for a Delete button.

## ChoiceCards & ChipChoice
Single-choice groups (native radios: arrow keys, one tab stop).

```tsx
<ChoiceCards legend="Registration method" required value={method} onValueChange={setMethod}
  error={touched && !method ? 'Choose a method.' : undefined} hint="Pick one."
  options={[{ value: 'walkin', label: 'Walk-in', description: 'Patient is at the desk', icon: '🚶' }, …]} />

<ChipChoice legend="Referral" look="segmented" clearable value={ref} onValueChange={setRef}
  options={[{ value: 'self', label: 'Self' }, { value: 'doctor', label: 'Doctor' }]} />
```
`required` adds the star and announces "(required)". `clearable` adds a **Clear** link once something is picked (value becomes `null`).
Pass `look="segmented"` on `ChipChoice` (or `clearable` on `SegmentedControl`) for a pill/segmented strip look.

## Action
Compact `ACTIONS` cell for `Table` and `ListPage` rows (`Action` / `RowActions` are aliases).

```tsx
<Action
  rowLabel={row.name}                 // accessible labels ("Edit Aarav Mehta", "More actions for Aarav Mehta")
  maxInline={1}                       // inline icon buttons shown before overflowing into the ⋯ menu
  onView={() => openView(row)}
  onEdit={() => openEdit(row)}
  onDelete={() => confirmDelete(row)} // automatically marked destructive in the menu
  items={[{ label: 'Duplicate', onSelect: () => duplicate(row) }]}
/>
```
Overflow items open in a portalled `DropdownMenu` so scrollable/narrow tables never clip the menu.

## RepeatableList
Add, remove and clear rows of a sub-form.

```tsx
<RepeatableList<Doc>
  legend="Documents" noun="document" rowTitle="Document"   // "Document 1", "Document 2"…
  rowHeader={(d, index) => <Badge status="neutral">#{index + 1} · {d.type || 'Draft'}</Badge>}
  value={docs} onValueChange={setDocs}
  min={0} max={3} clearable
  createItem={() => ({ type: '', number: '' })}
  isFilled={(d) => Boolean(d.type || d.number)}            // removing a filled row asks first
  emptyText="No documents added."
  error={docs.length === 0 ? 'Add at least one.' : undefined}
  renderRow={(d, { update, remove, index }) => (
    <Input value={d.number} onChange={(e) => update({ ...d, number: e.target.value })} />
  )}
/>
```
Rows have stable keys, so typing never loses focus. Use `rowHeader` to render a custom badge, status, or summary in each row's header slot. "Add another" disables at `max`; Remove disables at `min`. After adding, focus moves to the new row.

## Combobox: async search
```tsx
<Combobox
  options={options}                   // what the server returned
  value={value} onValueChange={setValue}
  onSearch={async (q) => { setLoading(true); setOptions(await api.search(q)); setLoading(false); }}
  searchDelay={250} minChars={0}      // debounced; fires with '' when opened
  loading={loading}
  error={error} onRetry={() => search(query)}
  emptyText="No doctor found"
  footer={({ query, close }) => <Button size="sm" variant="ghost" fullWidth onClick={() => { close(); create(query); }}>＋ Create “{query}”</Button>}
/>
```
`onSearch` turns off client-side filtering. Ignore stale answers (compare a request counter, see the demo). The chosen option's
label survives when `options` change. While `error` is set, old results are hidden. `footer` is a node or a function; use it for a pinned "Create new" row.

## Select
```tsx
<Select options={countries} value={v} onValueChange={setV} placeholder="Country"
        visibleItems={6}                 // rows visible before a scrollbar appears (default 6)
        searchable="auto" />             // true | false | 'auto' (search box when options.length > visibleItems)
```
Also `variant="ghost"`, `size`, `invalid` / `success`, native `<option>` children. Keyboard: arrows, Home/End, PageUp/Down, typeahead, Enter, Esc.
The list opens in a portal, flips above when there is no room, and never causes page scroll.

## PhotoCapture
```tsx
<PhotoCapture
  name="Aarav Mehta"
  vip                                 // golden ring + crown badge (pass `badge` to use your own)
  value={photoUrl}
  onSave={async (file) => setPhotoUrl(await upload(file))}     // throw to show the error and keep the photo pending
  onRemove={async () => { await api.removePhoto(); setPhotoUrl(null); }}   // omit to hide Remove
  maxSize={5 * 1024 * 1024} accept="image/jpeg,image/png,image/webp"
  camera shape="circle" size="lg"
/>
```
Buttons sit under the image and are icon-only (upload, camera, remove; then save and discard for a new photo), each with a tooltip and an accessible name.
Flow: choose, drop or take a photo → preview marked **Not saved** → Save or Discard. Remove asks first.
Handled: wrong type, too large, empty file, several files dropped, unreadable image, camera blocked / missing / busy (falls back to the device camera
picker without HTTPS), save failure (button becomes "Try again"), saved URL that fails to load. `ringClassName` is available for custom rings.

## CommandPalette
```tsx
<CommandPalette open={open} onOpenChange={setOpen} hotkey      // Ctrl+K / ⌘K
  items={[
    { id: 'new', label: 'Register patient', group: 'Actions', icon: '＋', keywords: ['add', 'admit'], shortcut: 'N', onSelect: () => nav('/register') },
    { id: 'rx', label: 'Pharmacy (coming soon)', group: 'Go to', disabled: true, onSelect: () => {} },
  ]} />
```
Typing filters with scoring (label, keywords, group). Arrows move, Enter runs, Esc closes. IME-safe. For server results set
`filter={false}`, listen to `onQueryChange`, and set `loading`.

## ChangeList
```tsx
<ChangeList heading="Priya · 12 Nov, 10:24" changes={[
  { field: 'Phone', from: '98200 11111', to: '98200 22222' },   // Changed
  { field: 'Email', to: 'a@b.com' },                              // Added
  { field: 'Allergy', from: 'Penicillin' },                       // Removed
]} />
```
`undefined`, `null` and `''` mean "empty". `emptyText` shows when there are no changes.

## PhoneInput & CurrencyInput
```tsx
<PhoneInput
  countryCode={dial}
  onCountryCodeChange={setDial}
  value={phone}
  onChange={(e) => setPhone(e.target.value)}
  placeholder="98200 11111"
/>

<CurrencyInput
  symbol="₹" locale="en-IN" decimals={2} min={0}
  value={fee}
  onChange={(e) => setFee(e.target.value)}
/>
```
`PhoneInput` pairs a country calling-code selector (`countryCodes` configurable) with a `tel` input. `CurrencyInput` lets the user type raw numbers while focused and formats via `Intl.NumberFormat` on blur.

## DescriptionList
Semantic `<dl>` key-value grid for record detail views, summaries, and audit panels.

```tsx
<DescriptionList
  columns={2} variant="card" emptyText="—"
  items={[
    { label: 'MRN', value: 'PAT-4082', copyValue: 'PAT-4082' },
    { label: 'Primary doctor', value: 'Dr. Kavita Rao', hint: 'Cardiology' },
    { label: 'Address', value: '221B Baker St', span: 2 },
  ]}
/>
```
Supports `columns={1 | 2 | 3}`, `variant="card" | "plain" | "striped"`, `copyValue` (renders an inline `CopyButton`), and per-item `span`.

## Wizard
Multi-step flow wrapping `Stepper` with per-step validation and Back / Continue / Finish controls.

```tsx
<Wizard
  current={step} onCurrentChange={setStep}
  onComplete={async () => { await submitForm(); }}
  steps={[
    { id: 'patient', label: 'Patient', validate: () => (!name ? 'Enter name' : true), content: <PatientFields /> },
    { id: 'visit', label: 'Visit', content: <VisitFields /> },
    { id: 'review', label: 'Review', content: <ReviewStep /> },
  ]}
/>
```
`validate` can be sync or async (return `false` or an error message string to halt progression and show an alert on the step). Async `onComplete` displays a loading state on the final button.

## Banner
Full-width status strip (`neutral | info | success | warning | danger`) with optional `sticky`, `icon`, `action`, and `onDismiss`.

```tsx
<Banner status="warning" title="Scheduled maintenance at 02:00 UTC" action={<Button size="sm" variant="outline">Details</Button>} onDismiss={hide} />
```

## AvatarGroup
Stacked overlapping avatars with an automatic `+N` overflow badge.

```tsx
<AvatarGroup max={4} size="sm" label="Care team" items={[{ name: 'Aarav Mehta' }, { name: 'Priya Nair', src: '...' }]} />
```

## Changelog & Live Updates
Subtle version badge + manual check/refresh trigger + changelog dialog + automatic live deploy notification toast via `useVersionCheck`.

```tsx
import changelogMd from './CHANGELOG.md?raw';

<Changelog
  currentVersion={__XU_VERSION__}
  currentBuildId={__XU_BUILD_ID__}
  markdown={changelogMd}
  manifestUrl={`${import.meta.env.BASE_URL}version.json`}
  storageKey="app-last-seen-version"
/>
```

- Every `npm run build` automatically emits `dist/version.json` (`{ version, buildId, builtAt, summary, latestRelease }`) with `no-cache` headers in `public/_headers` and `vercel.json`.
- Previously open browser tabs poll `version.json` on focus, visibility restore, and every `checkIntervalMs` (default 60s). When a newer deploy is detected, `Changelog` shows a subtle toast matching Xtremisx UI with **Refresh** and **Changes** actions, plus highlights the navbar refresh control.
- Pass `releases` or `markdown` (parsed with `parseChangelog`), or call `useVersionCheck` directly for custom banners/prompts.

## SummaryCard
```tsx
<SummaryCard heading="Patient preview" name="Aarav Mehta" title="Aarav Mehta" subtitle="34 yrs · Male"
  badges={<Badge status="warning">VIP</Badge>}
  rows={[{ label: 'Phone', value: '98200 22222' }, { label: 'Email' }]}   // empty values show "—"
  progress={{ value: 5, max: 8, label: 'Profile completeness' }} loading={false} emptyHint="Start typing to see a preview." />
```
Pass `avatar` to replace the default avatar (for example a ringed photo).

---

## Date and time
All pickers are **typeable** and default to a **24-hour clock** (`hour12` opts into 12-hour AM/PM): click the field to open, or type (`3/14/2026`, `14 mar 26`, `09:30`, `9pm`, `9:30 pm`) and the
calendar or clock follows as you type. Enter or leaving the field commits; Esc reverts; unreadable text shows an error.

| Component | Value |
|---|---|
| `DatePicker` | `YYYY-MM-DD`. Year dropdown reaches back to 1900 (or `min`/`after`) and forward 20 years; opens on today |
| `TimePicker` | `HH:mm`. Round analog clock: tap or drag the hour, then drag to **any minute** (set `minuteStep` to snap) |
| `TimeRangePicker` | `{ start, end }` as `HH:mm`. Two clocks, or type `9am - 5pm` / `09:00 to 17:30` |
| `DateTimePicker` | `YYYY-MM-DDTHH:mm`. Two steps: **1. Date**, then **2. Time** |
| `DateRangePicker` / `DateTimeRangePicker` | `{ start, end }` |

```tsx
<TimeRangePicker value={hours} onValueChange={setHours}
  minuteStep={5} minDuration={30} maxDuration={600}   // minutes
  allowOvernight                                       // 22:00 → 06:00 ends the next day
  minTime="08:00" maxTime="20:00" />
```
In a `TimeRangePicker` the end clock dims times at or before the start (unless `allowOvernight`). The footer shows the duration.
The rule props (`min`, `max`, `disablePast`, `disabledWeekdays`, `minTime`, …) are the same on all of them; see the README table.

## Sidebar
```tsx
<Sidebar
  collapsible                                   // collapse / expand button; `collapsed` / `onCollapsedChange` to control it
  groups={[
    { title: 'Main', items: [
      { label: 'Dashboard', href: '/', icon: <Home />, current: true },
      { label: 'Inbox', href: '/inbox', icon: <Mail />, badge: 4 },
      { label: 'Pharmacy', href: '/rx', icon: <Pill />, soon: true },       // dimmed "Soon" tag, not a link
    ] },
    { title: 'Account', collapsible: true, defaultCollapsed: true, items: [
      { label: 'Audit log', href: '/audit', disabled: true },
    ] },
  ]} />
```
- **Collapsed** (desktop): a 72px icon rail. Labels stay for screen readers and show as tooltips; badges become a dot.
- **Groups** with `collapsible` fold from their title (animated). The group holding the current page always starts open.
- **`soon` / `disabled`** items render as non-links with `aria-disabled`; `soon` adds a tag (`soon="Beta"` for other text).
- Below 1024px the sidebar is a slide-in drawer (never collapsed). Bring your own router with `renderLink`.

## Weekday picker
No separate component: use `ToggleGroup` in multiple mode.
```tsx
<ToggleGroup type="multiple" aria-label="Clinic days" value={days} onValueChange={setDays} size="sm">
  {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d) => <ToggleGroupItem key={d} value={d} aria-label={d}>{d}</ToggleGroupItem>)}
</ToggleGroup>
```

## Button shapes
Five futuristic, animated call-to-action styles for landing pages and hero sections. Opt in with `shape`; a `Button` without it is unchanged.

| `shape` | Look | Hover / focus |
|---|---|---|
| `cyber` | Chamfered monospace chassis with a plasma edge | Beam fills left to right, a glint sweeps across, edge glows |
| `quantum` | Solid pill inside an orbiting conic halo | Core brightens, a shockwave ring expands |
| `liquid` | Outlined pill that morphs its corners | Liquid rises with a moving wave surface and the text inverts |
| `hologram` | Translucent prism glass, iridescent edge, scanlines | Chromatic text split and a light sweep |
| `kinetic` | Keycap with a hard shadow | Dark slab slides through, an arrow pushes in, the key presses down on click |

```tsx
<Button shape="cyber" size="lg">Get started</Button>
<Button shape="quantum" size="lg" accent="purple">Book a demo</Button>
<Button shape="liquid" size="lg">Explore solutions</Button>
<Button shape="hologram" size="lg" glass>Watch the film</Button>
<Button shape="kinetic" size="lg" trailingIcon={null}>Start free trial</Button>
```

- **Props that still apply:** `size` (`sm`, `md`, `lg`), `accent`, `mode`, `glass`, `danger`, `loading` (keeps its width), `disabled`, `fullWidth`, `leadingIcon`, `trailingIcon`.
- **`variant` is ignored** when `shape` is set, because the shape draws its own surface.
- **Accessibility:** the decorative layers are `aria-hidden`; the real `<button>` keeps its focus ring (the effects are drawn on an inner layer, never by clipping the button). The hover effects also run on keyboard focus.
- **Motion:** every looping or hover animation is skipped under `prefers-reduced-motion: reduce`, and under Windows high contrast (`forced-colors`) the button falls back to a plain bordered button.
- **Offline / export:** the styles live in `src/styles/components.css` (section "Futuristic CTA Buttons") and the logic in `src/components/Button/Button.tsx`, so copying the library folder or the exported pack includes them.

---

## Button loading spinners
`loading` shows a spinner in the middle of the button, keeps the button's width, ignores clicks and sets `aria-busy`. Choose which of the six
loaders it uses with `loadingVariant` (same names as `Spinner`'s `variant`). It works on the default pill and on all five `shape`s.

| `loadingVariant` | Looks like |
|---|---|
| `bars` (default) | Three bars that rise in sequence |
| `comet` | A ring with a fading tail and a bright head |
| `pulse` | A core with expanding sonar rings |
| `dots` | Three bouncing dots |
| `orbit` | A rotating arc with an orbiting dot |
| `ring` | A classic rotating arc |

```tsx
const [saving, setSaving] = useState(false);

<Button
  shape="cyber"
  size="lg"
  loading={saving}
  loadingVariant="comet"
  loadingLabel="Saving your changes"   // read out by screen readers
  onClick={async () => { setSaving(true); await save(); setSaving(false); }}
>
  Save
</Button>

<Spinner variant="pulse" size="lg" label="Loading orders" />   {/* the same loaders, standalone */}
```

- **Try it:** the catalogue's **Button lab** (top of the Buttons section) lets you pick a button style, its size and options, and a spinner, then click the button to watch the animation. It prints the matching JSX.
- **Colour:** the spinner uses the button's text colour, so it follows `accent`, `danger`, `mode` and `glass`. The standalone `Spinner` uses the accent.
- **Motion:** under `prefers-reduced-motion: reduce` the loaders stop moving (a still or slowly fading shape); the screen-reader label still says it is loading.

---

## Scrollbars (ScrollArea)
`ScrollArea` keeps the browser's own scrolling (mouse wheel, touch, keyboard, screen readers) and only restyles the bar. Pick one of three looks with `scrollbar`, for vertical or `horizontal` content.

| `scrollbar` | Look | Use it for |
|---|---|---|
| `thin` (default) | Slim bar tinted with the accent | Most panels, lists and menus |
| `rail` | Wide, always visible, with a track groove and a rounded thumb | Long documents, data panes, anywhere people need to grab the bar |
| `overlay` | Hidden until you hover, focus or scroll | Dense layouts, side panels, chat and activity feeds |

```tsx
<ScrollArea aria-label="Release notes" maxHeight="12rem" scrollbar="rail">…</ScrollArea>

<ScrollArea aria-label="Filters" horizontal scrollbar="overlay">
  <div style={{ display: 'flex', gap: 8, width: 'max-content' }}>…</div>
</ScrollArea>

<ScrollArea aria-label="Results" maxHeight="20rem" contain>…</ScrollArea>   {/* don't scroll the page when this one reaches its end */}
```

- **Accessible name:** `aria-label` is required. The area is focusable (it has a focus ring), so keyboard users can scroll it with the arrow, Page and Home/End keys.
- **Edge fades:** soft fades show only while there is more content in that direction.
- **`contain`:** sets `overscroll-behavior: contain`, the right choice for a scroller inside a scrolling page or a dialog.
- **Any element:** give it the `xu-scroll` class and a `data-scrollbar="thin | rail | overlay"` attribute, and set `overflow` yourself. Every `xu-scroll` element inside the library (dialogs, drawers, menus, textareas) uses the default.
- **Touch and high contrast:** touch screens keep their own overlay bars, and Windows high contrast mode lets the system draw every bar.
- **Browsers:** the standard `scrollbar-width` / `scrollbar-color` properties are used (Chrome 121+, Firefox, Safari 18.2+). The rail's rounded thumb uses `::-webkit-scrollbar` in Chrome, Edge and older Safari; Firefox shows the same bar with the standard properties.
- **Try it:** the catalogue's **Display** section has a "Scrollbars" card with all three, vertical and horizontal, and a Scroll area option in the Display lab.

---

## Loading loops (Loader)
`Loader` is a set of 16 loading animations for pages, panels and empty areas. Pick one with `variant`. For the spinner inside a
button keep using `Button loading` (or `Spinner`), which is sized to text.

| `variant` | Looks like |
|---|---|
| `comet` (default) | A ring with a gradient comet tail |
| `bounce` | Four dots, hopping one after another |
| `count` | A progress ring with the percentage in the middle (pass `value`) |
| `spin` | Radial spokes fading in turn |
| `wave` | Equalizer bars of different heights |
| `tide` | A circle filling with a wavy liquid |
| `matrix` | A dot grid with a ripple running across |
| `infinity` | A figure-eight with a travelling stroke |
| `echo` | Rings pulsing out from a dot |
| `rings` | Nested arcs turning at different speeds |
| `glide` | An indeterminate bar with a sliding pill (3em wide) |
| `sand` | An hourglass that drains and flips |
| `atom` | Three orbits with electrons |
| `shift` | Three chevrons moving forward |
| `bloom` | Dots breathing around a centre dot |
| `tiles` | Four rounded squares shuffling in a 2x2 grid |

```tsx
<Loader />                                                      {/* comet, md */}
<Loader variant="tide" size="lg" label="Loading results" />
<Loader variant="tiles" accent="orange" mode="dark" />
<Loader variant="count" value={uploaded} max={total} label="Upload progress" />
```

- **Props:** `variant`, `size` (`sm` 24px, `md` 40px default, `lg` 64px), `label` (read out by screen readers, default "Loading"), `value` and `max` (`count` only), plus `mode`, `accent`, `glass`.
- **`count`:** with `value` it is a `role="progressbar"` with `aria-valuenow`; without `value` it is a spinning ring with no number. Give it real progress, never a made-up count. The number is small at `sm`, so use `md` or `lg`.
- **Colour:** paints in the accent (`currentColor`), so change it with `accent`; `mode` and `glass` apply as everywhere else.
- **Accessibility and motion:** `role="status"` with a hidden label. Under `prefers-reduced-motion: reduce` each loop holds a still frame and fades slowly. In Windows high contrast it draws in the system text colour.
- **Performance:** animations use `transform` and `opacity` only, except `infinity`, which moves a stroke dash on a small SVG.

---

## BottomNav and Liquid Glass
**Liquid Glass** is an opt-in style of the existing glass: pass `glass="liquid"` to any component or `defaultGlass="liquid"` to `ThemeProvider`.
It keeps everything glass does (`data-xu-glass="true"`) and adds `data-xu-liquid="true"`: a clearer fill, deeper blur, more colour pulled
through, a bright top rim and an inner glow. `glass` (`true`) and `glass={false}` are unchanged. Popups and dialogs keep their dense glass so
text stays readable. Without `backdrop-filter` support, or under `prefers-reduced-transparency: reduce`, liquid surfaces turn solid.

`BottomNav` is a bottom navigation bar (icons, optional labels) with a moving active indicator.

```tsx
const items = [
  { value: 'home', label: 'Home', icon: <HomeIcon />, href: '/' },
  { value: 'search', label: 'Search', icon: <SearchIcon />, href: '/search' },
  { value: 'saved', label: 'Saved', icon: <HeartIcon />, href: '/saved' },
];

<BottomNav glass="liquid" transition="merge" items={items} value={tab} onValueChange={setTab} fixed />
```

| `transition` | The active indicator |
|---|---|
| `glide` (default) | A glossy pill slides between icons |
| `stretch` | A rounded rectangle stretches toward the target, then snaps to size |
| `merge` | Two glass blobs fuse as it moves |
| `lift` | The active icon rises out of the bar in a round bubble |
| `orbit` | A rounded-square tile with dots circling its edge |
| `ripple` | An orb with a ripple ring |

- **Props:** `items` (`value`, `label`, `icon`, optional `href`, `disabled`), `value` / `defaultValue` / `onValueChange`, `transition`, `label` (name of the `<nav>` landmark, default "Main"), `showLabels`, `fixed` (pins it above the home indicator), `renderLink` for routers, plus `mode`, `accent`, `glass`.
- **Items:** with `href` an item is a link, otherwise a button. The active one has `aria-current="page"`. Without `showLabels` the label becomes the item's `aria-label` and tooltip. Icons are hidden from screen readers; draw them with `currentColor`.
- **Keyboard:** the bar is one tab stop. Arrow keys (flipped in right-to-left pages), Home and End move between items; Enter or Space opens one. The focus ring is never clipped.
- **Motion:** the indicator animates `transform` and `opacity` with the Web Animations API. Under `prefers-reduced-motion: reduce` it jumps without animation and the orbit dots stop.
- **High contrast:** the indicator is drawn in the system `Highlight` colour and the active icon in `HighlightText`.
- **Works without glass too:** it is a solid bar when glass is off, and frosted with `glass`.
- **Try it:** the catalogue's **Navigation** section has all six on a dark backdrop, plus a labelled light bar.

---

## Craft transitions
Ten small transitions that make the library feel hand-made. All are opt-in: leave the prop out and the component renders
exactly as before. Each one has a reduced-motion fallback (no movement, same result), a Windows high contrast fallback,
and works from the keyboard.

| # | Transition | Turn it on | What it does |
|---|---|---|---|
| 1 | Toggle squash | `<Switch squash />` | The knob stretches along the track while it travels, then settles. Only after a real change, never on first paint. |
| 2 | Hold to confirm | `<Button holdToConfirm />` | Fills while pressed and fires `onClick` only after the hold (1200 ms, or pass a number). A click does nothing. |
| 3 | Magnetic button | `<Button magnetic />` | Leans up to 6px toward the pointer while it hovers. Mouse and pen only. |
| 4 | Tap pill glide | already built in | `Tabs`, `SegmentedControl` and `BottomNav transition="glide"` slide their pill to the picked item. |
| 5 | Skeleton handoff | `<SkeletonHandoff loading skeleton>` | The skeleton fades out while the content settles in, instead of popping. |
| 6 | Button to progress | `<Button loading loadingProgress={pct} success />` | The button fills with real progress while loading, then draws a check mark and announces `successLabel`. |
| 7 | Origin-aware menu | automatic | `DropdownMenu` and `Popover` grow out of their trigger, and rise when they open upward. |
| 8 | Search expand | `<SearchInput expandable />` | A search icon widens into the field, over the content beside it, so nothing moves. |
| 9 | Velocity tilt | `<Card tilt />` | The card tilts in 3D in proportion to how fast the pointer moves across it, then springs back. |
| 10 | Liquid heart | `<LikeButton />` | A like toggle whose heart fills with liquid and bursts. |

```tsx
<Switch squash label="Wi-Fi" defaultChecked />

<Button danger holdToConfirm onClick={deleteProject}>Hold to delete</Button>
<Button danger holdToConfirm={2000} holdLabel="Press and hold for two seconds to delete">Delete</Button>

<Button magnetic size="lg">Get started</Button>

<SkeletonHandoff loading={isLoading} skeleton={<SkeletonText lines={3} />}>
  <PatientSummary data={data} />
</SkeletonHandoff>

<Button loading={uploading} loadingProgress={pct} loadingLabel="Uploading" success={done} successLabel="Uploaded" onClick={upload}>
  Upload
</Button>

<SearchInput expandable expandedWidth="18rem" aria-label="Search orders" onSearch={search} />

<Card tilt interactive onClick={open}>…</Card>

<LikeButton pressed={liked} onPressedChange={setLiked} count={likes} label="Like this post" />
```

- **Hold to confirm, keyboard and access:** a held Space or Enter fills it too; letting go early cancels. Screen readers
  hear `holdLabel` (default "Press and hold to confirm"). Some people cannot hold a press, so keep another way to do the
  same thing, such as a `ConfirmDialog` in a menu. Don't use it for payments.
- **Button to progress:** pass real progress (0 to 100), never a made-up number. The button keeps its width through all
  three states, and the percentage is read out with `loadingLabel`. Clear `success` after a moment or when the next step starts.
- **Skeleton handoff:** loads shorter than `delay` (300 ms) swap straight to the content, matching `Skeleton`'s own
  delay. Shape the skeleton like the content so the height barely changes. The wrapper sets `aria-busy` while loading.
- **Search expand:** it reserves only the icon's square and opens over the content on its inline-start side. It folds
  back when it loses focus while empty, or on Escape while empty (Escape with text clears it first).
- **Liquid heart:** `tone="red"` (default) or `"accent"`. The label stays the same when liked; the pressed state is
  announced. Pair it with optimistic UI and roll back quietly if the server refuses.
- **Velocity tilt and magnetic:** both are off under reduced motion, and magnetic ignores touch.

---

## Look and feel
- **Buttons**: **Precision Capsule** silhouette (`border-radius: 9999px`) with a crisp hairline edge and gentle tactile spring press.
- **Colors & Glass** (`glass` prop or `ThemeProvider defaultGlass`): calibrated studio neutrals (`#f8f8f7` paper in light, `#0b0b0c` carbon in dark) paired with eight accessible accents (`purple`, `blue`, `teal`, `green`, `orange`, `red`, `pink`, `black`). Frosted glass uses `backdrop-filter` with a clean border (`light-dark`) while portalled popups stay legible.
- **Portalled popups**: `DropdownMenu`, `Popover`, `Select`, and `Combobox` render via portals into `closest('dialog') ?? document.body` with viewport flip/clamping so scrolling containers and table cells never clip menus.
- **Switch / Toggle / ToggleGroup**: pill geometry with spring-animated thumb, subtle shadow when active, and crisp contrast across Light, Dark, and Glass. `Switch` supports classic (`refined`, `slant`, `round`) and 5 futuristic animated `shape` variants (`cyber`, `quantum`, `liquid`, `hologram`, `kinetic`).
- **Checkbox / CheckboxGroup / MultiSelect**: animated tick, soft focus/hover halo, and full-width interactive option rows.
- **No horizontal scroll**: tabs, segmented controls, navbars and nav lists wrap; popups clamp to the viewport.
