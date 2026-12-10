import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SITE } from '@/lib/site';
import { CompanyList } from './CompanyList';

describe('CompanyList', () => {
  it('lists every company with a product overlay, and not Cypher itself', () => {
    render(<CompanyList companies={SITE.companies} />);
    const names = screen.getAllByRole('button').map((button) => button.textContent);
    expect(names).toEqual(['AURA', 'ZODE', 'Wilder World', 'Z Chain', 'ZERO']);
    expect(screen.queryByRole('button', { name: 'CYPHER' })).toBeNull();
  });
});
