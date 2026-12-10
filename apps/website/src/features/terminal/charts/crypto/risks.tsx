import type { ReactElement } from 'react';
import { Figure } from '../Figure';
import { Box, Chip, Diagram, Note, type Tone } from './parts';
import styles from './risks.module.css';

/* Harvest now, decrypt later, and what forward secrecy does and doesn't protect. */

const YEARS = 12;
const LIFETIME = 10;
/** Where the unknown day the mathematics might fall is drawn: any time from here to the end. */
const UNKNOWN_FROM = 2;

const pct = (years: number): string => `${(years / YEARS) * 100}%`;

interface Lane {
  label: string;
  detail: string;
  from: number;
  to: number;
  kind: 'tick' | 'secret' | 'copy' | 'fix';
  end: string;
}

const LANES: Lane[] = [
  { label: 'Overnight delivery', detail: 'The server holds the message', from: 0, to: 0, kind: 'tick', end: 'hours' },
  { label: 'The name must stay private', detail: "The source's ten years", from: 0, to: LIFETIME, kind: 'secret', end: '10 years' },
  { label: "The observer's copy", detail: 'Exchange and ciphertext, recorded tonight', from: 0, to: YEARS, kind: 'copy', end: 'kept' },
  { label: 'Better software', detail: 'Protects only the exchanges after it', from: 0.08, to: YEARS, kind: 'fix', end: 'from tomorrow' },
];

function HarvestNow(): ReactElement {
  return (
    <Figure
      title="Harvest now, decrypt later"
      subtitle="What matters is not how long the message is in transit but how long the name must stay secret, set against the day the mathematics might fall."
      sources={[]}
    >
      <Diagram>
        <div
          className={styles.timeline}
          role="img"
          aria-label={`A twelve-year timeline. Delivery takes one night. The name must stay private for ${LIFETIME} years. The observer copies the exchange tonight and keeps it. Better software installed tomorrow protects only later exchanges. The day the mathematics might fall is unknown; if it comes within the ${LIFETIME} years, the copied name is exposed.`}
        >
          <ul className={styles.laneLabels} aria-hidden="true">
            {LANES.map((lane) => (
              <li key={lane.label}>
                {lane.label}
                <span>{lane.detail}</span>
              </li>
            ))}
          </ul>
          <div className={styles.tracks} aria-hidden="true">
            <div className={styles.unknownBand} style={{ left: pct(UNKNOWN_FROM) }}>
              <span>The day the math might fall: unknown</span>
            </div>
            {LANES.map((lane) => (
              <div key={lane.label} className={styles.laneTrack}>
                <span
                  className={styles.laneBar}
                  data-kind={lane.kind}
                  style={{ left: pct(lane.from), width: lane.kind === 'tick' ? undefined : pct(lane.to - lane.from) }}
                >
                  <span className={styles.laneEnd}>{lane.end}</span>
                </span>
              </div>
            ))}
            <p className={styles.ticks}>
              {(
                [
                  [0, 'tonight'],
                  [LIFETIME, `year ${LIFETIME}`],
                ] as const
              ).map(([year, text]) => (
                <span key={text} style={{ left: pct(year) }}>
                  {text}
                </span>
              ))}
            </p>
          </div>
        </div>
        <Note>
          If the mathematics falls anywhere inside the name&apos;s ten years, the copy made tonight gives it up. Upgrading
          tomorrow protects the exchanges that come after, not the one already recorded.
        </Note>
      </Diagram>
    </Figure>
  );
}

const OUTCOMES: { obtained: string; follows: string; verdict: string; tone: Tone }[] = [
  {
    obtained: 'Only a long-term identity key',
    follows: 'A forward-secret past session stays protected.',
    verdict: 'protected',
    tone: 'accent',
  },
  {
    obtained: 'A key that opens the old archive',
    follows: 'The archived message can be decrypted.',
    verdict: 'decryptable',
    tone: 'warning',
  },
  {
    obtained: 'A backup containing the name',
    follows: 'The name is already readable.',
    verdict: 'readable now',
    tone: 'danger',
  },
];

const SESSIONS = ['k₁', 'k₂', 'k₃', 'k₄'];

function ForwardSecrecy(): ReactElement {
  return (
    <Figure
      title="In year nine, someone finds Bob's phone"
      subtitle="Forward secrecy comes from fresh session keys that are erased once used. What the finder can read depends on exactly what the phone still holds."
      sources={[]}
    >
      <Diagram>
        <div className={styles.keys}>
          <Box eyebrow="Kept for years" title="Identity key" detail="Proves who Bob is" />
          <div className={styles.sessions}>
            <span className={styles.sessionsLabel}>Session keys, one per exchange</span>
            <ol>
              {SESSIONS.map((key, i) => {
                const live = i === SESSIONS.length - 1;
                return (
                  <li key={key} data-live={live || undefined}>
                    <span className={styles.sessionKey}>{key}</span>
                    <span className={styles.sessionState}>{live ? 'in use' : 'erased'}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
        <table className={styles.outcomes}>
          <thead>
            <tr>
              <th scope="col">What did the finder obtain?</th>
              <th scope="col">What follows?</th>
              <th scope="col">
                <span className={styles.srOnly}>Outcome</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {OUTCOMES.map((row) => (
              <tr key={row.verdict} data-tone={row.tone}>
                <th scope="row">{row.obtained}</th>
                <td>{row.follows}</td>
                <td>
                  <Chip tone={row.tone}>{row.verdict}</Chip>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Diagram>
    </Figure>
  );
}

export const RISK_CHARTS: Record<string, () => ReactElement> = {
  'harvest-now': HarvestNow,
  'forward-secrecy': ForwardSecrecy,
};
