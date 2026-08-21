import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import buttonStyles from '../../components/ui/Button.module.css';
import styles from './StudioStateNotice.module.css';

export type StudioNoticeVariant = 'no-selection' | 'not-found' | 'error';

export interface StudioStateNoticeProps {
  variant: StudioNoticeVariant;
  onRetry?: () => void;
}

export function StudioStateNotice({ variant, onRetry }: StudioStateNoticeProps) {
  return (
    <div className={styles.wrap}>
      {variant === 'error' && (
        <div className={styles.notice} role="alert">
          <h1 className={[styles.title, styles.errorTitle].join(' ')}>Не удалось загрузить проект</h1>
          <p className={styles.description}>Источник данных сейчас недоступен.</p>
          {onRetry && (
            <Button variant="secondary" onClick={onRetry}>
              Повторить
            </Button>
          )}
        </div>
      )}

      {variant === 'not-found' && (
        <div className={styles.notice}>
          <h1 className={styles.title}>Проект не найден</h1>
          <p className={styles.description}>Такого проекта нет — возможно, ссылка устарела.</p>
          <Link to="/projects" className={[buttonStyles.button, buttonStyles.primary].join(' ')}>
            Вернуться к проектам
          </Link>
        </div>
      )}

      {variant === 'no-selection' && (
        <div className={styles.notice}>
          <h1 className={styles.title}>Проект не выбран</h1>
          <p className={styles.description}>Откройте Studio из карточки проекта, чтобы увидеть рабочее пространство.</p>
          <Link to="/projects" className={[buttonStyles.button, buttonStyles.primary].join(' ')}>
            Перейти к проектам
          </Link>
        </div>
      )}
    </div>
  );
}
