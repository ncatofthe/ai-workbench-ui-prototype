import { Link } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import buttonStyles from '../../../components/ui/Button.module.css';
import styles from './ProjectsStateNotice.module.css';

interface ProjectsStateNoticeProps {
  variant: 'empty' | 'no-results' | 'error';
  onRetry?: () => void;
}

/**
 * Covers the two non-loading, non-list states the Projects query can be
 * in: truly empty (datasource has nothing) and error (datasource threw).
 * `no-results` is a third, filter-driven case (list has items, current
 * search/status just matches none of them) — kept in the same component
 * since the layout is identical, only copy and action differ.
 */
export function ProjectsStateNotice({ variant, onRetry }: ProjectsStateNoticeProps) {
  if (variant === 'error') {
    return (
      <div className={styles.notice} role="alert">
        <h2 className={[styles.title, styles.errorTitle].join(' ')}>Не удалось загрузить проекты</h2>
        <p className={styles.description}>
          Источник данных сейчас недоступен. Список ничего не выдумывает вместо реального ответа —
          попробуйте ещё раз.
        </p>
        {onRetry && (
          <Button variant="secondary" onClick={onRetry}>
            Повторить
          </Button>
        )}
      </div>
    );
  }

  if (variant === 'no-results') {
    return (
      <div className={styles.notice}>
        <h2 className={styles.title}>Ничего не найдено</h2>
        <p className={styles.description}>Ни один проект не подходит под текущий поиск и фильтр.</p>
      </div>
    );
  }

  return (
    <div className={styles.notice}>
      <h2 className={styles.title}>Нет проектов</h2>
      <p className={styles.description}>Здесь появится список ваших проектов. Начните с первого.</p>
      <Link to="/projects/new" className={[buttonStyles.button, buttonStyles.primary].join(' ')}>
        + Новый проект
      </Link>
    </div>
  );
}
