'use client';

import { useState } from 'react';
import { productById, type Product } from '@/components/ProductGrid';
import { ProductModal } from '@/components/ProductModal';
import type { Company } from '@/lib/site';
import styles from './Workspace.module.css';

/**
 * Each company opens its product overlay. Companies without one (Cypher
 * itself, listed only for its label and `?company=` filter) are left out, so
 * the panel never shows a button that does nothing.
 */
export function CompanyList({ companies }: { companies: Company[] }) {
  const [overlay, setOverlay] = useState<Product | null>(null);
  const listed = companies.flatMap((company) => {
    const product = productById(company.id);
    return product ? [{ company, product }] : [];
  });

  return (
    <>
      <ul className={styles.rows}>
        {listed.map(({ company, product }) => (
          <li key={company.id}>
            <button className={styles.company} type="button" onClick={() => setOverlay(product)}>
              <span className={styles.companyName}>{company.label}</span>
            </button>
          </li>
        ))}
      </ul>
      {overlay && <ProductModal product={overlay} gridRect={null} onClose={() => setOverlay(null)} />}
    </>
  );
}
