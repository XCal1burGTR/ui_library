import { useState, type ReactElement } from 'react';
import {
  Alert, Avatar, Badge, Banner, Breadcrumb, Button, Card, CardBody, CardDescription, CardHeader, CardTitle, Checkbox, ChipChoice, ChoiceCards, CircularProgress,
  DatePicker, DateRangePicker, DateTimePicker, DateTimeRangePicker, DescriptionList, EmptyState, FormField, Input, Pagination, Progress, Radio, RadioGroup,
  ScrollArea, SegmentedControl, Select, Skeleton, SkeletonText, Spinner, Stack, Switch, Tab, TabList, TabPanel, Tabs, Text, Textarea, TimePicker, TimeRangePicker, Toggle, useToast,
  type SpinnerVariant, type SwitchShape,
} from '../src';
import { attr, jsx, Lab, type Opt } from './Lab';

const o = (...values: string[]): Opt[] => values.map((v) => ({ value: v, label: v.charAt(0).toUpperCase() + v.slice(1).replace(/-/g, ' ') }));
const SIZES3 = o('sm', 'md', 'lg');
const STATES = o('default', 'invalid', 'success', 'disabled');
const STATUS4 = o('info', 'success', 'warning', 'danger');
const COUNTRIES = ['India', 'United States', 'United Kingdom', 'Germany', 'Japan'].map((c) => ({ value: c.toLowerCase().replace(/\s+/g, '-'), label: c }));

/* ------------------------------------------------------------------------------------------------ Toggles & selection */
export function TogglesLab() {
  return (
    <Lab
      id="toggles-lab"
      title="Toggles lab: pick a control, then its style"
      description="Choose the control first. The style, size and options that apply to it appear next, and the preview and the JSX update together."
      initial={{ kind: 'switch', style: 'cyber', size: 'md', labels: true, checked: true }}
      backdrop
      controls={[
        { key: 'kind', label: 'Control', type: 'choice', options: [{ value: 'switch', label: 'Switch' }, { value: 'checkbox', label: 'Checkbox' }, { value: 'radio', label: 'Radio' }, { value: 'toggle', label: 'Toggle button' }, { value: 'segmented', label: 'Segmented' }] },
        {
          key: 'style', label: 'Style', type: 'choice',
          options: (s) => s.kind === 'switch' ? o('refined', 'slant', 'round', 'cyber', 'quantum', 'liquid', 'hologram', 'kinetic')
            : s.kind === 'checkbox' ? o('circle', 'square') : s.kind === 'toggle' ? o('soft', 'outline') : [],
        },
        { key: 'size', label: 'Size', type: 'choice', options: (s) => (s.kind === 'switch' || s.kind === 'toggle' || s.kind === 'segmented' ? SIZES3 : []) },
        { key: 'labels', label: 'ON / OFF text', type: 'toggle', when: (s) => s.kind === 'switch' },
        { key: 'checked', label: 'On by default', type: 'toggle', when: (s) => s.kind !== 'segmented' },
        { key: 'invalid', label: 'Invalid', type: 'toggle', when: (s) => s.kind === 'checkbox' },
        { key: 'disabled', label: 'Disabled', type: 'toggle', when: (s) => s.kind !== 'segmented' },
      ]}
      render={(s) => {
        const disabled = Boolean(s.disabled);
        if (s.kind === 'switch') return <Switch shape={s.style as SwitchShape} size={s.size as 'sm' | 'md' | 'lg'} labels={Boolean(s.labels)} disabled={disabled} defaultChecked={Boolean(s.checked)} label="Email notifications" description="Send a summary every morning." />;
        if (s.kind === 'checkbox') return <Checkbox shape={s.style as 'circle' | 'square'} invalid={Boolean(s.invalid)} disabled={disabled} defaultChecked={Boolean(s.checked)} label="I accept the terms" description="You can change this later." />;
        if (s.kind === 'radio') return (
          <RadioGroup legend="Plan" defaultValue={s.checked ? 'pro' : undefined}>
            <Radio value="starter" label="Starter" description="For trying it out" disabled={disabled} />
            <Radio value="pro" label="Pro" description="For teams" disabled={disabled} />
          </RadioGroup>
        );
        if (s.kind === 'toggle') return <Toggle variant={s.style as 'soft' | 'outline'} size={s.size as 'sm' | 'md' | 'lg'} defaultPressed={Boolean(s.checked)} disabled={disabled}>Favourite</Toggle>;
        return <SegmentedControl aria-label="View" size={s.size as 'sm' | 'md' | 'lg'} defaultValue="week" options={o('day', 'week', 'month')} />;
      }}
      code={(s) => {
        if (s.kind === 'switch') return jsx('Switch', [attr('shape', s.style, 'refined'), attr('size', s.size, 'md'), s.labels === false ? 'labels={false}' : false, attr('disabled', !!s.disabled), attr('defaultChecked', !!s.checked)]);
        if (s.kind === 'checkbox') return jsx('Checkbox', [attr('shape', s.style, 'circle'), attr('invalid', !!s.invalid), attr('disabled', !!s.disabled), attr('defaultChecked', !!s.checked)]);
        if (s.kind === 'radio') return jsx('RadioGroup', [attr('legend', 'Plan'), s.checked && 'defaultValue="pro"'], '<Radio value="starter" /> <Radio value="pro" />');
        if (s.kind === 'toggle') return jsx('Toggle', [attr('variant', s.style, 'soft'), attr('size', s.size, 'md'), attr('defaultPressed', !!s.checked), attr('disabled', !!s.disabled)], 'Favourite');
        return jsx('SegmentedControl', [attr('size', s.size, 'md'), 'options={…}']);
      }}
    />
  );
}

