import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Action, Badge, Breadcrumb, Button, Card, CardBody, CardDescription, CardHeader, CardTitle, ChangeList, ChipChoice, ChoiceCards, Combobox, CommandPalette, DescriptionList, FormDrawer, FormField,
  FormGridItem, FormSection, Input, ListFooter, ListPage, PageHeader, PhotoCapture, Popover, RepeatableList, SectionCard, SegmentedControl, Select, Stack, SummaryCard, Textarea,
  ToggleGroup, ToggleGroupItem, Wizard, useToast,
  type ComboboxOption, type CommandItem, type ListFilterValues, type SortState,
} from '../src';

/* ───────── mock data ───────── */
interface Patient { id: string; name: string; status: 'Active' | 'Discharged' | 'Pending'; type: 'OPD' | 'IPD' | 'Day care'; admitted: string }
const NAMES = ['Aarav Mehta', 'Diya Nair', 'Kabir Rao', 'Isha Kapoor', 'Vihaan Shah', 'Anaya Iyer', 'Reyansh Das', 'Meera Pillai', 'Arjun Verma', 'Saanvi Joshi'];
const ALL: Patient[] = Array.from({ length: 47 }, (_, i) => ({
  id: `P-${1000 + i}`,
  name: `${NAMES[i % NAMES.length]}${i >= NAMES.length ? ` ${Math.floor(i / NAMES.length) + 1}` : ''}`,
  status: (['Active', 'Discharged', 'Pending'] as const)[i % 3],
  type: (['OPD', 'IPD', 'Day care'] as const)[(i * 7) % 3],
  admitted: `2026-${String(1 + (i % 12)).padStart(2, '0')}-${String(1 + ((i * 5) % 27)).padStart(2, '0')}`,
}));
const statusTone = { Active: 'success', Discharged: 'info', Pending: 'warning' } as const;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ───────── list page ───────── */
type SimState = 'data' | 'loading' | 'error' | 'empty' | 'offline' | 'denied' | 'session-expired';
function ListPageDemo() {
  const toast = useToast();
  const [sim, setSim] = useState<SimState>('data');
  const [filters, setFilters] = useState<ListFilterValues>({});
  const [sort, setSort] = useState<SortState | null>({ key: 'name', direction: 'asc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [refreshing, setRefreshing] = useState(false);
  const first = useRef(true);

  // Pretend every change goes to a server.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setRefreshing(true);
    const t = setTimeout(() => setRefreshing(false), 500);
    return () => clearTimeout(t);
  }, [filters, sort, page, pageSize]);
  useEffect(() => setPage(1), [filters, pageSize]);

  const filtered = useMemo(() => {
    const q = typeof filters.q === 'string' ? filters.q.toLowerCase() : '';
    const range = filters.admitted as { start: string | null; end: string | null } | undefined;
    let rows = ALL.filter((p) =>
      (!q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)) &&
      (!filters.status || p.status === filters.status) &&
      (!Array.isArray(filters.type) || filters.type.includes(p.type)) &&
      (!range?.start || p.admitted >= range.start) && (!range?.end || p.admitted <= range.end),
    );
    if (sort) rows = [...rows].sort((a, b) => (a[sort.key as keyof Patient] > b[sort.key as keyof Patient] ? 1 : -1) * (sort.direction === 'asc' ? 1 : -1));
    return rows;
  }, [filters, sort]);
  const rows = sim === 'empty' ? [] : filtered.slice((page - 1) * pageSize, page * pageSize);
  const total = sim === 'empty' ? 0 : filtered.length;
  const pageStatus = sim === 'offline' || sim === 'denied' || sim === 'session-expired' ? sim : undefined;

  return (
    <Stack gap={3}>
      <SegmentedControl
        aria-label="Simulated state"
        value={sim}
        onValueChange={(v) => setSim(v as SimState)}
        options={[
          { value: 'data', label: 'Data' },
          { value: 'loading', label: 'Loading' },
          { value: 'error', label: 'Error' },
          { value: 'empty', label: 'Nothing yet' },
          { value: 'offline', label: 'Offline' },
          { value: 'denied', label: 'Denied' },
          { value: 'session-expired', label: 'Expired' },
        ]}
      />
      <ListPage<Patient>
        title="Patients"
        subtitle="Search, filter, sort and page: every state is handled."
        breadcrumb={<Breadcrumb items={[{ label: 'Home', href: '#blocks' }, { label: 'Patients' }]} />}
        actions={<Button>Add patient</Button>}
        noun="patients"
        filters={[
          { key: 'q', type: 'search', label: 'Search patients', placeholder: 'Search name or ID' },
          { key: 'status', type: 'select', label: 'Status', options: [{ value: 'Active', label: 'Active' }, { value: 'Discharged', label: 'Discharged' }, { value: 'Pending', label: 'Pending' }] },
          { key: 'type', type: 'multiselect', label: 'Visit type', options: [{ value: 'OPD', label: 'OPD' }, { value: 'IPD', label: 'IPD' }, { value: 'Day care', label: 'Day care' }] },
          { key: 'admitted', type: 'dateRange', label: 'Admitted' },
        ]}
        filterValues={filters}
        onFilterValuesChange={setFilters}
        toolbar={
          <Popover align="end" label="View tips" trigger={<Button size="sm" variant="outline">View tips</Button>}>
            <Stack gap={2}>
              <strong>Table shortcuts</strong>
              <span className="demo-lead" style={{ margin: 0 }}>Click column headers to sort, select rows for bulk actions, or use the row menu.</span>
            </Stack>
          </Popover>
        }
        selectable
        selectionLabel={(r) => r.name}
        bulkActions={(keys, clear) => (
          <>
            <Button size="sm" variant="outline" onClick={() => { toast.toast({ title: `Exported ${keys.length} patients`, status: 'info' }); clear(); }}>Export</Button>
            <Button size="sm" danger onClick={() => { toast.toast({ title: `Archived ${keys.length} patients`, status: 'danger' }); clear(); }}>Archive</Button>
          </>
        )}
        columns={[
          { key: 'id', header: 'ID', render: (r) => r.id },
          { key: 'name', header: 'Name', sortable: true, render: (r) => <strong>{r.name}</strong> },
          { key: 'status', header: 'Status', render: (r) => <Badge dot status={statusTone[r.status]}>{r.status}</Badge> },
          { key: 'type', header: 'Visit', hideBelow: 'md', render: (r) => r.type },
          { key: 'admitted', header: 'Admitted', sortable: true, hideBelow: 'sm', render: (r) => r.admitted },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (r) => (
              <Action
                rowLabel={r.name}
                onEdit={() => toast.toast({ title: `Editing ${r.name}`, status: 'info' })}
                onView={() => toast.toast({ title: `Viewing ${r.name}`, status: 'info' })}
                items={[{ label: 'Duplicate', icon: 'duplicate', onSelect: () => toast.toast({ title: `Duplicated ${r.name}`, status: 'success' }) }]}
                onDelete={() => toast.toast({ title: `Deleted ${r.name}`, status: 'danger' })}
              />
            ),
          },
        ]}
        rows={sim === 'loading' ? [] : rows}
        rowKey={(r) => r.id}
        sort={sort}
        onSortChange={setSort}
        loading={sim === 'loading'}
        refreshing={refreshing}
        status={pageStatus}
        onSignIn={() => { setSim('data'); toast.toast({ title: 'Signed back in', status: 'success' }); }}
        onRequestAccess={() => toast.toast({ title: 'Access request sent', status: 'info' })}
        error={sim === 'error' ? 'The server took too long to answer.' : undefined}
        onRetry={() => setSim('data')}
        emptyState={{ title: 'No patients yet', description: 'Register the first patient to get started.', action: <Button>Register patient</Button> }}
        footer={{ page, pageSize, total, onPageChange: setPage, pageSizeOptions: [5, 10, 25], onPageSizeChange: setPageSize, loading: refreshing }}
      />
    </Stack>
  );
}

