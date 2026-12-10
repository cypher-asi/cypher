import type { ReactElement } from 'react';
import { Figure } from '../Figure';
import { LAMPORT } from './data';
import { Arrow, Box, Chip, Diagram, Group, Hex, Note } from './parts';
import styles from './hash.module.css';

/* A Lamport one-time signature on one bit, and a Merkle tree's proof path. */

const SIGNED_BIT = 1;

function Lamport(): ReactElement {
  return (
    <Figure
      title={`Signing the bit ${SIGNED_BIT} with nothing but a hash function`}
      subtitle="Alice publishes the hashes of two secrets in advance. To sign, she reveals the secret for the bit; anyone can hash it and compare."
      sources={[]}
    >
      <Diagram>
        <div className={styles.lamport}>
          {LAMPORT.map(({ secret, hash }, bit) => {
            const revealed = bit === SIGNED_BIT;
            return (
              <div key={bit} className={styles.lamportColumn} data-revealed={revealed || undefined}>
                <Group>For bit {bit}</Group>
                <Box
                  eyebrow={revealed ? 'Revealed to sign' : 'Kept secret'}
                  title={<>s{bit === 0 ? '₀' : '₁'}</>}
                  tone={revealed ? 'accent' : 'hidden'}
                >
                  <Hex value={secret} keep={8} tone={revealed ? 'accent' : 'hidden'} />
                </Box>
                <div className={styles.lamportLink}>
                  {revealed ? (
                    <Arrow dir="down" label="Bob hashes it" tone="accent" />
                  ) : (
                    <span className={styles.unused}>stays hidden, so no one else can sign {bit}</span>
                  )}
                </div>
                <Box eyebrow="Published in advance" title={<>H(s{bit === 0 ? '₀' : '₁'})</>} tone={revealed ? 'plain' : 'muted'}>
                  <Hex value={hash} keep={8} tone={revealed ? 'plain' : 'muted'} />
                  {revealed ? (
                    <span className={styles.match}>
                      <Chip tone="accent">matches</Chip>
                    </span>
                  ) : null}
                </Box>
              </div>
            );
          })}
        </div>
        <Note>
          The key works once. Signing the other bit too would publish both secrets, and then anyone could sign either. The
          values are real SHA-256 hashes, shortened.
        </Note>
      </Diagram>
    </Figure>
  );
}

type NodeRole = 'leaf' | 'proof' | 'computed' | 'unused';

/** The tree's nodes in viewBox units: leaves at the bottom, the root on top. */
const NODES: { id: string; label: string; x: number; y: number; role: NodeRole; parent?: string }[] = [
  { id: 'root', label: 'Trusted root', x: 300, y: 36, role: 'computed' },
  { id: 'ab', label: 'H(A,B)', x: 150, y: 124, role: 'computed', parent: 'root' },
  { id: 'cd', label: 'H(C,D)', x: 450, y: 124, role: 'proof', parent: 'root' },
  { id: 'a', label: 'A', x: 75, y: 212, role: 'leaf', parent: 'ab' },
  { id: 'b', label: 'B', x: 225, y: 212, role: 'proof', parent: 'ab' },
  { id: 'c', label: 'C', x: 375, y: 212, role: 'unused', parent: 'cd' },
  { id: 'd', label: 'D', x: 525, y: 212, role: 'unused', parent: 'cd' },
];

const ROLE_LEGEND: [NodeRole, string][] = [
  ['leaf', 'The leaf being checked'],
  ['proof', 'Sent along as the proof'],
  ['computed', 'Computed by Bob, ending at the root he trusts'],
];

const [W, H] = [600, 248];

function Merkle(): ReactElement {
  const byId = Object.fromEntries(NODES.map((node) => [node.id, node]));
  return (
    <Figure
      title="Checking one leaf against a Merkle root"
      subtitle="Bob trusts only the root. To check A he needs two more hashes, its sibling B and the neighbouring branch H(C,D), not the whole tree."
      sources={[]}
    >
      <Diagram>
        <div
          className={styles.tree}
          role="img"
          aria-label="A tree of four leaves A, B, C and D. A and B hash to H(A,B); C and D hash to H(C,D); those two hash to the trusted root. To check A, Bob is given B and H(C,D)."
          style={{ aspectRatio: `${W} / ${H}` }}
        >
          <svg className={styles.edges} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            {NODES.filter((node) => node.parent).map((node) => {
              const parent = byId[node.parent as string];
              return (
                <line
                  key={node.id}
                  className={node.role === 'unused' ? styles.edge : styles.edgeLit}
                  x1={node.x}
                  y1={node.y}
                  x2={parent.x}
                  y2={parent.y}
                />
              );
            })}
          </svg>
          {NODES.map((node) => (
            <span
              key={node.id}
              className={styles.node}
              data-role={node.role}
              aria-hidden="true"
              style={{ left: `${(node.x / W) * 100}%`, top: `${(node.y / H) * 100}%` }}
            >
              {node.label}
            </span>
          ))}
        </div>
        <ul className={styles.legend}>
          {ROLE_LEGEND.map(([role, text]) => (
            <li key={role}>
              <span className={styles.swatch} data-role={role} aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
        <Note>
          Hash A with B, then hash that with H(C,D). If the result equals the root, A was in the tree. Each extra level
          adds one hash to the proof: two for four leaves, twenty for about a million.
        </Note>
      </Diagram>
    </Figure>
  );
}

export const HASH_CHARTS: Record<string, () => ReactElement> = {
  lamport: Lamport,
  merkle: Merkle,
};
