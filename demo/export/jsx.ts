/**
 * Tiny, forgiving JSX/TS source scanners used by the component exporter.
 * They read the catalogue's own source so the exported docs show real, working usage.
 */

const NAME_CHAR = /[A-Za-z0-9_$.:-]/;

/** Skip a `{ ... }` block (string / template aware). Returns the index just after the closing brace, or -1. */
function skipBraces(src: string, start: number): number {
  let depth = 0;
  for (let i = start; i < src.length; i++) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      i++;
      while (i < src.length && src[i] !== quote) {
        if (src[i] === '\\') i++;
        i++;
      }
      continue;
    }
    if (ch === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return i + 1;
    }
  }
  return -1;
}

/** Parse one JSX element starting at `<`. Returns the index just after it, or -1 when it can't be parsed. */
function parseElement(src: string, start: number, guard = { n: 0 }): number {
  if (++guard.n > 4000) return -1;
  let i = start + 1;
  while (i < src.length && NAME_CHAR.test(src[i])) i++;
  // generic arguments: <ListPage<Patient> ...>
  if (src[i] === '<') {
    let d = 0;
    for (; i < src.length; i++) {
      if (src[i] === '<') d++;
      else if (src[i] === '>' && --d === 0) { i++; break; }
    }
  }
  // attributes
  while (i < src.length) {
    const ch = src[i];
    if (ch === '{') {
      i = skipBraces(src, i);
      if (i < 0) return -1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const q = ch;
      i++;
      while (i < src.length && src[i] !== q) i++;
      i++;
      continue;
    }
    if (ch === '/' && src[i + 1] === '>') return i + 2;
    if (ch === '>') { i++; break; }
    i++;
  }
  // children until the matching closing tag
  while (i < src.length) {
    const ch = src[i];
    if (ch === '{') {
      i = skipBraces(src, i);
      if (i < 0) return -1;
      continue;
    }
    if (ch === '<') {
      if (src[i + 1] === '/') {
        const close = src.indexOf('>', i);
        return close < 0 ? -1 : close + 1;
      }
      if (/[A-Za-z>]/.test(src[i + 1] ?? '')) {
        i = parseElement(src, i, guard);
        if (i < 0) return -1;
        continue;
      }
    }
    i++;
  }
  return -1;
}

function dedent(text: string): string {
  const lines = text.split('\n');
  const indents = lines.slice(1).filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length);
  const min = indents.length ? Math.min(...indents) : 0;
  return [lines[0], ...lines.slice(1).map((l) => l.slice(Math.min(min, l.match(/^ */)![0].length)))].join('\n');
}

export interface Example {
  code: string;
  score: number;
}

/** Every `<Tag ...>...</Tag>` in `src` that is small enough to read as a snippet, best first. */
export function findJsxExamples(src: string, tag: string, maxLines = 24): Example[] {
  const found = new Map<string, Example>();
  const re = new RegExp(`<${tag}(?=[\\s>/<])`, 'g');
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const end = parseElement(src, m.index);
    if (end < 0) continue;
    const code = dedent(src.slice(m.index, end).replace(/^\s+/, ''));
    const lineCount = code.split('\n').length;
    if (lineCount > maxLines) continue;
    const props = new Set([...code.matchAll(/\s([A-Za-z][\w-]*)=/g)].map((p) => p[1]));
    // Reward real usage (a few props), prefer short self-contained snippets, and avoid ones that lean on
    // catalogue internals (demo classes, block-bodied handlers, .map loops, nested ternaries).
    const demoRefs = (code.match(/demo-|FUTURISTIC|setMobileNav|handleNav|simulated/g) ?? []).length;
    const blockArrows = (code.match(/=>\s*\{/g) ?? []).length;
    const loops = (code.match(/\.(map|some|filter|reduce)\(|Object\./g) ?? []).length;
    const ternaries = (code.match(/\s\?\s/g) ?? []).length;
    const score =
      Math.min(props.size, 5) * 2 + Math.min(lineCount, 5) - Math.max(0, lineCount - 10) / 2 -
      demoRefs * 6 - blockArrows * 3 - loops * 3 - ternaries * 2;
    if (!found.has(code)) found.set(code, { code, score });
  }
  return [...found.values()].sort((a, b) => b.score - a.score);
}

/** Balanced `export interface X { ... }` / `export type X = ...;` declarations (with their JSDoc) keyed by name. */
export function extractDeclarations(src: string): Map<string, { kind: 'interface' | 'type'; code: string }> {
  const out = new Map<string, { kind: 'interface' | 'type'; code: string }>();
  const re = /^export (interface|type) (\w+)/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const kind = m[1] as 'interface' | 'type';
    const start = m.index;
    let i = start;
    let depth = 0;
    let end = -1;
    for (; i < src.length; i++) {
      const ch = src[i];
      if (ch === '"' || ch === "'" || ch === '`') {
        const q = ch;
        i++;
        while (i < src.length && src[i] !== q) { if (src[i] === '\\') i++; i++; }
        continue;
      }
      if (ch === '{' || ch === '(' || ch === '[') depth++;
      else if (ch === '}' || ch === ')' || ch === ']') {
        depth--;
        if (kind === 'interface' && depth === 0) { end = i + 1; break; }
      } else if (ch === ';' && depth === 0 && kind === 'type') { end = i + 1; break; }
    }
    if (end < 0 || end - start > 6000) continue;
    // include a JSDoc block directly above, if any
    let from = start;
    const before = src.slice(0, start).replace(/[ \t]*$/, '');
    if (before.endsWith('*/')) {
      const open = before.lastIndexOf('/**');
      if (open >= 0 && !before.slice(open, -2).includes('\n\n')) from = open;
    }
    out.set(m[2], { kind, code: src.slice(from, end).trim() });
  }
  return out;
}

/** Names exported by a source file, split into runtime values and types. */
export function extractExports(src: string): { values: string[]; types: string[] } {
  const values = new Set<string>();
  const types = new Set<string>();
  for (const m of src.matchAll(/^export\s+(?:async\s+)?(function|const|class|enum|interface|type)\s+(\w+)/gm)) {
    (m[1] === 'interface' || m[1] === 'type' ? types : values).add(m[2]);
  }
  return { values: [...values], types: [...types] };
}
