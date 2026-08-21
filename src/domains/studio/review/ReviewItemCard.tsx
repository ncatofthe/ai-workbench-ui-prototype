import { Badge } from '../../../components/ui/Badge';
import type { EvidenceView } from '../../../view-models/EvidenceView';
import type { ReviewItemView } from '../../../view-models/ReviewItem';
import { reviewStatusLabel, reviewStatusTone } from './review-presentation';
import { resolveReviewEvidence } from './review-selectors';
import { EVIDENCE_GROUP_LABEL, evidenceGroup } from './evidence-presentation';
import styles from './ReviewItemCard.module.css';

export interface ReviewItemCardProps {
  item: ReviewItemView;
  evidence: readonly EvidenceView[];
  onOpen: (item: ReviewItemView) => void;
}

function evidenceSummary(item: ReviewItemView, evidence: readonly EvidenceView[]): string {
  const resolved = resolveReviewEvidence(item, evidence);
  const missing = resolved.filter((entry) => !entry).length;
  const counts: Partial<Record<string, number>> = {};
  for (const entry of resolved) {
    if (!entry) continue;
    const group = evidenceGroup(entry.status, entry.freshness);
    counts[group] = (counts[group] ?? 0) + 1;
  }
  const parts = Object.entries(counts).map(([group, count]) => `${count} ${EVIDENCE_GROUP_LABEL[group as keyof typeof EVIDENCE_GROUP_LABEL].toLowerCase()}`);
  if (missing > 0) parts.push(`${missing} недоступно`);
  return parts.join(' · ');
}

/**
 * Rail card — status/title/work/evidence summary only. Accept never lives
 * here (see UI-8 spec: "НЕ показывать Accept прямо в rail-card") — the
 * only action is opening the real decision in ReviewDrawerContent.
 */
export function ReviewItemCard({ item, evidence, onOpen }: ReviewItemCardProps) {
  const summary = evidenceSummary(item, evidence);
  const accessibleName = `${reviewStatusLabel(item.status)}: ${item.title}${item.blocksDelivery ? ', блокирует поставку' : ''}`;

  return (
    <button type="button" className={styles.card} onClick={() => onOpen(item)} aria-label={accessibleName}>
      <Badge tone={reviewStatusTone(item.status)}>{reviewStatusLabel(item.status)}</Badge>
      <span className={styles.title}>{item.title}</span>

      {(item.workItem || item.submittedBy) && (
        <span className={styles.meta}>
          {item.submittedBy}
          {item.submittedBy && item.workItem && ' · '}
          {item.workItem && `#${item.workItem.id}`}
        </span>
      )}

      {summary && (
        <div className={styles.evidence}>
          <span className={styles.evidenceLabel}>Evidence</span>
          <span>{summary}</span>
        </div>
      )}

      <span className={styles.footer}>Review →</span>
    </button>
  );
}
