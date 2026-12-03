import { useMemo, useState } from 'react';
import { useControllableState } from '../../hooks';
import { splitScope, type ScopeProps } from '../../utils/scope';
import { Button } from '../Button/Button';
import { CheckboxGroup, type CheckboxOption } from '../Checkbox/CheckboxGroup';
import { PickerShell } from '../DatePicker/PickerShell';
import { useFieldProps } from '../FormField/FormField';
import { SearchInput } from '../TextFields/TextFields';

export interface MultiSelectProps extends ScopeProps {
  options: (CheckboxOption & { label: string })[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  placeholder?: string;
  /** Show a filter box above the options (handy beyond ~8 options). */
  searchable?: boolean;
  /** Add a "Select all" box. */
  selectAll?: boolean;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  invalid?: boolean;
  success?: boolean;
  required?: boolean;
  id?: string;
  name?: string;
  'aria-describedby'?: string;
  className?: string;
}

/** Pick several options from a list: a field that opens a checklist. Popover on desktop, bottom sheet on phones. */
export function MultiSelect(props: MultiSelectProps) {
  const [scope, rest] = splitScope(props);
  const { options, value, defaultValue = [], onValueChange, placeholder = 'Select options', searchable, selectAll, max, size = 'md', name, className } = rest;
  const { invalid, success, ...fieldAttrs } = useFieldProps(rest);
  const [selected, setSelected] = useControllableState<string[]>(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const shown = useMemo(() => options.filter((o) => o.label.toLowerCase().includes(q.trim().toLowerCase())), [options, q]);

  const chosen = options.filter((o) => selected.includes(o.value));
  const display = chosen.length === 0 ? null : chosen.length <= 2 ? chosen.map((o) => o.label).join(', ') : `${chosen.length} selected`;

  return (
    <PickerShell
      {...scope}
      open={open}
      onOpenChange={(o) => { setOpen(o); if (!o) setQ(''); }}
      icon="chevron"
      display={display}
      placeholder={placeholder}
      size={size}
      className={className}
      label="Choose options"
      fieldAttrs={fieldAttrs}
      invalid={invalid}
      success={success}
      name={name}
      nameValue={selected.join(',')}
      footer={
        <>
          {selected.length > 0 && <Button size="sm" variant="ghost" onClick={() => setSelected([])}>Clear</Button>}
          <Button size="sm" onClick={() => setOpen(false)}>Done</Button>
        </>
      }
    >
      <div className="xu:w-72 xu:max-w-full">
        {searchable && <SearchInput value={q} onValueChange={setQ} placeholder="Filter…" size="sm" wrapperClassName="xu:mb-3" aria-label="Filter options" autoFocus />}
        {shown.length === 0 ? (
          <p className="xu:m-0 xu:py-6 xu:text-center xu:text-sm xu:text-muted" role="status">No options match “{q}”.</p>
        ) : (
          <CheckboxGroup
            legend={<span className="xu-sr-only">Options</span>}
            className="xu-scroll xu:max-h-64 xu:overflow-y-auto"
            selectAll={selectAll && !q}
            max={max}
            options={shown}
            value={selected}
            onValueChange={(next) => setSelected(q ? [...selected.filter((v) => !shown.some((o) => o.value === v)), ...next.filter((v) => shown.some((o) => o.value === v))] : next)}
          />
        )}
      </div>
    </PickerShell>
  );
}
