import { Badge } from '../../../components/ui/Badge';
import type { PreflightCheckView } from '../../../view-models/Preflight';
import { preflightStatusLabel, preflightStatusTone } from './preflight-status';
import styles from './PreflightCheckRow.module.css';

export function PreflightCheckRow({ check }: { check: PreflightCheckView }) {
  return (
    <div className={styles.row}>
      <span className={styles.label}>
        {check.label}
        {!check.required && <span className={styles.optionalTag}>необязательно</span>}
      </span>
      <Badge tone={preflightStatusTone(check.status)}>{preflightStatusLabel(check.status)}</Badge>
      {check.detail && <p className={styles.detail}>{check.detail}</p>}
    </div>
  );
}