function CursorFooterDemo() {
  const [count, setCount] = useState(10);
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const load = async () => {
    setBusy(true); setErr(null);
    await wait(700);
    if (fail) { setFail(false); setErr('Couldn’t load more.'); } else setCount((c) => Math.min(c + 10, 47));
    setBusy(false);
  };
  return <ListFooter paging="cursor" noun="patients" count={count} total={47} hasMore={count < 47} onLoadMore={load} loadingMore={busy} error={err} />;
}

/* ───────── command palette ───────── */
function PaletteDemo() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const go = (what: string) => () => toast.toast({ title: `Went to ${what}`, status: 'info' });
  const items: CommandItem[] = [
    { id: 'new', label: 'Register patient', group: 'Actions', icon: '＋', shortcut: 'N', keywords: ['add', 'new', 'admit'], onSelect: go('Register patient') },
    { id: 'appt', label: 'Book appointment', group: 'Actions', icon: '▤', keywords: ['schedule'], onSelect: go('Book appointment') },
    { id: 'pat', label: 'Patients', group: 'Go to', icon: '☺', onSelect: go('Patients') },
    { id: 'bill', label: 'Billing', group: 'Go to', icon: '₹', keywords: ['invoice', 'payment'], onSelect: go('Billing') },
    { id: 'lab', label: 'Lab results', group: 'Go to', icon: '⚗', description: 'Reports waiting for review', onSelect: go('Lab results') },
    { id: 'soon', label: 'Pharmacy (coming soon)', group: 'Go to', icon: '✚', disabled: true, onSelect: () => undefined },
  ];
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)} trailingIcon={<kbd style={{ fontSize: 11, opacity: 0.7 }}>Ctrl K</kbd>}>Open command palette</Button>
      <CommandPalette open={open} onOpenChange={setOpen} items={items} />
    </>
  );
}

