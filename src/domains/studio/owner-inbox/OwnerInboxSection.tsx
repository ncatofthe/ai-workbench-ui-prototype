import { useEffect, useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Drawer } from '../../../components/ui/Drawer';
import type { OwnerInboxItemView } from '../../../view-models/OwnerInboxItem';
import { useStudioPanelBridge } from '../use-studio-panel-bridge';
import { useOwnerInboxQuery } from './useOwnerInboxQuery';
import { useResolveOwnerInboxMutation } from './useResolveOwnerInboxMutation';
import { pendingItems } from './owner-inbox-selectors';
import { OwnerInboxCard } from './OwnerInboxCard';
import { OwnerDecisionDrawerContent } from './OwnerDecisionDrawer';
import styles from './OwnerInboxSection.module.css';

export interface OwnerInboxSectionProps {
  projectId: string;
}

/**
 * Genuinely separate from Chat (see view-models/OwnerInboxItem.ts) — the
 * list here is always PENDING items only; once Approve/Reject resolves
 * one, it leaves this list (real inbox semantics), never showing a
 * lingering "resolved" row here. Count is derived from the same loaded
 * array, never stored separately (see owner-inbox-selectors.ts).
 */
export function OwnerInboxSection({ projectId }: OwnerInboxSectionProps) {
  const query = useOwnerInboxQuery(projectId);
  const resolveMutation = useResolveOwnerInboxMutation(projectId);
  const { openSurfaceRequest, consumeOpenSurface, requestDraftPrefill } = useStudioPanelBridge();
  const [selectedItem, setSelectedItem] = useState<OwnerInboxItemView | null>(null);

  const pending = query.data ? pendingItems(query.data) : [];

  // Chat's "[Открыть решение]" (or any other caller) emits an
  // `OpenSurfaceRequest{kind:'owner-inbox'}` (Gate I, contracts/open-
  // surface.ts) — once the list is loaded, look the item up and open its
  // real Drawer here.
  useEffect(() => {
    if (!openSurfaceRequest || openSurfaceRequest.kind !== 'owner-inbox' || !query.data) return;
    const item = query.data.find((entry) => entry.id === openSurfaceRequest.id);
    if (item) setSelectedItem(item);
    consumeOpenSurface();
  }, [openSurfaceRequest, query.data, consumeOpenSurface]);

  function handleDiscuss(item: OwnerInboxItemView) {
    requestDraftPrefill(`Re: «${item.title}» — `);
    setSelectedItem(null);
  }

  function handleDecision(item: OwnerInboxItemView, decision: 'approved' | 'rejected') {
    resolveMutation.mutate(
      { itemId: item.id, decision },
      { onSuccess: () => setSelectedItem(null) },
    );
  }

  return (
    <>
      <h2 className={styles.heading}>
        <span>Owner Inbox</span>
        {pending.length > 0 && <Badge tone="warning">{pending.length}</Badge>}
      </h2>

      {query.isError && (
        <div className={styles.errorNotice} role="alert">
          <span className={styles.errorText}>Не удалось загрузить решения.</span>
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

      {!query.isError && query.isSuccess && pending.length === 0 && <p className={styles.empty}>Решений не требуется.</p>}

      {!query.isError && query.isSuccess && pending.length > 0 && (
        <div className={styles.list}>
          {pending.map((item) => (
            <OwnerInboxCard key={item.id} item={item} onOpen={setSelectedItem} />
          ))}
        </div>
      )}

      <Drawer open={selectedItem !== null} onClose={() => setSelectedItem(null)} title={selectedItem?.title ?? 'Decision'}>
        {selectedItem && (
          <OwnerDecisionDrawerContent
            item={selectedItem}
            isResolving={resolveMutation.isPending}
            onApprove={() => handleDecision(selectedItem, 'approved')}
            onReject={() => handleDecision(selectedItem, 'rejected')}
            onDiscuss={() => handleDiscuss(selectedItem)}
          />
        )}
      </Drawer>
    </>
  );
}
