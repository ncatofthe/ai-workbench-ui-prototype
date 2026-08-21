import { useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Drawer } from '../../../components/ui/Drawer';
import type { ReviewItemView } from '../../../view-models/ReviewItem';
import { useStudioPanelBridge } from '../use-studio-panel-bridge';
import { useReviewQueueQuery } from './useReviewQueueQuery';
import { useEvidenceQuery } from './useEvidenceQuery';
import { useResolveReviewMutation } from './useResolveReviewMutation';
import { activeReviewItems } from './review-selectors';
import { ReviewItemCard } from './ReviewItemCard';
import { ReviewDrawerContent } from './ReviewDrawerContent';
import styles from './ReviewQueueSection.module.css';

export interface ReviewQueueSectionProps {
  projectId: string;
}

/**
 * Real Review Queue (UI-8) — same "isSuccess, not isLoading" honesty gate
 * OwnerInboxSection was fixed to use in UI-6, applied here from the start
 * so this component never claims "Нет данных" during a transient
 * pending-but-not-yet-fetching window (see UI-6 report §14).
 */
export function ReviewQueueSection({ projectId }: ReviewQueueSectionProps) {
  const query = useReviewQueueQuery(projectId);
  const evidenceQuery = useEvidenceQuery(projectId);
  const resolveMutation = useResolveReviewMutation(projectId);
  const { requestDraftPrefill } = useStudioPanelBridge();
  const [selectedItem, setSelectedItem] = useState<ReviewItemView | null>(null);

  const active = query.data ? activeReviewItems(query.data) : [];
  const evidence = evidenceQuery.data ?? [];

  function handleDiscuss(item: ReviewItemView) {
    requestDraftPrefill(`Re: «${item.title}» (review) — `);
    setSelectedItem(null);
  }

  function handleDecision(item: ReviewItemView, decision: 'accepted' | 'changes_requested') {
    resolveMutation.mutate({ itemId: item.id, decision }, { onSuccess: () => setSelectedItem(null) });
  }

  return (
    <>
      <h2 className={styles.heading}>
        <span>Review Queue</span>
        {active.length > 0 && <Badge tone="info">{active.length}</Badge>}
      </h2>

      {query.isError && (
        <div className={styles.errorNotice} role="alert">
          <span className={styles.errorText}>Не удалось загрузить очередь ревью.</span>
          <button type="button" className={styles.retry} onClick={() => query.refetch()}>
            Повторить
          </button>
        </div>
      )}

      {!query.isError && !query.isSuccess && (
        <div className={styles.list} aria-hidden="true">
          <div className={styles.skeletonCard} />
        </div>
      )}

      {!query.isError && query.isSuccess && active.length === 0 && <p className={styles.empty}>Очередь ревью пуста.</p>}

      {!query.isError && query.isSuccess && active.length > 0 && (
        <div className={styles.list}>
          {active.map((item) => (
            <ReviewItemCard key={item.id} item={item} evidence={evidence} onOpen={setSelectedItem} />
          ))}
        </div>
      )}

      <Drawer open={selectedItem !== null} onClose={() => setSelectedItem(null)} title={selectedItem?.title ?? 'Review'}>
        {selectedItem && (
          <ReviewDrawerContent
            item={selectedItem}
            evidence={evidence}
            isResolving={resolveMutation.isPending}
            onAccept={() => handleDecision(selectedItem, 'accepted')}
            onRequestChanges={() => handleDecision(selectedItem, 'changes_requested')}
            onDiscuss={() => handleDiscuss(selectedItem)}
          />
        )}
      </Drawer>
    </>
  );
}
