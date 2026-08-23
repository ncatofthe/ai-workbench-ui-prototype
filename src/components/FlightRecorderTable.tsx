import styles from './FlightRecorderTable.module.css';

export interface FlightRecorderTableProps {
  message: string;
}

/**
 * The honest columnar Flight Recorder shell (Time/Actor/Event/Target/
 * Result — matches `view-models/FlightRecorderEntry.ts`'s
 * `FlightRecorderEntryView` field order exactly), shared by
 * `domains/studio/FlightRecorderBand.tsx` (Studio's always-mounted band)
 * and `domains/journal/JournalPage.tsx`'s Flight Recorder tab (Gate I
 * Core Product Screens, Part L/M) — one shell, two mounting points, no
 * duplicated markup. No `FlightRecorderEntryView[]` producer exists yet
 * (Gate G / StudioEvent projection) — both callers pass their own
 * honest-empty `message`, never fabricated rows.
 */
export function FlightRecorderTable({ message }: FlightRecorderTableProps) {
  return (
    <div className={styles.table}>
      <div className={styles.columns} aria-hidden="true">
        <span>Time</span>
        <span>Actor</span>
        <span>Event</span>
        <span>Target</span>
        <span>Result</span>
      </div>
      <p className={styles.empty}>{message}</p>
    </div>
  );
}