/* ───────── choice cards ───────── */
function ChoiceDemo() {
  const [method, setMethod] = useState<string | null>(null);
  const [referral, setReferral] = useState<string | null>('self');
  const [touched, setTouched] = useState(false);
  return (
    <Stack gap={5}>
      <ChoiceCards
        legend="Registration method"
        required
        value={method}
        onValueChange={(v) => { setMethod(v); setTouched(true); }}
        error={touched && !method ? 'Choose how the patient is registering.' : undefined}
        hint="Pick one."
        options={[
          { value: 'walkin', label: 'Walk-in', description: 'Patient is at the desk', icon: '🚶' },
          { value: 'phone', label: 'Phone', description: 'Registering on a call', icon: '☎' },
          { value: 'online', label: 'Online', description: 'Pre-registered on the portal', icon: '🌐' },
        ]}
      />
      <ChipChoice legend="Referral type (segmented)" look="segmented" clearable value={referral} onValueChange={setReferral} options={[{ value: 'self', label: 'Self' }, { value: 'doctor', label: 'Doctor' }, { value: 'hospital', label: 'Hospital' }, { value: 'camp', label: 'Camp', disabled: true }]} />
      <Button variant="ghost" size="sm" onClick={() => setTouched(true)}>Validate</Button>
    </Stack>
  );
}

/* ───────── repeatable list ───────── */
interface Doc { type: string; number: string; primary?: boolean }
function RepeatDemo() {
  const [docs, setDocs] = useState<Doc[]>([{ type: 'aadhaar', number: '1234 5678 9012', primary: true }]);
  return (
    <RepeatableList<Doc>
      legend="Documents"
      noun="document"
      rowTitle="Document"
      rowHeader={(d, { index }) =>
        d.primary ? (
          <Badge variant="soft">Primary</Badge>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDocs(docs.map((row, j) => ({ ...row, primary: j === index })))}
          >
            Set primary
          </Button>
        )
      }
      value={docs}
      onValueChange={setDocs}
      max={3}
      clearable
      createItem={() => ({ type: '', number: '', primary: false })}
      isFilled={(d) => Boolean(d.type || d.number)}
      emptyText="No documents added."
      error={docs.length === 0 ? 'Add at least one ID document.' : undefined}
      renderRow={(d, { update }) => (
        <Stack direction={{ base: 'column', sm: 'row' }} gap={3}>
          <div style={{ flex: 1 }}><Select aria-label="Document type" placeholder="Type" value={d.type} onValueChange={(type) => update({ ...d, type })} options={[{ value: 'aadhaar', label: 'Aadhaar' }, { value: 'pan', label: 'PAN' }, { value: 'passport', label: 'Passport' }]} /></div>
          <div style={{ flex: 1 }}><Input aria-label="Document number" placeholder="Number" value={d.number} onChange={(e) => update({ ...d, number: e.target.value })} /></div>
        </Stack>
      )}
    />
  );
}

