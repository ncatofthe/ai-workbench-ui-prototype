import { Tooltip } from '../../components/ui/Tooltip';
import styles from './ResourceSummaryIndicator.module.css';

/**
 * Gate I Dense Product Completion, Part AA. No real CPU/memory backend
 * seam exists (see domains/settings/resources/ResourcesSettingsSection.tsx's
 * header) — this never shows a percentage or a "X / Y GB" figure it
 * doesn't have. "LOCAL" itself is real (this is a local-first desktop
 * app); the metrics after it are honestly absent, not replaced with a
 * placeholder number.
 */
export function ResourceSummaryIndicator() {
  return (
    <Tooltip label="Метрики ресурсов появятся, когда будет реальный источник телеметрии — см. Настройки → Resources">
      <div className={styles.indicator}>
        <span className={styles.dot} aria-hidden="true" />
        <span className={styles.label}>LOCAL</span>
        <span className={styles.metric}>метрики недоступны</span>
      </div>
    </Tooltip>
  );
}
