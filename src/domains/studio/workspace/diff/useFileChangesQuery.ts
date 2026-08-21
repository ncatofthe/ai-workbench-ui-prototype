import { useQuery } from '@tanstack/react-query';
import { currentDataSource } from '../../../../services/currentDataSource';

export const fileChangesQueryKey = (projectId: string) => ['file-changes', projectId] as const;

export function useFileChangesQuery(projectId: string) {
  return useQuery({
    queryKey: fileChangesQueryKey(projectId),
    queryFn: () => currentDataSource.listProjectFileChanges(projectId),
  });
}
