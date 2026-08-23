import { UnavailableNotice } from '../../../../components/ui/UnavailableNotice';
import styles from './ArchitecturePanel.module.css';

/**
 * Gate I Workspace Infrastructure, Part J. Architecture is a project
 * understanding/review surface — decisions and interface contracts are
 * projections a future frontend consumes (view-models/ArchitectureView.ts),
 * never something parsed out of a repository or drawn as an invented
 * dependency graph. No fixture exists.
 */
export function ArchitecturePanel() {
  return (
    <div className={styles.panel}>
      <UnavailableNotice
        title="Архитектура проекта пока недоступна"
        description="Здесь появятся архитектурные решения, интерфейсные контракты и карта модулей — как проекции реальных данных, а не сгенерированная схема."
        futureFields={['Architecture Decisions', 'Interface Contracts', 'Карта модулей / зависимостей', 'Текущая ревизия архитектуры']}
      />
    </div>
  );
}
