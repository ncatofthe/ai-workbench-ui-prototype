import { useMutation, useQueryClient } from '@tanstack/react-query';
import { currentDataSource } from '../../../services/currentDataSource';
import type { ReviewDecision } from '../../../view-models/ReviewItem';
import { reviewQueueQueryKey } from './useReviewQueueQuery';

export function useResolveReviewMutation(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, decision }: { itemId: string; decision: ReviewDecision }) =>
      currentDataSource.resolveReviewItem(projectId, itemId, decision),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewQueueQueryKey(projectId) });
    },
  });
}
