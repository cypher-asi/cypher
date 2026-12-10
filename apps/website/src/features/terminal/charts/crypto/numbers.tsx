import type { ReactElement, ReactNode } from 'react';
import { Bars, Figure, type Bar } from '../Figure';
import { Exchange } from './exchange';
import { modPow } from './math';
import { arrowHead, Chip, Diagram, Dot, ink, Note, Plot, round2, scale, Tag } from './parts';
import styles from './numbers.module.css';

/* RSA, Diffie–Hellman mod 23, the powers of 5, and what "256-bit" buys. */

const RSA = { p: 5, q: 11, e: 3, d: 27, message: 7 };
const N = RSA.p * RSA.q;
const PHI = (RSA.p - 1) * (RSA.q - 1);
const CIPHER = modPow(RSA.message, RSA.e, N);
const BACK = modPow(CIPHER, RSA.d, N);

const Pow = ({ base, exp }: { base: ReactNode; exp: ReactNode }): ReactElement => (
  <>
    {base}
    <sup>{exp}</sup>
  </>
);

function Rsa(): ReactElement {
  const rows: [ReactNode, ReactNode, 'public' | 'secret', ReactNode?][] = [
    ['Two secret primes', `${RSA.p} and ${RSA.q}`, 'secret'],
    ['Clock size, their product', N, 'public'],
    [`(${RSA.p} − 1)(${RSA.q} − 1)`, PHI, 'secret'],
    ['Public exponent', RSA.e, 'public'],
    ['Private exponent', RSA.d, 'secret', `${RSA.e} × ${RSA.d} = ${RSA.e * RSA.d} = 2 × ${PHI} + 1`],
  ];
  return (
    <Figure
      title={`RSA on a ${N}-position clock`}
      subtitle={`Knowing the factors ${RSA.p} and ${RSA.q} gives the exponent that undoes the public one. Anyone can see ${N}; only the factors make ${RSA.d} easy to find.`}
      sources={[]}
    >
      <Diagram>
        <div className={styles.rsa}>
          <table className={styles.ledger}>
            <caption className={styles.srOnly}>RSA key values</caption>
            <tbody>
              {rows.map(([name, value, kind, detail]) => (
                <tr key={String(name)}>
                  <th scope="row">
                    {name}
                    {detail ? <span className={styles.detail}>{detail}</span> : null}
                  </th>
                  <td className={styles.num}>{value}</td>
                  <td>
                    <Chip tone={kind === 'secret' ? 'hidden' : 'plain'}>{kind}</Chip>
                  </td>
                </tr>
              ))}
            </tbody>
            <tbody className={styles.ops}>
              <tr>
                <th scope="row">Encrypt, with the public power</th>
                <td className={styles.num} colSpan={2} data-tone="accent">
                  <Pow base={RSA.message} exp={RSA.e} /> mod {N} = {CIPHER}
                </td>
              </tr>
              <tr>
                <th scope="row">Decrypt, with the private power</th>
                <td className={styles.num} colSpan={2}>
                  <Pow base={CIPHER} exp={RSA.d} /> mod {N} = {BACK}
                </td>
              </tr>
            </tbody>
          </table>
          <RsaClock />
        </div>
      </Diagram>
    </Figure>
  );
}