/* ------------------------------------------------------------------------------------------------ Forms & inputs */
export function FormsLab() {
  return (
    <Lab
      id="forms-lab"
      title="Inputs lab: pick a field, then its props"
      description="Choose the kind of field, then its size, look and state. Each field uses the same invalid, success and disabled props."
      initial={{ kind: 'input', size: 'md', variant: 'field', state: 'default', icon: false, searchable: false }}
      controls={[
        { key: 'kind', label: 'Field', type: 'choice', options: [{ value: 'input', label: 'Input' }, { value: 'textarea', label: 'Textarea' }, { value: 'select', label: 'Select' }] },
        { key: 'variant', label: 'Select look', type: 'choice', options: (s) => (s.kind === 'select' ? o('field', 'ghost') : []) },
        { key: 'size', label: 'Size', type: 'choice', options: (s) => (s.kind === 'textarea' ? [] : SIZES3) },
        { key: 'state', label: 'State', type: 'choice', options: STATES },
        { key: 'icon', label: 'Leading icon', type: 'toggle', when: (s) => s.kind === 'input' },
        { key: 'searchable', label: 'Searchable', type: 'toggle', when: (s) => s.kind === 'select' },
      ]}
      render={(s) => {
        const invalid = s.state === 'invalid', success = s.state === 'success', disabled = s.state === 'disabled';
        const size = s.size as 'sm' | 'md' | 'lg';
        if (s.kind === 'textarea') return <div style={{ width: '100%', maxWidth: 360 }}><Textarea aria-label="Notes" placeholder="Write a note…" invalid={invalid} success={success} disabled={disabled} /></div>;
        if (s.kind === 'select') return <div style={{ width: '100%', maxWidth: 360 }}><Select aria-label="Country" placeholder="Choose a country" options={COUNTRIES} size={size} variant={s.variant as 'field' | 'ghost'} searchable={Boolean(s.searchable)} invalid={invalid} success={success} disabled={disabled} /></div>;
        return <div style={{ width: '100%', maxWidth: 360 }}><Input aria-label="Email" placeholder="name@company.com" size={size} leading={s.icon ? '@' : undefined} invalid={invalid} success={success} disabled={disabled} /></div>;
      }}
      code={(s) => {
        const state = [attr('invalid', s.state === 'invalid'), attr('success', s.state === 'success'), attr('disabled', s.state === 'disabled')];
        if (s.kind === 'textarea') return jsx('Textarea', state);
        if (s.kind === 'select') return jsx('Select', [attr('size', s.size, 'md'), attr('variant', s.variant, 'field'), attr('searchable', !!s.searchable), ...state, 'options={…}']);
        return jsx('Input', [attr('size', s.size, 'md'), s.icon && 'leading="@"', ...state]);
      }}
    />
  );
}

