import { useState, type ReactNode } from 'react';
import { Badge, Card, CardBody, CardDescription, CardHeader, CardTitle, SegmentedControl, Stack, Switch } from '../src';

export type Opt = { value: string; label: string };
export type State = Record<string, string | boolean>;

/**
 * One control of a lab. `choice` is a segmented picker (the first one is normally "which component / style");
 * `toggle` is an on/off switch. Options can depend on the choices above them, and a control that has nothing to choose
 * from (fewer than two options) or whose `when` is false is hidden, so you only ever see the props that apply.
 */
export type Control =
  | { key: string; label: string; type: 'choice'; options: Opt[] | ((s: State) => Opt[]); when?: (s: State) => boolean }
  | { key: string; label: string; type: 'toggle'; when?: (s: State) => boolean };

export interface LabProps {
  id: string;
  title: string;
  description: ReactNode;
  controls: Control[];
  initial: State;
  /** Builds the live preview from the resolved state. It is re-mounted when a choice changes, so uncontrolled defaults apply. */
  render: (s: State) => ReactNode;
  /** The JSX that reproduces the preview, shown under it. */
  code: (s: State) => string;
  /** Paint the stage with the accent gradient (for glass and futuristic looks). */
  backdrop?: boolean;
  stageMinHeight?: string;
}

/** Options as a list, whether they were given directly or computed. */
const optionsOf = (c: Control & { type: 'choice' }, s: State): Opt[] => (typeof c.options === 'function' ? c.options(s) : c.options);

/** Resolve the raw picks into the state the preview sees: invalid picks fall back to the first option, hidden toggles read as off. */
function resolve(controls: Control[], raw: State, initial: State): { state: State; visible: Control[] } {
  const state: State = { ...initial, ...raw };
  const visible: Control[] = [];
  for (const c of controls) {
    const shown = c.when ? c.when(state) : true;
    if (c.type === 'choice') {
      const opts = optionsOf(c, state);
      if (!opts.some((o) => o.value === state[c.key])) state[c.key] = opts[0]?.value ?? '';
      if (shown && opts.length > 1) visible.push(c);
    } else {
      if (!shown) state[c.key] = false;
      else visible.push(c);
    }
  }
  return { state, visible };
}

/** Build a JSX string: `jsx('Button', [attr('size', 'lg', 'md'), 'loading'], 'Save')`. Falsy attrs are dropped. */
export const jsx = (name: string, attrs: (string | boolean | null | undefined)[], children?: string) => {
  const a = attrs.filter((x): x is string => typeof x === 'string' && x !== '').join(' ');
  return children ? `<${name}${a ? ' ' + a : ''}>${children}</${name}>` : `<${name}${a ? ' ' + a : ''} />`;
};
/** `attr('size', 'lg', 'md')` -> `size="lg"`; omitted when equal to the default. `true` -> bare name. */
export const attr = (name: string, value: string | boolean | undefined, dflt?: string | boolean): string | false =>
  !!value && value !== dflt ? (value === true ? name : `${name}="${value}"`) : false;

/**
 * A catalogue "lab": pick the component or style first, then only the props that apply to it, and watch the live preview
 * with the JSX that produces it. Used at the top of every section so each one works the same way.
 */
export function Lab({ id, title, description, controls, initial, render, code, backdrop, stageMinHeight = '9rem' }: LabProps) {
  const [raw, setRaw] = useState<State>(initial);
  const { state, visible } = resolve(controls, raw, initial);
  const choices = visible.filter((c) => c.type === 'choice');
  const toggles = visible.filter((c) => c.type === 'toggle');
  const set = (key: string, value: string | boolean) => setRaw((r) => ({ ...r, [key]: value }));
  // Re-mount the preview when any pick changes so `defaultValue` / `defaultChecked` style props take effect.
  const previewKey = JSON.stringify(state);

  return (
    <Card id={id} data-demo-anchor tabIndex={-1}>
      <CardHeader>
        <Stack direction="row" gap={2} align="center">
          <CardTitle>{title}</CardTitle>
          <Badge variant="solid">Lab</Badge>
        </Stack>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardBody>
        <div className="demo-lab-grid">
          <Stack gap={4}>
            {choices.map((c, i) => (
              <div key={c.key}>
                <p className="demo-lead" style={{ margin: '0 0 .5rem', fontSize: '.75rem' }}>{i + 1}. {c.label}</p>
                <div style={{ overflowX: 'auto', paddingBottom: 4 }}>
                  <SegmentedControl
                    aria-label={c.label}
                    size="sm"
                    value={String(state[c.key])}
                    onValueChange={(v) => set(c.key, v)}
                    options={optionsOf(c as Control & { type: 'choice' }, state)}
                  />
                </div>
              </div>
            ))}
            {toggles.length > 0 && (
              <div>
                <p className="demo-lead" style={{ margin: '0 0 .5rem', fontSize: '.75rem' }}>{choices.length + 1}. Options</p>
                <Stack direction="row" wrap gap={5}>
                  {toggles.map((c) => (
                    <Switch key={c.key} shape="round" labels={false} checked={Boolean(state[c.key])} onChange={(e) => set(c.key, e.target.checked)} label={c.label} />
                  ))}
                </Stack>
              </div>
            )}
          </Stack>

          <Stack gap={3}>
            <div className={backdrop ? 'demo-cta-stage' : 'demo-lab-stage'} style={{ minHeight: stageMinHeight }}>
              <div key={previewKey} className="demo-lab-preview">{render(state)}</div>
            </div>
            <code className="demo-chip demo-lab-code">{code(state)}</code>
          </Stack>
        </div>
      </CardBody>
    </Card>
  );
}