function RsaClock(): ReactElement {
  const s = scale([0, 320], [0, 310], 320, 310);
  const [cx, cy, r] = [160, 172, 108];
  // Rotated so the message and its ciphertext sit either side of the top.
  const angle = (k: number) => -Math.PI / 2 + (2 * Math.PI * (k - (RSA.message + CIPHER) / 2)) / N;
  const at = (k: number, radius: number): [number, number] => [
    round2(cx + radius * Math.cos(angle(k))),
    round2(cy + radius * Math.sin(angle(k))),
  ];
  const arc = (from: number, to: number, out: number, ctrl: number) => {
    const [x1, y1] = at(from, out);
    const [x2, y2] = at(to, out);
    const [qx, qy] = at((from + to) / 2, ctrl);
    return { d: `M${x1},${y1} Q${qx},${qy} ${x2},${y2}`, head: arrowHead(x2, y2, Math.atan2(y2 - qy, x2 - qx)) };
  };
  const encrypt = arc(RSA.message, CIPHER, r + 10, r + 70);
  const decrypt = arc(CIPHER, RSA.message, r - 10, r - 62);
  const pos = (k: number, radius: number) => {
    const [x, y] = at(k, radius);
    return { left: `${(x / 320) * 100}%`, top: `${(y / 310) * 100}%` };
  };
  return (
    <div className={styles.clockWrap}>
      <Plot
        s={s}
        label={`A clock with ${N} positions. The public power ${RSA.e} moves ${RSA.message} to ${CIPHER}; the private power ${RSA.d} moves ${CIPHER} back to ${RSA.message}.`}
        svg={
          <>
            <circle className={ink.faint} cx={cx} cy={cy} r={r} />
            {Array.from({ length: N }, (_, k) => {
              const long = k % 5 === 0;
              const [x1, y1] = at(k, r - (long ? 6 : 3));
              const [x2, y2] = at(k, r + (long ? 6 : 3));
              return <line key={k} className={long ? ink.axis : ink.grid} x1={x1} y1={y1} x2={x2} y2={y2} />;
            })}
            <path className={ink.accent} d={encrypt.d} />
            <path className={ink.accentHead} d={encrypt.head} />
            <path className={ink.line} d={decrypt.d} />
            <path className={ink.head} d={decrypt.head} />
          </>
        }
      >
        {Array.from({ length: N / 5 }, (_, i) => i * 5)
          .filter((k) => Math.abs(k - RSA.message) > 3 && Math.abs(k - CIPHER) > 3)
          .map((k) => (
            <Tag key={k} {...pos(k, r - 22)} place="c" tone="muted">
              {k}
            </Tag>
          ))}
        <Dot {...pos(RSA.message, r)} tone="accent" size="lg" />
        <Dot {...pos(CIPHER, r)} size="lg" />
        <Tag {...pos(RSA.message, r + 4)} place="nw">
          {RSA.message}
        </Tag>
        <Tag {...pos(CIPHER, r + 4)} place="ne">
          {CIPHER}
        </Tag>
      </Plot>
      <ul className={styles.legend}>
        <li data-tone="accent">
          Encrypt: power {RSA.e}, {RSA.message} → {CIPHER}
        </li>
        <li>
          Decrypt: power {RSA.d}, {CIPHER} → {BACK}
        </li>
      </ul>
    </div>
  );
}

const DH = { p: 23, g: 5, a: 6, b: 15 };
const A_PUB = modPow(DH.g, DH.a, DH.p);
const B_PUB = modPow(DH.g, DH.b, DH.p);

function DiffieHellman(): ReactElement {
  const shared = modPow(B_PUB, DH.a, DH.p);
  return (
    <Figure
      title={`Diffie–Hellman modulo ${DH.p}`}
      subtitle="Each side keeps a private number, sends a power of 5, and raises what it receives to its own private power. Both land on the same number."
      sources={[]}
    >
      <Exchange
        agreed={
          <span>
            modulus {DH.p}, starting number {DH.g}
          </span>
        }
        alice={{
          name: 'Alice',
          secret: DH.a,
          publish: (
            <>
              <Pow base={DH.g} exp={DH.a} /> mod {DH.p} = {A_PUB}
            </>
          ),
          result: (
            <>
              <Pow base={B_PUB} exp={DH.a} /> mod {DH.p} = {shared}
            </>
          ),
        }}
        bob={{
          name: 'Bob',
          secret: DH.b,
          publish: (
            <>
              <Pow base={DH.g} exp={DH.b} /> mod {DH.p} = {B_PUB}
            </>
          ),
          result: (
            <>
              <Pow base={A_PUB} exp={DH.b} /> mod {DH.p} = {modPow(A_PUB, DH.b, DH.p)}
            </>
          ),
        }}
        wire={[`${A_PUB} →`, `← ${B_PUB}`]}
        shared={
          <>
            both get {shared}, because <Pow base={DH.g} exp={DH.a * DH.b} /> is the same either way
          </>
        }
        observer={`Sees ${DH.p}, ${DH.g}, ${A_PUB} and ${B_PUB}. To reach ${shared} they need ${DH.a} or ${DH.b}: the exponent behind a public value, a discrete logarithm.`}
      />
    </Figure>
  );
}

