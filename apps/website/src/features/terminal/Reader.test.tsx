import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { WritingPost } from './data';
import { Reader } from './Reader';

const post = (bodyMd: string): WritingPost => ({
  id: '00000000-0000-4000-8000-000000000000',
  site: 'cypher',
  kind: 'news',
  slug: 'test',
  title: 'Test',
  summary: '',
  publishedAt: '2026-12-06T12:00:00.000Z',
  canonicalUrl: 'https://cypher.net/news/test',
  href: '/test',
  bodyMd,
  authorName: 'Cypher Research',
  sources: [],
});

describe('Reader math', () => {
  it('typesets inline and display math, even at the start of a line', () => {
    const { container } = render(
      <Reader
        post={post('\\(G=(5,1)\\) fits, and \\(5\\times5\\) lands on 2.\n\n\\[\ny^2 \\equiv x^3+2x+2 \\pmod{17}.\n\\]\n')}
        company="CYPHER"
      />,
    );
    expect(container.querySelectorAll('.katex').length).toBe(3);
    expect(container.querySelectorAll('.katex-display').length).toBe(1);
    expect(container.querySelector('.katex-error')).toBeNull();
    expect(container.querySelector('pre')).toBeNull();
    expect(container.textContent).toContain('fits, and');
  });

  it('keeps dollar amounts as text', () => {
    const { container } = render(<Reader post={post('It cost $8.40 against $16.20.')} company="AURA" />);
    expect(container.querySelector('.katex')).toBeNull();
    expect(container.textContent).toContain('$8.40 against $16.20');
  });
});
