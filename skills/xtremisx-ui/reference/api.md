# Xtremisx UI API reference (v0.6.0)

Generated from the component source (`src/components/*/index.ts` exports and their exported interfaces and types),
so names and props match the code at v0.6.0. Comments are stripped; read the component file for details.
Every `...Props extends ScopeProps` also takes `mode`, `accent` and `glass`. `?` marks an optional prop.

## Accordion
Exports: `Accordion`, `AccordionProps`, `AccordionItem`

```ts
AccordionItem 
  value: string
  title: ReactNode
  content: ReactNode
  disabled?: boolean
AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>, ScopeProps
  items: AccordionItem[]
  type?: 'single' | 'multiple'
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
```

## Action
Exports: `Action`, `RowActions`, `ActionProps`, `ActionItem`, `ActionEntry`, `ActionIconName`

```ts
ActionItem 
  label: string
  icon?: ActionIconName | ReactNode
  onSelect: () => void
  shortcut?: string
  danger?: boolean
  disabled?: boolean
  placement?: 'inline' | 'menu' | 'auto'
ActionProps extends ScopeProps
  items?: ActionEntry[]
  onEdit?: () => void
  onView?: () => void
  onDelete?: () => void
  editLabel?: string
  viewLabel?: string
  deleteLabel?: string
  maxInline?: number
  rowLabel?: string
  menuLabel?: string
  align?: 'start' | 'end'
  size?: 'sm' | 'md'
  className?: string
type ActionIconName = 'edit' | 'view' | 'delete' | 'copy' | 'duplicate' | 'archive' | 'download'
type ActionEntry = ActionItem | { type: 'separator' }
```

## Alert
Exports: `Alert`, `AlertProps`

```ts
AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, ScopeProps
  status?: 'info' | 'success' | 'warning' | 'danger'
  title?: ReactNode
  action?: ReactNode
  onDismiss?: () => void
  dismissLabel?: string
```

## Avatar
Exports: `Avatar`, `AvatarProps`

```ts
AvatarProps extends HTMLAttributes<HTMLSpanElement>, ScopeProps
  src?: string
  name: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  status?: 'online' | 'away' | 'busy' | 'offline'
```

## AvatarGroup
Exports: `AvatarGroup`, `AvatarGroupProps`, `AvatarGroupItem`

```ts
AvatarGroupItem 
  name: string
  src?: string
  status?: AvatarProps['status']
AvatarGroupProps extends HTMLAttributes<HTMLDivElement>, ScopeProps
  items: AvatarGroupItem[]
  max?: number
  size?: AvatarProps['size']
  label?: string
```

## Badge
Exports: `Badge`, `BadgeProps`

```ts
BadgeProps extends HTMLAttributes<HTMLSpanElement>, ScopeProps
  variant?: 'soft' | 'solid' | 'outline'
  status?: 'info' | 'success' | 'warning' | 'danger'
  dot?: boolean
```

## Banner
Exports: `Banner`, `BannerProps`

```ts
BannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, ScopeProps
  status?: 'neutral' | 'info' | 'success' | 'warning' | 'danger'
  title?: ReactNode
  icon?: ReactNode
  action?: ReactNode
  sticky?: boolean
  onDismiss?: () => void
  dismissLabel?: string
```

## BottomNav
Exports: `BottomNav`, `BOTTOM_NAV_TRANSITIONS`, `BottomNavProps`, `BottomNavItem`, `BottomNavTransition`

```ts
BottomNavItem 
  value: string
  label: string
  icon: ReactNode
  href?: string
  disabled?: boolean
BottomNavProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'defaultValue' | 'onChange'>, ScopeProps
  items: BottomNavItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  transition?: BottomNavTransition
  label?: string
  showLabels?: boolean
  fixed?: boolean
  renderLink?: (item: BottomNavItem, props: AnchorHTMLAttributes<HTMLAnchorElement>) => ReactNode
type BottomNavTransition = (typeof BOTTOM_NAV_TRANSITIONS)[number]
```

## Breadcrumb
Exports: `Breadcrumb`, `BreadcrumbProps`, `BreadcrumbItem`

```ts
BreadcrumbItem 
  label: ReactNode
  href?: string
BreadcrumbProps extends HTMLAttributes<HTMLElement>, ScopeProps
  items: BreadcrumbItem[]
  renderLink?: (item: BreadcrumbItem, props: AnchorHTMLAttributes<HTMLAnchorElement>) => ReactNode
```

## Button
Exports: `Button`, `ButtonProps`, `ButtonShape`

```ts
ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, ScopeProps
  variant?: 'solid' | 'soft' | 'outline' | 'ghost'
  shape?: ButtonShape
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  loadingLabel?: string
  loadingVariant?: SpinnerVariant
  leadingIcon?: ReactNode
  trailingIcon?: ReactNode
  fullWidth?: boolean
  iconOnly?: boolean
  danger?: boolean
  loadingProgress?: number
  success?: boolean
  successLabel?: string
  holdToConfirm?: boolean | number
  holdLabel?: string
  magnetic?: boolean
type ButtonShape = 'cyber' | 'quantum' | 'liquid' | 'hologram' | 'kinetic'
```

## Card
Exports: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody`, `CardFooter`, `CardProps`

```ts
CardProps extends HTMLAttributes<HTMLDivElement>, ScopeProps
  variant?: 'elevated' | 'outlined' | 'accent'
  interactive?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
  tilt?: boolean
