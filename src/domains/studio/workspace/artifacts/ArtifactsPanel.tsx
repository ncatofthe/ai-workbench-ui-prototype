import { UnavailableNotice } from '../../../../components/ui/UnavailableNotice';
import styles from './ArtifactsPanel.module.css';

/**
 * Gate I Workspace Infrastructure, Part L. Real produced outputs — build
 * packages, exports, reports, evidence bundles. No artifact-producing
 * concept exists in `WorkbenchDataSource` today (view-models/ArtifactView.ts
 * is a structural seam only) — never a fake download button.
 */
export function ArtifactsPanel() {
  return (
    <div className={styles.panel}>
      <UnavailableNotice
        title="Артефактов пока нет"
        description="Здесь появятся собранные пакеты, отчёты и evidence bundles, когда будет реальный источник артефактов."
        futureFields={['Источник (build package / export / report / evidence bundle)', 'Исходная ревизия', 'Producer', 'Размер', 'Provenance', 'Скачать / открыть']}
      />
    </div>
  );
}