/* ------------------------------------------------------------------------------------------------ Field states */
export function FieldsLab() {
  return (
    <Lab
      id="fields-lab"
      title="Field states lab: one wrapper, every state"
      description="FormField wires the label, hint, error and success text to any control. Pick the control, then the state it should show."
      initial={{ kind: 'input', state: 'hint', counter: false }}
      controls={[
        { key: 'kind', label: 'Control', type: 'choice', options: [{ value: 'input', label: 'Input' }, { value: 'textarea', label: 'Textarea' }, { value: 'select', label: 'Select' }] },
        { key: 'state', label: 'State', type: 'choice', options: o('hint', 'error', 'success', 'required', 'disabled') },
        { key: 'counter', label: 'Character counter', type: 'toggle', when: (s) => s.kind !== 'select' },
      ]}
      render={(s) => {
        const field = {
          label: s.kind === 'select' ? 'Country' : 'Email address',
          hint: s.state === 'hint' || s.state === 'disabled' || s.state === 'required' ? "We'll only use this to send receipts." : undefined,
          error: s.state === 'error' ? 'Enter a valid value to continue.' : undefined,
          success: s.state === 'success' ? 'Looks good.' : undefined,
          required: s.state === 'required',
          disabled: s.state === 'disabled',
          counter: s.counter ? { current: 12, max: 80 } : undefined,
        };
        return (
          <div style={{ width: '100%', maxWidth: 360 }}>
            <FormField {...field}>
              {s.kind === 'select' ? <Select placeholder="Choose a country" options={COUNTRIES} /> : s.kind === 'textarea' ? <Textarea defaultValue="Hello" /> : <Input defaultValue="name@company.com" />}
            </FormField>
          </div>
        );
      }}
      code={(s) => jsx('FormField', [
        'label="…"',
        (s.state === 'hint' || s.state === 'disabled' || s.state === 'required') && 'hint="…"',
        s.state === 'error' && 'error="…"', s.state === 'success' && 'success="…"',
        s.state === 'required' && 'required', s.state === 'disabled' && 'disabled', s.counter && 'counter={{ current: 12, max: 80 }}',
      ], `<${s.kind === 'select' ? 'Select' : s.kind === 'textarea' ? 'Textarea' : 'Input'} />`)}
    />
  );
}