```

## ChangeList
Exports: `ChangeList`, `ChangeListProps`, `Change`

```ts
Change 
  id?: string
  field: ReactNode
  from?: ReactNode
  to?: ReactNode
ChangeListProps extends Omit<HTMLAttributes<HTMLElement>, 'title'>, ScopeProps
  changes: Change[]
  heading?: ReactNode
  emptyText?: ReactNode
  emptyValueLabel?: string
```

## Changelog
Exports: `Changelog`, `ChangelogDialog`, `ChangelogProps`, `ChangelogDialogProps`, `useVersionCheck`, `isRemoteVersionNewer`, `UseVersionCheckOptions`, `UseVersionCheckResult`, `VersionManifest`, `parseChangelog`, `ChangelogRelease`, `ChangelogChange`, `ChangelogCategory`

```ts
ChangelogProps extends ScopeProps
  currentVersion: string
  currentBuildId?: string
  releases?: ChangelogRelease[]
  markdown?: string
  manifestUrl?: string
  checkIntervalMs?: number
  notifyOnUpdate?: boolean
  storageKey?: string
  title?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
  versionCheck?: UseVersionCheckResult
  fetcher?: () => Promise<VersionManifest | null>
  onRefresh?: () => void
  showRefreshButton?: boolean
  hideTrigger?: boolean
  className?: string
ChangelogDialogProps extends ScopeProps
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  currentVersion: string
  releases: ChangelogRelease[]
  updateAvailable?: boolean
  remote?: VersionManifest | null
  checking?: boolean
  lastCheckedAt?: number | null
  onCheckNow?: () => Promise<boolean> | void
  onRefresh?: () => void
ChangelogChange 
  category?: ChangelogCategory
  text: string
ChangelogRelease 
  version: string
  date?: string
  title?: string
  summary?: string
  changes: ChangelogChange[]
type ChangelogCategory = | 'Added' | 'Changed' | 'Improved' | 'Fixed' | 'Deprecated' | 'Removed' | 'Security' | (string & {})
VersionManifest 
  version: string
  buildId?: string
  builtAt?: string
  summary?: string
  latestRelease?: ChangelogRelease
UseVersionCheckOptions 
  currentVersion: string
  currentBuildId?: string
  manifestUrl?: string
  intervalMs?: number
  enabled?: boolean
  fetcher?: () => Promise<VersionManifest | null>
  onUpdateAvailable?: (remote: VersionManifest) => void
  onRefresh?: () => void
UseVersionCheckResult 
  updateAvailable: boolean
  remote: VersionManifest | null
  checking: boolean
  lastCheckedAt: number | null
  checkNow: () => Promise<boolean>
  refresh: () => void
  dismissUpdate: () => void
```

## Checkbox
Exports: `Checkbox`, `CheckboxProps`, `CheckboxGroup`, `CheckboxGroupProps`, `CheckboxOption`

```ts
CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'>, ScopeProps
  label?: ReactNode
  description?: ReactNode
  indeterminate?: boolean
  invalid?: boolean
  shape?: 'circle' | 'square'
CheckboxOption 
  value: string
  label: ReactNode
  description?: ReactNode
  disabled?: boolean
CheckboxGroupProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'onChange' | 'defaultValue'>, ScopeProps
  legend: ReactNode
  options: CheckboxOption[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  selectAll?: boolean | string
  max?: number
  columns?: 1 | 2 | 3
  hint?: ReactNode
  error?: ReactNode
  name?: string
  shape?: 'circle' | 'square'
```

## Chip
Exports: `Chip`, `ChipProps`

```ts
ChipProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'onClick'>, ScopeProps
  children: ReactNode
  selected?: boolean
  onSelectedChange?: (selected: boolean) => void
  onRemove?: () => void
  label?: string
```

## ChoiceCards
Exports: `ChoiceCards`, `ChipChoice`, `ChoiceCardsProps`, `ChipChoiceProps`, `ChoiceOption`

```ts
ChoiceOption 
  value: string
  label: ReactNode
  description?: ReactNode
  icon?: ReactNode
  disabled?: boolean
ChoiceCardsProps extends BaseProps
  columns?: 1 | 2 | 3 | 4
ChipChoiceProps extends BaseProps
  look?: 'chips' | 'segmented'
  fullWidth?: boolean
```

## CircularProgress
Exports: `CircularProgress`, `CircularProgressProps`

```ts
CircularProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, ScopeProps
  value?: number
  max?: number
  label: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  status?: 'accent' | 'success' | 'warning' | 'danger'
  center?: boolean | ReactNode
  thickness?: number
```

## Collapsible
Exports: `Collapsible`, `CollapsibleProps`

```ts
CollapsibleProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, ScopeProps
  trigger: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
```

## Combobox
Exports: `Combobox`, `ComboboxProps`, `ComboboxOption`

```ts
ComboboxOption 
  value: string
  label: string
  description?: string
  disabled?: boolean
ComboboxProps extends ScopeProps
  options: ComboboxOption[]
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  onInputChange?: (query: string) => void
  onSearch?: (query: string) => void
  searchDelay?: number
  minChars?: number
  filter?: boolean
  error?: ReactNode
  onRetry?: () => void
  footer?: ReactNode | ((ctx: { query: string; close: () => void }) => ReactNode)
  visibleItems?: number
  placeholder?: string
  loading?: boolean
  emptyText?: string
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  invalid?: boolean
  required?: boolean
  id?: string
  name?: string
  'aria-describedby'?: string
  'aria-label'?: string
  className?: string
```

## CommandPalette
Exports: `CommandPalette`, `CommandPaletteProps`, `CommandItem`

```ts
CommandItem 
  id: string
  label: string
  group?: string
  icon?: ReactNode
  keywords?: string[]
  shortcut?: string
  description?: string
  disabled?: boolean
  onSelect: () => void
CommandPaletteProps extends ScopeProps
  open: boolean
  onOpenChange: (open: boolean) => void
  items: CommandItem[]
  placeholder?: string
  emptyText?: string
  loading?: boolean
  onQueryChange?: (query: string) => void
  filter?: boolean
  hotkey?: boolean
  label?: string
```

## ConfirmDialog
Exports: `ConfirmDialog`, `ConfirmDialogProps`

```ts
ConfirmDialogProps extends Omit<DialogProps, 'footer' | 'children' | 'showClose'>
  description: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
  onConfirm: () => void | Promise<void>
  errorMessage?: string
```

## CopyButton
Exports: `CopyButton`, `CopyButtonProps`

```ts
CopyButtonProps extends Omit<ButtonProps, 'onClick' | 'children' | 'iconOnly' | 'onCopy'>
  value: string
  children?: ReactNode
  copiedLabel?: string
  failedLabel?: string
  resetMs?: number
  onCopy?: (value: string) => void
```

## DatePicker
Exports: `DatePicker`, `DatePickerProps`, `DateTimePicker`, `DateTimePickerProps`, `DateRangePicker`, `DateRangePickerProps`, `RangePreset`, `DateTimeRangePicker`, `DateTimeRangePickerProps`, `DateTimeRange`, `Calendar`, `CalendarProps`, `DateRange`, `rangeViolation`, `dateViolation`, `timeViolation`, `dateTimeViolation`, `DateRules`, `TimeRules`

```ts
DateRange 
  start: string | null; end: string | null
CalendarProps extends ScopeProps, DateRules
  selection?: 'single' | 'range'
  value?: string | null
  onChange?: (value: string) => void
  range?: DateRange
  onRangeChange?: (range: DateRange) => void
  months?: 1 | 2
  minRangeDays?: number
  maxRangeDays?: number
  locale?: string
  weekStartsOn?: number
  autoFocus?: boolean
  className?: string
DatePickerProps extends ScopeProps, DateRules
  value?: string | null
  defaultValue?: string | null
  defaultToNow?: boolean
  onValueChange?: (value: string | null) => void
  onValidityChange?: (error: string | null) => void
  locale?: string
  placeholder?: string
  size?: 'sm' | 'md' | 'lg'
  showToday?: boolean
  disabled?: boolean
  invalid?: boolean
  success?: boolean
  required?: boolean
  id?: string
  name?: string
  clearable?: boolean
  'aria-describedby'?: string
  className?: string
RangePreset 
  label: string
  range: () => DateRange
DateRangePickerProps extends ScopeProps, DateRules
  value?: DateRange
  defaultValue?: DateRange
  onValueChange?: (value: DateRange) => void
  minDays?: number
  maxDays?: number
  onValidityChange?: (error: string | null) => void
  locale?: string
  presets?: boolean | RangePreset[]
  placeholder?: string
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  invalid?: boolean
  success?: boolean
  required?: boolean
  id?: string
  name?: string
  'aria-describedby'?: string
  className?: string
DateTimePickerProps extends ScopeProps, DateRules, TimeRules
  value?: string | null
  defaultValue?: string | null
  defaultToNow?: boolean
  onValueChange?: (value: string | null) => void
  onValidityChange?: (error: string | null) => void
  hour12?: boolean
  minuteStep?: number
  locale?: string
  placeholder?: string
  size?: 'sm' | 'md' | 'lg'
  showNow?: boolean
  disabled?: boolean
  invalid?: boolean
  success?: boolean
  required?: boolean
  id?: string
  name?: string
  clearable?: boolean
  'aria-describedby'?: string
  className?: string
DateTimeRange 
  start: string | null; end: string | null
DateTimeRangePickerProps extends ScopeProps, DateRules, TimeRules
  value?: DateTimeRange
  defaultValue?: DateTimeRange
  onValueChange?: (value: DateTimeRange) => void
  minDays?: number
  maxDays?: number
  onValidityChange?: (error: string | null) => void
  hour12?: boolean
  minuteStep?: number
  locale?: string
  placeholder?: string
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  invalid?: boolean
  success?: boolean
  required?: boolean
  id?: string
  name?: string
  'aria-describedby'?: string
  className?: string
PickerShellProps extends ScopeProps
  open: boolean
  onOpenChange: (open: boolean) => void
  display: ReactNode | null
  placeholder: string
  icon?: 'calendar' | 'clock' | 'chevron'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  label: string
  fieldAttrs: Record<string, unknown>
  invalid: boolean
  success: boolean
  name?: string
  nameValue?: string
  typing?: {
  text: string
  onCommit: (text: string) => boolean
  onDraft?: (text: string | null) => void
  footer?: ReactNode
  children: ReactNode | ((autoFocus: boolean) => ReactNode)
```

## DescriptionList
Exports: `DescriptionList`, `DescriptionListProps`, `DescriptionItem`

```ts
DescriptionItem 
  label: ReactNode
  value?: ReactNode
  hint?: ReactNode
  span?: 1 | 2 | 3
  copyValue?: string
DescriptionListProps extends Omit<HTMLAttributes<HTMLDListElement>, 'children'>, ScopeProps
  items: DescriptionItem[]
  columns?: 1 | 2 | 3
  variant?: 'card' | 'plain' | 'striped'
  emptyText?: ReactNode
```

## Dialog
Exports: `Dialog`, `DialogProps`, `Modal`, `ModalProps`

```ts
DialogProps extends Omit<ModalProps, 'children' | 'panelClassName'>
  title: ReactNode
  description?: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  showClose?: boolean
  closeLabel?: string
  children?: ReactNode
ModalProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'open' | 'title'>, ScopeProps
  open: boolean
  onOpenChange: (open: boolean) => void
  dismissible?: boolean
  panelClassName?: string
  children: ReactNode
```

## Divider
Exports: `Divider`, `DividerProps`

```ts
DividerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, ScopeProps
  orientation?: 'horizontal' | 'vertical'
  children?: ReactNode
```

## Drawer
Exports: `Drawer`, `DrawerProps`

```ts
DrawerProps extends Omit<ModalProps, 'children' | 'panelClassName' | 'title'>
  title: ReactNode
  side?: 'left' | 'right' | 'bottom'
  footer?: ReactNode
  closeLabel?: string
  children?: ReactNode
```

## DropdownMenu
Exports: `DropdownMenu`, `DropdownMenuProps`, `MenuEntry`

```ts
DropdownMenuProps extends ScopeProps
  trigger: ReactElement<{ onClick?: (e: MouseEvent) => void; onKeyDown?: (e: KeyboardEvent) => void; 'aria-expanded'?: boolean; 'aria-controls'?: string; 'aria-haspopup'?: 'menu' }>
  items: MenuEntry[]
  align?: 'start' | 'end'
  label: string
type MenuEntry = | { type?: 'item'
```

## EmptyState
Exports: `EmptyState`, `EmptyStateProps`

```ts
EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, ScopeProps
  kind?: 'empty' | 'no-results' | 'error' | 'offline' | 'denied' | 'session-expired'
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  secondaryAction?: ReactNode
  compact?: boolean
```

## FileUpload
Exports: `FileUpload`, `FileUploadProps`

```ts
FileUploadProps extends ScopeProps
  files?: File[]
  defaultFiles?: File[]
  onFilesChange?: (files: File[]) => void
  accept?: string
  multiple?: boolean
  maxSize?: number
  onReject?: (messages: string[]) => void
  disabled?: boolean
  label?: string
  hint?: string
  className?: string
```

## FormDrawer
Exports: `FormDrawer`, `FormDrawerProps`, `FormDrawerConflict`

```ts
FormDrawerConflict 
  message?: ReactNode
  onKeepMine: () => void
  onUseLatest: () => void
FormDrawerProps extends ScopeProps
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  children?: ReactNode
  onSave: () => void | Promise<void>
  dirty?: boolean
  closeOnSave?: boolean
  loading?: boolean
  loadError?: ReactNode
  onRetry?: () => void
  conflict?: FormDrawerConflict | null
  saveLabel?: string
  cancelLabel?: string
  saveDisabled?: boolean
  saveHint?: ReactNode
  footerStart?: ReactNode
  saveErrorMessage?: string
  width?: string
  side?: 'left' | 'right'
```

## FormField
Exports: `FormField`, `useFieldProps`, `FormFieldProps`

```ts
FormFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, ScopeProps
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
  success?: ReactNode
  counter?: { current: number; max: number }
  required?: boolean
  disabled?: boolean
  hideLabel?: boolean
  children: ReactNode
```

## FormGrid
Exports: `FormGrid`, `FormGridItem`, `FormSection`, `FormGridProps`, `FormGridItemProps`, `FormSectionProps`

```ts
FormGridProps extends HTMLAttributes<HTMLDivElement>, ScopeProps
  gap?: Gap
FormGridItemProps extends HTMLAttributes<HTMLDivElement>
  span?: Responsive<Span>
  newRow?: boolean
FormSectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'>
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  gap?: Gap
  children?: ReactNode
```

## Image
Exports: `Image`, `ImageProps`

```ts
ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'width' | 'height'>, ScopeProps
  src: string
  alt: string
  ratio?: string
  fit?: 'cover' | 'contain'
  rounded?: 'none' | 'md' | 'xl' | 'full'
  placeholder?: string
  fallbackSrc?: string
  priority?: boolean
  wrapperClassName?: string
```

## Input
Exports: `Input`, `Textarea`, `InputProps`, `TextareaProps`

```ts
InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>, ScopeProps
  size?: 'sm' | 'md' | 'lg'
  invalid?: boolean
  success?: boolean
  leading?: ReactNode
  trailing?: ReactNode
  wrapperClassName?: string
TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, ScopeProps
  invalid?: boolean
  success?: boolean
```

## Layout
Exports: `Container`, `Stack`, `Grid`, `ContainerProps`, `StackProps`, `GridProps`

```ts
ContainerProps extends HTMLAttributes<HTMLDivElement>, ScopeProps
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
StackProps extends HTMLAttributes<HTMLDivElement>, ScopeProps
  direction?: Responsive<'row' | 'column'>
  gap?: Responsive<Gap>
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline'
  justify?: 'start' | 'center' | 'end' | 'between'
  wrap?: boolean
GridProps extends HTMLAttributes<HTMLDivElement>, ScopeProps
  columns?: Responsive<1 | 2 | 3 | 4 | 5 | 6 | 12>
  gap?: Responsive<Gap>
  minChildWidth?: string
```

## LikeButton
Exports: `LikeButton`, `LikeButtonProps`

```ts
LikeButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'children'>, ScopeProps
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
  label?: string
  count?: number
  size?: 'sm' | 'md' | 'lg'
  tone?: 'red' | 'accent'
```

## ListFooter
Exports: `ListFooter`, `ListFooterProps`, `ListFooterPagedProps`, `ListFooterCursorProps`

```ts
ListFooterPagedProps extends Base
  paging?: 'pages'
  page: number
  pageSize: number
  total?: number
  hasNext?: boolean
  onPageChange: (page: number) => void
  count?: number
  pageSizeOptions?: number[]
  onPageSizeChange?: (size: number) => void
  loading?: boolean
ListFooterCursorProps extends Base
  paging: 'cursor'
  count: number
  total?: number
  hasMore: boolean
  onLoadMore: () => void
  loadingMore?: boolean
  error?: ReactNode
type ListFooterProps = ListFooterPagedProps | ListFooterCursorProps
```

## ListPage
Exports: `ListPage`, `ListPageProps`, `ListFilter`, `ListFilterValues`

```ts
ListPageProps <T> extends ScopeProps
  title: ReactNode
  subtitle?: ReactNode
  breadcrumb?: ReactNode
  actions?: ReactNode
  filters?: ListFilter[]
  filterValues?: ListFilterValues
  defaultFilterValues?: ListFilterValues
  onFilterValuesChange?: (values: ListFilterValues) => void
  toolbar?: ReactNode
  columns: TableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  caption?: string
  sort?: SortState | null
  onSortChange?: (sort: SortState) => void
  loading?: boolean
  refreshing?: boolean
  error?: ReactNode
  onRetry?: () => void
  status?: 'offline' | 'denied' | 'session-expired'
  statusContent?: { title?: ReactNode; description?: ReactNode; action?: ReactNode; secondaryAction?: ReactNode }
  onSignIn?: () => void
  onRequestAccess?: () => void
  emptyState?: { title?: ReactNode; description?: ReactNode; action?: ReactNode }
  noun?: string
  selectable?: boolean
  selectedKeys?: string[]
  defaultSelectedKeys?: string[]
  onSelectedKeysChange?: (keys: string[]) => void
  selectionLabel?: (row: T) => string
  bulkActions?: (selectedKeys: string[], clearSelection: () => void) => ReactNode
  footer?: ListFooterProps
  className?: string
type ListFilter = | (FilterBase & { type: 'search'
type ListFilterValues = Record<string, string | string[] | DateRange | undefined>
```

## Loader
Exports: `Loader`, `LOADER_VARIANTS`, `LoaderProps`, `LoaderVariant`

```ts
LoaderProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'>, ScopeProps
  variant?: LoaderVariant
  size?: 'sm' | 'md' | 'lg'
  label?: string
  value?: number
  max?: number
type LoaderVariant = (typeof LOADER_VARIANTS)[number]
```

## MultiSelect
Exports: `MultiSelect`, `MultiSelectProps`

```ts
MultiSelectProps extends ScopeProps
  options: (CheckboxOption & { label: string })[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  placeholder?: string
  searchable?: boolean
  selectAll?: boolean
  max?: number
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  invalid?: boolean
  success?: boolean
  required?: boolean
  id?: string
  name?: string
  'aria-describedby'?: string
  className?: string
```

## Navbar
Exports: `Navbar`, `NavbarProps`, `NavItem`

```ts
NavItem 
  label: ReactNode
  href: string
  current?: boolean
NavbarProps extends Omit<HTMLAttributes<HTMLElement>, 'children'>, ScopeProps
  brand: ReactNode
  links?: NavItem[]
  actions?: ReactNode
  sticky?: boolean
  renderLink?: (item: NavItem, props: AnchorHTMLAttributes<HTMLAnchorElement>) => ReactNode
  onLinkClick?: (item: NavItem, event: MouseEvent<HTMLAnchorElement>) => void
  menuLabel?: string
```

## OtpInput
Exports: `OtpInput`, `OtpInputProps`

```ts
OtpInputProps extends ScopeProps
  length?: number
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onComplete?: (value: string) => void
  type?: 'numeric' | 'text'
  invalid?: boolean
  disabled?: boolean
  'aria-label'?: string
  className?: string
```

## PageHeader
Exports: `PageHeader`, `PageHeaderProps`

```ts
PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'>, ScopeProps
  title: ReactNode
  subtitle?: ReactNode
  breadcrumb?: ReactNode
  actions?: ReactNode
  meta?: ReactNode
  onBack?: () => void
  backHref?: string
  backLabel?: string
  loading?: boolean
  level?: 1 | 2
```

## Pagination
Exports: `Pagination`, `PaginationProps`

```ts
PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'>, ScopeProps
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  siblings?: number
  label?: string
```

## PhotoCapture
Exports: `PhotoCapture`, `PhotoCaptureProps`

```ts
PhotoCaptureProps extends ScopeProps
  value?: string | null
  onSave: (file: File) => void | Promise<void>
  onRemove?: () => void | Promise<void>
  name?: string
  vip?: boolean
  accept?: string
  maxSize?: number
  size?: 'md' | 'lg'
  shape?: 'circle' | 'square'
  ringClassName?: string
  badge?: ReactNode
  camera?: boolean
  disabled?: boolean
  error?: ReactNode
  hint?: ReactNode
  className?: string
```

## Popover
Exports: `Popover`, `PopoverProps`

```ts
PopoverProps extends ScopeProps
  trigger: ReactElement<{ onClick?: (e: MouseEvent) => void; 'aria-expanded'?: boolean; 'aria-controls'?: string; 'aria-haspopup'?: 'dialog' }>
  children: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  side?: 'bottom' | 'top'
  align?: 'start' | 'end'
  label: string
  className?: string
```

## Progress
Exports: `Progress`, `ProgressProps`

```ts
ProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, ScopeProps
  value?: number
  max?: number
  label: ReactNode
  showValue?: boolean
  status?: 'accent' | 'success' | 'warning' | 'danger'
  size?: 'sm' | 'md'
```

## Radio
Exports: `Radio`, `RadioGroup`, `RadioProps`, `RadioGroupProps`

```ts
RadioGroupProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'onChange' | 'defaultValue'>, ScopeProps
  legend: ReactNode
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  name?: string
  inline?: boolean
RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'value'>
  value: string
  label: ReactNode
  description?: ReactNode
```

## Rating
Exports: `Rating`, `RatingProps`

```ts
RatingProps extends ScopeProps
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  max?: number
  readOnly?: boolean
  size?: 'sm' | 'md' | 'lg'
  'aria-label'?: string
  className?: string
```

## RepeatableList
Exports: `RepeatableList`, `RepeatableListProps`, `RepeatableRowApi`

```ts
RepeatableRowApi <T>
  index: number
  update: (next: T) => void
  remove: () => void
RepeatableListProps <T> extends ScopeProps
  legend: ReactNode
  value?: T[]
  defaultValue?: T[]
  onValueChange?: (rows: T[]) => void
  createItem: () => T
  renderRow: (item: T, api: RepeatableRowApi<T>) => ReactNode
  rowTitle?: string | ((item: T, index: number) => ReactNode)
  rowHeader?: (item: T, api: RepeatableRowApi<T>) => ReactNode
  isFilled?: (item: T) => boolean
  min?: number
  max?: number
  addLabel?: string
  emptyText?: ReactNode
  clearable?: boolean
  error?: ReactNode
  hint?: ReactNode
  disabled?: boolean
  noun?: string
  className?: string
```

## ScrollArea
Exports: `ScrollArea`, `ScrollAreaProps`

```ts
ScrollAreaProps extends HTMLAttributes<HTMLDivElement>, ScopeProps
  'aria-label': string
  maxHeight?: string
  horizontal?: boolean
  scrollbar?: 'thin' | 'rail' | 'overlay'
  contain?: boolean
```

## SectionCard
Exports: `SectionCard`, `SectionCardProps`

```ts
SectionCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'>, ScopeProps
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  progress?: { done: number; total: number; label?: string }
  error?: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  collapsible?: boolean
  actions?: ReactNode
  children?: ReactNode
```

## Select
Exports: `Select`, `SelectProps`, `SelectOption`

```ts
SelectOption 
  value: string
  label: string
  disabled?: boolean
SelectProps extends ScopeProps
  options?: SelectOption[]
  placeholder?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  size?: 'sm' | 'md' | 'lg'
  visibleItems?: number
  searchable?: boolean | 'auto'
  searchPlaceholder?: string
  emptyText?: string
  variant?: 'field' | 'ghost'
  invalid?: boolean
  success?: boolean
  disabled?: boolean
  required?: boolean
  id?: string
  name?: string
  'aria-describedby'?: string
  'aria-label'?: string
  className?: string
  children?: ReactNode
```

## Sidebar
Exports: `Sidebar`, `SidebarProps`, `SidebarItem`, `SidebarGroup`

```ts
SidebarItem 
  label: ReactNode
  href: string
  icon?: ReactNode
  current?: boolean
  badge?: ReactNode
  disabled?: boolean
  soon?: boolean | string
SidebarGroup 
  title?: string
  items: SidebarItem[]
  collapsible?: boolean
  defaultCollapsed?: boolean
SidebarProps extends Omit<HTMLAttributes<HTMLElement>, 'title'>, ScopeProps
  groups: SidebarGroup[]
  header?: ReactNode
  footer?: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  title?: string
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  collapsible?: boolean
  renderLink?: (item: SidebarItem, props: AnchorHTMLAttributes<HTMLAnchorElement>) => ReactNode
```

## Skeleton
Exports: `Skeleton`, `SkeletonText`, `SkeletonHandoff`, `SkeletonProps`, `SkeletonTextProps`, `SkeletonHandoffProps`

```ts
SkeletonProps extends HTMLAttributes<HTMLDivElement>, ScopeProps
  shape?: 'text' | 'rect' | 'circle'
  width?: CSSProperties['width']
  height?: CSSProperties['height']
  delay?: number
SkeletonTextProps extends HTMLAttributes<HTMLDivElement>, ScopeProps
  lines?: number
  delay?: number
SkeletonHandoffProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, ScopeProps
  loading: boolean
  skeleton: ReactNode
  children: ReactNode
  label?: string
  delay?: number
```

## Slider
Exports: `Slider`, `SliderProps`

```ts
SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'>, ScopeProps
  format?: (value: number) => string
  showValue?: boolean
```

## Spinner
Exports: `Spinner`, `SpinnerProps`, `SpinnerVariant`

```ts
SpinnerProps extends HTMLAttributes<HTMLSpanElement>, ScopeProps
  size?: 'sm' | 'md' | 'lg'
  variant?: SpinnerVariant
  label?: string
type SpinnerVariant = 'bars' | 'comet' | 'pulse' | 'dots' | 'orbit' | 'ring'
```

## StatCard
Exports: `StatCard`, `StatCardProps`

```ts
StatCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, ScopeProps
  label: ReactNode
  value: ReactNode
  icon?: ReactNode
  delta?: {
  value: string
  direction: 'up' | 'down' | 'flat'
  good?: boolean
  label?: string
  trend?: number[]
  loading?: boolean
  error?: ReactNode
  onRetry?: () => void
  updated?: ReactNode
```

## Stepper
Exports: `Stepper`, `StepperProps`, `Step`

```ts
Step 
  label: ReactNode
  description?: ReactNode
StepperProps extends HTMLAttributes<HTMLOListElement>, ScopeProps
  steps: Step[]
  current: number
```

## SummaryCard
Exports: `SummaryCard`, `SummaryCardProps`, `SummaryRow`

```ts
SummaryRow 
  label: ReactNode
  value?: ReactNode
  id?: string
SummaryCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'>, ScopeProps
  avatar?: ReactNode
  name?: string
  photoUrl?: string
  title?: ReactNode
  subtitle?: ReactNode
  badges?: ReactNode
  rows: SummaryRow[]
  progress?: { value: number; max: number; label?: ReactNode }
  placeholder?: string
  loading?: boolean
  emptyHint?: ReactNode
  footer?: ReactNode
  heading?: ReactNode
```

## Switch
Exports: `Switch`, `SwitchProps`, `SwitchShape`

```ts
SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'>, ScopeProps
  label?: ReactNode
  description?: ReactNode
  shape?: SwitchShape
  labels?: boolean
  size?: 'sm' | 'md' | 'lg'
  onLabel?: string
  offLabel?: string
  squash?: boolean
type SwitchShape = | 'refined' | 'slant' | 'round' | 'cyber' | 'quantum' | 'liquid' | 'hologram' | 'kinetic'
```

## Table
Exports: `Table`, `TableProps`, `TableColumn`, `SortState`

```ts
TableColumn <T>
  key: string
  header: ReactNode
  label?: string
  render?: (row: T) => ReactNode
  align?: 'left' | 'right' | 'center'
  sortable?: boolean
  hideBelow?: 'sm' | 'md' | 'lg'
SortState 
  key: string; direction: 'asc' | 'desc'
TableProps <T> extends ScopeProps
  columns: TableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  caption: string
  captionVisible?: boolean
  loading?: boolean
  refreshing?: boolean
  error?: ReactNode
  onRetry?: () => void
  empty?: ReactNode
  sort?: SortState | null
  onSortChange?: (sort: SortState) => void
  selectable?: boolean
  selectedKeys?: string[]
  defaultSelectedKeys?: string[]
  onSelectedKeysChange?: (keys: string[]) => void
  selectionLabel?: (row: T) => string
  stackOnMobile?: boolean
  stickyHeader?: boolean
  className?: string
```

## Tabs
Exports: `Tabs`, `TabList`, `Tab`, `TabPanel`, `TabsProps`, `TabProps`

```ts
TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>, ScopeProps
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
TabProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'onClick'>
  value: string
  disabled?: boolean
  children: ReactNode
```

## TextFields
Exports: `PasswordInput`, `SearchInput`, `NumberInput`, `TagsInput`, `PhoneInput`, `CurrencyInput`, `PasswordInputProps`, `SearchInputProps`, `NumberInputProps`, `TagsInputProps`, `PhoneInputProps`, `CurrencyInputProps`, `CountryCodeOption`

```ts
SearchInputProps extends Omit<InputProps, 'type' | 'trailing' | 'leading' | 'value' | 'defaultValue' | 'onChange'>
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSearch?: (value: string) => void
  debounceMs?: number
  loading?: boolean
  clearLabel?: string
  expandable?: boolean
  expandedWidth?: string
  expandLabel?: string
NumberInputProps extends ScopeProps
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  precision?: number
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  invalid?: boolean
  success?: boolean
  required?: boolean
  id?: string
  name?: string
  placeholder?: string
  'aria-label'?: string
  'aria-describedby'?: string
  decrementLabel?: string
  incrementLabel?: string
  className?: string
TagsInputProps extends ScopeProps
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  placeholder?: string
  max?: number
  validate?: (tag: string) => string | undefined
  separators?: string[]
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  invalid?: boolean
  success?: boolean
  required?: boolean
  id?: string
  name?: string
  'aria-describedby'?: string
  className?: string
CountryCodeOption 
  code: string; label: string
PhoneInputProps extends ScopeProps
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  countryCode?: string
  defaultCountryCode?: string
  onCountryCodeChange?: (code: string) => void
  countryCodes?: CountryCodeOption[]
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  invalid?: boolean
  success?: boolean
  required?: boolean
  id?: string
  name?: string
  placeholder?: string
  'aria-label'?: string
  'aria-describedby'?: string
  className?: string
CurrencyInputProps extends ScopeProps
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  symbol?: string
  locale?: string
  decimals?: number
  min?: number
  max?: number
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  invalid?: boolean
  success?: boolean
  required?: boolean
  id?: string
  name?: string
  placeholder?: string
  'aria-label'?: string
  'aria-describedby'?: string
  className?: string
type PasswordInputProps = Omit<InputProps, 'type' | 'trailing'> & { showLabel?: string
```

## ThemeProvider
Exports: `ThemeProvider`, `useTheme`, `useOptionalTheme`, `Portal`, `ThemeProviderProps`, `ThemeState`, `ACCENTS`, `Accent`, `Mode`, `ScopeProps`

```ts
ThemeState 
  mode: Mode
  accent: Accent
  glass: boolean
  liquid: boolean
  setMode: (m: Mode) => void
  setAccent: (a: Accent) => void
  setGlass: (g: Glass) => void
ThemeProviderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>
  children?: ReactNode
  defaultMode?: Mode
  defaultAccent?: Accent
  defaultGlass?: Glass
  page?: boolean
  storageKey?: string
```

## TimePicker
Exports: `TimePicker`, `TimePickerProps`, `TimeColumns`, `TimeColumnsProps`, `TimeClock`, `TimeClockProps`, `TimeRangePicker`, `TimeRangePickerProps`, `TimeRange`

```ts
TimeClockProps extends ScopeProps, TimeRules
  value?: string | null
  onChange?: (value: string) => void
  hour12?: boolean
  minuteStep?: number
  locale?: string
  label?: string
  size?: 'md' | 'sm'
  className?: string
TimeColumnsProps extends ScopeProps, TimeRules
  value?: string | null
  onChange?: (value: string) => void
  hour12?: boolean
  minuteStep?: number
  locale?: string
  label?: string
  className?: string
TimePickerProps extends ScopeProps, TimeRules
  value?: string | null
  defaultValue?: string | null
  defaultToNow?: boolean
  onValueChange?: (value: string | null) => void
  onValidityChange?: (error: string | null) => void
  hour12?: boolean
  minuteStep?: number
  locale?: string
  placeholder?: string
  size?: 'sm' | 'md' | 'lg'
  showNow?: boolean
  disabled?: boolean
  invalid?: boolean
  success?: boolean
  required?: boolean
  id?: string
  name?: string
  clearable?: boolean
  'aria-describedby'?: string
  className?: string
TimeRange 
  start: string | null; end: string | null
TimeRangePickerProps extends ScopeProps, TimeRules
  value?: TimeRange
  defaultValue?: TimeRange
  onValueChange?: (value: TimeRange) => void
  allowOvernight?: boolean
  minDuration?: number
  maxDuration?: number
  onValidityChange?: (error: string | null) => void
  hour12?: boolean
  minuteStep?: number
  locale?: string
  placeholder?: string
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  invalid?: boolean
  success?: boolean
  required?: boolean
  id?: string
  name?: string
  clearable?: boolean
  'aria-describedby'?: string
  className?: string
```

## Timeline
Exports: `Timeline`, `TimelineProps`, `TimelineItem`

```ts
TimelineItem 
  id: string
  title: ReactNode
  description?: ReactNode
  time?: ReactNode
  status?: 'done' | 'current' | 'upcoming' | 'error'
  icon?: ReactNode
TimelineProps extends HTMLAttributes<HTMLOListElement>, ScopeProps
  items: TimelineItem[]
```

## Toast
Exports: `ToastProvider`, `useToast`, `ToastOptions`

```ts
ToastAction 
  label: string
  onClick: () => void
  dismissOnClick?: boolean
ToastOptions 
  title: ReactNode
  description?: ReactNode
  status?: 'info' | 'success' | 'warning' | 'danger'
  duration?: number
  action?: ToastAction
  secondaryAction?: ToastAction
```

## Toggle
Exports: `Toggle`, `ToggleGroup`, `ToggleGroupItem`, `SegmentedControl`, `ToggleProps`, `ToggleGroupProps`, `SegmentedControlProps`, `SegmentedOption`

```ts
ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'>, ScopeProps
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
  variant?: 'soft' | 'outline'
  size?: 'sm' | 'md' | 'lg'
SegmentedOption 
  value: string; label: string; disabled?: boolean
SegmentedControlProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'>, ScopeProps
  options: SegmentedOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (v: string) => void
  'aria-label': string
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
  clearable?: boolean
  name?: string
type ToggleGroupProps = BaseGroupProps & ( | { type?: 'single'
```

## Tooltip
Exports: `Tooltip`, `TooltipProps`

```ts
TooltipProps extends ScopeProps
  content: ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
  delay?: number
  children: ReactElement<{ 'aria-describedby'?: string }>
```

## Typography
Exports: `Heading`, `Text`, `Link`, `Kbd`, `Code`, `HeadingProps`, `TextProps`, `LinkProps`

```ts
HeadingProps extends HTMLAttributes<HTMLHeadingElement>, ScopeProps
  level?: 1 | 2 | 3 | 4 | 5 | 6
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
TextProps extends HTMLAttributes<HTMLElement>, ScopeProps
  as?: ElementType
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  tone?: 'default' | 'muted' | 'accent' | 'success' | 'warning' | 'danger'
  weight?: 'normal' | 'medium' | 'semibold' | 'bold'
  clamp?: 1 | 2 | 3 | 4
  measure?: boolean
LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement>, ScopeProps
  external?: boolean
  underline?: boolean
```

## Wizard
Exports: `Wizard`, `WizardProps`, `WizardStep`

```ts
WizardStep 
  id: string
  label: ReactNode
  description?: ReactNode
  content: ReactNode
  validate?: () => boolean | Promise<boolean>
  error?: ReactNode
WizardProps extends ScopeProps
  steps: WizardStep[]
  current?: number
  defaultCurrent?: number
  onCurrentChange?: (step: number) => void
  onComplete?: () => void | Promise<void>
  backLabel?: string
  nextLabel?: string
  completeLabel?: string
  className?: string

```
