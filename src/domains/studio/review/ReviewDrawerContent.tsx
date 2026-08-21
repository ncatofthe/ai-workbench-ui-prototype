import { useId } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import type { EvidenceView } from '../../../view-models/EvidenceView';
import type { ReviewItemView } from '../../../view-models/ReviewItem';
import { evidenceFreshnessLabel, evidenceStatusLabel, evidenceStatusTone } from './evidence-presentation';
import { canAcceptReview, readinessBlockedReason, resolveReviewEvidence, reviewReadiness } from './review-selectors';
import styles from './ReviewDrawerContent.module.css';

export interface ReviewDrawerContentProps {
  item: ReviewItemView;
  evidence: readonly EvidenceView[];
  isResolving: boolean;
  onAccept: () => void;
  onRequestChanges: () => void;
  onDiscuss: () => void;
}

/**
 * Accept is gated purely by `reviewReadiness` (evidence-derived) — never
 * by `item.status` (the workflow state). No override/policy escape hatch
 * — see UI-8 spec: "Не делать override policy сейчас." Backend mutation
 * is still mock-only, same as Owner Inbox's Approve/Reject.
 */
export function ReviewDrawerContent({ item, evidence, isResolving, onAccept, onRequestChanges, onDiscuss }: ReviewDrawerContentProps) {
  const readiness = reviewReadiness(item, evidence);
  const acceptAllowed = canAcceptReview(readiness);
  const blockedReason = readinessBlockedReason(readiness);
  const resolvedEvidence = resolveReviewEvidence(item, evidence);
  const isResolved = item.status === 'accepted' || item.status === 'changes_requested';
  const reasonId = useId();

  return (
    <div>
      {item.blocksDelivery && <p className={styles.blocksNote}>Блокирует поставку</p>}
      {item.workItem && (
        <p className={styles.workRef}>
          #{item.workItem.id} {item.workItem.title}
        </p>
      )}
      {item.submittedBy && <p className={styles.submittedBy}>Submitted by {item.submittedBy}</p>}

      {item.summary && (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>Summary</span>
          <p className={styles.sectionText}>{item.summary}</p>
        </div>
      )}

      <div className={styles.section}>
        <span className={styles.sectionLabel}>Evidence</span>
        {item.evidenceRefs.length === 0 && <p className={styles.sectionText}>Доказательства не указаны.</p>}
        <ul className={styles.evidenceList}>
          {item.evidenceRefs.map((refId, index) => {
            const found = resolvedEvidence[index];
            return (
              <li key={refId} className={styles.evidenceRow}>
                {found ? (
                  <>
                    <span className={styles.evidenceTitle}>{found.title}</span>
                    <Badge tone={evidenceStatusTone(found.status)}>{evidenceStatusLabel(found.status)}</Badge>
                    <span className={styles.evidenceFreshness}>{evidenceFreshnessLabel(found.freshness)}</span>
                  </>
                ) : (
                  <span className={styles.evidenceMissing}>Недоступно</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {isResolved ? (
        <p className={styles.resolvedNote}>{item.status === 'accepted' ? 'Принято.' : 'Запрошены изменения.'}</p>
      ) : (
        <>
          <div className={styles.actions}>
            <Button variant="primary" disabled={isResolving || !acceptAllowed} aria-describedby={blockedReason ? reasonId : undefined} onClick={onAccept}>
              Accept
            </Button>
            <Button variant="secondary" disabled={isResolving} onClick={onRequestChanges}>
              Request changes
            </Button>
            <Button variant="ghost" disabled={isResolving} onClick={onDiscuss}>
              Discuss
            </Button>
          </div>
          {blockedReason && (
            <p id={reasonId} className={styles.blockedReason}>
              {blockedReason}
            </p>
          )}
        </>
      )}
    </div>
  );
}
