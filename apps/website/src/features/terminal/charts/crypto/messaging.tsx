import type { ReactElement, ReactNode } from 'react';
import { Figure } from '../Figure';
import { FINGERPRINT, TRAFFIC_KEYS, X25519_ALICE_PUBLIC, X25519_SHARED } from './data';
import { Arrow, Box, Chip, Diagram, Flow, Group, Hex, Note } from './parts';
import styles from './messaging.module.css';

/* The delivery, the KEM, Bob's signature on his phone, fingerprints and HKDF. */

/** What the server sees: bytes that look random. Illustrative only. */
const CIPHERTEXT_PREVIEW = 'b1e04c2d9a7f3e81';

function DeliveryTimeline(): ReactElement {
  const station = (when: string, title: string, holds: string, content: ReactNode, tone: 'plain' | 'muted') => (
    <Box eyebrow={when} title={title} detail={holds} tone={tone}>
      <span className={styles.holding}>{content}</span>
    </Box>
  );
  return (
    <Figure
      title="One message, three places, ten years"
      subtitle="The server holds the message overnight without being able to read it. The name inside has to stay private for a decade."
      sources={[]}
    >
      <Diagram>
        <Flow
          steps={[
            station('Tonight', "Alice's phone", 'Knows the name', <Chip tone="accent">the name</Chip>, 'plain'),
            station(
              'Overnight',
              'Delivery server',
              'Holds encrypted data it cannot read',
              <Hex value={CIPHERTEXT_PREVIEW} keep={6} tone="muted" />,
              'muted',
            ),
            station('Tomorrow', "Bob's phone", 'Recovers the name', <Chip tone="accent">the name</Chip>, 'plain'),
          ]}
          links={['sends', 'delivers']}
        />
      </Diagram>
    </Figure>
  );
}

function Kem(): ReactElement {
  return (
    <Figure
      title="A key-encapsulation mechanism, while Bob is offline"
      subtitle="Alice needs only Bob's public key tonight. The package she leaves on the server is useless without his private key."
      sources={[]}
    >
      <Diagram>
        <div className={styles.kem}>
          <p className={`${styles.kemHead} ${styles.ah}`}>
            Alice, tonight
          </p>
          <p className={`${styles.kemHead} ${styles.bh}`}>
            Bob, tomorrow
          </p>
          <div className={styles.ak}>
            <Box title="Bob's public key" detail="Published for anyone">
              <Chip>public</Chip>
            </Box>
          </div>
          <div className={styles.bk}>
            <Box title="Bob's private key" detail="Never leaves his phone" tone="hidden">
              <Chip tone="hidden">secret</Chip>
            </Box>
          </div>
          <div className={`${styles.down} ${styles.a1}`}>
            <Arrow dir="down" />
          </div>
          <div className={`${styles.down} ${styles.b1}`}>
            <Arrow dir="down" />
          </div>
          <div className={styles.ao}>
            <Box eyebrow="Operation" title="Encapsulate" detail="Makes a fresh secret and a package that carries it" />
          </div>
          <div className={`${styles.wire} ${styles.w}`}>
            <Arrow label="KEM ciphertext, stored on the server overnight" />
          </div>
          <div className={styles.bo}>
            <Box eyebrow="Operation" title="Decapsulate" detail="Opens the package with the private key" />
          </div>
          <div className={`${styles.down} ${styles.a2}`}>
            <Arrow dir="down" />
          </div>
          <div className={`${styles.down} ${styles.b2}`}>
            <Arrow dir="down" />
          </div>
          <div className={styles.as}>
            <Box title="Shared secret" detail="Kept on Alice's phone" tone="accent" />
          </div>
          <p className={`${styles.same} ${styles.eq}`}>
            <span aria-hidden="true">=</span> the same 32 bytes
          </p>
          <div className={styles.bs}>
            <Box title="Same secret" detail="Recovered on Bob's phone" tone="accent" />
          </div>
        </div>
        <Group>What the secret is for</Group>
        <Flow
          className={styles.after}
          steps={[
            <Box key="s" title="Shared secret" tone="accent" />,
            <Box key="k" title="Symmetric key" detail="Derived from the secret" />,
            <Box key="m" title="The message" detail="Text, photographs, attachments: any size" />,
          ]}
          links={['derive', 'encrypts']}
        />
      </Diagram>
    </Figure>
  );
}

