import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { extractSources } from '@/features/research/extract';
import type { WritingPost } from '../../data';
import { Reader } from '../../Reader';
import { isChart, PostChart } from '../PostChart';
import { CRYPTO_CHARTS } from '.';

const POST = 'content/posts/how-cryptography-keeps-a-message-secret.md';

describe('crypto charts', () => {
  it.each(Object.keys(CRYPTO_CHARTS))('%s is registered and renders a labelled figure', (name) => {
    expect(isChart(name)).toBe(true);
    const { container } = render(<PostChart name={name} />);
    const figure = container.querySelector('figure');
    expect(figure).not.toBeNull();
    const title = figure?.getAttribute('aria-labelledby');
    expect(title && container.querySelector(`[id="${title}"]`)?.textContent).toBeTruthy();
  });

  it('describes every plot to screen readers', () => {
    for (const name of Object.keys(CRYPTO_CHARTS)) {
      const { container, unmount } = render(<PostChart name={name} />);
      for (const img of container.querySelectorAll('[role="img"]')) {
        expect(img.getAttribute('aria-label'), `${name} has an unlabelled image`).toBeTruthy();
      }
      unmount();
    }
  });
});

describe('the cryptography post', () => {
  const file = readFileSync(join(process.cwd(), POST), 'utf8');
  const [, frontmatter = '', body = ''] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(file) ?? [];

  it('has the title, slug and site it is published under', () => {
    expect(frontmatter).toContain('title: "How cryptography keeps a message secret"');
    expect(frontmatter).toContain('slug: how-cryptography-keeps-a-message-secret');
    expect(frontmatter).toMatch(/^site: cypher$/m);
    expect(frontmatter).toMatch(/^kind: news$/m);
    const summary = /^summary: (.*)$/m.exec(frontmatter)?.[1] ?? '';
    expect(summary.length).toBeGreaterThan(0);
    expect(summary.length).toBeLessThanOrEqual(320);
  });

  it('names every crypto chart, and only charts this build can draw', () => {
    const names = [...body.matchAll(/```chart\n([^\n]+)\n```/g)].map((m) => m[1].trim());
    for (const name of names) expect(isChart(name), name).toBe(true);
    expect([...names].sort()).toEqual(Object.keys(CRYPTO_CHARTS).sort());
    expect(body).not.toContain('```text');
  });

  it('cites only sources it lists, and lists each number once', () => {
    const [text, sources = ''] = body.split(/\n## Sources\n/);
    const listed = [...sources.matchAll(/^(\d+)\. /gm)].map((m) => Number(m[1]));
    expect(listed).toEqual(listed.map((_, i) => i + 1));
    const cited = new Set([...text.matchAll(/\[(\d{1,3})\]\(https?:/g)].map((m) => Number(m[1])));
    for (const n of cited) expect(listed, `source ${n}`).toContain(n);
    for (const n of listed) expect(cited.has(n), `source ${n} is never cited`).toBe(true);
  });

  it('renders in the reader with every figure and its math typeset', () => {
    const sources = extractSources(body).map((s) => ({ ...s, sourceId: s.urlKey, citedBy: 1 }));
    const post: WritingPost = {
      id: '00000000-0000-4000-8000-000000000001',
      site: 'cypher',
      kind: 'news',
      slug: 'how-cryptography-keeps-a-message-secret',
      title: 'How cryptography keeps a message secret',
      summary: '',
      publishedAt: '2026-12-06T12:00:00.000Z',
      canonicalUrl: 'https://cypher.net/news/how-cryptography-keeps-a-message-secret',
      href: '/how-cryptography-keeps-a-message-secret',
      bodyMd: body,
      authorName: 'Cypher Research',
      sources,
    };
    const { container } = render(<Reader post={post} company="CYPHER" />);
    expect(container.querySelectorAll('figure').length).toBe(Object.keys(CRYPTO_CHARTS).length);
    expect(container.querySelectorAll('.katex').length).toBeGreaterThan(30);
    expect(container.querySelectorAll('.katex-display').length).toBe(2);
    expect(container.querySelector('.katex-error')).toBeNull();
    expect(container.textContent).not.toMatch(/\\\(|\\\[/);
    expect(container.querySelectorAll('sup a[aria-label^="Source"]').length).toBeGreaterThanOrEqual(8);
  });
});
