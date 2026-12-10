import type { ReactElement } from 'react';
import { Figure } from '../Figure';
import { Exchange } from './exchange';
import { ecMul, multiples, realAdd, TOY_CURVE, TOY_G } from './math';
import { arrowHead, Diagram, Dot, Group, ink, Note, Plot, round2, scale, Tag, type Scale } from './parts';
import styles from './curves.module.css';

/* The curve y² = x³ + 2x + 2: drawn over the real numbers, then as points mod 17. */

const A = TOY_CURVE.a;
const B = TOY_CURVE.b;
const f = (x: number): number => x ** 3 + A * x + B;

/** Where the real curve meets the x-axis, by Newton's method. */
const ROOT = (() => {
  let x = -1;
  for (let i = 0; i < 40; i++) x -= f(x) / (3 * x * x + A);
  return x;
})();

const REAL = scale([-1.3, 2.3], [-3.4, 3.4], 300, 340);

/** The curve as one path: the upper branch right to left, then the lower branch back out. */
function curvePath(s: Scale): string {
  const xs = Array.from({ length: 121 }, (_, i) => ROOT + (2.4 - ROOT) * (i / 120) ** 2);
  const upper = xs.map((x) => [x, Math.sqrt(Math.max(f(x), 0))] as const).reverse();
  const lower = xs.map((x) => [x, -Math.sqrt(Math.max(f(x), 0))] as const);
  return [...upper, ...lower].map(([x, y], i) => `${i ? 'L' : 'M'}${s.x(x)},${s.y(y)}`).join(' ');
}

const on = (x: number): [number, number] => [x, Math.sqrt(f(x))];

/** A straight line across the whole plot through (x0, y0) with slope m. */
const lineAcross = (s: Scale, [x0, y0]: readonly [number, number], m: number) =>
  `M${s.x(-1.3)},${s.y(y0 + m * (-1.3 - x0))} L${s.x(2.3)},${s.y(y0 + m * (2.3 - x0))}`;

function RealPanel({
  title,
  label,
  points,
  sum,
  sumLabel,
}: {
  title: string;
  label: string;
  points: { at: [number, number]; name: string; place: 'nw' | 'ne' | 'se' }[];
  sum: [number, number];
  sumLabel: string;
}): ReactElement {
  const s = REAL;
  const [p, q] = [points[0].at, points[points.length - 1].at];
  const slope = points.length > 1 ? (q[1] - p[1]) / (q[0] - p[0]) : (3 * p[0] ** 2 + A) / (2 * p[1]);
  const third: [number, number] = [sum[0], -sum[1]];
  const pos = ([x, y]: readonly [number, number]) => ({ left: s.left(x), top: s.top(y) });
  return (
    <div className={styles.panel}>
      <Group>{title}</Group>
      <Plot
        s={s}
        clip
        label={label}
        svg={
          <>
            <line className={ink.axis} x1={0} x2={s.w} y1={s.y(0)} y2={s.y(0)} />
            <line className={ink.axis} x1={s.x(0)} x2={s.x(0)} y1={0} y2={s.h} />
            <path className={ink.line} d={curvePath(s)} />
            <path className={ink.accent} d={lineAcross(s, p, slope)} />
            <line className={ink.dashed} x1={s.x(third[0])} x2={s.x(third[0])} y1={s.y(third[1])} y2={s.y(sum[1])} />
          </>
        }
      >
        {points.map(({ at, name, place }) => (
          <span key={name}>
            <Dot {...pos(at)} size="lg" />
            <Tag {...pos(at)} place={place}>
              {name}
            </Tag>
          </span>
        ))}
        <Dot {...pos(third)} tone="hidden" size="lg" />
        <Tag {...pos(third)} place="se" tone="muted">
          third point
        </Tag>
        <Dot {...pos(sum)} tone="accent" size="lg" />
        <Tag {...pos(sum)} place="sw" tone="accent">
          {sumLabel}
        </Tag>
      </Plot>
    </div>
  );
}

