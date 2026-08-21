import styles from './RoutePlaceholder.module.css';

export interface RoutePlaceholderProps {
  eyebrow: string;
  title: string;
  description: string;
}

/**
 * Shared shell for the 6 canonical routes in UI-0. Deliberately carries no
 * domain data — real content for each section lands in a later slice, once
 * a WorkbenchDataSource exists to back it honestly.
 */
export function RoutePlaceholder({ eyebrow, title, description }: RoutePlaceholderProps) {
  return (
    <div className={styles.placeholder}>
      <span className={styles.eyebrow}>{eyebrow}</span>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.description}>{description}</p>
      <span className={styles.note}>Реализуется в следующем slice</span>
    </div>
  );
}