/* ------------------------------------------------------------------------------------------------ Date & time */
const DATE_KINDS = new Set(['date', 'datetime', 'daterange', 'datetimerange']);
export function DatesLab() {
  return (
    <Lab
      id="dates-lab"
      title="Date & time lab: pick a picker, then its rules"
      description="Every picker takes the same size, state and rule props. Choose the picker, then switch the rules on and open it."
      initial={{ kind: 'date', size: 'md', past: false, weekends: false, hours: false, presets: false, required: false, disabled: false }}
      controls={[
        { key: 'kind', label: 'Picker', type: 'choice', options: [{ value: 'date', label: 'Date' }, { value: 'time', label: 'Time' }, { value: 'datetime', label: 'Date & time' }, { value: 'daterange', label: 'Date range' }, { value: 'timerange', label: 'Time range' }, { value: 'datetimerange', label: 'Date-time range' }] },
        { key: 'size', label: 'Size', type: 'choice', options: SIZES3 },
        { key: 'past', label: 'Block past dates', type: 'toggle', when: (s) => DATE_KINDS.has(String(s.kind)) },
        { key: 'weekends', label: 'No weekends', type: 'toggle', when: (s) => DATE_KINDS.has(String(s.kind)) },
        { key: 'hours', label: 'Office hours 09:00–18:00', type: 'toggle', when: (s) => !DATE_KINDS.has(String(s.kind)) || s.kind === 'datetime' || s.kind === 'datetimerange' },
        { key: 'presets', label: 'Preset ranges', type: 'toggle', when: (s) => s.kind === 'daterange' },
        { key: 'required', label: 'Required', type: 'toggle' },
        { key: 'disabled', label: 'Disabled', type: 'toggle' },
      ]}
      render={(s) => {
        const common = { size: s.size as 'sm' | 'md' | 'lg', required: Boolean(s.required), disabled: Boolean(s.disabled) };
        const dateRules = { disablePast: Boolean(s.past), disabledWeekdays: s.weekends ? [0, 6] : undefined };
        const timeRules = s.hours ? { minTime: '09:00', maxTime: '18:00' } : {};
        const w = (n: ReactElement) => <div style={{ width: '100%', maxWidth: 360 }}>{n}</div>;
        switch (s.kind) {
          case 'time': return w(<TimePicker aria-label="Time" {...common} {...timeRules} />);
          case 'datetime': return w(<DateTimePicker aria-label="Date and time" {...common} {...dateRules} {...timeRules} />);
          case 'daterange': return w(<DateRangePicker aria-label="Date range" {...common} {...dateRules} presets={Boolean(s.presets)} />);
          case 'timerange': return w(<TimeRangePicker aria-label="Time range" {...common} {...timeRules} />);
          case 'datetimerange': return w(<DateTimeRangePicker aria-label="Date-time range" {...common} {...dateRules} {...timeRules} />);
          default: return w(<DatePicker aria-label="Date" {...common} {...dateRules} />);
        }
      }}
      code={(s) => {
        const name = ({ date: 'DatePicker', time: 'TimePicker', datetime: 'DateTimePicker', daterange: 'DateRangePicker', timerange: 'TimeRangePicker', datetimerange: 'DateTimeRangePicker' } as Record<string, string>)[String(s.kind)];
        return jsx(name, [attr('size', s.size, 'md'), attr('disablePast', !!s.past), s.weekends && 'disabledWeekdays={[0, 6]}', s.hours && 'minTime="09:00" maxTime="18:00"', attr('presets', !!s.presets), attr('required', !!s.required), attr('disabled', !!s.disabled)]);
      }}
    />
  );
}

