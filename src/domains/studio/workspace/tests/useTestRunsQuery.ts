import { useQuery } from '@tanstack/react-query';
import { currentDataSource } from '../../../../services/currentDataSource';

export const testRunsQueryKey = (projectId: string) => ['test-runs', projectId] as const;

export function useTestRunsQuery(projectId: string) {
  return useQuery({
    queryKey: testRunsQueryKey(projectId),
    queryFn: () => currentDataSource.listProjectTestRuns(projectId),
  });
}
