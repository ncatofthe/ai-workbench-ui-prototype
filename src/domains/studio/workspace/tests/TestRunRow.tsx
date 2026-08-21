import { Badge } from '../../../../components/ui/Badge';
import { isTestRunFieldAvailable } from '../../../../view-models/TestRunView';
import type { TestRunView } from '../../../../view-models/TestRunView';
import { evidenceFreshnessLabel, evidenceStatusLabel, evidenceStatusTone } from '../../review/evidence-presentation';
import styles from './TestRunRow.module.css';

export interface TestRunRowProps {
  run: TestRunView;
  expanded: boolean;
  onToggle: () => void;
}

/**
 * PASS + STALE renders as PASS (status) next to a distinctly-colored
 * STALE freshness label — never collapsed into one green "done" signal
 * (see UI-10 spec: "PASS + stale: STALE. Не green completion.").
 */
export function TestRunRow({ run, expanded, onToggle }: TestRunRowProps) {
  const accessibleName = `${run.title}, ${evidenceStatusLabel(run.status)}, ${evidenceFreshnessLabel(run.freshness)}`;

  return (
    <div className={styles.row}>
      <button type="button" className={styles.header} onClick={onToggle} aria-expanded={expanded} aria-label={accessibleName}>
        <span className={styles.title}>{run.title}</span>
        <Badge tone={evidenceStatusTone(run.status)}>{evidenceStatusLabel(run.status)}</Badge>
        <span className={[styles.freshness, run.freshness === 'stale' ? styles.stale : ''].filter(Boolean).join(' ')}>
          {evidenceFreshnessLabel(run.freshness)}
        </span>
        <span className={styles.summary}>{run.summary}</span>
        {isTestRunFieldAvailable(run, 'duration') && run.duration && <span className={styles.duration}>{run.duration}</span>}
      </button>

      {expanded && (
        <div className={styles.details}>
          <DetailRow label="Revision" value={isTestRunFieldAvailable(run, 'revision') ? run.revision : undefined} />
          <DetailRow label="Command" value={isTestRunFieldAvailable(run, 'commandNormalized') ? run.commandNormalized : undefined} mono />
          <DetailRow label="Raw command" value={isTestRunFieldAvailable(run, 'commandRaw') ? run.commandRaw : undefined} mono />
          {(isTestRunFieldAvailable(run, 'passed') || isTestRunFieldAvailable(run, 'failed') || isTestRunFieldAvailable(run, 'skipped')) && (
            <DetailRow
              label="Result"
              value={
                run.passed !== undefined || run.failed !== undefined || run.skipped !== undefined
                  ? `${run.passed ?? 0} passed · ${run.failed ?? 0} failed · ${run.skipped ?? 0} skipped`
                  : undefined
              }
            />
          )}
          <DetailRow label="Evidence ref" value={isTestRunFieldAvailable(run, 'evidenceRef') ? run.evidenceRef : undefined} mono />
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value, mono }: { label: string; value: string | undefined; mono?: boolean }) {
  return (
    <div className={styles.detailRow}>
      <span className={styles.detailLabel}>{label}</span>
      <span className={[styles.detailValue, mono ? styles.mono : '', !value ? styles.detailValueMuted : ''].filter(Boolean).join(' ')}>
        {value ?? 'Недоступно'}
      </span>
    </div>
  );
}