/* ------------------------------------------------------------------------------------------------ Feedback & overlays */
function ToastTrigger({ status }: { status: 'info' | 'success' | 'warning' | 'danger' }) {
  const { toast } = useToast();
  return <Button onClick={() => toast({ title: 'Changes saved', description: 'Your settings were updated.', status })}>Show a {status} toast</Button>;
}
export function FeedbackLab() {
  return (
    <Lab
      id="feedback-lab"
      title="Feedback lab: pick a component, then its status"
      description="Alerts, banners, toasts, progress bars and spinners share the same status colours. Pick one, then the status and size."
      initial={{ kind: 'alert', status: 'info', size: 'md', spinner: 'bars', indeterminate: false, action: false }}
      controls={[
        { key: 'kind', label: 'Component', type: 'choice', options: [{ value: 'alert', label: 'Alert' }, { value: 'banner', label: 'Banner' }, { value: 'toast', label: 'Toast' }, { value: 'progress', label: 'Progress' }, { value: 'circular', label: 'Circular' }, { value: 'spinner', label: 'Spinner' }] },
        {
          key: 'status', label: 'Status', type: 'choice',
          options: (s) => s.kind === 'banner' ? o('neutral', 'info', 'success', 'warning', 'danger') : s.kind === 'progress' || s.kind === 'circular' ? o('accent', 'success', 'warning', 'danger')
            : s.kind === 'alert' || s.kind === 'toast' ? STATUS4 : [],
        },
        { key: 'spinner', label: 'Spinner', type: 'choice', options: (s) => (s.kind === 'spinner' ? o('bars', 'comet', 'pulse', 'dots', 'orbit', 'ring') : []) },
        { key: 'size', label: 'Size', type: 'choice', options: (s) => s.kind === 'progress' ? o('sm', 'md') : s.kind === 'circular' ? o('sm', 'md', 'lg', 'xl') : s.kind === 'spinner' ? SIZES3 : [] },
        { key: 'indeterminate', label: 'Indeterminate', type: 'toggle', when: (s) => s.kind === 'progress' },
        { key: 'action', label: 'With action', type: 'toggle', when: (s) => s.kind === 'alert' || s.kind === 'banner' },
      ]}
      render={(s) => {
        const action = s.action ? <Button size="sm" variant="outline">Review</Button> : undefined;
        const w = (n: ReactElement) => <div style={{ width: '100%', maxWidth: 440 }}>{n}</div>;
        switch (s.kind) {
          case 'banner': return w(<Banner status={s.status as 'neutral' | 'info' | 'success' | 'warning' | 'danger'} title="Scheduled maintenance" action={action}>Sunday 02:00–03:00 IST.</Banner>);
          case 'toast': return <ToastTrigger status={s.status as 'info' | 'success' | 'warning' | 'danger'} />;
          case 'progress': return w(<Progress label="Uploading report.pdf" status={s.status as 'accent' | 'success' | 'warning' | 'danger'} size={s.size as 'sm' | 'md'} value={s.indeterminate ? undefined : 64} showValue={!s.indeterminate} />);
          case 'circular': return <CircularProgress label="Storage used" value={72} status={s.status as 'accent' | 'success' | 'warning' | 'danger'} size={s.size as 'sm' | 'md' | 'lg' | 'xl'} center />;
          case 'spinner': return <Spinner variant={s.spinner as SpinnerVariant} size={s.size as 'sm' | 'md' | 'lg'} />;
          default: return w(<Alert status={s.status as 'info' | 'success' | 'warning' | 'danger'} title="Heads up" action={action}>Your plan renews on Friday.</Alert>);
        }
      }}
      code={(s) => {
        switch (s.kind) {
          case 'banner': return jsx('Banner', [attr('status', s.status, 'neutral'), 'title="…"', s.action && 'action={…}']);
          case 'toast': return `toast({ title: 'Saved', status: '${s.status}' })`;
          case 'progress': return jsx('Progress', [attr('status', s.status, 'accent'), attr('size', s.size, 'md'), !s.indeterminate && 'value={64}']);
          case 'circular': return jsx('CircularProgress', [attr('status', s.status, 'accent'), attr('size', s.size, 'md'), 'value={72}']);
          case 'spinner': return jsx('Spinner', [attr('variant', s.spinner, 'bars'), attr('size', s.size, 'md')]);
          default: return jsx('Alert', [attr('status', s.status, 'info'), 'title="…"', s.action && 'action={…}']);
        }
      }}
    />
  );
}