function EcReal(): ReactElement {
  const [P, Q] = [on(-0.5), on(1)];
  const T = on(0);
  return (
    <Figure
      title="Adding points on the curve y² = x³ + 2x + 2"
      subtitle="Draw a line through two points; it meets the curve once more. Reflect that third point across the horizontal axis to get the sum. To add a point to itself, use the tangent."
      sources={[]}
    >
      <Diagram>
        <div className={styles.real}>
          <RealPanel
            title="Chord: P + Q"
            label="The line through P and Q meets the curve at a third point; its reflection across the x-axis is P + Q."
            points={[
              { at: P, name: 'P', place: 'nw' },
              { at: Q, name: 'Q', place: 'nw' },
            ]}
            sum={realAdd(P, Q, A)}
            sumLabel="P + Q"
          />
          <RealPanel
            title="Tangent: P + P = 2P"
            label="The tangent at P meets the curve at one more point; its reflection across the x-axis is 2P."
            points={[{ at: T, name: 'P', place: 'nw' }]}
            sum={realAdd(T, T, A)}
            sumLabel="2P"
          />
        </div>
        <Note>Over the real numbers the curve is smooth. The same algebra works with every number taken modulo 17.</Note>
      </Diagram>
    </Figure>
  );
}

/** Number labels sit above and right of their point, kept off the plot's right edge and off the mirror line. */
const tagPlace = ([x, y]: readonly [number, number]): 'ne' | 'nw' | 'se' | 'sw' =>
  `${y >= 7 && y <= 8 ? 's' : 'n'}${x >= 15 ? 'w' : 'e'}` as 'ne' | 'nw' | 'se' | 'sw';

const FINITE = scale([-1, 17], [-1, 17], 340, 340);
const MULTIPLES = multiples(TOY_G, TOY_CURVE);
const ORDER = MULTIPLES.length + 1;

function EcFinite(): ReactElement {
  const s = FINITE;
  const pos = ([x, y]: readonly [number, number]) => ({ left: s.left(x), top: s.top(y) });
  const hop = (from: readonly [number, number], to: readonly [number, number]) => {
    const [x1, y1, x2, y2] = [s.x(from[0]), s.y(from[1]), s.x(to[0]), s.y(to[1])];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const trim = 9 / len;
    const [ax, ay] = [round2(x1 + (x2 - x1) * trim), round2(y1 + (y2 - y1) * trim)];
    const [bx, by] = [round2(x2 - (x2 - x1) * trim), round2(y2 - (y2 - y1) * trim)];
    return (
      <g key={`${from}`}>
        <line className={ink.accent} x1={ax} y1={ay} x2={bx} y2={by} />
        <path className={ink.accentHead} d={arrowHead(bx, by, Math.atan2(by - ay, bx - ax), 8)} />
      </g>
    );
  };
  const named: Record<number, { place: 'w' | 's' | 'e'; text: string }> = {
    1: { place: 's', text: 'G' },
    2: { place: 'w', text: '2G' },
    3: { place: 'e', text: '3G' },
  };
  return (
    <Figure
      title="The same curve, modulo 17"
      subtitle={`All ${MULTIPLES.length} points with whole-number coordinates. Each is a multiple of G = (5, 1), numbered by how many times G was added; adding it ${ORDER} times reaches the extra point that acts as zero.`}
      sources={[]}
    >
      <Diagram>
        <div className={styles.finite}>
          <div className={styles.finitePlot}>
            <Plot
              s={s}
              label={`Points of y² = x³ + 2x + 2 modulo 17. G is (5, 1), 2G is (6, 3), 3G is (10, 6). The points are symmetric about y = 8.5.`}
              svg={
                <>
                  {Array.from({ length: 17 }, (_, i) => (
                    <g key={i}>
                      <line className={ink.grid} x1={s.x(i)} x2={s.x(i)} y1={s.y(-0.5)} y2={s.y(16.5)} />
                      <line className={ink.grid} y1={s.y(i)} y2={s.y(i)} x1={s.x(-0.5)} x2={s.x(16.5)} />
                    </g>
                  ))}
                  <line className={ink.dashed} x1={s.x(-0.5)} x2={s.x(16.5)} y1={s.y(8.5)} y2={s.y(8.5)} />
                  {hop(MULTIPLES[0], MULTIPLES[1])}
                  {hop(MULTIPLES[1], MULTIPLES[2])}
                </>
              }
            >
              {[0, 4, 8, 12, 16].map((v) => (
                <span key={v}>
                  <Tag left={s.left(v)} top="100%" place="s" tone="muted">
                    {v}
                  </Tag>
                  <Tag left="0%" top={s.top(v)} place="w" tone="muted">
                    {v}
                  </Tag>
                </span>
              ))}
              {MULTIPLES.map((point, i) => {
                const k = i + 1;
                const name = named[k];
                return (
                  <span key={k}>
                    <Dot {...pos(point)} tone={name ? 'accent' : 'plain'} size={name ? 'lg' : 'md'} />
                    <Tag {...pos(point)} place={name?.place ?? tagPlace(point)} tone={name ? 'accent' : 'muted'}>
                      {name?.text ?? k}
                    </Tag>
                  </span>
                );
              })}
              <Tag left={s.left(-0.6)} top={s.top(8.5)} place="ne" tone="muted">
                mirror: y ↔ 17 − y
              </Tag>
            </Plot>
          </div>
          <ol className={styles.multiples} aria-label="Multiples of G">
            {MULTIPLES.map(([x, y], i) => (
              <li key={i} data-accent={i < 3 || undefined}>
                <span>{i + 1 === 1 ? 'G' : `${i + 1}G`}</span>
                <span>
                  ({x}, {y})
                </span>
              </li>
            ))}
            <li data-zero="">
              <span>{ORDER}G</span>
              <span>zero</span>
            </li>
          </ol>
        </div>
      </Diagram>
    </Figure>
  );
}

