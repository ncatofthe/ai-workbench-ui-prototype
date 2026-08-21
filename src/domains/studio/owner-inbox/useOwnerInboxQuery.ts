import { useQuery } from '@tanstack/react-query';
import { currentDataSource } from '../../../services/currentDataSource';

export const ownerInboxQueryKey = (projectId: string) => ['owner-inbox', projectId] as const;

/**
 * `projectId: null` (e.g. GlobalTopBar when Studio has no project
 * selected) keeps the query disabled rather than firing with a bad id —
 * same pattern as useProjectQuery.
 */
export function useOwnerInboxQuery(projectId: string | null) {
  return useQuery({
    queryKey: ownerInboxQueryKey(projectId ?? ''),
    queryFn: () => currentDataSource.listProjectOwnerInboxItems(projectId as string),
    enabled: projectId !== null,
  });
}
