import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ACCENTS, Alert, Avatar, AvatarGroup, Badge, Banner, Breadcrumb, Button, Card, CardBody, CardDescription, CardFooter, CardHeader, CardTitle, Changelog,
  Checkbox, CheckboxGroup, Combobox, DatePicker, DateRangePicker, DateTimePicker, DateTimeRangePicker, TimePicker, TimeRangePicker, Dialog, Drawer, EmptyState, FormField, Grid, Input, Navbar, Pagination,
  Radio, RadioGroup, Select, Sidebar, Skeleton, SkeletonText, Stack, Switch, Tab, TabList, TabPanel, Table, Tabs, Textarea,
  Accordion, Chip, Divider, DropdownMenu, FileUpload, OtpInput, Popover, Progress, Rating, SegmentedControl, Slider, Spinner, Stepper,
  PasswordInput, SearchInput, NumberInput, TagsInput, PhoneInput, CurrencyInput, MultiSelect, Heading, Text, Link, Kbd, Code,
  StatCard, Timeline, Image, CircularProgress, CopyButton, ConfirmDialog, Collapsible, ScrollArea,
  Loader, LOADER_VARIANTS, BottomNav, BOTTOM_NAV_TRANSITIONS, type LoaderVariant, type BottomNavTransition,
  LikeButton, SkeletonHandoff,
  Toggle, ToggleGroup, ToggleGroupItem, Tooltip, useTheme, useToast, useVersionCheck, type Accent, type Mode, type SortState, type VersionManifest,
} from '../src';
import changelogMd from '../CHANGELOG.md?raw';
import { BlocksDemo } from './Blocks';
import { ExportButton } from './ExportButton';
import { ButtonLab } from './ButtonLab';
import { BlocksLab, DataLab, DatesLab, DisplayLab, FeedbackLab, FieldsLab, FormsLab, NavigationLab, TogglesLab } from './labs';

const swatch: Record<Accent, string> = {
  purple: '#5b3dd1',
  blue: '#1e56d1',
  teal: '#0d7477',
  green: '#15723e',
  orange: '#ba430f',
  red: '#c92a2a',
  pink: '#c81e64',
  black: 'light-dark(#181817, #ededef)',
};

function Section({ id, title, lead, active, lab, children }: { id: string; title: string; lead: string; active?: boolean; lab?: ReactNode; children: ReactNode }) {
  return (
    <section
      id={id}
      tabIndex={-1}
      data-active-section={active ? 'true' : undefined}
      className="demo-section"
      aria-labelledby={`${id}-h`}
    >
      <h2 id={`${id}-h`} className="demo-h2">{title}</h2>
      <p className="demo-lead">{lead}</p>
      {lab && <div style={{ marginBottom: '1.5rem' }}>{lab}</div>}
      {children}
    </section>
  );
}

const NAV_SECTIONS = [
  { id: 'buttons', label: 'Buttons' },
  { id: 'controls', label: 'Toggles' },
  { id: 'forms', label: 'Forms' },
  { id: 'fields', label: 'Fields' },
  { id: 'datetime', label: 'Dates' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'display', label: 'Display' },
  { id: 'data', label: 'Data' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'blocks', label: 'Blocks' },
] as const;

interface SidebarEntry {
  id: string;
  sectionId: string;
  label: string;
  badge?: string;
  sub?: boolean;
}

const SIDEBAR_GROUPS: { title: string; items: SidebarEntry[] }[] = [
  {
    title: 'Actions',
    items: [
      { id: 'buttons', sectionId: 'buttons', label: 'Buttons' },
      { id: 'button-lab', sectionId: 'buttons', label: 'Button lab & spinners', badge: 'new', sub: true },
      { id: 'futuristic-buttons', sectionId: 'buttons', label: 'Futuristic CTA Buttons', badge: '5 new', sub: true },
      { id: 'craft-transitions', sectionId: 'buttons', label: 'Craft transitions', badge: '10', sub: true },
    ],
  },
  {
    title: 'Toggles & Selection',
    items: [
      { id: 'controls', sectionId: 'controls', label: 'Overview' },
      { id: 'toggles-lab', sectionId: 'controls', label: 'Toggles lab', badge: 'new', sub: true },
      { id: 'futuristic-toggles', sectionId: 'controls', label: 'Futuristic Toggles', badge: '5 new', sub: true },
      { id: 'classic-switches', sectionId: 'controls', label: 'Classic Switches', sub: true },
      { id: 'checkboxes', sectionId: 'controls', label: 'Checkbox & Group', sub: true },
      { id: 'radios', sectionId: 'controls', label: 'RadioGroup', sub: true },
      { id: 'toggle-buttons', sectionId: 'controls', label: 'Toggle & Segmented', sub: true },
      { id: 'sliders-rating', sectionId: 'controls', label: 'Slider, Rating & Chip', sub: true },
    ],
  },
  {
    title: 'Forms & Dates',
    items: [
      { id: 'forms', sectionId: 'forms', label: 'Forms & Inputs' },
      { id: 'forms-lab', sectionId: 'forms', label: 'Inputs lab', badge: 'new', sub: true },
      { id: 'combobox-card', sectionId: 'forms', label: 'Combobox & MultiSelect', sub: true },
      { id: 'text-inputs-card', sectionId: 'forms', label: 'Phone, Currency & Tags', sub: true },
      { id: 'otp-upload-card', sectionId: 'forms', label: 'OTP & FileUpload', sub: true },
      { id: 'fields', sectionId: 'fields', label: 'Field States' },
      { id: 'fields-lab', sectionId: 'fields', label: 'Field states lab', badge: 'new', sub: true },
      { id: 'datetime', sectionId: 'datetime', label: 'Date & Time Pickers' },
      { id: 'dates-lab', sectionId: 'datetime', label: 'Date & time lab', badge: 'new', sub: true },
    ],
  },
  {
    title: 'Feedback & Display',
    items: [
      { id: 'feedback', sectionId: 'feedback', label: 'Feedback & Overlays' },
      { id: 'feedback-lab', sectionId: 'feedback', label: 'Feedback lab', badge: 'new', sub: true },
      { id: 'menus-progress-card', sectionId: 'feedback', label: 'Menus, Spinner & Stepper', sub: true },
      { id: 'loading-loops', sectionId: 'feedback', label: 'Loading loops', badge: '16 new', sub: true },
      { id: 'display', sectionId: 'display', label: 'Display & Utilities' },
      { id: 'display-lab', sectionId: 'display', label: 'Display lab', badge: 'new', sub: true },
      { id: 'scrollbars', sectionId: 'display', label: 'Scrollbars', badge: '3 new', sub: true },
      { id: 'stats-timeline-card', sectionId: 'display', label: 'Stats, Timeline & Media', sub: true },
      { id: 'data', sectionId: 'data', label: 'Table & Empty States' },
      { id: 'data-lab', sectionId: 'data', label: 'States lab', badge: 'new', sub: true },
    ],
  },
  {
    title: 'Layout & Blocks',
    items: [
      { id: 'navigation', sectionId: 'navigation', label: 'Breadcrumb & Sidebar' },
      { id: 'navigation-lab', sectionId: 'navigation', label: 'Navigation lab', badge: 'new', sub: true },
      { id: 'liquid-glass-nav', sectionId: 'navigation', label: 'Liquid glass nav', badge: '6 new', sub: true },
      { id: 'blocks', sectionId: 'blocks', label: 'Page & Form Blocks' },
      { id: 'blocks-lab', sectionId: 'blocks', label: 'Blocks lab', badge: 'new', sub: true },
    ],
  },
];

const ANCHOR_TO_SECTION: Record<string, string> = Object.fromEntries(
  SIDEBAR_GROUPS.flatMap((g) => g.items.map((it) => [it.id, it.sectionId])),
);

const LOOP_NAMES: Record<LoaderVariant, string> = {
  comet: 'Comet', bounce: 'Bounce', count: 'Count', spin: 'Spin', wave: 'Wave', tide: 'Tide', matrix: 'Matrix', infinity: 'Infinity',
  echo: 'Echo', rings: 'Rings', glide: 'Glide', sand: 'Sand', atom: 'Atom', shift: 'Shift', bloom: 'Bloom', tiles: 'Tiles',
};

const navIcon = (paths: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths}</svg>
);
const NAV_ITEMS = [
  { value: 'home', label: 'Home', icon: navIcon(<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />) },
  { value: 'search', label: 'Search', icon: navIcon(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>) },
  { value: 'apps', label: 'Apps', icon: navIcon(<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>) },
  { value: 'saved', label: 'Saved', icon: navIcon(<path d="M12 20.5s-8-4.6-8-10.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 3.1c0 5.8-8 10.4-8 10.4z" />) },
  { value: 'profile', label: 'Profile', icon: navIcon(<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>) },
];
const NAV_TRANSITIONS: Record<BottomNavTransition, { name: string; note: string }> = {
  glide: { name: 'Glide', note: 'A glossy pill slides across' },
  stretch: { name: 'Stretch', note: 'Stretches toward the target, then snaps' },
  merge: { name: 'Merge', note: 'Two glass blobs fuse' },
  lift: { name: 'Lift', note: 'The icon rises in a bubble' },
  orbit: { name: 'Orbit', note: 'Dots circle the glass tile' },
  ripple: { name: 'Ripple', note: 'An orb with a ripple ring' },
};

const FUTURISTIC_TOGGLES = [
  { shape: 'cyber' as const, name: 'Cyber Rail', tag: 'Chamfered · Plasma Beam', defaultChecked: true },
  { shape: 'quantum' as const, name: 'Quantum Orbit', tag: 'Conic Halo · Shockwave', defaultChecked: true },
  { shape: 'liquid' as const, name: 'Liquid Mercury', tag: 'Flood Wave · Droplet Morph', defaultChecked: false },
  { shape: 'hologram' as const, name: 'Holo Prism', tag: 'Iridescent Glass · Scanline', defaultChecked: true },
  { shape: 'kinetic' as const, name: 'Kinetic Reactor', tag: 'Armored Ribs · Conduit Rail', defaultChecked: false },
];

