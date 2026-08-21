import styles from './DevBadge.module.css';

/**
 * Subtle, dev-environment-only indicator that a screen is showing
 * MockWorkbenchDataSource fixtures rather than real backend data. Renders
 * nothing in production builds (`import.meta.env.DEV`) — this is a
 * development aid, not a product feature or a "MOCK" banner.
 */
export function DevBadge({ label = 'Demo data · Mock' }: { label?: string }) {
  if (!import.meta.env.DEV) return null;
  return <span className={styles.badge}>{label}</span>;
}
