/**
 * Posts write math the LaTeX way, `\( … \)` inline and `\[ … \]` on lines of
 * their own for a display equation. Markdown would read `\(` as an escaped
 * parenthesis, so before parsing these become remark-math's delimiters:
 * `$$…$$` within a line, and a `$$` fence around a display block. Single
 * dollars stay text (remark-math runs with `singleDollarTextMath: false`), so
 * prices like "$8.40" never turn into math.
 *
 * Code blocks and inline code are left exactly as written.
 */

const FENCE_RE = /^\s{0,3}(`{3,}|~{3,})/;
const INLINE_RE = /\\\((.+?)\\\)/g;

/** Rewrites one line's `\( … \)` outside inline code spans. */
function inlineMath(line: string): string {
  return line
    .split(/(`+[^`]*`+)/)
    .map((part, i) => (i % 2 === 1 ? part : part.replace(INLINE_RE, (_, tex: string) => `$$${tex.trim()}$$`)))
    .join('');
}

/** The Markdown with LaTeX math delimiters turned into remark-math's. */
export function normalizeMathDelimiters(markdown: string): string {
  const out: string[] = [];
  let fence: string | null = null;
  let inDisplay = false;
  for (const line of markdown.split('\n')) {
    const marker = FENCE_RE.exec(line)?.[1];
    if (fence) {
      if (marker && marker[0] === fence[0] && marker.length >= fence.length) fence = null;
      out.push(line);
      continue;
    }
    if (marker && !inDisplay) {
      fence = marker;
      out.push(line);
      continue;
    }
    const trimmed = line.trim();
    if (!inDisplay && trimmed === '\\[') {
      inDisplay = true;
      out.push('$$');
    } else if (inDisplay && trimmed === '\\]') {
      inDisplay = false;
      out.push('$$');
    } else {
      out.push(inDisplay ? line : inlineMath(line));
    }
  }
  return out.join('\n');
}
