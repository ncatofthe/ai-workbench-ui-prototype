import { useQuery } from '@tanstack/react-query';
import { currentDataSource } from '../../../services/currentDataSource';

export const evidenceQueryKey = (projectId: string) => ['evidence', projectId] as const;

export function useEvidenceQuery(projectId: string) {
  return useQuery({
    queryKey: evidenceQueryKey(projectId),
    queryFn: () => currentDataSource.listProjectEvidence(projectId),
  });
}
