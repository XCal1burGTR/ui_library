# Changelog

All notable changes to Xtremisx UI are documented in this file.

## [0.2.0] - 2026-12-05
### Added
- `Changelog` component, `ChangelogDialog`, `useVersionCheck` hook, and `parseChangelog` utility for built-in release notes and subtle live update prompts.
- Automatic `version.json` manifest emitted on every `vite build` (with `no-cache` headers) so previously open tabs detect new deployments and offer a subtle toast with a `Refresh` button.
- New components: `Action` (`RowActions`), `Banner`, `AvatarGroup`, `DescriptionList`, `PhoneInput`, `CurrencyInput`, and `Wizard`.
- Bulk row selection (`selectable`, `selectedKeys`, `bulkActions`) and status overrides (`offline`, `denied`, `session-expired`) on `Table` and `ListPage`.
- Per-row `rowHeader` slot on `RepeatableList`, `look="segmented"` on `ChipChoice`, and `clearable` support on `SegmentedControl`.

### Improved
- Standardized all buttons on the Precision Capsule silhouette (`border-radius: 9999px`) with hairline borders and spring press feedback.
- Upgraded studio Light/Dark/Glass color tokens (`#f8f8f7` paper, `#0b0b0c` carbon, split `--xu-accent` vs `--xu-accent-solid`), added `teal` and `pink` brand accents, and made nested `mode` overrides re-evaluate accent and surface contrast cleanly.
- Switched date and time pickers to default to a 24-hour clock (`hour12` opt-in).

### Fixed
- Portalled `DropdownMenu` and `Popover` into `closest('dialog') ?? document.body` so tables and scrollable containers never clip menus.
- Fixed Dark + Glass border contrast on `ChoiceCards` using theme-aware CSS custom properties instead of `xu:dark:` media queries.

## [0.1.0] - 2026-12-02
### Added
- Initial release of Xtremisx UI component library, Module Federation remote, and interactive catalogue.
