/**
 * Publishes a post kept in content/posts through the content API, the way a
 * company site's editor would, so its sources are indexed and the cache is
 * expired like any other save:
 *
 *   CYPHER_API_KEY=… npm run posts:publish -- --base https://cypher.net \
 *     --author-name "…" --author-email … content/posts/<slug>.md
 *
 * The file starts with frontmatter (title, slug, summary, and optionally site
 * and kind, which default to the --site flag and news). Running it again
 * updates the post in place. It only ever talks to the API: it never touches
 * the database, so it can't set a publish date; the API stamps the time a
 * post is first published.
 */
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

const { values: args, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    base: { type: 'string', default: 'http://localhost:3000' },
    key: { type: 'string' },
    site: { type: 'string' },
    'author-id': { type: 'string' },
    'author-name': { type: 'string' },
    'author-email': { type: 'string' },
    'editor-email': { type: 'string' },
    'dry-run': { type: 'boolean', default: false },
  },
});

const TIMEOUT_MS = 30_000;

function fail(message) {
  console.error(`[publish] ${message}`);
  process.exit(1);
}

/** The frontmatter's `key: value` lines, and the Markdown after it. */
function parsePost(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!match) fail('The file needs frontmatter between --- lines.');
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = /^([a-zA-Z]+):\s*(.*)$/.exec(line);
    if (!field) continue;
    meta[field[1]] = field[2].trim().replace(/^(["'])(.*)\1$/, '$2');
  }
  return { meta, body: match[2].replace(/^\s*\n/, '') };
}

async function api(method, path, body) {
  const response = await fetch(`${args.base.replace(/\/+$/, '')}/api/v1${path}`, {
    method,
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) fail(`${method} ${path}: ${response.status} ${json.error?.message ?? response.statusText}`);
  return json;
}

const [file] = positionals;
if (!file) fail('Pass the post file, e.g. content/posts/my-post.md.');
const key = args.key ?? process.env.CYPHER_API_KEY;
if (!key) fail('Pass --key or set CYPHER_API_KEY to the site key.');

const { meta, body } = parsePost(await readFile(file, 'utf8'));
const site = args.site ?? meta.site;
const kind = meta.kind ?? 'news';
for (const [name, value] of Object.entries({ title: meta.title, slug: meta.slug, site })) {
  if (!value) fail(`Missing ${name} (frontmatter${name === 'site' ? ' or --site' : ''}).`);
}

const draft = { kind, slug: meta.slug, title: meta.title, summary: meta.summary ?? '', bodyMd: body, version: '', coverPathname: null };
if (args['dry-run']) {
  console.log(`[publish] would publish ${site}/${kind}/${meta.slug}: "${meta.title}", ${body.length} characters.`);
  process.exit(0);
}

const { posts } = await api('GET', `/sites/${site}/posts?status=all`);
let post = posts.find((candidate) => candidate.slug === meta.slug);
if (!post) {
  const author = { userId: args['author-id'] ?? `${site}-research`, name: args['author-name'], email: args['author-email'] };
  if (!author.name || !author.email) fail('A new post needs --author-name and --author-email.');
  ({ post } = await api('POST', `/sites/${site}/posts`, { kind, author }));
  console.log(`[publish] created draft ${post.id}.`);
}

const editorEmail = args['editor-email'] ?? args['author-email'] ?? post.author?.email;
const saved = await api('PATCH', `/sites/${site}/posts/${post.id}`, { draft, publish: true, editorEmail });
if (saved.post.slug !== meta.slug) fail(`Saved under /${saved.post.slug}, not /${meta.slug}: that slug is taken.`);
console.log(
  `[publish] ${saved.post.status} ${args.base.replace(/\/+$/, '')}/${saved.post.slug}, citing ${saved.post.sources?.length ?? 0} sources.`,
);
if (meta.date) {
  console.log(`[publish] The frontmatter date (${meta.date}) is not sent: a post keeps the time the API stamped when it was first published.`);
}