/* ------------------------------------------------------------------------------------------------ Display & utilities */
export function DisplayLab() {
  return (
    <Lab
      id="display-lab"
      title="Display lab: pick a component, then its look"
      description="Cards, badges, avatars and text each have a few fixed looks. Pick the component, then choose among them."
      initial={{ kind: 'card', scrollbar: 'thin', direction: 'vertical', variant: 'elevated', padding: 'md', interactive: false, status: 'none', dot: false, size: 'lg', tone: 'default' }}
      controls={[
        { key: 'kind', label: 'Component', type: 'choice', options: [{ value: 'card', label: 'Card' }, { value: 'badge', label: 'Badge' }, { value: 'avatar', label: 'Avatar' }, { value: 'text', label: 'Text' }, { value: 'scroll', label: 'Scroll area' }] },
        {
          key: 'variant', label: 'Look', type: 'choice',
          options: (s) => s.kind === 'card' ? o('elevated', 'outlined', 'accent') : s.kind === 'badge' ? o('soft', 'solid', 'outline') : [],
        },
        { key: 'padding', label: 'Padding', type: 'choice', options: (s) => (s.kind === 'card' ? o('none', 'sm', 'md', 'lg') : []) },
        { key: 'status', label: 'Status', type: 'choice', options: (s) => s.kind === 'badge' ? o('none', 'info', 'success', 'warning', 'danger') : s.kind === 'avatar' ? o('none', 'online', 'away', 'busy', 'offline') : [] },
        { key: 'size', label: 'Size', type: 'choice', options: (s) => (s.kind === 'avatar' ? o('xs', 'sm', 'md', 'lg', 'xl') : []) },
        { key: 'scrollbar', label: 'Scrollbar', type: 'choice', options: (s) => (s.kind === 'scroll' ? o('thin', 'rail', 'overlay') : []) },
        { key: 'direction', label: 'Direction', type: 'choice', options: (s) => (s.kind === 'scroll' ? o('vertical', 'horizontal') : []) },
        { key: 'tone', label: 'Tone', type: 'choice', options: (s) => (s.kind === 'text' ? o('default', 'muted', 'accent', 'success', 'warning', 'danger') : []) },
        { key: 'interactive', label: 'Interactive', type: 'toggle', when: (s) => s.kind === 'card' },
        { key: 'dot', label: 'Dot', type: 'toggle', when: (s) => s.kind === 'badge' },
      ]}
      render={(s) => {
        const status = s.status === 'none' ? undefined : s.status;
        if (s.kind === 'scroll') {
          const horizontal = s.direction === 'horizontal';
          return (
            <ScrollArea aria-label="Sample content" scrollbar={s.scrollbar as 'thin' | 'rail' | 'overlay'} horizontal={horizontal} maxHeight={horizontal ? undefined : '8rem'} style={{ width: '100%', maxWidth: 360 }}>
              {horizontal
                ? <div style={{ display: 'flex', gap: 8, width: 'max-content', paddingBottom: 12 }}>{Array.from({ length: 14 }, (_, i) => <Badge key={i} variant="outline">Item {i + 1}</Badge>)}</div>
                : <Stack gap={2} style={{ paddingRight: 10 }}>{Array.from({ length: 14 }, (_, i) => <Text key={i} size="sm">Line {i + 1}: scroll to see the bar.</Text>)}</Stack>}
            </ScrollArea>
          );
        }
        if (s.kind === 'badge') return <Badge variant={s.variant as 'soft' | 'solid' | 'outline'} status={status as 'info' | 'success' | 'warning' | 'danger' | undefined} dot={Boolean(s.dot)}>Active</Badge>;
        if (s.kind === 'avatar') return <Avatar name="Aarav Mehta" size={s.size as 'xs' | 'sm' | 'md' | 'lg' | 'xl'} status={status as 'online' | 'away' | 'busy' | 'offline' | undefined} />;
        if (s.kind === 'text') return <Text tone={s.tone as 'default' | 'muted' | 'accent' | 'success' | 'warning' | 'danger'}>Body text keeps a comfortable line length and follows the theme.</Text>;
        return (
          <Card variant={s.variant as 'elevated' | 'outlined' | 'accent'} padding={s.padding as 'none' | 'sm' | 'md' | 'lg'} interactive={Boolean(s.interactive)} style={{ width: '100%', maxWidth: 320 }}>
            <CardHeader><CardTitle>Monthly report</CardTitle><CardDescription>Updated 2 hours ago</CardDescription></CardHeader>
            <CardBody>Revenue is up 12% on last month.</CardBody>
          </Card>
        );
      }}
      code={(s) => {
        const status = s.status === 'none' ? false : s.status;
        if (s.kind === 'scroll') return jsx('ScrollArea', ['aria-label="…"', attr('scrollbar', s.scrollbar, 'thin'), s.direction === 'horizontal' && 'horizontal', s.direction !== 'horizontal' && 'maxHeight="8rem"'], '…');
        if (s.kind === 'badge') return jsx('Badge', [attr('variant', s.variant, 'soft'), status && `status="${status}"`, attr('dot', !!s.dot)], 'Active');
        if (s.kind === 'avatar') return jsx('Avatar', ['name="Aarav Mehta"', attr('size', s.size, 'md'), status && `status="${status}"`]);
        if (s.kind === 'text') return jsx('Text', [attr('tone', s.tone, 'default')], '…');
        return jsx('Card', [attr('variant', s.variant, 'elevated'), attr('padding', s.padding, 'md'), attr('interactive', !!s.interactive)], '…');
      }}
    />
  );
}

