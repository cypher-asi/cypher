import type { ReactElement } from 'react';
import { Figure } from '../Figure';
import { AES_BLOCK, AES_CHANGED, AES_KEY, CHACHA_COUNTER, CHACHA_KEY, CHACHA_MESSAGE, CHACHA_NONCE } from './data';
import { aesRounds, ascii, chachaBlock, chachaState, fromHex } from './math';
import { Arrow, Bits, Chip, Diagram, Group, Note } from './parts';
import styles from './symmetric.module.css';

/* XOR, the one-time pad, ChaCha20 and AES. */

const bits4 = (n: number): string => n.toString(2).padStart(4, '0');
const byteHex = (b: number): string => b.toString(16).padStart(2, '0');

const MESSAGE = 0b1011;
const KEY = 0b0110;
const CIPHER = MESSAGE ^ KEY;

function Xor(): ReactElement {
  const panel = (title: string, rows: [number, string, string | undefined, boolean][]) => (
    <div className={styles.xorPanel}>
      <Group>{title}</Group>
      <div className={styles.xorRows}>
        {rows.map(([value, label, op, isKey], i) => (
          <div key={label} className={i === rows.length - 1 ? styles.xorResult : undefined}>
            <Bits bits={bits4(value)} label={label} op={op} tone={isKey ? 'accent' : 'plain'} />
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <Figure
      title="Four bits of encryption, by hand"
      subtitle="XOR: matching bits give 0, different bits give 1. Applying the same key twice gets back to the start."
      sources={[]}
    >
      <Diagram>
        <div className={styles.xor}>
          {panel('Alice encrypts', [
            [MESSAGE, 'message', undefined, false],
            [KEY, 'key', '⊕', true],
            [CIPHER, 'ciphertext', '=', false],
          ])}
          {panel('Bob decrypts', [
            [CIPHER, 'ciphertext', undefined, false],
            [KEY, 'same key', '⊕', true],
            [CIPHER ^ KEY, 'original message', '=', false],
          ])}
          <div className={styles.xorPanel}>
            <Group>The rule</Group>
            <table className={styles.truth}>
              <caption className={styles.srOnly}>XOR of two bits</caption>
              <thead>
                <tr>
                  <th scope="col">⊕</th>
                  <th scope="col">0</th>
                  <th scope="col">1</th>
                </tr>
              </thead>
              <tbody>
                {[0, 1].map((a) => (
                  <tr key={a}>
                    <th scope="row">{a}</th>
                    {[0, 1].map((b) => (
                      <td key={b} data-on={(a ^ b) === 1 || undefined}>
                        {a ^ b}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Diagram>
    </Figure>
  );
}

function XorCandidates(): ReactElement {
  const messages = Array.from({ length: 16 }, (_, m) => m);
  return (
    <Figure
      title={`What the ciphertext ${bits4(CIPHER)} rules out: nothing`}
      subtitle={`All 16 four-bit messages, each with the key that would turn it into ${bits4(CIPHER)} (after the ⊕). If the key is uniformly random, every one is equally likely.`}
      sources={[]}
    >
      <Diagram>
        <ul className={styles.candidates}>
          {messages.map((m) => (
            <li key={m} className={styles.candidate} data-sent={m === MESSAGE || undefined}>
              <span className={styles.candidateMsg}>{bits4(m)}</span>
              <span className={styles.candidateKey}>
                <span className={styles.srOnly}>key </span>⊕ {bits4(m ^ CIPHER)}
              </span>
              {m === MESSAGE ? (
                <>
                  <span className={styles.srOnly}>, the message Alice sent</span>
                  <span className={styles.candidateChip} aria-hidden="true">
                    <Chip tone="accent">sent</Chip>
                  </span>
                </>
              ) : null}
            </li>
          ))}
        </ul>
        <Note>
          Only someone who knows the key can tell which one Alice sent (highlighted). That is the one-time pad: a uniformly random key, as
          long as the message, kept secret and used once.
        </Note>
      </Diagram>
    </Figure>
  );
}

const STATE_ROLES = ['constant', 'constant', 'constant', 'constant', ...Array(8).fill('key'), 'counter', 'nonce', 'nonce', 'nonce'];
const ROLE_LABEL: Record<string, string> = {
  constant: 'Constant, “expand 32-byte k”',
  key: 'Secret key, 256 bits',
  counter: 'Block counter',
  nonce: 'Nonce, once per message',
};

function ChaCha20(): ReactElement {
  const key = fromHex(CHACHA_KEY);
  const nonce = fromHex(CHACHA_NONCE);
  const state = chachaState(key, CHACHA_COUNTER, nonce);
  const message = ascii(CHACHA_MESSAGE);
  const stream = chachaBlock(key, CHACHA_COUNTER, nonce).slice(0, message.length);
  return (
    <Figure
      title="How ChaCha20 turns a short key into a keystream"
      subtitle="A 4×4 grid of 32-bit words is scrambled for 20 rounds, and the result is XORed with the message. Real values, from RFC 8439's test key and nonce."
      sources={[{ label: 'RFC 8439', href: 'https://www.rfc-editor.org/rfc/rfc8439' }]}
    >
      <Diagram>
        <div className={styles.chachaTop}>
          <div>
            <Group>Starting state</Group>
            <ol className={styles.state} aria-label="ChaCha20 starting state, 16 words">
              {Array.from(state, (word, i) => (
                <li key={i} className={styles.word} data-role={STATE_ROLES[i]} title={ROLE_LABEL[STATE_ROLES[i]]}>
                  {/* Two halves, so a narrow figure can stack them. */}
                  <span>{word.toString(16).padStart(8, '0').slice(0, 4)}</span>
                  <span>{word.toString(16).padStart(8, '0').slice(4)}</span>
                </li>
              ))}
            </ol>
          </div>
          <ul className={styles.roles}>
            {['constant', 'key', 'counter', 'nonce'].map((role) => (
              <li key={role}>
                <span className={styles.swatch} data-role={role} aria-hidden="true" />
                {ROLE_LABEL[role]}
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.rounds}>
          <Arrow dir="right" label="20 rounds: add, rotate, XOR · then add the starting state back" />
        </div>
        <Group>Keystream ⊕ message = ciphertext</Group>
        <ByteColumns message={message} stream={stream} />
        <Note>
          Bob builds the same grid from the same key, nonce and counter, gets the same keystream, and XORs it off again. A
          new nonce for every message keeps any two keystreams apart.
        </Note>
      </Diagram>
    </Figure>
  );
}

function ByteColumns({ message, stream }: { message: Uint8Array; stream: Uint8Array }): ReactElement {
  return (
    <div className={styles.byteTable}>
      <ul className={styles.byteLegend} aria-hidden="true">
        <li>text</li>
        <li>message</li>
        <li>⊕ keystream</li>
        <li>= ciphertext</li>
      </ul>
      <ol className={styles.byteCols}>
        {Array.from(message, (byte, i) => (
          <li key={i} className={styles.byteCol}>
            <span className={styles.char}>{String.fromCharCode(byte) === ' ' ? '␣' : String.fromCharCode(byte)}</span>
            <span>{byteHex(byte)}</span>
            <span data-stream="">{byteHex(stream[i])}</span>
            <span data-cipher="">{byteHex(byte ^ stream[i])}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The AES rounds the diffusion figure shows as grids. */
const SHOWN_ROUNDS = [0, 1, 2, 10] as const;
const ROUND_NAME: Record<number, string> = { 0: 'Input, after the first key', 1: 'After round 1', 2: 'After round 2', 10: 'Ciphertext, round 10' };

const popcount = (b: number): number => b.toString(2).replaceAll('0', '').length;

function AesDiffusion(): ReactElement {
  const key = fromHex(AES_KEY);
  const a = aesRounds(key, ascii(AES_BLOCK));
  const b = aesRounds(key, ascii(AES_CHANGED));
  const differs = (r: number, i: number) => a[r][i] !== b[r][i];
  const bitsDiffer = a.map((state, r) => state.reduce((sum, byte, i) => sum + popcount(byte ^ b[r][i]), 0));
  return (
    <Figure
      title="One flipped bit, two rounds later"
      subtitle={`AES-128 on “${AES_BLOCK}” and “${AES_CHANGED}”, which differ in a single bit. Filled bytes differ between the two runs.`}
      sources={[{ label: 'FIPS 197', href: 'https://csrc.nist.gov/pubs/fips/197/final' }]}
    >
      <Diagram>
        <ol className={styles.grids}>
          {SHOWN_ROUNDS.map((r) => {
            const count = a[r].filter((_, i) => differs(r, i)).length;
            return (
              <li key={r} className={styles.gridItem}>
                <span
                  className={styles.block}
                  role="img"
                  aria-label={`${ROUND_NAME[r]}: ${count} of 16 bytes differ`}
                >
                  {Array.from({ length: 16 }, (_, cell) => {
                    // Lay the block out as AES does: byte i in row i % 4, column ⌊i / 4⌋.
                    const i = (cell % 4) * 4 + Math.floor(cell / 4);
                    return (
                      <span key={cell} className={styles.byte} data-on={differs(r, i) || undefined} aria-hidden="true">
                        {byteHex(b[r][i])}
                      </span>
                    );
                  })}
                </span>
                <span className={styles.gridName}>{ROUND_NAME[r]}</span>
                <span className={styles.gridCount}>{count} of 16 bytes differ</span>
              </li>
            );
          })}
        </ol>
        <Group>Bits that differ after each round, of 128</Group>
        <AvalancheBars bits={bitsDiffer} />
      </Diagram>
    </Figure>
  );
}

function AvalancheBars({ bits }: { bits: number[] }): ReactElement {
  return (
    <div className={styles.avalanche}>
      <ol
        className={styles.columns}
        role="img"
        aria-label={`Bits that differ after rounds 0 to 10: ${bits.join(', ')}, against about 64 for two unrelated blocks.`}
      >
        {bits.map((n, r) => (
          <li key={r} className={styles.column} aria-hidden="true">
            <span className={styles.track}>
              <span className={styles.columnBar} data-accent={r === 2 || undefined} style={{ height: `${(n / 128) * 100}%` }}>
                <span className={styles.columnValue}>{n}</span>
              </span>
            </span>
            <span className={styles.columnLabel}>{r}</span>
          </li>
        ))}
      </ol>
      <p className={styles.axisName} aria-hidden="true">
        <span>round</span>
        <span>dashed line: 64 bits, what two unrelated blocks differ by on average</span>
      </p>
    </div>
  );
}

export const SYMMETRIC_CHARTS: Record<string, () => ReactElement> = {
  xor: Xor,
  'xor-candidates': XorCandidates,
  chacha20: ChaCha20,
  'aes-diffusion': AesDiffusion,
};
