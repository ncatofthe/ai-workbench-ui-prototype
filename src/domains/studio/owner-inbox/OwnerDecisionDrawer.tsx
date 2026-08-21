import { Button } from '../../../components/ui/Button';
import type { OwnerInboxItemView } from '../../../view-models/OwnerInboxItem';
import { ownerInboxKindLabel } from './owner-inbox-presentation';
import styles from './OwnerDecisionDrawer.module.css';

export interface OwnerDecisionDrawerContentProps {
  item: OwnerInboxItemView;
  isResolving: boolean;
  onApprove: () => void;
  onReject: () => void;
  onDiscuss: () => void;
}

/**
 * Backend mutation is still mock — Approve/Reject/Discuss are handled
 * entirely by MockWorkbenchDataSource (in-memory, session-only). No HTTP
 * call, no main Kernel/Project/WorkItem state changes anywhere here.
 */
export function OwnerDecisionDrawerContent({ item, isResolving, onApprove, onReject, onDiscuss }: OwnerDecisionDrawerContentProps) {
  return (
    <div>
      <div className={styles.eyebrow}>
        <span className={styles.kind}>{ownerInboxKindLabel(item.kind)}</span>
        {item.blocking && <span className={styles.blockingNote}>· Блокирует работу</span>}
      </div>

      {item.context && (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>Context</span>
          <p className={styles.sectionText}>{item.context}</p>
        </div>
      )}

      {item.requestedChange && (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>Requested change</span>
          <p className={styles.sectionText}>{item.requestedChange}</p>
        </div>
      )}

      {item.impact && item.impact.length > 0 && (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>Impact</span>
          <div className={styles.chipList}>
            {item.impact.map((area) => (
              <span key={area} className={styles.chip}>
                {area}
              </span>
            ))}
          </div>
        </div>
      )}

      {item.affectedWork && item.affectedWork.length > 0 && (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>Affected work</span>
          {item.affectedWork.map((work) => (
            <p key={work.id} className={styles.workRef}>
              #{work.id} {work.title}
            </p>
          ))}
        </div>
      )}

      {item.recommendation && (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>Recommendation</span>
          <p className={styles.recommendation}>{item.recommendation}</p>
        </div>
      )}

      {item.status === 'pending' ? (
        <div className={styles.actions}>
          <Button variant="primary" disabled={isResolving} onClick={onApprove}>
            Approve
          </Button>
          <Button variant="secondary" disabled={isResolving} onClick={onReject}>
            Reject
          </Button>
          <Button variant="ghost" disabled={isResolving} onClick={onDiscuss}>
            Discuss
          </Button>
        </div>
      ) : (
        <p className={styles.resolvedNote}>{item.status === 'approved' ? 'Решение принято.' : 'Решение отклонено.'}</p>
      )}
    </div>
  );
}
