import { useEffect, useRef, useState } from 'react';
import {
  Badge, Button, Card, CardBody, CardDescription, CardHeader, CardTitle, SegmentedControl, Spinner, Stack, Switch,
  type ButtonShape, type SpinnerVariant,
} from '../src';

type Look = 'default' | ButtonShape;
type Variant = 'solid' | 'soft' | 'outline' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

const SPINNERS: { id: SpinnerVariant; name: string; note: string }[] = [
  { id: 'bars', name: 'Bars', note: 'default' },
  { id: 'comet', name: 'Comet', note: 'fading tail' },
  { id: 'pulse', name: 'Pulse', note: 'sonar rings' },
  { id: 'dots', name: 'Dots', note: 'bouncing' },
  { id: 'orbit', name: 'Orbit', note: 'arc + dot' },
  { id: 'ring', name: 'Ring', note: 'classic' },
];

const LOOKS: { value: Look; label: string }[] = [
  { value: 'default', label: 'Default pill' },
  { value: 'cyber', label: 'Cyber' },
  { value: 'quantum', label: 'Quantum' },
  { value: 'liquid', label: 'Liquid' },
  { value: 'hologram', label: 'Hologram' },
  { value: 'kinetic', label: 'Kinetic' },
];

/**
 * Button Lab: pick a button style first, then its options, then a loading spinner, and click the button to watch the
 * loading animation. The controls shown depend on the style (the four `variant`s only exist on the default pill, because
 * a futuristic `shape` owns its own surface), which is the pattern we want for every component in the catalogue.
 */
export function ButtonLab() {
  const [look, setLook] = useState<Look>('cyber');
  const [variant, setVariant] = useState<Variant>('solid');
  const [size, setSize] = useState<Size>('lg');
  const [spinner, setSpinner] = useState<SpinnerVariant>('comet');
  const [seconds, setSeconds] = useState('3');
  const [fullWidth, setFullWidth] = useState(false);
  const [danger, setDanger] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [runs, setRuns] = useState(0);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const start = () => {
    setRuns((n) => n + 1);
    setLoading(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLoading(false), Number(seconds) * 1000);
  };
  const stop = () => {
    window.clearTimeout(timer.current);
    setLoading(false);
  };

  const shape = look === 'default' ? undefined : look;
  const props = [
    shape && `shape="${shape}"`,
    !shape && variant !== 'solid' && `variant="${variant}"`,
    size !== 'md' && `size="${size}"`,
    danger && 'danger',
    fullWidth && 'fullWidth',
    disabled && 'disabled',
    loading && 'loading',
    spinner !== 'bars' && `loadingVariant="${spinner}"`,
  ].filter(Boolean).join(' ');

  return (
    <Card id="button-lab" data-demo-anchor tabIndex={-1}>
      <CardHeader>
        <Stack direction="row" gap={2} align="center">
          <CardTitle>Button lab: styles and loading spinners</CardTitle>
          <Badge variant="solid">New</Badge>
        </Stack>
        <CardDescription>
          Pick a button, pick a spinner, then click the button to see that loading animation. Every spinner works on every button
          through <code className="demo-chip">loadingVariant</code>, and the same six also exist as the standalone <code className="demo-chip">Spinner</code>.
        </CardDescription>
      </CardHeader>
      <CardBody>
        <Stack gap={5}>
          <div>
            <p className="demo-lead" style={{ margin: '0 0 .5rem', fontSize: '.75rem' }}>The six loading spinners. Click one to use it below.</p>
            <div className="demo-spinner-row" role="radiogroup" aria-label="Loading spinner">
              {SPINNERS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={spinner === s.id}
                  className="demo-spinner-card xu-focus"
                  data-selected={spinner === s.id || undefined}
                  onClick={() => setSpinner(s.id)}
                >
                  <span className="demo-spinner-glyph"><Spinner variant={s.id} size="lg" label={`${s.name} spinner`} /></span>
                  <span className="demo-spinner-name">{s.name}</span>
                  <span className="demo-spinner-note">{s.note}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="demo-lab-grid">
            <Stack gap={4}>
              <div>
                <p className="demo-lead" style={{ margin: '0 0 .5rem', fontSize: '.75rem' }}>1. Button style</p>
                <div style={{ overflowX: 'auto', paddingBottom: 4 }}>
                  <SegmentedControl aria-label="Button style" size="sm" value={look} onValueChange={(v) => setLook(v as Look)} options={LOOKS} />
                </div>
              </div>
              {look === 'default' && (
                <div>
                  <p className="demo-lead" style={{ margin: '0 0 .5rem', fontSize: '.75rem' }}>2. Variant (default pill only)</p>
                  <SegmentedControl
                    aria-label="Button variant"
                    size="sm"
                    value={variant}
                    onValueChange={(v) => setVariant(v as Variant)}
                    options={[{ value: 'solid', label: 'Solid' }, { value: 'soft', label: 'Soft' }, { value: 'outline', label: 'Outline' }, { value: 'ghost', label: 'Ghost' }]}
                  />
                </div>
              )}
              <div>
                <p className="demo-lead" style={{ margin: '0 0 .5rem', fontSize: '.75rem' }}>{look === 'default' ? '3' : '2'}. Size and loading time</p>
                <Stack direction="row" wrap gap={3} align="center">
                  <SegmentedControl aria-label="Button size" size="sm" value={size} onValueChange={(v) => setSize(v as Size)} options={[{ value: 'sm', label: 'Small' }, { value: 'md', label: 'Medium' }, { value: 'lg', label: 'Large' }]} />
                  <SegmentedControl aria-label="How long it loads" size="sm" value={seconds} onValueChange={setSeconds} options={[{ value: '1.5', label: '1.5 s' }, { value: '3', label: '3 s' }, { value: '6', label: '6 s' }]} />
                </Stack>
              </div>
              <Stack direction="row" wrap gap={5}>
                <Switch shape="round" labels={false} checked={fullWidth} onChange={(e) => setFullWidth(e.target.checked)} label="Full width" />
                <Switch shape="round" labels={false} checked={danger} onChange={(e) => setDanger(e.target.checked)} label="Danger" />
                <Switch shape="round" labels={false} checked={disabled} onChange={(e) => setDisabled(e.target.checked)} label="Disabled" />
              </Stack>
            </Stack>

            <Stack gap={3}>
              <div className="demo-cta-stage" style={{ minHeight: '9rem' }}>
                <Button
                  shape={shape}
                  variant={variant}
                  size={size}
                  danger={danger}
                  fullWidth={fullWidth}
                  disabled={disabled}
                  loading={loading}
                  loadingVariant={spinner}
                  loadingLabel={`Loading with the ${spinner} spinner`}
                  onClick={start}
                >
                  Click me
                </Button>
              </div>
              <Stack direction="row" gap={3} align="center" justify="between" wrap>
                <span aria-live="polite" className="demo-lead" style={{ fontSize: '.8125rem' }}>
                  {loading ? `Loading with ${spinner}…` : runs ? `Done. Clicked ${runs} ${runs === 1 ? 'time' : 'times'}.` : 'Waiting for a click.'}
                </span>
                {loading && <Button size="sm" variant="ghost" onClick={stop}>Stop</Button>}
              </Stack>
              <code className="demo-chip demo-lab-code">{`<Button ${props}>`}</code>
            </Stack>
          </div>
        </Stack>
      </CardBody>
    </Card>
  );
}
