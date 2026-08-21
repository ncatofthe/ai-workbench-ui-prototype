import styles from './StudioSkeleton.module.css';

/** Calm placeholder mirroring the shell shape — not a centered spinner. */
export function StudioSkeleton() {
  return (
    <div className={styles.shell} aria-hidden="true">
      <div className={styles.panel}>
        <div className={styles.bar} style={{ width: '70%' }} />
        <div className={styles.bar} style={{ width: '50%' }} />
        <div className={styles.bar} style={{ width: '60%' }} />
      </div>
      <div className={styles.panel}>
        <div className={styles.bar} style={{ width: '30%' }} />
        <div className={styles.bar} style={{ width: '90%' }} />
      </div>
      <div className={styles.panel}>
        <div className={styles.bar} style={{ width: '55%' }} />
        <div className={styles.bar} style={{ width: '40%' }} />
      </div>
      <div className={[styles.panel, styles.timeline].join(' ')}>
        <div className={styles.bar} style={{ width: '20%' }} />
      </div>
    </div>
  );
}