function Signature(): ReactElement {
  return (
    <Figure
      title="How Bob vouches for his new phone"
      subtitle="Bob's identity key signs a statement naming the phone's key. Alice checks it against the copy of Bob's identity key she already trusts."
      sources={[]}
    >
      <Diagram>
        <Flow
          steps={[
            <Box key="b" eyebrow="Bob" title="Private identity key" detail="Signs" tone="hidden">
              <Chip tone="hidden">secret</Chip>
            </Box>,
            <Box key="s" eyebrow="Statement" title="“This is my phone's public key”" tone="muted">
              <span className={styles.statement}>
                <Hex value="de9edb7d7b7dc1b4d35b61c2ece43537" keep={8} tone="muted" />
                <Chip>+ signature</Chip>
              </span>
            </Box>,
            <Box key="a" eyebrow="Alice" title="Trusted copy of Bob's identity key" detail="Verifies">
              <span className={styles.statement}>
                <Chip>public</Chip>
                <Chip tone="accent">valid</Chip>
              </span>
              <span className={styles.verdict}>The phone is Bob&apos;s.</span>
            </Box>,
          ]}
          links={['signs', 'checked with']}
        />
        <Note>
          The word that carries the weight is <em>trusted</em>. If the server had handed Alice a stranger&apos;s identity
          key labelled “Bob”, the check would pass for the stranger&apos;s phone too. So Alice confirms Bob&apos;s identity
          key once, out of band, for example by comparing its fingerprint in person.
        </Note>
      </Diagram>
    </Figure>
  );
}

function FingerprintHkdf(): ReactElement {
  return (
    <Figure
      title="Two jobs for one-way functions"
      subtitle="A hash shrinks a public key to a fingerprint people can compare. A key derivation function turns one secret into separate keys, one per label."
      sources={[
        { label: 'RFC 7748 test keys', href: 'https://www.rfc-editor.org/rfc/rfc7748#section-6.1' },
        { label: 'RFC 5869 (HKDF)', href: 'https://www.rfc-editor.org/rfc/rfc5869' },
      ]}
    >
      <Diagram>
        <Group>Fingerprint, to compare in person</Group>
        <Flow
          steps={[
            <Box key="k" title="Bob's public key" detail="32 bytes">
              <Hex value={X25519_ALICE_PUBLIC} />
            </Box>,
            <Box key="f" title="Fingerprint" detail="Shown on both phones; the two must match" tone="accent">
              <Hex value={FINGERPRINT} tone="accent" />
            </Box>,
          ]}
          links={['SHA-256']}
        />
        <Group>Traffic keys, one per direction</Group>
        <div className={styles.kdf}>
          <div className={styles.kdfRoot}>
            <Box title="Shared secret" detail="The same on both phones" tone="accent">
              <Hex value={X25519_SHARED} keep={8} tone="accent" />
            </Box>
          </div>
          <ul className={styles.kdfBranches}>
            {TRAFFIC_KEYS.map(({ label, key }) => (
              <li key={label}>
                <Arrow label={<>HKDF, “{label}”</>} />
                <Box title={`${label} key`}>
                  <Hex value={key} keep={8} />
                </Box>
              </li>
            ))}
          </ul>
        </div>
        <Note>
          A different label gives an unrelated key, so the two directions never share one. Values are real: SHA-256 and
          HKDF-SHA256 of RFC 7748&apos;s X25519 test values, shortened with an ellipsis.
        </Note>
      </Diagram>
    </Figure>
  );
}

export const MESSAGING_CHARTS: Record<string, () => ReactElement> = {
  'delivery-timeline': DeliveryTimeline,
  kem: Kem,
  signature: Signature,
  'fingerprint-hkdf': FingerprintHkdf,
};