/** One tile of the craft transitions gallery: number, name, what it does, and the live example. */
function CraftTile({ n, name, note, children }: { n: number; name: string; note: ReactNode; children: ReactNode }) {
  return (
    <div className="demo-loop-tile demo-craft-tile">
      <span className="demo-loop-num">{String(n).padStart(2, '0')}</span>
      <div className="demo-craft-stage">{children}</div>
      <span className="demo-spinner-name">{name}</span>
      <span className="demo-spinner-note">{note}</span>
    </div>
  );
}

/** The 10 high-craft transitions, each live, with the prop or component that turns it on. */
function CraftTransitions() {
  const toast = useToast();
  const [likes, setLikes] = useState(41);
  const [handoff, setHandoff] = useState(false);
  const [upload, setUpload] = useState<{ pct?: number; done?: boolean }>({});
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, fn: () => void) => { timers.current.push(setTimeout(fn, ms)); };
  const reload = () => { setHandoff(true); later(1400, () => setHandoff(false)); };
  // Catalogue only: a simulated upload so the button can be watched going to progress and then to done.
  const send = () => {
    setUpload({ pct: 0 });
    [20, 45, 70, 100].forEach((p, i) => later(350 * (i + 1), () => setUpload({ pct: p })));
    later(1700, () => setUpload({ done: true }));
    later(3200, () => setUpload({}));
  };
  return (
    <Card id="craft-transitions" data-demo-anchor tabIndex={-1}>
      <CardHeader>
        <Stack direction="row" gap={2} align="center"><CardTitle>10 craft transitions</CardTitle><Badge variant="solid">New</Badge></Stack>
        <CardDescription>
          Opt-in props on the components you already use, plus <code className="demo-chip">SkeletonHandoff</code> and <code className="demo-chip">LikeButton</code>.
          Each one has a reduced-motion and a high-contrast fallback, and works from the keyboard.
        </CardDescription>
      </CardHeader>
      <CardBody>
        <div className="demo-loop-grid demo-craft-grid">
          <CraftTile n={1} name="Toggle squash" note={<code className="demo-chip">Switch squash</code>}>
            <Switch squash defaultChecked label="Wi-Fi" />
          </CraftTile>
          <CraftTile n={2} name="Hold to confirm" note={<code className="demo-chip">Button holdToConfirm</code>}>
            <Button danger holdToConfirm onClick={() => toast.toast({ title: 'Deleted (demo)', status: 'info' })}>Hold to delete</Button>
          </CraftTile>
          <CraftTile n={3} name="Magnetic button" note={<code className="demo-chip">Button magnetic</code>}>
            <Button magnetic variant="soft">Come closer</Button>
          </CraftTile>
          <CraftTile n={4} name="Tap pill glide" note="Tabs, SegmentedControl, BottomNav">
            <SegmentedControl aria-label="Range" size="sm" defaultValue="week" options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
          </CraftTile>
          <CraftTile n={5} name="Skeleton handoff" note={<code className="demo-chip">SkeletonHandoff</code>}>
            <Stack gap={2} className="demo-craft-wide">
              <SkeletonHandoff loading={handoff} skeleton={<SkeletonText lines={2} delay={0} />}>
                <Text size="sm">Ward 4 · 12 beds free · updated just now.</Text>
              </SkeletonHandoff>
              <Button size="sm" variant="ghost" onClick={reload} disabled={handoff}>Reload</Button>
            </Stack>
          </CraftTile>
          <CraftTile n={6} name="Button to progress" note={<code className="demo-chip">loadingProgress · success</code>}>
            <Button loading={upload.pct !== undefined} loadingProgress={upload.pct} loadingLabel="Uploading" success={upload.done} successLabel="Uploaded" onClick={send}>Upload</Button>
          </CraftTile>
          <CraftTile n={7} name="Origin-aware menu" note="DropdownMenu, Popover">
            <DropdownMenu label="Sort by" trigger={<Button variant="outline" size="sm">Sort ▾</Button>} items={[{ label: 'Newest', onSelect: () => undefined }, { label: 'Oldest', onSelect: () => undefined }, { label: 'Name', onSelect: () => undefined }]} />
          </CraftTile>
          <CraftTile n={8} name="Search expand" note={<code className="demo-chip">SearchInput expandable</code>}>
            <SearchInput expandable expandedWidth="12rem" aria-label="Search orders" placeholder="Search orders" />
          </CraftTile>
          <CraftTile n={9} name="Velocity tilt" note={<code className="demo-chip">Card tilt</code>}>
            <Card tilt padding="sm" variant="outlined"><Text size="sm" weight="semibold">Flick across me</Text></Card>
          </CraftTile>
          <CraftTile n={10} name="Liquid heart" note={<code className="demo-chip">LikeButton</code>}>
            <LikeButton count={likes} onPressedChange={(on) => setLikes((n) => n + (on ? 1 : -1))} label="Like this post" />
          </CraftTile>
        </div>
      </CardBody>
    </Card>
  );
}

/** One tile of the futuristic CTA gallery: name, tag, the live button on a backdrop, and the prop to copy. */
function CtaTile({ name, tag, shape, children }: { name: string; tag: string; shape: string; children: ReactNode }) {
  return (
    <div className="demo-cta-tile">
      <div>
        <div style={{ fontWeight: 600, fontSize: '.9375rem', color: 'var(--xu-fg)' }}>{name}</div>
        <div style={{ fontSize: '.75rem', color: 'var(--xu-muted)', marginTop: 2 }}>{tag}</div>
      </div>
      <div className="demo-cta-stage">{children}</div>
      <code className="demo-chip" style={{ alignSelf: 'flex-start' }}>shape="{shape}"</code>
    </div>
  );
}

