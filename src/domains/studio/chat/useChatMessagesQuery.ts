import { useQuery } from '@tanstack/react-query';
import { currentDataSource } from '../../../services/currentDataSource';

export const chatMessagesQueryKey = (projectId: string) => ['chat-messages', projectId] as const;

export function useChatMessagesQuery(projectId: string) {
  return useQuery({
    queryKey: chatMessagesQueryKey(projectId),
    queryFn: () => currentDataSource.listProjectChatMessages(projectId),
  });
}
