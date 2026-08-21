import { useQuery } from '@tanstack/react-query';
import { currentDataSource } from '../../../services/currentDataSource';

export const reviewQueueQueryKey = (projectId: string) => ['review-queue', projectId] as const;

export function useReviewQueueQuery(projectId: string) {
  return useQuery({
    queryKey: reviewQueueQueryKey(projectId),
    queryFn: () => currentDataSource.listProjectReviewItems(projectId),
  });
}
