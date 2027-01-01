/**
 * Everything a host app can import at runtime, e.g.
 *   const { Button } = await import('xtremisxUi/Button')
 *   import { ThemeProvider } from 'xtremisxUi/ThemeProvider'
 *
 * Each component is exposed individually so hosts only download what they use,
 * plus './all' for the whole kit and './styles' for the compiled CSS.
 */
export const components = [
  'ThemeProvider',
  // core
  'Button', 'Input', 'Select', 'Checkbox', 'Radio', 'Switch', 'Card', 'Badge',
  'Avatar', 'AvatarGroup', 'Alert', 'Banner', 'Toast', 'Dialog', 'Tabs', 'Tooltip',
  // data & layout
  'Table', 'Pagination', 'Skeleton', 'EmptyState', 'Layout', 'Drawer',
  // forms & navigation
  'FormField', 'Combobox', 'DatePicker', 'TimePicker', 'TextFields', 'MultiSelect', 'Typography', 'Navbar', 'Breadcrumb', 'Sidebar', 'BottomNav',
  // toggles, feedback, overlays, inputs
  'Toggle', 'LikeButton', 'Spinner', 'Loader', 'Progress', 'Slider', 'Divider', 'Chip', 'Accordion', 'Popover', 'DropdownMenu', 'Stepper', 'FileUpload', 'OtpInput', 'Rating',
  // display, feedback, utilities
  'StatCard', 'Timeline', 'Image', 'CircularProgress', 'CopyButton', 'ConfirmDialog', 'Collapsible', 'ScrollArea', 'Changelog',
  // page & form building blocks
  'PageHeader', 'ListFooter', 'ListPage', 'CommandPalette', 'ChoiceCards', 'RepeatableList', 'SectionCard', 'FormDrawer', 'FormGrid', 'PhotoCapture', 'ChangeList', 'SummaryCard', 'Action', 'DescriptionList', 'Wizard',
] as const;

export const exposes: Record<string, string> = {
  './all': './src/index.ts',
  './styles': './src/styles/index.css',
  ...Object.fromEntries(components.map((name) => [`./${name}`, `./src/components/${name}/index.ts`])),
};
