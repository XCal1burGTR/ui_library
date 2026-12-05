export type ChangelogCategory =
  | 'Added'
  | 'Changed'
  | 'Improved'
  | 'Fixed'
  | 'Deprecated'
  | 'Removed'
  | 'Security'
  | (string & {});

export interface ChangelogChange {
  category?: ChangelogCategory;
  text: string;
}

export interface ChangelogRelease {
  version: string;
  date?: string;
  title?: string;
  summary?: string;
  changes: ChangelogChange[];
}

const RELEASE_RE = /^##\s+\[?v?([^\]\s]+)\]?(?:\s+[-–—]\s+(.+?)|\s*\(([^)]+)\))?(?:\s+[-–—]\s+(.+))?$/i;
const CATEGORY_RE = /^###\s+(.+)$/;
const BULLET_RE = /^[-*]\s+(.+)$/;

/** Parses Keep-a-Changelog style markdown into structured release notes. */
export function parseChangelog(markdown: string): ChangelogRelease[] {
  const releases: ChangelogRelease[] = [];
  let current: ChangelogRelease | null = null;
  let currentCategory: ChangelogCategory | undefined;

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const rel = line.match(RELEASE_RE);
    if (rel) {
      current = {
        version: rel[1].trim(),
        date: (rel[2] || rel[3] || '').trim() || undefined,
        title: rel[4]?.trim() || undefined,
        changes: [],
      };
      releases.push(current);
      currentCategory = undefined;
      continue;
    }

    if (!current) continue;

    const cat = line.match(CATEGORY_RE);
    if (cat) {
      currentCategory = cat[1].trim();
      continue;
    }

    const bullet = line.match(BULLET_RE);
    if (bullet) {
      current.changes.push({
        category: currentCategory,
        text: bullet[1].trim(),
      });
      continue;
    }

    if (!currentCategory && !current.summary && !line.startsWith('#')) {
      current.summary = line;
    }
  }

  return releases;
}