const ECDH = { a: 3, b: 7 };

function Ecdh(): ReactElement {
  const fmt = (p: readonly [number, number] | null) => (p ? `(${p[0]}, ${p[1]})` : 'zero');
  const aG = ecMul(ECDH.a, TOY_G, TOY_CURVE);
  const bG = ecMul(ECDH.b, TOY_G, TOY_CURVE);
  const ab = ECDH.a * ECDH.b;
  const shared = ecMul(ECDH.a, bG, TOY_CURVE);
  return (
    <Figure
      title="Diffie–Hellman with points"
      subtitle={`The same exchange on the 17-clock curve, with Alice's secret ${ECDH.a} and Bob's ${ECDH.b}. Multiplying a point by a number is repeated addition.`}
      sources={[]}
    >
      <Exchange
        agreed={<span>the curve y² = x³ + 2x + 2 mod 17, and G = (5, 1)</span>}
        alice={{
          name: 'Alice',
          secret: `a = ${ECDH.a}`,
          publish: `${ECDH.a}G = ${fmt(aG)}`,
          result: `${ECDH.a} × ${fmt(bG)} = ${fmt(shared)}`,
        }}
        bob={{
          name: 'Bob',
          secret: `b = ${ECDH.b}`,
          publish: `${ECDH.b}G = ${fmt(bG)}`,
          result: `${ECDH.b} × ${fmt(aG)} = ${fmt(ecMul(ECDH.b, aG, TOY_CURVE))}`,
        }}
        wire={[`${fmt(aG)} →`, `← ${fmt(bG)}`]}
        shared={`both reach ${ab}G, which is ${ab % ORDER}G = ${fmt(shared)} because ${ORDER}G is zero`}
        observer={`Sees G, ${fmt(aG)} and ${fmt(bG)}. To reach ${fmt(shared)} they need ${ECDH.a} or ${ECDH.b}: an elliptic-curve discrete logarithm.`}
      />
    </Figure>
  );
}

export const CURVE_CHARTS: Record<string, () => ReactElement> = {
  'ec-real': EcReal,
  'ec-finite': EcFinite,
  ecdh: Ecdh,
};
