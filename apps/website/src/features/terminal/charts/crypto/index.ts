import type { ReactElement } from 'react';
import { CURVE_CHARTS } from './curves';
import { HASH_CHARTS } from './hash';
import { LATTICE_CHARTS } from './lattice';
import { MESSAGING_CHARTS } from './messaging';
import { NUMBER_CHARTS } from './numbers';
import { RISK_CHARTS } from './risks';
import { SYMMETRIC_CHARTS } from './symmetric';

/** The figures of "How cryptography keeps a message secret", by the name a post's ```chart block uses. */
export const CRYPTO_CHARTS: Record<string, () => ReactElement> = {
  ...MESSAGING_CHARTS,
  ...SYMMETRIC_CHARTS,
  ...NUMBER_CHARTS,
  ...CURVE_CHARTS,
  ...LATTICE_CHARTS,
  ...HASH_CHARTS,
  ...RISK_CHARTS,
};