/* ------------------------------------------------------------------------------------------------ Data & states */
function PaginationDemo({ count }: { count: number }) {
  const [page, setPage] = useState(1);
  return <Pagination page={page} pageCount={count} onPageChange={setPage} />;
}
export function DataLab() {
  return (
    <Lab
      id="data-lab"
      title="States lab: loading, empty and paging"
      description="The states every data screen needs. Pick one, then tune it."
      initial={{ kind: 'skeleton', shape: 'text', lines: '3', empty: 'empty', compact: false, pages: '12' }}
      controls={[
        { key: 'kind', label: 'State', type: 'choice', options: [{ value: 'skeleton', label: 'Skeleton' }, { value: 'text', label: 'Skeleton text' }, { value: 'empty', label: 'Empty state' }, { value: 'pagination', label: 'Pagination' }] },
        { key: 'shape', label: 'Shape', type: 'choice', options: (s) => (s.kind === 'skeleton' ? o('text', 'rect', 'circle') : []) },
        { key: 'lines', label: 'Lines', type: 'choice', options: (s) => (s.kind === 'text' ? o('1', '2', '3', '5') : []) },
        { key: 'empty', label: 'Kind', type: 'choice', options: (s) => (s.kind === 'empty' ? o('empty', 'no-results', 'error', 'offline', 'denied', 'session-expired') : []) },
        { key: 'pages', label: 'Pages', type: 'choice', options: (s) => (s.kind === 'pagination' ? o('5', '12', '100') : []) },
        { key: 'compact', label: 'Compact', type: 'toggle', when: (s) => s.kind === 'empty' },
      ]}
      render={(s) => {
        const w = (n: ReactElement) => <div style={{ width: '100%', maxWidth: 420 }}>{n}</div>;
        if (s.kind === 'text') return w(<SkeletonText lines={Number(s.lines)} delay={0} />);
        if (s.kind === 'empty') return w(<EmptyState kind={s.empty as 'empty'} compact={Boolean(s.compact)} title="Nothing here yet" description="Try again in a moment." action={<Button size="sm">Retry</Button>} />);
        if (s.kind === 'pagination') return <PaginationDemo count={Number(s.pages)} />;
        return <Skeleton shape={s.shape as 'text' | 'rect' | 'circle'} height={s.shape === 'text' ? undefined : '4rem'} width={s.shape === 'circle' ? '4rem' : s.shape === 'rect' ? '12rem' : '12rem'} delay={0} />;
      }}
      code={(s) => {
        if (s.kind === 'text') return jsx('SkeletonText', [`lines={${s.lines}}`]);
        if (s.kind === 'empty') return jsx('EmptyState', [attr('kind', s.empty, 'empty'), attr('compact', !!s.compact), 'title="…"']);
        if (s.kind === 'pagination') return jsx('Pagination', ['page={page}', `pageCount={${s.pages}}`, 'onPageChange={setPage}']);
        return jsx('Skeleton', [attr('shape', s.shape, 'text')]);
      }}
    />
  );
}

/* ------------------------------------------------------------------------------------------------ Navigation */
export function NavigationLab() {
  return (
    <Lab
      id="navigation-lab"
      title="Navigation lab: tabs, breadcrumbs and paging"
      description="Pick a navigation pattern, then the options it has."
      initial={{ kind: 'tabs', trail: 'short', lastDisabled: true, pages: '12' }}
      controls={[
        { key: 'kind', label: 'Pattern', type: 'choice', options: [{ value: 'tabs', label: 'Tabs' }, { value: 'breadcrumb', label: 'Breadcrumb' }, { value: 'pagination', label: 'Pagination' }] },
        { key: 'trail', label: 'Trail', type: 'choice', options: (s) => (s.kind === 'breadcrumb' ? o('short', 'long') : []) },
        { key: 'pages', label: 'Pages', type: 'choice', options: (s) => (s.kind === 'pagination' ? o('5', '12', '100') : []) },
        { key: 'lastDisabled', label: 'Disable last tab', type: 'toggle', when: (s) => s.kind === 'tabs' },
      ]}
      render={(s) => {
        const w = (n: ReactElement) => <div style={{ width: '100%', maxWidth: 460 }}>{n}</div>;
        if (s.kind === 'breadcrumb') {
          const items = s.trail === 'long'
            ? [{ label: 'Home', href: '#' }, { label: 'Projects', href: '#' }, { label: 'Xtremisx', href: '#' }, { label: 'Settings', href: '#' }, { label: 'Billing' }]
            : [{ label: 'Home', href: '#' }, { label: 'Projects', href: '#' }, { label: 'Settings' }];
          return w(<Breadcrumb items={items} />);
        }
        if (s.kind === 'pagination') return <PaginationDemo count={Number(s.pages)} />;
        return w(
          <Tabs defaultValue="overview">
            <TabList aria-label="Project sections">
              <Tab value="overview">Overview</Tab><Tab value="activity">Activity</Tab><Tab value="settings">Settings</Tab><Tab value="billing" disabled={Boolean(s.lastDisabled)}>Billing</Tab>
            </TabList>
            <TabPanel value="overview">Arrow keys move between tabs.</TabPanel>
            <TabPanel value="activity">No activity in the last 7 days.</TabPanel>
            <TabPanel value="settings">Settings live here.</TabPanel>
            <TabPanel value="billing">Billing details.</TabPanel>
          </Tabs>,
        );
      }}
      code={(s) => s.kind === 'breadcrumb' ? jsx('Breadcrumb', ['items={[…]}']) : s.kind === 'pagination' ? jsx('Pagination', ['page={page}', `pageCount={${s.pages}}`, 'onPageChange={setPage}']) : jsx('Tabs', ['defaultValue="overview"'], '<TabList>…</TabList> <TabPanel>…</TabPanel>')}
    />
  );
}