function SidebarNav({
  activeId,
  filter,
  onFilterChange,
  onSelect,
}: {
  activeId: string;
  filter: string;
  onFilterChange: (v: string) => void;
  onSelect: (href: string, e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  const q = filter.trim().toLowerCase();
  const visibleGroups = SIDEBAR_GROUPS.map((g) => ({
    ...g,
    items: q ? g.items.filter((it) => it.label.toLowerCase().includes(q) || g.title.toLowerCase().includes(q)) : g.items,
  })).filter((g) => g.items.length > 0);

  return (
    <Stack gap={4}>
      <SearchInput
        size="sm"
        aria-label="Filter components"
        placeholder="Filter components…"
        value={filter}
        onValueChange={onFilterChange}
      />
      <nav aria-label="Components list" className="xu:flex xu:flex-col xu:gap-4">
        {visibleGroups.map((g) => (
          <div key={g.title} className="xu:flex xu:flex-col xu:gap-1">
            <p className="xu:m-0 xu:px-2.5 xu:text-[0.6875rem] xu:font-semibold xu:uppercase xu:tracking-wider xu:text-muted">
              {g.title}
            </p>
            <ul className="xu:m-0 xu:flex xu:list-none xu:flex-col xu:gap-0.5 xu:p-0">
              {g.items.map((it) => {
                const isCurrent = activeId === it.id;
                return (
                  <li key={it.id}>
                    <a
                      href={`#${it.id}`}
                      aria-current={isCurrent ? 'true' : undefined}
                      onClick={(e) => onSelect(`#${it.id}`, e)}
                      className={`demo-sidebar-link${it.sub ? ' demo-sidebar-sub' : ''}`}
                    >
                      <span className="xu:truncate">{it.label}</span>
                      {it.badge && (
                        <Badge variant={isCurrent ? 'solid' : 'soft'}>
                          {it.badge}
                        </Badge>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {visibleGroups.length === 0 && (
          <Text size="xs" tone="muted" className="xu:px-2.5">
            No matching components.
          </Text>
        )}
      </nav>
    </Stack>
  );
}

const APP_VERSION = typeof __XU_VERSION__ !== 'undefined' ? __XU_VERSION__ : '0.5.0';
const APP_BUILD_ID = typeof __XU_BUILD_ID__ !== 'undefined' ? __XU_BUILD_ID__ : 'dev';

/* ---------------- theme toolbar ---------------- */
function ThemeControls() {
  const { mode, setMode, accent, setAccent, glass, setGlass } = useTheme();
  return (
    <Stack direction={{ base: 'column', md: 'row' }} gap={{ base: 3, md: 6 }} align="start" className="xu:md:items-center">
      <SegmentedControl
        aria-label="Colour mode"
        size="sm"
        value={mode}
        onValueChange={(v) => setMode(v as Mode)}
        options={[
          { value: 'light', label: 'Light' },
          { value: 'dark', label: 'Dark' },
          { value: 'system', label: 'System' },
        ]}
      />
      <div role="group" aria-label="Accent colour" style={{ display: 'flex', gap: 4 }}>
        {ACCENTS.map((a) => (
          <button key={a} type="button" className="demo-swatch" aria-pressed={accent === a} aria-label={`${a} accent`} title={a} onClick={() => setAccent(a)}>
            <span style={{ background: swatch[a] }} />
          </button>
        ))}
      </div>
      <Switch checked={glass} onChange={(e) => setGlass(e.target.checked)} label="Glass effect" />
    </Stack>
  );
}

/* ---------------- data for table demo ---------------- */
interface Order { id: string; customer: string; status: 'Paid' | 'Pending' | 'Failed'; total: number; date: string }
const ORDERS: Order[] = Array.from({ length: 23 }, (_, i) => ({
  id: `ORD-${1001 + i}`,
  customer: ['Aarav Mehta', 'Diya Shah', 'Kabir Rao', 'Meera Iyer', 'Rohan Das', 'Sana Khan'][i % 6],
  status: (['Paid', 'Pending', 'Failed'] as const)[i % 3],
  total: 120 + ((i * 37) % 900),
  date: `2026-11-${String((i % 28) + 1).padStart(2, '0')}`,
}));

const CITIES = ['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Kochi']
  .map((c) => ({ value: c.toLowerCase(), label: c, description: 'India' }));

export function App() {
  const toast = useToast();
  const [dialog, setDialog] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [sidebar, setSidebar] = useState(false);
  const [loadingBtn, setLoadingBtn] = useState(false);
  const [ctaSize, setCtaSize] = useState<'sm' | 'md' | 'lg'>('lg');
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const emailError = touched && !/^\S+@\S+\.\S+$/.test(email) ? 'Enter an email like name@company.com' : undefined;
  const [sort, setSort] = useState<SortState | null>({ key: 'id', direction: 'asc' });
  const [page, setPage] = useState(1);
  const [tableMode, setTableMode] = useState<'data' | 'loading' | 'error' | 'empty'>('data');
  const [city, setCity] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [slow, setSlow] = useState(true);
  const [topics, setTopics] = useState<string[]>(['news']);
  const [time, setTime] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>(['design', 'react']);
  const [qty, setQty] = useState<number | null>(2);
  const [query, setQuery] = useState('');
  const [teams, setTeams] = useState<string[]>(['eng']);
  const [confirmDel, setConfirmDel] = useState(false);
  const [statLoading, setStatLoading] = useState(false);
  const [dateTime, setDateTime] = useState<string | null>(null);
  const [range, setRange] = useState<{ start: string | null; end: string | null }>({ start: null, end: null });
  const [tRange, setTRange] = useState<{ start: string | null; end: string | null }>({ start: null, end: null });
  const [shift, setShift] = useState<{ start: string | null; end: string | null }>({ start: '22:00', end: '06:00' });
  const [dtRange, setDtRange] = useState<{ start: string | null; end: string | null }>({ start: null, end: null });
  const [bio, setBio] = useState('');
  const [username, setUsername] = useState('xtremisx');
  const [showBanner, setShowBanner] = useState(true);
  const [showPaidAlert, setShowPaidAlert] = useState(true);
  const [changelogOpen, setChangelogOpen] = useState(false);
  const simulatedUpdate = useRef<VersionManifest | null>(null);
  const [activeAnchor, setActiveAnchor] = useState<string>(() => {
    const hash = typeof window !== 'undefined' ? window.location.hash.replace(/^#/, '') : '';
    return ANCHOR_TO_SECTION[hash] ? hash : 'buttons';
  });
  const activeSection = ANCHOR_TO_SECTION[activeAnchor] ?? 'buttons';
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarFilter, setSidebarFilter] = useState('');
  const scrollLockUntil = useRef(0);
  const navWrapRef = useRef<HTMLDivElement>(null);
  const [futuristicSize, setFuturisticSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [futuristicLabels, setFuturisticLabels] = useState(true);
  const [futuristicStates, setFuturisticStates] = useState<Record<string, boolean>>({
    cyber: true,
    quantum: true,
    liquid: false,
    hologram: true,
    kinetic: false,
  });

  const fetchVersionManifest = useCallback(async (): Promise<VersionManifest | null> => {
    if (simulatedUpdate.current) return simulatedUpdate.current;
    const res = await fetch(`${import.meta.env.BASE_URL}version.json?t=${Date.now()}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return (await res.json()) as VersionManifest;
  }, []);

  const versionCheck = useVersionCheck({
    currentVersion: APP_VERSION,
    currentBuildId: APP_BUILD_ID,
    fetcher: fetchVersionManifest,
    onRefresh: () => {
      if (simulatedUpdate.current) {
        simulatedUpdate.current = null;
        versionCheck.dismissUpdate();
        toast.toast({ title: `Reloaded v${APP_VERSION}`, description: 'Preview simulation cleared (in production this reloads the page).', status: 'success' });
        return;
      }
      window.location.reload();
    },
  });

  const simulateDeploy = () => {
    const nextPatch = APP_VERSION.replace(/(\d+)$/, (n) => String(Number(n) + 1));
    simulatedUpdate.current = {
      version: nextPatch,
      buildId: `deploy-${Date.now().toString(36)}`,
      builtAt: new Date().toISOString(),
      summary: 'New components and subtle deploy refresh prompt ready.',
      latestRelease: {
        version: nextPatch,
        date: new Date().toISOString().slice(0, 10),
        changes: [
          { category: 'Added', text: 'Simulated remote deployment manifest detected by `useVersionCheck`.' },
          { category: 'Improved', text: 'Toast displays one-click `Refresh` and `Changes` actions.' },
        ],
      },
    };
    void versionCheck.checkNow();
  };

  useEffect(() => {
    const t = setTimeout(() => setSlow(false), 1500);
    return () => clearTimeout(t);
  }, []);

  // Measure sticky navbar height dynamically so section scroll-margin-top never clips headings.
  useEffect(() => {
    const el = navWrapRef.current;
    if (!el) return;
    const syncHeight = () => {
      document.documentElement.style.setProperty('--demo-nav-h', `${Math.ceil(el.getBoundingClientRect().height)}px`);
    };
    syncHeight();
    const ro = new ResizeObserver(syncHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Scrollspy with IntersectionObserver + bottom-of-page fallback so every section highlights reliably.
  useEffect(() => {
    const ids = Object.keys(ANCHOR_TO_SECTION);
    const targets = ids.map((id) => document.getElementById(id)).filter((n): n is HTMLElement => Boolean(n));
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < scrollLockUntil.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
        if (visible[0]?.target.id) {
          setActiveAnchor(visible[0].target.id);
        }
      },
      { rootMargin: '-16% 0px -66% 0px', threshold: 0 },
    );
    targets.forEach((el) => observer.observe(el));

    const onScroll = () => {
      if (Date.now() < scrollLockUntil.current) return;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        setActiveAnchor('blocks');
      }
    };
    const onHash = () => {
      const id = window.location.hash.replace(/^#/, '');
      if (ANCHOR_TO_SECTION[id]) setActiveAnchor(id);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', onHash);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  const handleNavClick = useCallback((href: string, event: React.MouseEvent<HTMLAnchorElement>) => {
    const id = href.replace(/^#/, '');
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    scrollLockUntil.current = Date.now() + 800;
    setActiveAnchor(id);
    setMobileNavOpen(false);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    target.focus({ preventScroll: true });
    window.history.replaceState(null, '', href);
  }, []);

  const sorted = useMemo(() => {
    const list = [...ORDERS];
    if (sort) list.sort((a, b) => String(a[sort.key as keyof Order]).localeCompare(String(b[sort.key as keyof Order]), undefined, { numeric: true }) * (sort.direction === 'asc' ? 1 : -1));
    return list;
  }, [sort]);
  const PAGE_SIZE = 5;
  const rows = tableMode === 'empty' ? [] : sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const submit = () => {
    setLoadingBtn(true);
    setTimeout(() => {
      setLoadingBtn(false);
      toast.toast({ title: 'Saved', description: 'Your changes are live.', status: 'success' });
    }, 1400);
  };

  return (
    <>
      <div className="demo-backdrop" aria-hidden="true"><span /><span /><span /></div>
      <div className="demo-content">
        <div ref={navWrapRef} style={{ position: 'sticky', top: 0, zIndex: 40 }}>
          <Navbar
            brand={(
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, letterSpacing: '-0.02em', fontSize: '1.05rem' }}>
                <Button
                  className="demo-hide-lg"
                  size="sm"
                  variant="ghost"
                  aria-label="Open components list"
                  onClick={() => setMobileNavOpen(true)}
                >
                  ☰
                </Button>
                <span>Xtremisx <span style={{ color: 'var(--xu-accent)' }}>UI</span></span>
              </span>
            )}
            links={NAV_SECTIONS.map((s) => ({
              label: s.label,
              href: `#${s.id}`,
              current: activeSection === s.id,
            }))}
            onLinkClick={(item, e) => handleNavClick(item.href, e)}
            actions={(
              <>
              <ExportButton />
              <Changelog
                currentVersion={APP_VERSION}
                currentBuildId={APP_BUILD_ID}
                markdown={changelogMd}
                storageKey="xtremisx-ui-last-seen-version"
                versionCheck={versionCheck}
                open={changelogOpen}
                onOpenChange={setChangelogOpen}
              />
              </>
            )}
          />
        </div>

        <Drawer open={mobileNavOpen} onOpenChange={setMobileNavOpen} side="left" title="Components">
          <SidebarNav
            activeId={activeAnchor}
            filter={sidebarFilter}
            onFilterChange={setSidebarFilter}
            onSelect={handleNavClick}
          />
        </Drawer>

        <div className="demo-shell">
          <aside className="demo-sidebar xu-scroll" aria-label="Component directory">
            <SidebarNav
              activeId={activeAnchor}
              filter={sidebarFilter}
              onFilterChange={setSidebarFilter}
              onSelect={handleNavClick}
            />
          </aside>

          <main className="demo-main">
            <Stack gap={10}>
              <header>
                <h1 style={{ margin: 0, fontSize: 'clamp(1.75rem, 4vw, 2.75rem)', lineHeight: 1.1, letterSpacing: '-0.03em', color: 'var(--xu-fg)' }}>
                  Xtremisx UI
                </h1>
                <p className="demo-lead" style={{ marginTop: '.75rem', fontSize: '1rem' }}>
                  Responsive, accessible React components. Light, dark and glass, in eight accents. Change the theme here and every component below updates.
                </p>
                <Card padding="sm" style={{ marginTop: '1rem' }}>
                  <ThemeControls />
                </Card>
              </header>

              <Section id="buttons" title="Buttons" active={activeSection === 'buttons'} lead="Four variants, three sizes, loading that keeps its width, icon-only, danger. Targets grow to 44px on touch screens.">
                <Stack gap={4}>
                  <ButtonLab />
                  <Stack direction="row" wrap gap={3} align="center">
                    <Button>Solid</Button>
                    <Button variant="soft">Soft</Button>
                    <Button variant="outline">Outline</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button danger>Delete</Button>
                    <Button disabled>Disabled</Button>
                  </Stack>
                  <Stack direction="row" wrap gap={3} align="center">
                    <Button size="sm">Small</Button>
                    <Button size="md">Medium</Button>
                    <Button size="lg">Large</Button>
                    <Button loading={loadingBtn} onClick={submit}>{loadingBtn ? 'Saving…' : 'Save changes'}</Button>
                    <Button iconOnly variant="soft" aria-label="Add item">＋</Button>
                  </Stack>
                  <Stack gap={2}>
                    <p style={{ margin: 0, fontSize: '.75rem' }} className="demo-lead">Per-component theme props override the page theme:</p>
                    <Stack direction="row" wrap gap={3} align="center">
                      <Button mode="dark" accent="orange">dark · orange</Button>
                      <Button mode="light" accent="green" variant="outline">light · green</Button>
                      <Button accent="black">black</Button>
                      <Button accent="red" variant="soft">red</Button>
                      <Button accent="blue" glass variant="outline">glass · blue</Button>
                    </Stack>
                  </Stack>

                  <Card id="futuristic-buttons" data-demo-anchor tabIndex={-1}>
                    <CardHeader>
                      <Stack direction={{ base: 'column', md: 'row' }} gap={3} justify="between" align="start" className="xu:md:items-center">
                        <div>
                          <Stack direction="row" gap={2} align="center">
                            <CardTitle>5 Futuristic CTA Buttons</CardTitle>
                            <Badge variant="solid">New</Badge>
                          </Stack>
                          <CardDescription>
                            Landing-page call-to-action styles. Opt in with <code className="demo-chip">shape</code>; they follow the page accent, light/dark and glass, honour reduced motion, and animate on keyboard focus too.
                          </CardDescription>
                        </div>
                        <SegmentedControl
                          aria-label="Futuristic button size"
                          size="sm"
                          value={ctaSize}
                          onValueChange={(v) => setCtaSize(v as 'sm' | 'md' | 'lg')}
                          options={[{ value: 'sm', label: 'SM' }, { value: 'md', label: 'MD' }, { value: 'lg', label: 'LG' }]}
                        />
                      </Stack>
                    </CardHeader>
                    <CardBody>
                      <Stack gap={5}>
                        <Grid columns={{ base: 1, sm: 2, lg: 3 }} gap={4}>
                          <CtaTile name="Cyber Rail" tag="Chamfered · Plasma Beam" shape="cyber">
                            <Button shape="cyber" size={ctaSize}>Get started</Button>
                          </CtaTile>
                          <CtaTile name="Quantum Orbit" tag="Orbiting Halo · Shockwave" shape="quantum">
                            <Button shape="quantum" size={ctaSize}>Book a demo</Button>
                          </CtaTile>
                          <CtaTile name="Liquid Mercury" tag="Rising Fill · Droplet Morph" shape="liquid">
                            <Button shape="liquid" size={ctaSize}>Explore solutions</Button>
                          </CtaTile>
                          <CtaTile name="Holo Prism" tag="Prism Glass · Scanline" shape="hologram">
                            <Button shape="hologram" size={ctaSize}>Watch the film</Button>
                          </CtaTile>
                          <CtaTile name="Kinetic Keycap" tag="Hard Shadow · Slab Slide" shape="kinetic">
                            <Button shape="kinetic" size={ctaSize}>Start free trial</Button>
                          </CtaTile>
                        </Grid>
                        <div>
                          <p className="demo-lead" style={{ marginBottom: 8, fontSize: '.75rem' }}>
                            States and theming: loading keeps the width, danger recolours, accents and disabled still apply.
                          </p>
                          <div className="demo-cta-stage" style={{ justifyContent: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                            <Button shape="quantum" size={ctaSize} loading>Saving</Button>
                            <Button shape="kinetic" size={ctaSize} danger>Delete account</Button>
                            <Button shape="cyber" size={ctaSize} accent="orange">Orange</Button>
                            <Button shape="hologram" size={ctaSize} accent="pink">Pink</Button>
                            <Button shape="liquid" size={ctaSize} accent="green" disabled>Disabled</Button>
                            <Button shape="kinetic" size={ctaSize} fullWidth>Full width</Button>
                          </div>
                        </div>
                      </Stack>
                    </CardBody>
                  </Card>

                  <CraftTransitions />
                </Stack>
              </Section>

              <Section id="controls" lab={<TogglesLab />} title="Toggles, switches & checkboxes" active={activeSection === 'controls'} lead="Five futuristic animated switches, classic switches, checkboxes, radio groups, toggle buttons, segmented controls, sliders, ratings and chips — organized together.">
                <Stack gap={6}>
                  <Card id="futuristic-toggles" data-demo-anchor tabIndex={-1}>
                    <CardHeader>
                      <Stack direction={{ base: 'column', md: 'row' }} gap={3} justify="between" align="start" className="xu:md:items-center">
                        <div>
                          <Stack direction="row" gap={2} align="center">
                            <CardTitle>5 Futuristic Animated Toggles</CardTitle>
                            <Badge variant="solid">New</Badge>
                          </Stack>
                          <CardDescription>
                            GPU-composited spring physics, native &lt;input role="switch"&gt; semantics, focus-visible rings, and reduced-motion fallbacks.
                          </CardDescription>
                        </div>
                        <Stack direction="row" wrap gap={2} align="center" className="xu:shrink-0">
                          <SegmentedControl
                            aria-label="Futuristic toggle size"
                            size="sm"
                            value={futuristicSize}
                            onValueChange={(v) => setFuturisticSize(v as 'sm' | 'md' | 'lg')}
                            options={[{ value: 'sm', label: 'SM' }, { value: 'md', label: 'MD' }, { value: 'lg', label: 'LG' }]}
                          />
                          <Switch
                            shape="round"
                            size="sm"
                            checked={futuristicLabels}
                            onChange={(e) => setFuturisticLabels(e.target.checked)}
                            label="Track labels"
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const anyOff = FUTURISTIC_TOGGLES.some((t) => !futuristicStates[t.shape]);
                              setFuturisticStates(Object.fromEntries(FUTURISTIC_TOGGLES.map((t) => [t.shape, anyOff])));
                            }}
                          >
                            {FUTURISTIC_TOGGLES.some((t) => !futuristicStates[t.shape]) ? 'Activate all' : 'Deactivate all'}
                          </Button>
                        </Stack>
                      </Stack>
                    </CardHeader>
                    <CardBody>
                      <Grid columns={{ base: 1, sm: 2, lg: 3 }} gap={4}>
                        {FUTURISTIC_TOGGLES.map((t) => {
                          const isOn = Boolean(futuristicStates[t.shape]);
                          return (
                            <div key={t.shape} className="demo-toggle-tile" data-on={isOn ? 'true' : undefined}>
                              <Stack direction="row" justify="between" align="start" gap={2}>
                                <div>
                                  <div style={{ fontWeight: 600, fontSize: '.9375rem', color: 'var(--xu-fg)' }}>{t.name}</div>
                                  <div style={{ fontSize: '.75rem', color: 'var(--xu-muted)', marginTop: 2 }}>{t.tag}</div>
                                </div>
                                <Badge status={isOn ? 'success' : undefined} variant={isOn ? 'soft' : 'outline'} dot>
                                  {isOn ? 'Active' : 'Idle'}
                                </Badge>
                              </Stack>
                              <Stack direction="row" justify="between" align="center" gap={3}>
                                <Switch
                                  shape={t.shape}
                                  size={futuristicSize}
                                  labels={futuristicLabels}
                                  checked={isOn}
                                  onChange={(e) => setFuturisticStates((s) => ({ ...s, [t.shape]: e.target.checked }))}
                                  aria-label={t.name}
                                />
                                <code className="demo-chip">shape="{t.shape}"</code>
                              </Stack>
                            </div>
                          );
                        })}
                      </Grid>
                    </CardBody>
                  </Card>

                  <Grid columns={{ base: 1, md: 2 }} gap={{ base: 4, md: 6 }}>
                    <Card id="classic-switches" data-demo-anchor tabIndex={-1}>
                      <CardHeader><CardTitle>Classic switches</CardTitle><CardDescription>Refined pill, slant, round and compact variants.</CardDescription></CardHeader>
                      <CardBody>
                        <Stack gap={4}>
                          <Switch label="Refined (default)" description="Clean pill with etched status notch." defaultChecked />
                          <Switch shape="slant" label="Slant" description="Angled physical track with ON / OFF." defaultChecked />
                          <Switch shape="round" label="Round" description="Classic compact pill without text." defaultChecked />
                          <Stack direction="row" wrap gap={5} align="center">
                            <Switch labels={false} aria-label="Compact switch" defaultChecked />
                            <Switch size="sm" onLabel="YES" offLabel="NO" aria-label="Yes or no" defaultChecked />
                            <Switch disabled label="Disabled" />
                          </Stack>
                        </Stack>
                      </CardBody>
                    </Card>

                    <Card id="checkboxes" data-demo-anchor tabIndex={-1}>
                      <CardHeader><CardTitle>Checkboxes & group</CardTitle><CardDescription>Single checkboxes, square shape, invalid state and select-all group.</CardDescription></CardHeader>
                      <CardBody>
                        <Stack gap={5}>
                          <Stack gap={2}>
                            <Checkbox label="Email me product updates" description="About once a month." defaultChecked />
                            <Checkbox label="Accept terms" invalid />
                            <Checkbox label="Square variant" shape="square" defaultChecked />
                          </Stack>
                          <CheckboxGroup
                            legend="Notify me about"
                            selectAll
                            value={topics}
                            onValueChange={setTopics}
                            max={3}
                            hint="Pick up to 3."
                            options={[
                              { value: 'news', label: 'Product news' },
                              { value: 'billing', label: 'Billing', description: 'Invoices and receipts' },
                              { value: 'security', label: 'Security alerts' },
                              { value: 'tips', label: 'Tips & tricks', disabled: true },
                            ]}
                          />
                        </Stack>
                      </CardBody>
                    </Card>

                    <Card id="radios" data-demo-anchor tabIndex={-1}>
                      <CardHeader><CardTitle>Radio group</CardTitle><CardDescription>Single choice with descriptions and disabled states.</CardDescription></CardHeader>
                      <CardBody>
                        <RadioGroup legend="Plan" defaultValue="pro">
                          <Radio value="free" label="Free" description="For trying things out" />
                          <Radio value="pro" label="Pro" description="For teams" />
                          <Radio value="ent" label="Enterprise" disabled />
                        </RadioGroup>
                      </CardBody>
                    </Card>

                    <Card id="toggle-buttons" data-demo-anchor tabIndex={-1}>
                      <CardHeader><CardTitle>Toggle buttons & segmented control</CardTitle><CardDescription>aria-pressed buttons, groups and sliding segmented strip.</CardDescription></CardHeader>
                      <CardBody>
                        <Stack gap={4}>
                          <Stack direction="row" wrap gap={2} align="center">
                            <Toggle aria-label="Bold"><b>B</b></Toggle>
                            <Toggle aria-label="Italic" variant="soft"><i>I</i></Toggle>
                            <Toggle defaultPressed>Favourite</Toggle>
                          </Stack>
                          <ToggleGroup type="multiple" aria-label="Text style" defaultValue={['b']}>
                            <ToggleGroupItem value="b">Bold</ToggleGroupItem><ToggleGroupItem value="i">Italic</ToggleGroupItem><ToggleGroupItem value="u">Underline</ToggleGroupItem>
                          </ToggleGroup>
                          <SegmentedControl aria-label="View" defaultValue="week" options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
                        </Stack>
                      </CardBody>
                    </Card>

                    <Card id="sliders-rating" data-demo-anchor tabIndex={-1} style={{ gridColumn: '1 / -1' }}>
                      <CardHeader><CardTitle>Sliders, rating & chips</CardTitle></CardHeader>
                      <CardBody>
                        <Grid columns={{ base: 1, md: 2 }} gap={6}>
                          <Stack gap={4}>
                            <FormField label="Volume"><Slider defaultValue={40} format={(v) => `${v}%`} /></FormField>
                            <Stack direction="row" wrap gap={2}><Chip>Static</Chip><Chip selected onSelectedChange={() => undefined}>Filter</Chip><Chip onRemove={() => undefined}>Removable</Chip></Stack>
                          </Stack>
                          <Stack gap={3}>
                            <Rating aria-label="Rate this product" defaultValue={3} />
                            <Rating aria-label="Average rating" value={4} readOnly size="sm" />
                          </Stack>
                        </Grid>
                      </CardBody>
                    </Card>
                  </Grid>
                </Stack>
              </Section>

              <Section id="forms" lab={<FormsLab />} title="Forms & inputs" active={activeSection === 'forms'} lead="Labels, hints and errors are wired with ids so screen readers read them as one unit. Validation appears on blur, not on the first keystroke.">
                <Grid columns={{ base: 1, md: 2 }} gap={{ base: 4, md: 6 }}>
                  <Card>
                    <CardHeader><CardTitle>Account</CardTitle><CardDescription>Inline validation, hints and required marks.</CardDescription></CardHeader>
                    <CardBody>
                      <Stack gap={4}>
                        <FormField label="Work email" required hint="We'll send the receipt here." error={emailError}>
                          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => setTouched(true)} placeholder="you@company.com" autoComplete="email" />
                        </FormField>
                        <FormField label="Role">
                          <Select placeholder="Choose a role" options={[{ value: 'dev', label: 'Developer' }, { value: 'des', label: 'Designer' }, { value: 'pm', label: 'Product manager' }]} />
                        </FormField>
                        <FormField label="Notes" hint="Optional">
                          <Textarea placeholder="Anything we should know?" />
                        </FormField>
                      </Stack>
                    </CardBody>
                    <CardFooter><Button onClick={() => setTouched(true)}>Continue</Button><Button variant="ghost">Cancel</Button></CardFooter>
                  </Card>

                  <Card id="text-inputs-card" data-demo-anchor tabIndex={-1}>
                    <CardHeader><CardTitle>Text inputs</CardTitle></CardHeader>
                    <CardBody>
                      <Stack gap={4}>
                        <FormField label="Password"><PasswordInput placeholder="At least 8 characters" /></FormField>
                        <FormField label="Search"><SearchInput value={query} onValueChange={setQuery} debounceMs={300} /></FormField>
                        <FormField label="Quantity" hint="1 to 10. Arrow keys step, Shift+arrow steps by 10."><NumberInput value={qty} onValueChange={setQty} min={1} max={10} /></FormField>
                        <FormField label="Tags" hint="Enter or comma adds. Backspace removes.">
                          <TagsInput value={tags} onValueChange={setTags} max={5} validate={(t) => (t.length > 16 ? 'Keep tags under 16 characters.' : undefined)} />
                        </FormField>
                        <FormField label="Phone"><PhoneInput /></FormField>
                        <FormField label="Consultation fee"><CurrencyInput defaultValue={750} /></FormField>
                      </Stack>
                    </CardBody>
                  </Card>

                  <Card id="combobox-card" data-demo-anchor tabIndex={-1}>
                    <CardHeader><CardTitle>Combobox & multi-select</CardTitle><CardDescription>Type to filter. ↑ ↓ Enter Esc work.</CardDescription></CardHeader>
                    <CardBody>
                      <Stack gap={4}>
                        <FormField label="City"><Combobox options={CITIES} value={city} onValueChange={setCity} placeholder="Search cities…" /></FormField>
                        <p className="demo-lead" style={{ margin: 0 }}>Selected: <span className="demo-chip">{city ?? 'none'}</span></p>
                        <FormField label="Teams"><MultiSelect searchable selectAll value={teams} onValueChange={setTeams} options={[{ value: 'eng', label: 'Engineering' }, { value: 'des', label: 'Design' }, { value: 'pm', label: 'Product' }, { value: 'ops', label: 'Operations' }, { value: 'fin', label: 'Finance' }]} /></FormField>
                      </Stack>
                    </CardBody>
                  </Card>

                  <Card id="otp-upload-card" data-demo-anchor tabIndex={-1}>
                    <CardHeader><CardTitle>One-time code & file upload</CardTitle><CardDescription>Paste a full code or type; drag and drop files.</CardDescription></CardHeader>
                    <CardBody>
                      <Stack gap={5}>
                        <FormField label="Verification code"><OtpInput onComplete={(c) => toast.toast({ title: `Code ${c} entered`, status: 'success' })} /></FormField>
                        <FormField label="Attachments"><FileUpload multiple accept="image/*,.pdf" maxSize={5 * 1024 * 1024} hint="PNG, JPG or PDF up to 5 MB" /></FormField>
                      </Stack>
                    </CardBody>
                  </Card>
                </Grid>
              </Section>

              <Section id="fields" lab={<FieldsLab />} title="Field states" active={activeSection === 'fields'} lead="Every field shows its error, success and hint the same way: coloured border, status icon and a message tied to the input for screen readers.">
                <Grid columns={{ base: 1, md: 2 }} gap={{ base: 4, md: 6 }}>
                  <Card>
                    <CardBody>
                      <Stack gap={4}>
                        <FormField label="Username" success="Username is available">
                          <Input value={username} onChange={(e) => setUsername(e.target.value)} />
                        </FormField>
                        <FormField label="Password" error="Use at least 8 characters, with a number." required>
                          <Input type="password" defaultValue="abc" />
                        </FormField>
                        <FormField label="Bio" hint="Shown on your public profile." counter={{ current: bio.length, max: 120 }}>
                          <Textarea value={bio} onChange={(e) => setBio(e.target.value.slice(0, 120))} placeholder="Tell people about yourself" />
                        </FormField>
                      </Stack>
                    </CardBody>
                  </Card>
                  <Card>
                    <CardBody>
                      <Stack gap={4}>
                        <FormField label="Country" error="Choose a country to continue.">
                          <Select placeholder="Choose a country" options={['India', 'United States', 'United Kingdom', 'Australia', 'Canada', 'Germany', 'France', 'Japan', 'Singapore', 'Brazil', 'South Africa', 'Sweden'].map((c) => ({ value: c.toLowerCase().replace(/\s+/g, '-'), label: c }))} />
                        </FormField>
                        <FormField label="Disabled field" disabled hint="You can't edit this right now.">
                          <Input defaultValue="read only value" />
                        </FormField>
                        <CheckboxGroup legend="Required agreements" error="Accept at least one to continue." options={[{ value: 'a', label: 'Terms of service' }, { value: 'b', label: 'Privacy policy' }]} />
                      </Stack>
                    </CardBody>
                  </Card>
                </Grid>
              </Section>

              <Section id="datetime" lab={<DatesLab />} title="Date & time" active={activeSection === 'datetime'} lead="Date, time, date-time, date range and date-time range. Popover on tablets and desktops, bottom sheet on phones. Arrow keys, Home/End and PageUp/PageDown work in the calendar.">
                <Grid columns={{ base: 1, md: 2, lg: 3 }} gap={{ base: 4, md: 6 }}>
                  <Card>
                    <CardHeader><CardTitle>Date picker</CardTitle><CardDescription>Popover on desktop, bottom sheet on phones.</CardDescription></CardHeader>
                    <CardBody>
                      <FormField label="Delivery date" hint="Today or later, no Sundays, within 60 days." error={dateError ?? undefined}><DatePicker value={date} onValueChange={setDate} onValidityChange={setDateError} disablePast disabledWeekdays={[0]} max="2027-01-31" clearable /></FormField>
                      <p className="demo-lead" style={{ marginTop: 8 }}>Value: <span className="demo-chip">{date ?? 'null'}</span></p>
                    </CardBody>
                  </Card>
                  <Card>
                    <CardHeader><CardTitle>Time</CardTitle></CardHeader>
                    <CardBody>
                      <FormField label="Pickup time" hint="Open 09:00–18:00, closed 13:00–14:00."><TimePicker value={time} onValueChange={setTime} minTime="09:00" maxTime="18:00" disabledTimes={(t) => t >= '13:00' && t < '14:00'} clearable /></FormField>
                      <p className="demo-lead" style={{ marginTop: 8 }}>Value: <span className="demo-chip">{time ?? 'null'}</span></p>
                    </CardBody>
                  </Card>
                  <Card>
                    <CardHeader><CardTitle>Date & time</CardTitle></CardHeader>
                    <CardBody>
                      <FormField label="Appointment" success={dateTime ? 'Slot reserved for 10 minutes' : undefined}><DateTimePicker value={dateTime} onValueChange={setDateTime} disablePast clearable /></FormField>
                      <p className="demo-lead" style={{ marginTop: 8 }}>Value: <span className="demo-chip">{dateTime ?? 'null'}</span></p>
                    </CardBody>
                  </Card>
                  <Card>
                    <CardHeader><CardTitle>Date range</CardTitle></CardHeader>
                    <CardBody>
                      <FormField label="Report period" hint="2 to 14 days, up to today."><DateRangePicker value={range} onValueChange={setRange} presets disableFuture minDays={2} maxDays={14} /></FormField>
                      <p className="demo-lead" style={{ marginTop: 8 }}>Value: <span className="demo-chip">{range.start ? `${range.start} → ${range.end ?? '…'}` : 'null'}</span></p>
                    </CardBody>
                  </Card>
                  <Card>
                    <CardHeader><CardTitle>Time range</CardTitle><CardDescription>Two clocks, or type “9am - 5pm”.</CardDescription></CardHeader>
                    <CardBody>
                      <Stack gap={4}>
                        <FormField label="Clinic hours" hint="At least 30 minutes. The end can't be before the start." error={tRange.start && !tRange.end ? 'Pick an end time.' : undefined}><TimeRangePicker value={tRange} onValueChange={setTRange} minuteStep={5} minDuration={30} clearable /></FormField>
                        <FormField label="Night shift" hint="Overnight allowed: ends the next day."><TimeRangePicker value={shift} onValueChange={setShift} allowOvernight hour12={false} /></FormField>
                      </Stack>
                      <p className="demo-lead" style={{ marginTop: 8 }}>Value: <span className="demo-chip">{tRange.start ? `${tRange.start} → ${tRange.end ?? '…'}` : 'null'}</span></p>
                    </CardBody>
                  </Card>
                  <Card>
                    <CardHeader><CardTitle>Date-time range</CardTitle></CardHeader>
                    <CardBody>
                      <FormField label="Booking window" error={dtRange.start && !dtRange.end ? 'Pick an end date and time.' : undefined}><DateTimeRangePicker value={dtRange} onValueChange={setDtRange} min="2026-12-02T08:00" maxDays={7} /></FormField>
                      <p className="demo-lead" style={{ marginTop: 8 }}>Value: <span className="demo-chip">{dtRange.start ? `${dtRange.start} → ${dtRange.end ?? '…'}` : 'null'}</span></p>
                    </CardBody>
                  </Card>
                </Grid>
              </Section>

              <Section id="feedback" lab={<FeedbackLab />} title="Feedback & overlays" active={activeSection === 'feedback'} lead="Banners, alerts, toasts, dialogs, drawers, menus, spinners, progress and steppers.">
                <Stack gap={5}>
                  {showBanner && (
                    <Banner status="warning" title="Read-only window" action={<Button size="sm" variant="outline" onClick={() => toast.toast({ title: 'Billing window: Sunday 02:00–03:00 IST', status: 'info' })}>Details</Button>} onDismiss={() => setShowBanner(false)}>Billing maintenance runs Sunday 02:00–03:00 IST.</Banner>
                  )}
                  <Alert status="info" title="Heads up">Scheduled maintenance on Sunday at 02:00 IST.</Alert>
                  {showPaidAlert && (
                    <Alert status="success" title="Payment received" onDismiss={() => setShowPaidAlert(false)}>Receipt sent to your email.</Alert>
                  )}
                  <Alert status="warning" title="Storage almost full">You have used 92% of your plan.</Alert>
                  <Alert status="danger" title="Couldn't save your changes" action={<><Button size="sm" danger>Try again</Button><Button size="sm" variant="ghost">Contact support</Button></>}>
                    We lost the connection. Your edits are kept on this device. Reference: ERR-4821.
                  </Alert>
                  <Stack direction="row" wrap gap={3}>
                    <Button variant="outline" onClick={() => toast.toast({ title: 'Item archived', status: 'info', action: { label: 'Undo', onClick: () => toast.toast({ title: 'Restored', status: 'success' }) } })}>Toast with Undo</Button>
                    <Button variant="outline" danger onClick={() => toast.toast({ title: "Couldn't upload", description: 'File is larger than 10 MB.', status: 'danger' })}>Error toast</Button>
                    <Button onClick={() => setDialog(true)}>Open dialog</Button>
                    <Button variant="soft" onClick={() => setConfirm(true)}>Delete confirmation</Button>
                    <Button variant="ghost" onClick={() => setDrawer(true)}>Open drawer</Button>
                    <Button variant="outline" onClick={() => setChangelogOpen(true)}>Changelog</Button>
                    <Button variant="soft" onClick={simulateDeploy}>Simulate new deploy</Button>
                  </Stack>

                  <Grid id="menus-progress-card" data-demo-anchor tabIndex={-1} columns={{ base: 1, md: 2 }} gap={{ base: 4, md: 6 }}>
                    <Card>
                      <CardHeader><CardTitle>Progress & stepper</CardTitle></CardHeader>
                      <CardBody>
                        <Stack gap={5}>
                          <Progress label="Uploading report.pdf" value={64} showValue />
                          <Progress label="Syncing…" size="sm" />
                          <Progress label="Storage" value={92} status="warning" showValue />
                          <Stepper current={1} steps={[{ label: 'Account', description: 'Your details' }, { label: 'Plan', description: 'Pick a tier' }, { label: 'Pay' }]} />
                        </Stack>
                      </CardBody>
                    </Card>
                    <Card>
                      <CardHeader><CardTitle>Menus, popovers & spinners</CardTitle></CardHeader>
                      <CardBody>
                        <Stack gap={5}>
                          <Stack direction="row" wrap gap={3}>
                            <DropdownMenu label="Row actions" trigger={<Button variant="outline">Actions ▾</Button>} items={[{ label: 'Edit', onSelect: () => toast.toast({ title: 'Edit' }), shortcut: 'E' }, { label: 'Duplicate', onSelect: () => undefined }, { type: 'separator' }, { label: 'Delete', danger: true, onSelect: () => toast.toast({ title: 'Deleted', status: 'danger' }) }]} />
                            <Popover label="Share" trigger={<Button variant="soft">Share</Button>}><Stack gap={2}><strong>Share link</strong><Input readOnly value="https://xtremisx.dev/s/abc" /></Stack></Popover>
                          </Stack>
                          <Divider>loaders</Divider>
                          <Stack direction="row" wrap gap={5} align="center">
                            <Spinner size="sm" /><Spinner /><Spinner size="lg" label="Loading orders" />
                            <Spinner variant="comet" size="lg" /><Spinner variant="pulse" size="lg" /><Spinner variant="dots" size="lg" /><Spinner variant="orbit" size="lg" />
                          </Stack>
                        </Stack>
                      </CardBody>
                    </Card>
                  </Grid>

                  <Card id="loading-loops" data-demo-anchor tabIndex={-1}>
                    <CardHeader>
                      <Stack direction="row" gap={2} align="center"><CardTitle>16 loading loops</CardTitle><Badge variant="solid">New</Badge></Stack>
                      <CardDescription>
                        One <code className="demo-chip">Loader</code> with a <code className="demo-chip">variant</code> prop. They paint in the accent, follow light, dark and glass,
                        and hold a still frame under reduced motion. <code className="demo-chip">count</code> shows real progress from <code className="demo-chip">value</code>.
                      </CardDescription>
                    </CardHeader>
                    <CardBody>
                      <Stack gap={5}>
                        <div className="demo-loop-grid">
                          {LOADER_VARIANTS.map((v, i) => (
                            <div key={v} className="demo-loop-tile">
                              <span className="demo-loop-num">{String(i + 1).padStart(2, '0')}</span>
                              <div className="demo-loop-stage">
                                {v === 'count' ? <Loader variant="count" value={86} label="Upload progress" /> : <Loader variant={v} label={`${LOOP_NAMES[v]} loader`} />}
                              </div>
                              <span className="demo-spinner-name">{LOOP_NAMES[v]}</span>
                              <code className="demo-chip">{v}</code>
                            </div>
                          ))}
                        </div>
                        <Divider>sizes and theme props</Divider>
                        <Stack direction="row" wrap gap={5} align="center">
                          <Loader variant="rings" size="sm" />
                          <Loader variant="atom" />
                          <Loader variant="bloom" size="lg" label="Loading your dashboard" />
                          <Loader variant="tiles" accent="orange" />
                          <Loader variant="glide" accent="teal" />
                          <Loader variant="count" value={42} size="lg" label="Export progress" />
                        </Stack>
                      </Stack>
                    </CardBody>
                  </Card>
                </Stack>
                <Dialog open={dialog} onOpenChange={setDialog} title="Invite a teammate" description="They'll get an email with a link to join." footer={<><Button variant="ghost" onClick={() => setDialog(false)}>Cancel</Button><Button onClick={() => { setDialog(false); toast.toast({ title: 'Invite sent', status: 'success' }); }}>Send invite</Button></>}>
                  <FormField label="Email"><Input type="email" placeholder="teammate@company.com" /></FormField>
                </Dialog>
                <Dialog size="sm" open={confirm} onOpenChange={setConfirm} title="Delete “Q3 report.pdf”?" description="24 MB · This can't be undone." footer={<><Button variant="ghost" onClick={() => setConfirm(false)}>Keep file</Button><Button danger onClick={() => { setConfirm(false); toast.toast({ title: 'Deleted Q3 report.pdf', status: 'info' }); }}>Delete file</Button></>} />
                <Drawer open={drawer} onOpenChange={setDrawer} title="Filters" footer={<><Button variant="ghost" onClick={() => setDrawer(false)}>Reset</Button><Button onClick={() => setDrawer(false)}>Apply</Button></>}>
                  <Stack gap={4}><Checkbox label="In stock" defaultChecked /><Checkbox label="On sale" /><Switch label="Free delivery" /></Stack>
                </Drawer>
              </Section>

              <Section id="display" lab={<DisplayLab />} title="Display & utilities" active={activeSection === 'display'} lead="Cards, badges, avatars, tabs, accordion, typography, stats, timeline, images, progress rings, copy, confirm, collapsible and scroll areas.">
                <Stack gap={6}>
                  <Grid columns={{ base: 1, sm: 2, lg: 3 }} gap={4}>
                    <Card interactive tabIndex={0}>
                      <CardHeader><CardTitle>Interactive card</CardTitle><CardDescription>Lifts on hover, keyboard focusable.</CardDescription></CardHeader>
                      <CardBody><Stack direction="row" wrap gap={2}><Badge>Default</Badge><Badge variant="solid">Solid</Badge><Badge variant="outline">Outline</Badge><Badge status="success" dot>Paid</Badge><Badge status="warning" dot>Pending</Badge><Badge status="danger" dot>Failed</Badge></Stack></CardBody>
                    </Card>
                    <Card variant="accent">
                      <CardHeader><CardTitle>Accent card</CardTitle><CardDescription>Tinted with the current accent.</CardDescription></CardHeader>
                      <CardBody>
                        <Stack gap={3}>
                          <Stack direction="row" gap={3} align="center"><Avatar name="Aarav Mehta" status="online" /><Avatar name="Diya Shah" status="away" /><Avatar name="Kabir Rao" src="/missing.png" status="busy" size="lg" /><Avatar name="Zoe" size="sm" /></Stack>
                          <AvatarGroup label="Care team" max={4} size="sm" items={[{ name: 'Aarav Mehta' }, { name: 'Diya Shah' }, { name: 'Kabir Rao' }, { name: 'Meera Iyer' }, { name: 'Rohan Das' }, { name: 'Sana Khan' }]} />
                        </Stack>
                      </CardBody>
                    </Card>
                    <Card variant="outlined" mode="dark">
                      <CardHeader><CardTitle>Always dark</CardTitle><CardDescription>mode="dark" on a single component.</CardDescription></CardHeader>
                      <CardBody><Tooltip content="Supplementary hint only"><Button size="sm" variant="soft">Hover or focus me</Button></Tooltip></CardBody>
                    </Card>
                  </Grid>

                  <Grid columns={{ base: 1, lg: 2 }} gap={4}>
                    <Card>
                      <Tabs defaultValue="overview">
                        <TabList aria-label="Project sections"><Tab value="overview">Overview</Tab><Tab value="activity">Activity</Tab><Tab value="settings">Settings</Tab><Tab value="billing" disabled>Billing</Tab></TabList>
                        <TabPanel value="overview">Arrow keys move between tabs; the list scrolls sideways on narrow screens.</TabPanel>
                        <TabPanel value="activity">No activity in the last 7 days.</TabPanel>
                        <TabPanel value="settings">Settings live here.</TabPanel>
                      </Tabs>
                    </Card>
                    <Card>
                      <CardHeader><CardTitle>Typography</CardTitle></CardHeader>
                      <CardBody>
                        <Stack gap={2}>
                          <Heading level={2} size="lg">A heading that stays readable</Heading>
                          <Text tone="muted" measure>Body text keeps a comfortable line length. Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> to search, or run <Code>npm i xtremisx-ui</Code>.</Text>
                          <Text><Link href="#display">Internal link</Link> · <Link href="https://example.com" external>External link</Link></Text>
                          <Text size="sm" tone="danger" clamp={1}>A long danger message that is clamped to one line so it never breaks the layout of a narrow card or a table cell.</Text>
                        </Stack>
                      </CardBody>
                    </Card>
                  </Grid>

                  <Grid id="stats-timeline-card" data-demo-anchor tabIndex={-1} columns={{ base: 1, sm: 2, lg: 4 }} gap={4}>
                    <StatCard label="Revenue" value="₹4.82L" delta={{ value: '12.4%', direction: 'up', label: 'vs last month' }} trend={[4, 6, 5, 8, 7, 10, 12]} updated="Updated 2 min ago" />
                    <StatCard label="Churn" value="2.1%" delta={{ value: '0.4%', direction: 'up', good: false, label: 'vs last month' }} trend={[3, 3, 4, 4, 5, 5, 6]} />
                    <StatCard label="Active users" value="1,284" delta={{ value: 'No change', direction: 'flat' }} loading={statLoading} />
                    <StatCard label="Uptime" value="—" error="Couldn’t load uptime." onRetry={() => { setStatLoading(true); setTimeout(() => setStatLoading(false), 1500); }} />
                  </Grid>

                  <Grid columns={{ base: 1, md: 2 }} gap={{ base: 4, md: 6 }}>
                    <Card>
                      <CardHeader><CardTitle>Timeline</CardTitle></CardHeader>
                      <CardBody>
                        <Timeline items={[
                          { id: '1', title: 'Order placed', description: 'We received your order.', time: 'Mon 10:12', status: 'done' },
                          { id: '2', title: 'Payment confirmed', time: 'Mon 10:14', status: 'done' },
                          { id: '3', title: 'Packing', description: 'Your items are being packed.', time: 'Now', status: 'current' },
                          { id: '4', title: 'Courier pickup', status: 'upcoming' },
                        ]} />
                      </CardBody>
                    </Card>
                    <Card>
                      <CardHeader><CardTitle>Images & progress</CardTitle></CardHeader>
                      <CardBody>
                        <Stack gap={4}>
                          <Grid columns={2} gap={3}>
                            <Image alt="Gradient sample" ratio="4/3" src="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 30'%3E%3Cdefs%3E%3ClinearGradient id='g'%3E%3Cstop offset='0' stop-color='%237c3aed'/%3E%3Cstop offset='1' stop-color='%2306b6d4'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='40' height='30' fill='url(%23g)'/%3E%3C/svg%3E" />
                            <Image alt="Broken image sample" ratio="4/3" src="https://invalid.example/missing.png" />
                          </Grid>
                          <Stack direction="row" wrap gap={5} align="center">
                            <CircularProgress label="Storage used" value={72} center size="lg" />
                            <CircularProgress label="Tasks" value={3} max={5} center="3/5" size="lg" status="success" />
                            <CircularProgress label="Disk almost full" value={94} center status="danger" />
                            <CircularProgress label="Syncing" size="md" />
                          </Stack>
                        </Stack>
                      </CardBody>
                    </Card>
                  </Grid>

                  <Grid columns={{ base: 1, md: 2 }} gap={{ base: 4, md: 6 }}>
                    <Card>
                      <CardHeader><CardTitle>Copy, confirm & collapse</CardTitle></CardHeader>
                      <CardBody>
                        <Stack gap={4}>
                          <Stack direction="row" wrap gap={2} align="center" className="xu:shrink-0">
                            <Code>sk_live_4eC39HqLyjWDarjtT1zdp7dc</Code>
                            <CopyButton value="sk_live_4eC39HqLyjWDarjtT1zdp7dc" size="sm" aria-label="Copy API key" />
                            <CopyButton value="https://xtremisx.dev/invite/abc" size="sm" variant="outline">Copy link</CopyButton>
                          </Stack>
                          <div><Button danger variant="outline" onClick={() => setConfirmDel(true)}>Delete project…</Button></div>
                          <Collapsible trigger="Show advanced options"><Text tone="muted" size="sm">Hidden content is inert, so keyboard users can’t tab into it while it is closed.</Text></Collapsible>
                        </Stack>
                      </CardBody>
                    </Card>
                    <Card id="scrollbars" data-demo-anchor tabIndex={-1} style={{ gridColumn: '1 / -1' }}>
                      <CardHeader>
                        <Stack direction="row" gap={2} align="center">
                          <CardTitle>Scrollbars: 3 styles, vertical and horizontal</CardTitle>
                          <Badge variant="solid">New</Badge>
                        </Stack>
                        <CardDescription>
                          <code className="demo-chip">ScrollArea</code> keeps native scrolling (wheel, touch, keyboard, screen readers) and restyles the bar with <code className="demo-chip">scrollbar</code>. Each area is keyboard focusable and fades its edges while there is more to see.
                        </CardDescription>
                      </CardHeader>
                      <CardBody>
                        <Grid columns={{ base: 1, md: 3 }} gap={5}>
                          {([
                            { kind: 'thin', name: 'Thin', note: 'Slim accent-tinted bar. The default.' },
                            { kind: 'rail', name: 'Rail', note: 'Wide track with a rounded thumb. Easiest to grab, always visible.' },
                            { kind: 'overlay', name: 'Overlay', note: 'Hidden until you hover, focus or scroll. Least noise.' },
                          ] as const).map(({ kind, name, note }) => (
                            <Stack key={kind} gap={3}>
                              <div>
                                <div style={{ fontWeight: 600, fontSize: '.9375rem' }}>{name} <code className="demo-chip">scrollbar="{kind}"</code></div>
                                <div className="demo-lead" style={{ fontSize: '.75rem', marginTop: 2 }}>{note}</div>
                              </div>
                              <ScrollArea aria-label={`${name} scrollbar, vertical`} scrollbar={kind} maxHeight="9rem">
                                <Stack gap={2} style={{ paddingRight: 8 }}>
                                  {Array.from({ length: 14 }, (_, i) => <Text key={i} size="sm" tone={i % 3 ? 'default' : 'muted'}>v0.{14 - i} · Improvements and fixes number {i + 1}.</Text>)}
                                </Stack>
                              </ScrollArea>
                              <ScrollArea aria-label={`${name} scrollbar, horizontal`} scrollbar={kind} horizontal>
                                <div style={{ display: 'flex', gap: 8, width: 'max-content', paddingBottom: 10 }}>
                                  {Array.from({ length: 12 }, (_, i) => <Badge key={i} variant={i % 2 ? 'soft' : 'outline'}>Item {i + 1}</Badge>)}
                                </div>
                              </ScrollArea>
                            </Stack>
                          ))}
                        </Grid>
                      </CardBody>
                    </Card>
                  </Grid>

                  <Accordion defaultValue={['a']} items={[{ value: 'a', title: 'Is it accessible?', content: 'Yes. Native elements first, ARIA where needed, 44px touch targets and reduced-motion support.' }, { value: 'b', title: 'Can I use it in other projects?', content: 'Import from the deployed remote URL or install the npm package.' }, { value: 'c', title: 'Does it support glass?', content: 'Set glass on the ThemeProvider or on any single component.' }]} />
                </Stack>
                <ConfirmDialog
                  open={confirmDel}
                  onOpenChange={setConfirmDel}
                  danger
                  title="Delete “Atlas”?"
                  description="This permanently deletes the project and its 24 files. This can’t be undone."
                  confirmLabel="Delete project"
                  onConfirm={() => new Promise<void>((resolve) => setTimeout(resolve, 1200))}
                />
              </Section>

              <Section id="data" lab={<DataLab />} title="Data & states" active={activeSection === 'data'} lead="Table with sorting, skeleton loading, error and empty states. Rows become cards below 640px. Resize the window to see it.">
                <Stack gap={4}>
                  <Stack direction="row" wrap gap={2}>
                    {(['data', 'loading', 'error', 'empty'] as const).map((m) => (
                      <Button key={m} size="sm" variant={tableMode === m ? 'solid' : 'outline'} onClick={() => setTableMode(m)}>{m}</Button>
                    ))}
                  </Stack>
                  <Table<Order>
                    caption="Recent orders"
                    rowKey={(r) => r.id}
                    rows={rows}
                    loading={tableMode === 'loading'}
                    error={tableMode === 'error' ? 'The orders service did not respond. Your data is safe.' : undefined}
                    onRetry={() => setTableMode('data')}
                    empty={<EmptyState kind="no-results" title="No orders match" description="Try a different date range or clear your filters." action={<Button onClick={() => setTableMode('data')}>Clear filters</Button>} />}
                    sort={sort}
                    onSortChange={setSort}
                    columns={[
                      { key: 'id', header: 'Order', sortable: true },
                      { key: 'customer', header: 'Customer', sortable: true },
                      { key: 'status', header: 'Status', render: (r) => <Badge dot status={r.status === 'Paid' ? 'success' : r.status === 'Pending' ? 'warning' : 'danger'}>{r.status}</Badge> },
                      { key: 'date', header: 'Date', hideBelow: 'md', sortable: true },
                      { key: 'total', header: 'Total', align: 'right', sortable: true, render: (r) => `₹${r.total.toLocaleString('en-IN')}` },
                    ]}
                  />
                  {tableMode === 'data' && <Pagination page={page} pageCount={Math.ceil(ORDERS.length / PAGE_SIZE)} onPageChange={setPage} />}
                </Stack>
                <Grid columns={{ base: 1, md: 2 }} gap={4} style={{ marginTop: '1.5rem' }}>
                  <Card>
                    <CardHeader><CardTitle>Skeleton</CardTitle><CardDescription>Appears after 300 ms; still when motion is reduced.</CardDescription></CardHeader>
                    {slow ? (
                      <Stack direction="row" gap={3}><Skeleton shape="circle" height="3rem" delay={0} /><div style={{ flex: 1 }}><SkeletonText lines={3} delay={0} /></div></Stack>
                    ) : (
                      <Stack direction="row" gap={3}><Avatar name="Meera Iyer" size="lg" /><p style={{ margin: 0, fontSize: '.875rem', color: 'var(--xu-fg)' }}>Loaded content swaps in without moving anything around it.</p></Stack>
                    )}
                    <CardFooter><Button size="sm" variant="outline" onClick={() => { setSlow(true); setTimeout(() => setSlow(false), 1800); }}>Reload</Button></CardFooter>
                  </Card>
                  <Card padding="none">
                    <EmptyState title="No projects yet" description="Projects you create will show up here." action={<Button>Create project</Button>} secondaryAction={<Button variant="ghost">Import</Button>} />
                  </Card>
                </Grid>
                <Grid columns={{ base: 1, sm: 3 }} gap={4} style={{ marginTop: '1rem' }}>
                  <Card padding="none"><EmptyState compact kind="offline" title="You're offline" description="Showing saved data." /></Card>
                  <Card padding="none"><EmptyState compact kind="denied" title="No access" description="Ask an admin for access." action={<Button size="sm" variant="soft">Request access</Button>} /></Card>
                  <Card padding="none"><EmptyState compact kind="error" title="Something broke" description="Try again in a moment." action={<Button size="sm">Retry</Button>} /></Card>
                </Grid>
              </Section>

              <Section id="navigation" lab={<NavigationLab />} title="Navigation" active={activeSection === 'navigation'} lead="Breadcrumb collapses to a single back link on phones. The sidebar is a column from 1024px and a drawer below.">
                <Stack gap={5}>
                  <Breadcrumb items={[{ label: 'Home', href: '#' }, { label: 'Projects', href: '#' }, { label: 'Xtremisx', href: '#' }, { label: 'Settings' }]} />
                  <Card padding="none" style={{ overflow: 'hidden' }}>
                    <Stack direction="row" gap={0}>
                      <Sidebar
                        open={sidebar}
                        onOpenChange={setSidebar}
                        title="App menu"
                        collapsible
                        header={<strong style={{ color: 'var(--xu-fg)' }}>Workspace</strong>}
                        groups={[
                          { title: 'Main', items: [{ label: 'Dashboard', href: '#navigation', current: true, icon: '▦' }, { label: 'Inbox', href: '#navigation', icon: '✉', badge: '4' }, { label: 'Projects', href: '#navigation', icon: '◧' }, { label: 'Pharmacy', href: '#navigation', icon: '✚', soon: true }] },
                          { title: 'Account', collapsible: true, items: [{ label: 'Billing', href: '#navigation', icon: '₹' }, { label: 'Settings', href: '#navigation', icon: '⚙' }, { label: 'Audit log', href: '#navigation', icon: '☰', disabled: true }] },
                        ]}
                      />
                      <div style={{ padding: '1.25rem', flex: 1, minHeight: 220, color: 'var(--xu-fg)' }}>
                        <Button className="demo-hide-lg" variant="outline" size="sm" onClick={() => setSidebar(true)} aria-haspopup="dialog">Open menu</Button>
                        <p className="demo-lead" style={{ marginTop: 12 }}>Page content. On wide screens the menu sits in the left column.</p>
                      </div>
                    </Stack>
                  </Card>

                  <Card id="liquid-glass-nav" data-demo-anchor tabIndex={-1}>
                    <CardHeader>
                      <Stack direction="row" gap={2} align="center"><CardTitle>Liquid glass · 6 navigation bars</CardTitle><Badge variant="solid">New</Badge></Stack>
                      <CardDescription>
                        Opt in with <code className="demo-chip">glass="liquid"</code> on any component or on <code className="demo-chip">ThemeProvider</code>; plain <code className="demo-chip">glass</code> is unchanged.
                        <code className="demo-chip">BottomNav</code> picks how the active indicator moves with <code className="demo-chip">transition</code>. Tab in, then use the arrow keys.
                      </CardDescription>
                    </CardHeader>
                    <CardBody>
                      <div className="demo-liquid-stage">
                        <div className="demo-liquid-grid">
                          {BOTTOM_NAV_TRANSITIONS.map((t, i) => (
                            <div key={t} className="demo-liquid-tile">
                              <span className="demo-liquid-name"><strong>{String(i + 1).padStart(2, '0')} {NAV_TRANSITIONS[t].name}</strong> {NAV_TRANSITIONS[t].note}</span>
                              <BottomNav glass="liquid" mode="dark" transition={t} items={NAV_ITEMS} defaultValue="home" label={`${NAV_TRANSITIONS[t].name} navigation example`} />
                            </div>
                          ))}
                        </div>
                        <div className="demo-liquid-grid">
                          <Card glass mode="dark"><CardHeader><CardTitle>glass</CardTitle><CardDescription>The frosted glass you already have.</CardDescription></CardHeader></Card>
                          <Card glass="liquid" mode="dark"><CardHeader><CardTitle>glass="liquid"</CardTitle><CardDescription>Clearer, with a brighter rim and deeper blur.</CardDescription></CardHeader></Card>
                          <BottomNav glass="liquid" mode="light" transition="lift" showLabels items={NAV_ITEMS} defaultValue="apps" label="Navigation with labels example" />
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                </Stack>
              </Section>

              <Section id="blocks" lab={<BlocksLab />} title="Page & form blocks" active={activeSection === 'blocks'} lead="The pieces every screen is built from: page header, list page with filters and states, command palette, choice cards, repeatable rows, section cards, form drawer, async combobox, photo capture, change list and summary card.">
                <BlocksDemo />
              </Section>
            </Stack>
          </main>
        </div>
      </div>
    </>
  );
}
