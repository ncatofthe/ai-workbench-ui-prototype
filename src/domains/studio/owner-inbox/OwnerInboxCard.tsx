import type { OwnerInboxItemView } from '../../../view-models/OwnerInboxItem';
import { ownerInboxKindLabel } from './owner-inbox-presentation';
import styles from './OwnerInboxCard.module.css';

export interface OwnerInboxCardProps {
  item: OwnerInboxItemView;
  onOpen: (item: OwnerInboxItemView) => void;
}

/**
 * Blocks the affected work, never the whole Studio — a non-blocking item
 * reads as a calmer, neutral card; only blocking pending items get the
 * amber treatment. Primary action is "Review", not a small rail-card
 * Approve/Reject (those live in the Decision Drawer).
 */
export function OwnerInboxCard({ item, onOpen }: OwnerInboxCardProps) {
  const accessibleName = `${ownerInboxKindLabel(item.kind)}: ${item.title}${item.blocking ? ', блокирует работу' : ''}`;

  return (
    <button
      type="button"
      className={[styles.card, item.blocking ? '' : styles.nonBlocking].filter(Boolean).join(' ')}
      onClick={() => onOpen(item)}
      aria-label={accessibleName}
    >
      <span className={styles.kind}>{ownerInboxKindLabel(item.kind)}</span>
      <span className={styles.title}>{item.title}</span>

      {(item.impact?.length || item.blocking) && (
        <div className={styles.meta}>
          {item.impact && item.impact.length > 0 && <span>{item.impact.length} области затронуты</span>}
          {item.blocking && <span>Блокирует работу</span>}
        </div>
      )}

      {item.impact && item.impact.length > 0 && (
        <div className={styles.extra}>
          {item.impact.map((area) => (
            <span key={area} className={styles.extraChip}>
              {area}
            </span>
          ))}
        </div>
      )}

      <span className={styles.footer}>Review →</span>
    </button>
  );
}