/* ───────── section cards + grid ───────── */
function SectionsDemo() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const missing = submitted && !email;
  return (
    <Stack gap={3}>
      <SectionCard title="Contact" icon="✉" description="How we reach the patient" progress={{ done: email ? 3 : 2, total: 3 }} error={missing ? 'Fix the highlighted fields.' : undefined} defaultOpen={false}>
        <FormSection title="Details" description="12-column grid: widths per breakpoint.">
          <FormGridItem span={{ base: 12, sm: 6 }}><FormField label="First name"><Input defaultValue="Aarav" /></FormField></FormGridItem>
          <FormGridItem span={{ base: 12, sm: 6 }}><FormField label="Last name"><Input defaultValue="Mehta" /></FormField></FormGridItem>
          <FormGridItem span={{ base: 12, sm: 8 }}><FormField label="Email" required error={missing ? 'Email is required.' : undefined}><Input value={email} onChange={(e) => setEmail(e.target.value)} /></FormField></FormGridItem>
          <FormGridItem span={{ base: 12, sm: 4 }}><FormField label="Pincode"><Input inputMode="numeric" /></FormField></FormGridItem>
          <FormGridItem span={12}><FormField label="Address"><Textarea rows={2} /></FormField></FormGridItem>
        </FormSection>
      </SectionCard>
      <SectionCard title="Insurance" icon="☂" progress={{ done: 7, total: 7 }} defaultOpen={false}><p style={{ margin: 0 }}>All required fields are filled.</p></SectionCard>
      <Button variant="outline" size="sm" onClick={() => setSubmitted(true)} style={{ alignSelf: 'start' }}>Submit with empty email</Button>
    </Stack>
  );
}

/* ───────── form drawer ───────── */
function DrawerDemo() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Aarav Mehta');
  const [mode, setMode] = useState<'ok' | 'loading' | 'loadError' | 'conflict' | 'saveFails'>('ok');
  const [loading, setLoading] = useState(false);
  const [conflict, setConflict] = useState(false);
  const attempts = useRef(0);
  const dirty = name !== 'Aarav Mehta';
  const start = (m: typeof mode) => {
    setMode(m); setOpen(true); setName('Aarav Mehta'); attempts.current = 0; setConflict(m === 'conflict');
    setLoading(m === 'loading');
    if (m === 'loading') setTimeout(() => setLoading(false), 1500);
  };
  return (
    <>
      <Stack direction="row" wrap gap={2}>
        <Button variant="outline" onClick={() => start('ok')}>Edit (saves)</Button>
        <Button variant="outline" onClick={() => start('loading')}>Loading skeleton</Button>
        <Button variant="outline" onClick={() => start('loadError')}>Load error</Button>
        <Button variant="outline" onClick={() => start('conflict')}>Someone else changed it</Button>
        <Button variant="outline" onClick={() => start('saveFails')}>Save fails once</Button>
      </Stack>
      <FormDrawer
        open={open}
        onOpenChange={setOpen}
        title="Edit patient"
        dirty={dirty}
        loading={loading}
        loadError={mode === 'loadError' ? 'The record service is not responding.' : undefined}
        onRetry={() => { setMode('ok'); }}
        conflict={conflict ? { onKeepMine: () => setConflict(false), onUseLatest: () => { setName('Aarav K. Mehta'); setConflict(false); } } : null}
        saveDisabled={!name.trim()}
        saveHint={!name.trim() ? 'Name is required' : undefined}
        onSave={async () => { await wait(900); if (mode === 'saveFails' && attempts.current++ === 0) throw new Error('The server rejected the change. Try again.'); }}
      >
        <Stack gap={4}>
          <FormField label="Full name" required error={!name.trim() ? 'Name is required.' : undefined}><Input value={name} onChange={(e) => setName(e.target.value)} /></FormField>
          <FormField label="Notes"><Textarea rows={4} /></FormField>
        </Stack>
      </FormDrawer>
    </>
  );
}

/* ───────── async combobox ───────── */
function AsyncComboDemo() {
  const [options, setOptions] = useState<ComboboxOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [value, setValue] = useState<string | null>(null);
  const failOnce = useRef(true);
  const pool = useMemo(() => Array.from({ length: 200 }, (_, i) => ({ value: `dr-${i}`, label: `Dr. ${NAMES[i % 10]} ${String.fromCharCode(65 + (i % 26))}`, description: ['Cardiology', 'Orthopaedics', 'Paediatrics'][i % 3] })), []);
  const seq = useRef(0);
  const search = async (q: string) => {
    const mine = ++seq.current;
    setLoading(true); setError(null);
    await wait(500);
    if (mine !== seq.current) return; // a newer search is already running: ignore this answer
    if (q.toLowerCase() === 'fail' && failOnce.current) { failOnce.current = false; setError('Search failed.'); setLoading(false); return; }
    setOptions(pool.filter((o) => o.label.toLowerCase().includes(q.toLowerCase())).slice(0, 30));
    setLoading(false);
  };
  return (
    <FormField label="Referring doctor" hint="200 doctors on the server. Type 'fail' to see the error state.">
      <Combobox
        options={options}
        value={value}
        onValueChange={setValue}
        onSearch={search}
        loading={loading}
        error={error}
        onRetry={() => search('fail')}
        placeholder="Search doctors…"
        emptyText="No doctor found"
        footer={({ query, close }) => (
          <Button size="sm" variant="ghost" fullWidth onClick={() => { close(); setOptions([{ value: 'new', label: query ? `Dr. ${query}` : 'New doctor' }]); setValue('new'); }}>
            ＋ Create {query ? `“${query}”` : 'new doctor'}
          </Button>
        )}
      />
    </FormField>
  );
}

