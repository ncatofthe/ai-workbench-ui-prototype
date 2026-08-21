import styles from './ProjectsSkeleton.module.css';

const PLACEHOLDER_COUNT = 6;

/**
 * Calm placeholder cards — not a centered spinner. Renders as a fragment so
 * each card becomes a direct child of the caller's grid, matching real
 * ProjectCard layout exactly. The accessible "loading" announcement lives
 * in ProjectsPage (a single role="status" region), not here.
 */
export function ProjectsSkeleton() {
  return (
    <>
      {Array.from({ length: PLACEHOLDER_COUNT }).map((_, index) => (
        <div className={styles.card} key={index} aria-hidden="true">
          <div className={styles.bar} style={{ width: '30%' }} />
          <div className={styles.bar} style={{ width: '60%', height: 16 }} />
          <div className={styles.bar} style={{ width: '90%' }} />
          <div className={styles.bar} style={{ width: '40%' }} />
        </div>
      ))}
    </>
  );
}
