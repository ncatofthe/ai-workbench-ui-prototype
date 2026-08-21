import { useMutation, useQueryClient } from '@tanstack/react-query';
import { currentDataSource } from '../../../services/currentDataSource';
import type { OwnerInboxDecision } from '../../../view-models/OwnerInboxItem';
import { ownerInboxQueryKey } from './useOwnerInboxQuery';
import { chatMessagesQueryKey } from '../chat/useChatMessagesQuery';

/** Resolving an item also appends a system message to Chat — invalidate both. */
export function useResolveOwnerInboxMutation(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, decision }: { itemId: string; decision: OwnerInboxDecision }) =>
      currentDataSource.resolveOwnerInboxItem(projectId, itemId, decision),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ownerInboxQueryKey(projectId) });
      queryClient.invalidateQueries({ queryKey: chatMessagesQueryKey(projectId) });
    },
  });
}
