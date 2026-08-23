import styles from './UnavailableNotice.module.css';

export interface UnavailableNoticeProps {
  title: string;
  description: string;
  /** Optional short list of what will appear here once real data exists — not a promise of a date. */
  futureFields?: readonly string[];
}

/**
 * Shared "honest unavailable" panel — Gate I Core Product Screens, Part Y:
 * "avoid duplicated ad-hoc state components", "do not turn unavailable
 * into empty". Used for whole sections/tabs that have a real, designed
 * product location but no current data source behind them yet (Workers,
 * Skills categories, Journal tabs, most Settings sections) — distinct
 * from ProjectsStateNotice's `empty`/`error`, which describe a query that
 * DID run and returned nothing/failed. This component never runs a query
 * at all; it documents a structural gap.
 */
export function UnavailableNotice({ title, description, futureFields }: UnavailableNoticeProps) {
  return (
    <div className={styles.notice}>
      <span className={styles.badge}>Недоступно сегодня</span>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{description}</p>
      {futureFields && futureFields.length > 0 && (
        <ul className={styles.fields}>
          {futureFields.map((field) => (
            <li key={field}>{field}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
