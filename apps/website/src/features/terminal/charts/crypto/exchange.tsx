import type { ReactElement, ReactNode } from 'react';
import { Box, Chip, Diagram, Mono } from './parts';
import styles from './exchange.module.css';

/** One side of a key agreement: a private number, what it publishes, what it computes at the end. */
export interface Party {
  name: string;
  secret: ReactNode;
  publish: ReactNode;
  result: ReactNode;
}

/**
 * Alice and Bob agree on a secret over a public channel: their private
 * numbers on the outside, what crosses the wire in the middle, the shared
 * result at the bottom. Stacks Alice, the wire and Bob when narrow.
 */
export function Exchange({
  agreed,
  alice,
  bob,
  wire,
  shared,
  observer,
}: {
  agreed: ReactNode;
  alice: Party;
  bob: Party;
  /** What crosses the network, Alice's value first. */
  wire: [ReactNode, ReactNode];
  shared: ReactNode;
  observer: ReactNode;
}): ReactElement {
  const side = (party: Party, area: 'a' | 'b') => (
    <>
      <p className={`${styles.head} ${styles[`${area}h`]}`}>{party.name}</p>
      <div className={styles[`${area}s`]}>
        <Box eyebrow="Private" tone="hidden">
          <span className={styles.value}>{party.secret}</span>
          <Chip tone="hidden">never sent</Chip>
        </Box>
      </div>
      <div className={styles[`${area}p`]}>
        <Box eyebrow="Publishes">
          <span className={styles.value}>{party.publish}</span>
        </Box>
      </div>
      <div className={styles[`${area}r`]}>
        <Box eyebrow={`${party.name} computes`} tone="accent">
          <span className={styles.value}>{party.result}</span>
        </Box>
      </div>
    </>
  );
  return (
    <Diagram>
      <p className={styles.agreed}>
        <Chip>agreed in public</Chip> {agreed}
      </p>
      <div className={styles.grid}>
        {side(alice, 'a')}
        <div className={styles.wire}>
          <p className={styles.head}>Public network</p>
          <p className={styles.msg} data-dir="right">
            <Mono>{wire[0]}</Mono>
            <span className={styles.line} aria-hidden="true" />
          </p>
          <p className={styles.msg} data-dir="left">
            <span className={styles.line} aria-hidden="true" />
            <Mono>{wire[1]}</Mono>
          </p>
        </div>
        {side(bob, 'b')}
        <p className={styles.shared}>{shared}</p>
      </div>
      <div className={styles.observer}>
        <Box eyebrow="An eavesdropper" detail={observer} tone="muted" />
      </div>
    </Diagram>
  );
}
