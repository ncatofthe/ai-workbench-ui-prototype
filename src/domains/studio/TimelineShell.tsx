import styles from './TimelineShell.module.css';

/** No fake event list — a StudioEvent projection doesn't exist yet (Gate G). */
export function TimelineShell() {
  return (
    <div className={styles.timeline}>
      <h2 className={styles.heading}>Activity</h2>
      <p className={styles.note}>Журнал активности появится после подключения StudioEvent projection.</p>
    </div>
  );
}
