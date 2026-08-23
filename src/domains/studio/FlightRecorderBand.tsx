import { FlightRecorderTable } from '../../components/FlightRecorderTable';
import styles from './FlightRecorderBand.module.css';

/**
 * Gate I Studio Shell — replaces the UI-3 TimelineShell stub with the real
 * column shell (time / actor / event / target / result) the spec asks
 * for, still honestly empty: no StudioEvent projection exists yet (Gate
 * G — see GATE_I_STUDIO_SHELL_FOUNDATION_v1.md §"Deferred by
 * Architecture"). Showing the column headers now, rather than only a
 * placeholder sentence, is the "shell" half of this deliverable — the
 * moment a real event feed exists, rows slot straight into this structure
 * with no layout rework. Gate I Core Product Screens: the columnar body
 * itself moved to components/FlightRecorderTable.tsx, shared with
 * Journal's Flight Recorder tab — this section keeps only its own
 * heading/band chrome.
 */
export function FlightRecorderBand() {
  return (
    <section className={styles.band} aria-label="Flight Recorder">
      <h2 className={styles.heading}>Flight Recorder</h2>
      <FlightRecorderTable message="Журнал появится после подключения Service Journal / StudioEvent projection (Gate G)." />
    </section>
  );
}
