import { useQuery } from '@tanstack/react-query';
import { currentDataSource } from '../../../services/currentDataSource';

/** The only place Agent Flow components touch team data. */
export function useProjectAgentsQuery(projectId: string) {
  return useQuery({
    queryKey: ['project-agents', projectId] as const,
    queryFn: () => currentDataSource.listProjectAgents(projectId),
  });
}
