import { describe, expect, it } from 'vitest';
import { normalizeMathDelimiters } from './math';

describe('normalizeMathDelimiters', () => {
  it('turns inline \\( \\) into $$ $$', () => {
    expect(normalizeMathDelimiters('We write \\(10+4\\equiv2\\pmod{12}\\) here, and \\(G=(5,1)\\).')).toBe(
      'We write $$10+4\\equiv2\\pmod{12}$$ here, and $$G=(5,1)$$.',
    );
  });

  it('turns a \\[ \\] block into a $$ fence', () => {
    expect(normalizeMathDelimiters('Take\n\n\\[\ny^2 \\equiv x^3+2x+2 \\pmod{17}.\n\\]\n\nNext')).toBe(
      'Take\n\n$$\ny^2 \\equiv x^3+2x+2 \\pmod{17}.\n$$\n\nNext',
    );
  });

  it('leaves code fences and inline code alone', () => {
    const md = '```text\n\\(a\\)\n\\[\n```\nSee `\\(b\\)` and \\(c\\).';
    expect(normalizeMathDelimiters(md)).toBe('```text\n\\(a\\)\n\\[\n```\nSee `\\(b\\)` and $$c$$.');
  });

  it('leaves dollar prices and ordinary parentheses alone', () => {
    const md = 'GATE cost $8.40 against $16.20 (48% less).';
    expect(normalizeMathDelimiters(md)).toBe(md);
  });
});
