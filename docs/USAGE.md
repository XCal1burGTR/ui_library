# Usage guide: page and form blocks

Everything here is exported from `xtremisx-ui` (npm) and from the Module Federation remote
(`import { ListPage } from 'xtremisx/ListPage'`). All components accept the theme props `mode`, `accent` and `glass`,
or inherit them from `ThemeProvider`. Live examples of every block are in the catalogue under **Blocks**
(`npm run dev`, then open `#blocks`).

- [ListPage](#listpage) · [ListFooter](#listfooter) · [PageHeader](#pageheader)
- [FormGrid, FormSection](#formgrid) · [SectionCard](#sectioncard) · [FormDrawer](#formdrawer)
- [ChoiceCards, ChipChoice](#choicecards--chipchoice) · [RepeatableList](#repeatablelist)
- [Combobox (async)](#combobox-async-search) · [Select](#select) · [PhotoCapture](#photocapture)
- [CommandPalette](#commandpalette) · [ChangeList](#changelist) · [SummaryCard](#summarycard)
- [Date and time](#date-and-time) · [Sidebar](#sidebar) · [Weekday picker](#weekday-picker)
- [Glass, Switch, Toggle, Checkbox](#look-and-feel)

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
  columns={[{ key: 'name', header: 'Name', sortable: true, render: (r) => r.name }]}
  rows={rows}
  rowKey={(r) => r.id}
  sort={sort}
  onSortChange={setSort}
  loading={isLoading}          // first load: skeleton rows
  refreshing={isFetching}      // filter / page change: rows stay, dimmed
  error={error?.message}       // failed load, with "Try again" when onRetry is set
  onRetry={refetch}
  emptyState={{ title: 'No patients yet', description: '…', action: <Button>Register patient</Button> }}
  footer={{ page, pageSize, total, onPageChange: setPage, pageSizeOptions: [10, 25, 50], onPageSizeChange: setPageSize }}
/>
```

You own the data. `ListPage` only displays it, so use it with any fetching library. The states, in order of precedence:

| State | When | Shows |
|---|---|---|
| Error | `error` is set | Message + **Try again** (if `onRetry`) |
| Loading | `loading` | Skeleton rows |
| Nothing yet | no rows and **no filter applied** | `emptyState` (your call to action) |
| No results | no rows and a filter is applied | "No … match", the filters in play, **Clear all filters** |
| Data | rows | Table; `refreshing` dims it without removing rows |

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

<ChipChoice legend="Referral" clearable value={ref} onValueChange={setRef}
  options={[{ value: 'self', label: 'Self' }, { value: 'doctor', label: 'Doctor' }]} />
```
`required` adds the star and announces "(required)". `clearable` adds a **Clear** link once something is picked (value becomes `null`).

## RepeatableList
Add, remove and clear rows of a sub-form.

```tsx
<RepeatableList<Doc>
  legend="Documents" noun="document" rowTitle="Document"   // "Document 1", "Document 2"…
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
Rows have stable keys, so typing never loses focus. "Add another" disables at `max`; Remove disables at `min`. After adding, focus moves to the new row.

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
  gender="female"                     // 'female' | 'male' (or 'F' / 'M'): shows that figure when there is no photo; else initials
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
All pickers are **typeable**: click the field to open, or type (`3/14/2026`, `14 mar 26`, `930`, `9pm`, `9:30 pm`) and the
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

## Look and feel
- **Glass** (`glass` prop or `ThemeProvider defaultGlass`): frosted surfaces with a sheen and a hairline edge. With `<ThemeProvider page glass>` the page gets
  a soft accent-tinted backdrop so there is something to frost. Popups stay readable.
- **Switch / Toggle / ToggleGroup**: springier thumb, glow when on, soft hover and press; pressed toggles lift. Respect `prefers-reduced-motion`.
- **Checkbox / CheckboxGroup / MultiSelect**: the tick is drawn, hover shows a halo, and each option in a group is a full-width row that highlights on hover and when checked.
- **No horizontal scroll**: tabs, segmented controls, navbars and nav lists wrap; popups clamp to the viewport.