/* ------------------------------------------------------------------------------------------------ Page & form blocks */
const CHOICES = [
  { value: 'walkin', label: 'Walk-in', description: 'Patient is at the desk', icon: '🚶' },
  { value: 'phone', label: 'Phone', description: 'Registering on a call', icon: '☎' },
  { value: 'online', label: 'Online', description: 'Pre-registered', icon: '🌐' },
];
export function BlocksLab() {
  return (
    <Lab
      id="blocks-lab"
      title="Blocks lab: pick a block, then its layout"
      description="The building blocks for forms and detail screens. Pick one, then choose its layout and state."
      initial={{ kind: 'cards', columns: '3', look: 'chips', list: 'card', error: false }}
      controls={[
        { key: 'kind', label: 'Block', type: 'choice', options: [{ value: 'cards', label: 'Choice cards' }, { value: 'chips', label: 'Chip choice' }, { value: 'list', label: 'Description list' }] },
        { key: 'columns', label: 'Columns', type: 'choice', options: (s) => (s.kind === 'cards' ? o('1', '2', '3') : []) },
        { key: 'look', label: 'Look', type: 'choice', options: (s) => (s.kind === 'chips' ? o('chips', 'segmented') : []) },
        { key: 'list', label: 'Layout', type: 'choice', options: (s) => (s.kind === 'list' ? o('card', 'plain', 'striped') : []) },
        { key: 'error', label: 'Show error', type: 'toggle', when: (s) => s.kind !== 'list' },
      ]}
      render={(s) => {
        const error = s.error ? 'Choose how the patient is registering.' : undefined;
        const w = (n: ReactElement) => <div style={{ width: '100%', maxWidth: 520 }}>{n}</div>;
        if (s.kind === 'chips') return w(<ChipChoice legend="Referral type" look={s.look as 'chips' | 'segmented'} error={error} options={o('self', 'doctor', 'hospital')} />);
        if (s.kind === 'list') return w(<DescriptionList variant={s.list as 'card' | 'plain' | 'striped'} items={[{ label: 'Patient', value: 'Aarav Mehta' }, { label: 'Visit type', value: 'OPD, General' }, { label: 'Doctor', value: 'Dr. Rao' }]} />);
        return w(<ChoiceCards legend="Registration method" columns={Number(s.columns) as 1 | 2 | 3} error={error} options={CHOICES} />);
      }}
      code={(s) => s.kind === 'chips' ? jsx('ChipChoice', ['legend="…"', attr('look', s.look, 'chips'), s.error && 'error="…"', 'options={…}']) : s.kind === 'list' ? jsx('DescriptionList', [attr('variant', s.list, 'card'), 'items={[…]}']) : jsx('ChoiceCards', ['legend="…"', attr('columns', s.columns), s.error && 'error="…"', 'options={…}'])}
    />
  );
}
