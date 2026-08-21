import { useQuery } from '@tanstack/react-query';
import { currentDataSource } from '../../../services/currentDataSource';

export const risksQueryKey = (projectId: string) => ['risks', projectId] as const;

export function useRisksQuery(projectId: string) {
  return useQuery({
    queryKey: risksQueryKey(projectId),
    queryFn: () => currentDataSource.listProjectRisks(projectId),
  });
}
