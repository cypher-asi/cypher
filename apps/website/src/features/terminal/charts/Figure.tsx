'use client';

import {
  createContext,
  Fragment,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import type { Source } from './data';
import styles from './PostChart.module.css';

/*
 * The frame every post chart is drawn in, its tooltip, and the bar rows most
 * charts are made of. A figure is labelled by its title and described by its
 * subtitle, so a screen reader announces both before the marks.
 */

/** What a tooltip says: a title, label/value rows, and an optional line of context. */
export interface Tip {
  title: string;
  rows: (readonly [string, string])[];
  note?: string;
  /** Points under a heading, e.g. what a stage has to prove. */
  list?: { heading: string; items: string[] };
}

/** Where a tooltip points, in client coordinates: a point on top of the mark, and the mark's bottom edge. */
export interface Anchor {
  x: number;
  top: number;
  bottom: number;
}

interface Shown {
  key: string;
  x: number;
  y: number;
  below: boolean;
  side: 'start' | 'center' | 'end';
  tip: Tip;
}

interface Tips {
  /** The tooltip's element id, for the active mark's `aria-describedby`. */
  id: string;
  /** Key of the mark whose tooltip is showing, unique within its figure. */
  active: string | null;
  show: (key: string, anchor: Anchor, tip: Tip) => void;
  /** Hides the tooltip, or only the given mark's when a key is passed. */
  hide: (key?: string) => void;
}

export const TipContext = createContext<Tips>({ id: '', active: null, show: () => {}, hide: () => {} });

/** Room a tooltip needs above its mark before it flips below it. */
const ROOM_ABOVE = 110;

export function Figure({
  title,
  subtitle,
  sources,
  children,
}: {
  title: string;
  subtitle?: string;
  sources: Source[];
  children: ReactNode;
}): ReactElement {
  const figure = useRef<HTMLElement>(null);
  const [shown, setShown] = useState<Shown | null>(null);
  const id = useId();
  const open = shown !== null;

  // A tap outside the figure closes a tooltip opened by touch.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: globalThis.PointerEvent) => {
      if (!figure.current?.contains(event.target as Node)) setShown(null);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const tips: Tips = {
    id,
    active: shown?.key ?? null,
    show(key, anchor, tip) {
      const box = figure.current?.getBoundingClientRect();
      if (!box) return;
      const x = anchor.x - box.left;
      const below = anchor.top - box.top < ROOM_ABOVE;
      const side = x > box.width * 0.62 ? 'end' : x < box.width * 0.38 ? 'start' : 'center';
      setShown({ key, x, y: (below ? anchor.bottom : anchor.top) - box.top, below, side, tip });
    },
    hide(key) {
      setShown((current) => (key === undefined || current?.key === key ? null : current));
    },
  };

  return (
    <TipContext.Provider value={tips}>
      <figure
        ref={figure}
        className={styles.figure}
        aria-labelledby={`${id}-title`}
        aria-describedby={subtitle ? `${id}-subtitle` : undefined}
      >
        <div className={styles.head}>
          <p id={`${id}-title`} className={styles.title}>
            {title}
          </p>
          {subtitle ? (
            <p id={`${id}-subtitle`} className={styles.subtitle}>
              {subtitle}
            </p>
          ) : null}
        </div>
        {children}
        {sources.length ? (
          <figcaption className={styles.sources}>
            Sources:{' '}
            {sources.map((source, i) => (
              <Fragment key={source.href}>
                {i ? '; ' : ''}
                <a href={source.href} target="_blank" rel="noreferrer noopener">
                  {source.label}
                </a>
              </Fragment>
            ))}
          </figcaption>
        ) : null}
        {shown ? (
          <div
            id={id}
            role="tooltip"
            className={styles.tip}
            data-side={shown.side}
            data-below={shown.below || undefined}
            style={{ left: shown.x, top: shown.y }}
          >
            <p className={styles.tipTitle}>{shown.tip.title}</p>
            {shown.tip.rows.map(([label, value]) => (
              <p key={label} className={styles.tipRow}>
                <span>{label}</span>
                <span>{value}</span>
              </p>
            ))}
            {shown.tip.note ? <p className={styles.tipNote}>{shown.tip.note}</p> : null}
            {shown.tip.list ? (
              <div className={styles.tipList}>
                <p className={styles.tipListHeading}>{shown.tip.list.heading}</p>
                <ul>
                  {shown.tip.list.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
      </figure>
    </TipContext.Provider>
  );
}

/**
 * Props that give a mark its tooltip. The tooltip points at the mark's
 * `[data-anchor]` child: its end for "end", its middle otherwise.
 */
export function useTipTarget(): (key: string, tip: Tip) => Record<string, unknown> {
  const tips = useContext(TipContext);
  return (key, tip) => {
    const show = (target: HTMLElement) => {
      const anchor = target.querySelector<HTMLElement>('[data-anchor]') ?? target;
      const box = anchor.getBoundingClientRect();
      const x = anchor.dataset.anchor === 'end' ? box.right : box.left + box.width / 2;
      tips.show(key, { x, top: box.top, bottom: box.bottom }, tip);
    };
    const active = tips.active === key;
    return {
      tabIndex: 0,
      'data-active': active || undefined,
      'aria-describedby': active ? tips.id : undefined,
      onPointerEnter: (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType === 'mouse') show(event.currentTarget);
      },
      onPointerLeave: (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType === 'mouse') tips.hide(key);
      },
      // Touch and pen have no hover, so a tap toggles the tooltip.
      onPointerUp: (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType === 'mouse') return;
        if (active) tips.hide(key);
        else show(event.currentTarget);
      },
      onFocus: (event: FocusEvent<HTMLElement>) => {
        if (event.currentTarget.matches(':focus-visible')) show(event.currentTarget);
      },
      onBlur: () => tips.hide(key),
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        if (event.key === 'Escape') tips.hide(key);
      },
    };
  };
}

export interface Bar {
  /** Keys the bar's tooltip when the label repeats within a figure. */
  id?: string;
  label: string;
  detail?: string;
  value: number;
  shown: string;
  accent?: boolean;
  tip: Tip;
}

/** Horizontal bars from zero to `max`, with an optional marker line across them. */
export function Bars({
  rows,
  max,
  marker,
}: {
  rows: Bar[];
  max: number;
  marker?: { at: number; label: string };
}): ReactElement {
  const { active } = useContext(TipContext);
  const target = useTipTarget();
  const pct = (n: number) => `${Math.min(Math.max(n / max, 0), 1) * 100}%`;
  return (
    <ul
      className={styles.bars}
      data-has-active={rows.some((row) => (row.id ?? row.label) === active) || undefined}
      style={marker ? ({ '--marker': pct(marker.at) } as CSSProperties) : undefined}
    >
      {rows.map((row) => (
        <li key={row.id ?? row.label} className={styles.row} {...target(row.id ?? row.label, row.tip)}>
          <span className={styles.rowLabel}>
            {row.label}
            {row.detail ? <span className={styles.rowDetail}>{row.detail}</span> : null}
          </span>
          <span className={styles.track} data-marker={marker ? '' : undefined}>
            <span
              className={styles.bar}
              data-anchor="end"
              data-accent={row.accent || undefined}
              style={{ width: pct(row.value) }}
            />
          </span>
          <span className={styles.rowValue}>{row.shown}</span>
        </li>
      ))}
      {marker ? (
        <li className={styles.markerRow} aria-hidden="true">
          <span />
          <span className={styles.markerLabel}>{marker.label}</span>
          <span />
        </li>
      ) : null}
    </ul>
  );
}
