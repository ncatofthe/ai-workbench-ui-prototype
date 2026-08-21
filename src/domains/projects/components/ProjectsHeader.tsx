import { Link } from 'react-router-dom';
import buttonStyles from '../../../components/ui/Button.module.css';
import styles from './ProjectsHeader.module.css';

export function ProjectsHeader() {
  return (
    <header className={styles.header}>
      <div>
        <span className={styles.eyebrow}>Workspace overview</span>
        <h1 className={styles.title}>Проекты</h1>
        <p className={styles.subtitle}>Активные продукты и ближайшие действия владельца.</p>
      </div>
      <Link to="/projects/new" className={[buttonStyles.button, buttonStyles.primary, styles.action].join(' ')}>
        + Новый проект
      </Link>
    </header>
  );
}
