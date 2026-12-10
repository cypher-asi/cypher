import type { CSSProperties, ReactElement, ReactNode } from 'react';
import styles from './parts.module.css';

/*
 * The drawing parts the cryptography figures share. Type is HTML at the
 * article's sizes; SVG draws only lines and shapes, behind the text, so a
 * figure stays legible from a phone to the full column. Colors come from the
 * theme, so every part works in dark and light.
 */

/** How a part reads: `accent` is what the figure is about, `hidden` is what an observer never sees. */
export type Tone = 'plain' | 'accent' | 'hidden' | 'muted' | 'danger' | 'warning';

/** Lays its children out by the figure's own width (container queries), not the window's. */
export function Diagram({ children, className }: { children: ReactNode; className?: string }): ReactElement {
  return <div className={`${styles.diagram} ${className ?? ''}`}>{children}</div>;
}

/** A labelled box: a device, a key, a step. */
export function Box({
  eyebrow,
  title,
  detail,
  tone = 'plain',
  children,
  className,
}: {
  eyebrow?: ReactNode;
  title?: ReactNode;
  detail?: ReactNode;
  tone?: Tone;
  children?: ReactNode;
  className?: string;
}): ReactElement {
  return (
    <div className={`${styles.box} ${className ?? ''}`} data-tone={tone}>
      {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
      {title ? <span className={styles.boxTitle}>{title}</span> : null}
      {detail ? <span className={styles.boxDetail}>{detail}</span> : null}
      {children}
    </div>
  );
}

/** A short status tag: PUBLIC, SECRET, a verdict. */
export function Chip({ tone = 'plain', children }: { tone?: Tone; children: ReactNode }): ReactElement {
  return (
    <span className={styles.chip} data-tone={tone}>
      {children}
    </span>
  );
}

/** A value set in the monospace face, e.g. a number or bytes. */
export function Mono({ tone = 'plain', children }: { tone?: Tone; children: ReactNode }): ReactElement {
  return (
    <span className={styles.mono} data-tone={tone}>
      {children}
    </span>
  );
}

/** Bytes as hex, cut to `keep` bytes with an ellipsis, in groups of two bytes. */
export function Hex({ value, keep, tone }: { value: string; keep?: number; tone?: Tone }): ReactElement {
  const shown = keep === undefined ? value : value.slice(0, keep * 2);
  const groups = shown.match(/.{1,4}/g) ?? [];
  return (
    <Mono tone={tone}>
      <span className={styles.hex}>
        {groups.map((group, i) => (
          <span key={i}>{group}</span>
        ))}
        {shown.length < value.length ? <span aria-label="and more">…</span> : null}
      </span>
    </Mono>
  );
}

/**
 * Steps joined by labelled arrows, left to right, turning top to bottom when
 * the figure is narrow. `links[i]` labels the arrow after step i.
 */
export function Flow({
  steps,
  links = [],
  className,
}: {
  steps: ReactNode[];
  links?: ReactNode[];
  className?: string;
}): ReactElement {
  return (
    <ol className={`${styles.flow} ${className ?? ''}`}>
      {steps.map((step, i) => (
        <FlowStep key={i} step={step} link={i < steps.length - 1 ? (links[i] ?? '') : null} />
      ))}
    </ol>
  );
}

function FlowStep({ step, link }: { step: ReactNode; link: ReactNode | null }): ReactElement {
  return (
    <>
      <li className={styles.step}>{step}</li>
      {link === null ? null : (
        <li className={styles.link}>
          <Arrow label={link} />
        </li>
      )}
    </>
  );
}

/**
 * An arrow with an optional label. `auto` points right, or down when the
 * figure is narrow; `down` and `right` always point that way.
 */
export function Arrow({
  label,
  tone,
  dir = 'auto',
}: {
  label?: ReactNode;
  tone?: Tone;
  dir?: 'auto' | 'down' | 'right';
}): ReactElement {
  return (
    <span className={styles.arrow} data-tone={tone} data-dir={dir}>
      {label ? <span className={styles.arrowLabel}>{label}</span> : null}
      <span className={styles.arrowLine} aria-hidden="true" />
    </span>
  );
}

/** A row of bit cells with a label; set bits are filled. */
export function Bits({
  bits,
  label,
  op,
  tone = 'plain',
}: {
  bits: string;
  label: ReactNode;
  op?: string;
  tone?: Tone;
}): ReactElement {
  return (
    <div className={styles.bitsRow} data-tone={tone}>
      <span className={styles.bitsOp} aria-hidden={op ? undefined : true}>
        {op ?? ''}
      </span>
      <span className={styles.bits} role="img" aria-label={`${bits.split('').join(' ')}`}>
        {bits.split('').map((bit, i) => (
          <span key={i} className={styles.bit} data-on={bit === '1' || undefined} aria-hidden="true">
            {bit}
          </span>
        ))}
      </span>
      <span className={styles.bitsLabel}>{label}</span>
    </div>
  );
}

/** A small uppercase heading inside a figure. */
export function Group({ children }: { children: ReactNode }): ReactElement {
  return <p className={styles.group}>{children}</p>;
}

/** A line of explanation under a diagram. */
export function Note({ children }: { children: ReactNode }): ReactElement {
  return <p className={styles.note}>{children}</p>;
}

/* Plots: SVG for the geometry, HTML on top for dots and labels. */

/**
 * Rounds a coordinate to hundredths. Trigonometry can differ in its last
 * digits between the server and the browser, which would break hydration.
 */
export const round2 = (n: number): number => Math.round(n * 100) / 100;

export interface Scale {
  /** viewBox coordinates. */
  x: (v: number) => number;
  y: (v: number) => number;
  /** CSS percentages, for the HTML layer. */
  left: (v: number) => string;
  top: (v: number) => string;
  w: number;
  h: number;
}

/** Maps data coordinates onto a `w`×`h` box, y up. */
export function scale(xs: readonly [number, number], ys: readonly [number, number], w: number, h: number): Scale {
  const fx = (v: number) => (v - xs[0]) / (xs[1] - xs[0]);
  const fy = (v: number) => 1 - (v - ys[0]) / (ys[1] - ys[0]);
  return {
    x: (v) => round2(fx(v) * w),
    y: (v) => round2(fy(v) * h),
    left: (v) => `${(fx(v) * 100).toFixed(3)}%`,
    top: (v) => `${(fy(v) * 100).toFixed(3)}%`,
    w,
    h,
  };
}

/**
 * A plot box with the aspect ratio of its scale, so the SVG (stretched to fit
 * it exactly) and the percentage-placed HTML layer line up at any width.
 */
export function Plot({
  s,
  label,
  svg,
  children,
  className,
  clip,
}: {
  s: Scale;
  label: string;
  svg: ReactNode;
  children?: ReactNode;
  className?: string;
  /** Clip the geometry to the box. */
  clip?: boolean;
}): ReactElement {
  return (
    <div
      className={`${styles.plot} ${className ?? ''}`}
      role="img"
      aria-label={label}
      data-clip={clip || undefined}
      style={{ aspectRatio: `${s.w} / ${s.h}` }}
    >
      <svg className={styles.svg} viewBox={`0 0 ${s.w} ${s.h}`} preserveAspectRatio="none" aria-hidden="true">
        {svg}
      </svg>
      <div className={styles.layer} aria-hidden="true">
        {children}
      </div>
    </div>
  );
}

/** A dot in a plot's HTML layer. */
export function Dot({
  left,
  top,
  tone = 'plain',
  size,
}: {
  left: string;
  top: string;
  tone?: Tone;
  size?: 'sm' | 'md' | 'lg';
}): ReactElement {
  return <span className={styles.dot} data-tone={tone} data-size={size ?? 'md'} style={{ left, top }} />;
}

/** A label in a plot's HTML layer, set off its point in the direction `place`. */
export function Tag({
  left,
  top,
  place = 'ne',
  tone = 'plain',
  children,
  style,
}: {
  left: string;
  top: string;
  place?: 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw' | 'c';
  tone?: Tone;
  children: ReactNode;
  style?: CSSProperties;
}): ReactElement {
  return (
    <span className={styles.tag} data-place={place} data-tone={tone} style={{ left, top, ...style }}>
      {children}
    </span>
  );
}

/** A filled arrowhead with its tip at (x, y), pointing along `angle` (radians), in viewBox units. */
export function arrowHead(x: number, y: number, angle: number, size = 9): string {
  const back = (spread: number) =>
    `${(x - size * Math.cos(angle + spread)).toFixed(2)},${(y - size * Math.sin(angle + spread)).toFixed(2)}`;
  return `M${x.toFixed(2)},${y.toFixed(2)} L${back(0.42)} L${back(-0.42)} Z`;
}

/** SVG classes for the geometry, so strokes follow the theme. */
export const ink = {
  line: styles.sLine,
  faint: styles.sFaint,
  grid: styles.sGrid,
  accent: styles.sAccent,
  dashed: styles.sDashed,
  wash: styles.sWash,
  accentWash: styles.sAccentWash,
  axis: styles.sAxis,
  head: styles.sHead,
  accentHead: styles.sAccentHead,
};