function DhPowers(): ReactElement {
  const xs = Array.from({ length: DH.p - 1 }, (_, i) => i + 1);
  const ys = xs.map((x) => modPow(DH.g, x, DH.p));
  const s = scale([0, DH.p], [0, DH.p], 600, 260);
  const line = xs.map((x, i) => `${s.x(x).toFixed(1)},${s.y(ys[i]).toFixed(1)}`).join(' ');
  return (
    <Figure
      title={`Powers of ${DH.g} on a ${DH.p}-position clock`}
      subtitle={`Stepping forward is one multiplication each time. Going back from ${A_PUB} to Alice's ${DH.a} means trying exponents, and at real sizes there are far too many to try.`}
      sources={[]}
    >
      <Diagram>
        <div className={styles.powers}>
          <Plot
            s={s}
            label={`${DH.g} to the power x, modulo ${DH.p}, for x from 1 to ${DH.p - 1}: ${ys.join(', ')}. Every value from 1 to ${DH.p - 1} appears once.`}
            svg={
              <>
                {[0, 5, 10, 15, 20].map((v) => (
                  <line key={v} className={ink.grid} x1={0} x2={600} y1={s.y(v)} y2={s.y(v)} />
                ))}
                <polyline className={ink.faint} points={line} />
              </>
            }
          >
            {[0, 5, 10, 15, 20].map((v) => (
              <Tag key={v} left="0%" top={s.top(v)} place="w" tone="muted">
                {v}
              </Tag>
            ))}
            {xs.map((x, i) => {
              const mark = x === DH.a || x === DH.b;
              return <Dot key={x} left={s.left(x)} top={s.top(ys[i])} tone={mark ? 'accent' : 'plain'} size={mark ? 'lg' : 'md'} />;
            })}
            <Tag left={s.left(DH.a)} top={s.top(A_PUB)} place="se" tone="accent">
              {DH.a} → {A_PUB}
            </Tag>
            <Tag left={s.left(DH.b)} top={s.top(B_PUB)} place="ne" tone="accent">
              {DH.b} → {B_PUB}
            </Tag>
          </Plot>
          <p className={styles.xAxis} aria-hidden="true">
            {[1, 5, 10, 15, 20, 22].map((x) => (
              <span key={x} style={{ left: s.left(x) }}>
                {x}
              </span>
            ))}
          </p>
          <p className={styles.axisNames} aria-hidden="true">
            <span>exponent x · gold: Alice&apos;s {DH.a} and Bob&apos;s {DH.b}</span>
            <span>
              value: <Pow base={DH.g} exp="x" /> mod {DH.p}
            </span>
          </p>
        </div>
      </Diagram>
    </Figure>
  );
}

function SecurityBits(): ReactElement {
  const bar = (label: string, detail: string, bits: number, shown: string, note: string, accent = false): Bar => ({
    label,
    detail,
    value: Math.round(bits * 1000) / 1000,
    shown,
    accent,
    tip: { title: label, rows: [['Work', shown], ['In powers of two', `about 2^${+bits.toFixed(1)}`]], note },
  });
  return (
    <Figure
      title="What “256-bit” buys, in powers of two"
      subtitle="The steps an attacker needs, drawn by their exponent: each extra unit of bar doubles the work."
      sources={[]}
    >
      <Bars
        max={256}
        rows={[
          bar('Diffie–Hellman mod 23', 'This article: try every exponent', Math.log2(22), '22 tries', 'At most 22 exponents to try.'),
          bar('The toy curve mod 17', 'This article: 19 points in all', Math.log2(19), '19 tries', 'Try G, 2G, 3G … until one matches.'),
          bar('P-256 public point', 'Generic classical attacks', 128, '≈ 2¹²⁸', 'Roughly the square root of the number of possible private keys.'),
          bar('256-bit symmetric key', 'Guessing a uniformly random key', 256, '2²⁵⁶', 'Every key is equally likely, so on average half of them must be tried.', true),
        ]}
      />
      <Diagram>
        <Note>
        A 256-bit curve key gives about 128 bits of security, because the algebra of the curve gives an attacker a square-root
        shortcut that a random symmetric key does not.
        </Note>
      </Diagram>
    </Figure>
  );
}

export const NUMBER_CHARTS: Record<string, () => ReactElement> = {
  rsa: Rsa,
  'diffie-hellman': DiffieHellman,
  'dh-powers': DhPowers,
  'security-bits': SecurityBits,
};