/* ───────── photo ───────── */
function PhotoDemo() {
  const [url, setUrl] = useState<string | null>(null);
  const [vip, setVip] = useState(true);
  const fail = useRef(true);
  return (
    <Stack gap={3} align="center">
      <PhotoCapture
        name="Aarav Mehta"
        size="lg"
        value={url}
        vip={vip}
        onSave={async (file) => { await wait(900); if (fail.current) { fail.current = false; throw new Error('Upload failed. Check your connection and try again.'); } setUrl(URL.createObjectURL(file)); }}
        onRemove={async () => { await wait(500); setUrl(null); }}
      />
      <Button variant="ghost" size="sm" onClick={() => setVip((v) => !v)} style={{ alignSelf: 'center' }}>{vip ? 'Remove' : 'Add'} VIP ring</Button>
    </Stack>
  );
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function WizardDemo() {
  const toast = useToast();
  const [name, setName] = useState('Aarav Mehta');
  const [err, setErr] = useState<string>();
  return (
    <Wizard
      onComplete={async () => {
        await wait(500);
        toast.toast({ title: `Registered ${name}`, status: 'success' });
      }}
      steps={[
        {
          id: 'patient',
          label: 'Patient',
          description: 'Basic details',
          error: err,
          validate: () => {
            if (!name.trim()) { setErr('Enter a patient name to continue.'); return false; }
            setErr(undefined);
            return true;
          },
          content: (
            <FormField label="Full name" required>
              <Input value={name} onChange={(e) => { setName(e.target.value); setErr(undefined); }} />
            </FormField>
          ),
        },
        {
          id: 'visit',
          label: 'Visit',
          description: 'Department',
          content: (
            <FormField label="Department">
              <Select defaultValue="opd" options={[{ value: 'opd', label: 'OPD — General' }, { value: 'cardio', label: 'Cardiology' }]} />
            </FormField>
          ),
        },
        {
          id: 'confirm',
          label: 'Confirm',
          content: (
            <DescriptionList
              variant="plain"
              items={[
                { label: 'Patient', value: name || '—' },
                { label: 'Visit type', value: 'OPD — General' },
              ]}
            />
          ),
        },
      ]}
    />
  );
}

export function BlocksDemo() {
  const [days, setDays] = useState<string[]>(['Mon', 'Wed']);
  return (
    <Stack gap={6}>
      <Card><CardHeader><CardTitle>PageHeader</CardTitle></CardHeader><CardBody>
        <PageHeader
          onBack={() => undefined}
          breadcrumb={<Breadcrumb items={[{ label: 'Patients', href: '#blocks' }, { label: 'Aarav Mehta' }]} />}
          title="Aarav Mehta"
          meta={<Badge dot status="success">Active</Badge>}
          subtitle="UHID P-1000 · 34 yrs · Male"
          actions={<><Button variant="outline">Print</Button><Button>Edit</Button></>}
        />
      </CardBody></Card>

      <Card><CardHeader><CardTitle>ListPage + ListFooter</CardTitle><CardDescription>Filters, chips, sort, pager, loading, refreshing, error, nothing yet and no results.</CardDescription></CardHeader><CardBody><ListPageDemo /></CardBody></Card>

      <Card><CardHeader><CardTitle>ListFooter: cursor mode</CardTitle><CardDescription>“Load more” for server cursors. The first attempt fails so you can see the retry.</CardDescription></CardHeader><CardBody><CursorFooterDemo /></CardBody></Card>

      <Stack direction={{ base: 'column', lg: 'row' }} gap={6} align="stretch">
        <Card style={{ flex: 1 }}><CardHeader><CardTitle>CommandPalette</CardTitle><CardDescription>Press Ctrl+K (⌘K) anywhere.</CardDescription></CardHeader><CardBody><PaletteDemo /></CardBody></Card>
        <Card style={{ flex: 1 }}><CardHeader><CardTitle>Weekday picker</CardTitle><CardDescription>No new component: ToggleGroup in multiple mode.</CardDescription></CardHeader><CardBody>
          <ToggleGroup type="multiple" aria-label="Clinic days" value={days} onValueChange={setDays} size="sm">
            {DAYS.map((d) => <ToggleGroupItem key={d} value={d} aria-label={d}>{d}</ToggleGroupItem>)}
          </ToggleGroup>
          <p className="demo-lead" style={{ marginTop: 8 }}>{days.length ? days.join(', ') : 'No days selected'}</p>
        </CardBody></Card>
      </Stack>

      <Card><CardHeader><CardTitle>ChoiceCards & ChipChoice</CardTitle></CardHeader><CardBody><ChoiceDemo /></CardBody></Card>
      <Card><CardHeader><CardTitle>RepeatableList</CardTitle><CardDescription>Add, remove (asks first when the row has data), clear all, max 3.</CardDescription></CardHeader><CardBody><RepeatDemo /></CardBody></Card>
      <Card><CardHeader><CardTitle>SectionCard + FormGrid</CardTitle></CardHeader><CardBody><SectionsDemo /></CardBody></Card>
      <Card><CardHeader><CardTitle>FormDrawer</CardTitle><CardDescription>Edit the name, then press Esc or Cancel to see the discard confirm.</CardDescription></CardHeader><CardBody><DrawerDemo /></CardBody></Card>

      <Stack direction={{ base: 'column', lg: 'row' }} gap={6} align="stretch">
        <Card style={{ flex: 1 }}><CardHeader><CardTitle>Combobox: async search</CardTitle></CardHeader><CardBody><AsyncComboDemo /></CardBody></Card>
        <Card style={{ flex: 1 }}><CardHeader><CardTitle>PhotoCapture</CardTitle><CardDescription>Upload, drop, camera, save / discard, remove. The first save fails.</CardDescription></CardHeader><CardBody><PhotoDemo /></CardBody></Card>
      </Stack>

      <Stack direction={{ base: 'column', lg: 'row' }} gap={6} align="stretch">
        <Card style={{ flex: 1 }}><CardHeader><CardTitle>ChangeList</CardTitle></CardHeader><CardBody>
          <ChangeList heading="Priya · 12 Nov, 10:24" changes={[
            { field: 'Phone', from: '98200 11111', to: '98200 22222' },
            { field: 'Email', to: 'aarav@example.com' },
            { field: 'Allergy', from: 'Penicillin' },
            { field: 'Occupation', from: 'Engineer', to: 'Product designer' },
          ]} />
        </CardBody></Card>
        <Card style={{ flex: 1 }}><CardHeader><CardTitle>SummaryCard</CardTitle></CardHeader><CardBody>
          <SummaryCard heading="Patient preview" name="Aarav Mehta" title="Aarav Mehta" subtitle="34 yrs · Male" badges={<Badge status="warning" variant="soft">VIP</Badge>}
            rows={[{ label: 'Phone', value: '98200 22222' }, { label: 'Email' }, { label: 'Referral', value: 'Dr. Nair' }, { label: 'Insurance' }]}
            progress={{ value: 5, max: 8, label: 'Profile completeness' }} />
        </CardBody></Card>
      </Stack>
      <Card><CardHeader><CardTitle>DescriptionList</CardTitle><CardDescription>Structured label/value detail grid for record and view pages.</CardDescription></CardHeader><CardBody>
        <DescriptionList
          items={[
            { label: 'UHID', value: 'P-1000', copyValue: 'P-1000' },
            { label: 'Phone', value: '+91 98200 22222', copyValue: '+91 98200 22222' },
            { label: 'Primary doctor', value: 'Dr. Aarav Nair' },
            { label: 'Insurance', value: '' },
            { label: 'Address', value: '42 Residency Road, Indiranagar, Bengaluru 560038', span: 2 },
          ]}
        />
      </CardBody></Card>

      <Card><CardHeader><CardTitle>Wizard</CardTitle><CardDescription>Multi-step flow wrapping Stepper with per-step validation and async completion.</CardDescription></CardHeader><CardBody><WizardDemo /></CardBody></Card>
    </Stack>
  );
}
