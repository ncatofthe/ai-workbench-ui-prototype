import { UnavailableNotice } from '../../../../components/ui/UnavailableNotice';
import styles from './DocsPanel.module.css';

/**
 * Gate I Workspace Infrastructure, Part K. The PROJECT's own
 * documentation (README, requirements, delivery docs) — explicitly not
 * Workbench's own Settings/help docs. No fixture exists
 * (view-models/ProjectDocView.ts is a structural seam only).
 */
export function DocsPanel() {
  return (
    <div className={styles.panel}>
      <UnavailableNotice
        title="Документация проекта пока недоступна"
        description="Здесь появятся README, требования и другие документы проекта, когда будет реальная проекция документов."
        futureFields={['README', 'Требования', 'Архитектурная документация', 'Документация поставки', 'Сгенерированная документация']}
      />
    </div>
  );
}
