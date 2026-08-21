import { useMutation, useQueryClient } from '@tanstack/react-query';
import { currentDataSource } from '../../../services/currentDataSource';
import type { SendStudioMessageRequest } from '../../../view-models/StudioChat';
import { chatMessagesQueryKey } from './useChatMessagesQuery';
import { ownerInboxQueryKey } from '../owner-inbox/useOwnerInboxQuery';

/**
 * A message may (requirement-change detection) create a new Owner Inbox
 * item, so a successful send invalidates both queries — never edits
 * either cache by hand. See MockWorkbenchDataSource.sendStudioMessage.
 */
export function useSendMessageMutation(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: SendStudioMessageRequest) => currentDataSource.sendStudioMessage(projectId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatMessagesQueryKey(projectId) });
      queryClient.invalidateQueries({ queryKey: ownerInboxQueryKey(projectId) });
    },
  });
}
